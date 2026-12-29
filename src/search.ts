export interface Company {
  company_number: string
  name: string
  old_name: string
  state: string
  status: string
  incorporated: string
  paid_up_capital_inr: string | number
}

export type Filters = Partial<Pick<Company, 'state' | 'status'>>
export interface SearchHit {
  company: Company
  field: 'company_number' | 'name' | 'old_name' | null
  kind: 'exact' | 'partial' | 'fuzzy' | 'suggestion' | 'browse'
}

export const MAX_QUERY_LENGTH = 256
const modifiers = new Set(['private', 'limited', 'india'])

function normalize(value: string) {
  const words = value.toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bp v t\b/g, 'pvt')
    .replace(/\bl t d\b/g, 'ltd')
    .replace(/\bpvt(?:ltd)?\b/g, m => m === 'pvt' ? 'private' : 'private limited')
    .replace(/\bltd\b/g, 'limited')
    .trim().split(/ +/).filter(Boolean)
  // Correct only the trailing legal form. A stray initial elsewhere is meaningful.
  let end = words.length - 1
  if (end >= 0 && distance(words[end], 'limited', 1) <= 1) {
    words[end] = 'limited'
    end--
  }
  if (end >= 0 && ((words[end] === 'p' && words[end + 1] === 'limited') ||
    distance(words[end], 'private', 1) <= 1)) {
    words[end] = 'private'
  }
  const terms = words.filter(word => !modifiers.has(word))
  return { words, terms, full: words.join(' '), compact: terms.join('') }
}

type Name = ReturnType<typeof normalize>

// Optimal string alignment distance, including adjacent character swaps.
function distance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return Infinity
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  let older = previous
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1,
        previous[j - 1] + Number(a[i - 1] !== b[j - 1]))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], older[j - 2] + 1)
      }
    }
    older = previous
    previous = row
  }
  return previous[b.length] <= limit ? previous[b.length] : Infinity
}

// Preserve numeric suffixes, incremental CIN prefixes and digit-heavy mistyped
// identifiers. A stray digit inside a word still goes through name matching.
function isIdentifier(value: string) {
  if (/^\d+$/.test(value) || /^U(?:\d{1,4}$|\d{5})/.test(value)) return true
  // The dataset's 21-character CIN has 15 digits. One edit may remove a digit
  // or change the leading U, so retain the existing one-edit suggestion path.
  return value.length >= 20 && value.length <= 22 && value.replace(/\D/g, '').length >= 14
}

function numberMatch(query: string, cin: string): SearchHit['kind'] | undefined {
  if (query === cin) return 'exact'
  if (cin.startsWith(query) || (/^\d{1,6}$/.test(query) && cin.endsWith(query))) return 'partial'
  if (query.length >= 20 && distance(query, cin, 1) <= 1) return 'suggestion'
}

type NameMatch = { field: 'name' | 'old_name', kind: 'exact' | 'partial' | 'fuzzy', score: number }

function nameMatcher(query: Name) {
  // Hundreds of records share a small vocabulary. Compare each word pair once per query.
  const costs = new Map<string, number>()
  function cost(term: string, word: string, anchored: boolean) {
    if (word === term) return 0
    if (word.startsWith(term)) return 1
    if (term.length < 4 && !(term.length === 3 && anchored)) return Infinity
    const key = term + ':' + word
    if (!costs.has(key)) costs.set(key, distance(term, word, term.length >= 8 ? 2 : 1) * 10)
    return costs.get(key)!
  }

  // Match each term to a different word in the same name, in either order.
  // The CSV has two meaningful words per name, so there are at most two pairings.
  function matchTerms(words: string[], anchored: boolean, index = 0): number {
    if (index === query.terms.length) return 0
    if (words.length < query.terms.length - index) return Infinity
    let best = Infinity
    for (let i = 0; i < words.length; i++) {
      const value = cost(query.terms[index], words[i], anchored)
      if (value >= best) continue
      const rest = index + 1 === query.terms.length ? 0
        : matchTerms(words.filter((_, j) => j !== i), anchored, index + 1)
      best = Math.min(best, value + rest)
    }
    return best
  }

  return (name: Name, field: NameMatch['field']): NameMatch | undefined => {
    const former = Number(field === 'old_name')
    if (query.full === name.full) return { field, kind: 'exact', score: former }

    // Only an exact distinctive word from this same name can support a short typo.
    const anchored = query.terms.some(t => t.length === 3) && query.terms.some(term => term.length >= 5 && name.terms.includes(term))
    let penalty = matchTerms(name.terms, anchored)
    if (query.compact === name.compact) penalty = 0
    else if (name.compact.startsWith(query.compact)) penalty = Math.min(penalty, 1)
    else if (!Number.isFinite(penalty) && query.terms.length === 1 &&
      query.compact.length >= 8 && name.terms.length > 1) {
      // A missing space gets one edit across the entire joined name.
      // One edit cannot change both ends of two long strings.
      if (query.compact[0] !== name.compact[0] && query.compact.at(-1) !== name.compact.at(-1)) return
      penalty = distance(query.compact, name.compact, 1) * 10
    }
    if (!Number.isFinite(penalty)) return

    const mismatch = [...modifiers].filter(w => query.words.includes(w) !== name.words.includes(w)).length
    // A prefix costs 1 and each edit costs 10. Modifier and alias ties
    // contribute at most 7, so they cannot outweigh a better word match.
    const kind = penalty >= 10 ? 'fuzzy' : 'partial'
    return { field, kind, score: 2 + penalty * 10 + mismatch * 2 + former }
  }
}

export function createSearch(companies: readonly Company[]) {
  const index = companies.map(company => ({
    company,
    current: normalize(company.name),
    former: company.old_name ? normalize(company.old_name) : undefined,
  }))
  const byNumber = new Map(index.map(entry => [entry.company.company_number, entry]))
  if (byNumber.size !== index.length) throw new Error('Duplicate company number')

  return function search(input: string, filters: Filters = {}): SearchHit[] {
    if (input.length > MAX_QUERY_LENGTH) return []
    const text = input.trim()
    const number = text.toUpperCase().replace(/[^A-Z0-9]/g, '')
    const isNumber = isIdentifier(number)
    const query = normalize(text)
    if (text && !isNumber && !query.terms.length) return []
    const match = nameMatcher(query)
    const exact = byNumber.get(number)
    const ranked: { hit: SearchHit, score: number }[] = []

    for (const { company, current, former } of exact ? [exact] : index) {
      if (filters.state && company.state !== filters.state) continue
      if (filters.status && company.status !== filters.status) continue
      if (!text) {
        ranked.push({ hit: { company, field: null, kind: 'browse' }, score: 0 })
      } else if (isNumber) {
        const kind = numberMatch(number, company.company_number)
        if (kind) ranked.push({ hit: { company, field: 'company_number', kind }, score: Number(kind === 'suggestion') })
      } else {
        const now = match(current, 'name')
        const old = former && match(former, 'old_name')
        const best = old && (!now || old.score < now.score) ? old : now
        if (best) ranked.push({ hit: { company, field: best.field, kind: best.kind }, score: best.score })
      }
    }
    return ranked.sort((a, b) => a.score - b.score ||
      a.hit.company.name.localeCompare(b.hit.company.name, 'en') ||
      a.hit.company.company_number.localeCompare(b.hit.company.company_number, 'en'))
      .map(result => result.hit)
  }
}
