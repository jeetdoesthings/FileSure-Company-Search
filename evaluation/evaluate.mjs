// From the project root, Node 22.17+: node --experimental-strip-types evaluation/evaluate.mjs
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { parse } from 'csv-parse/sync'
import { createSearch } from '../src/search.ts'

const csv = readFileSync('data/companies.csv')
const rows = parse(csv, { columns: true, skip_empty_lines: true, bom: true })
const search = createSearch(rows)
const id = (r) => r.company_number
const unique = (a) => [...new Set(a)]
const pct = (a, b) => ((100 * a) / b).toFixed(1) + '%'
const hash = (data) => createHash('sha256').update(data).digest('hex')
const details = process.argv.includes('--details')
const log = (...args) => {
  if (!details) console.log(...args)
}
function table(header, data) {
  log('\n| ' + header.join(' | ') + ' |')
  log('|' + header.map(() => '---').join('|') + '|')
  for (const line of data) log('| ' + line.join(' | ') + ' |')
  log('')
}
log('# FileSure search evaluation\n')
log(
  'Run from the project root with Node 22.17+ using `node --experimental-strip-types evaluation/evaluate.mjs`. Add `--details` to emit JSON Lines with expected and returned CINs. Save a new run separately to preserve this baseline.\n',
)
log(
  'CSV SHA-256 `' +
    hash(csv) +
    '`  \nEngine SHA-256 `' +
    hash(readFileSync('src/search.ts')) +
    '`\n',
)

// Expectations are derived directly from the source columns, independently of search scores.
const core = (name) => name.split(' ').slice(0, 2).join(' ')
const legal = (name) =>
  name.replace('(India)', 'India').replace('Pvt Ltd', 'Private Limited')
const current = unique(rows.map((r) => legal(r.name)))
const former = rows.filter((r) => r.old_name)
const overlaps = unique(former.map((r) => legal(r.old_name))).filter((n) =>
  current.includes(n),
)
const names = (r) => [r.name, r.old_name].filter(Boolean)
const cores = unique(rows.flatMap((r) => names(r).map(core)))
const cache = new Map()
function run(group, q, expected, filters = {}) {
  const key = JSON.stringify([q, filters])
  if (!cache.has(key)) cache.set(key, search(q, filters))
  const hits = cache.get(key)
  const ids = hits.map((h) => id(h.company))
  if (details)
    console.log(
      JSON.stringify({
        group,
        q,
        filters,
        expected,
        ids,
        kinds: hits.map((h) => h.kind),
      }),
    )
  return {
    q,
    expected,
    ids,
    hits,
    missing: expected.filter((x) => !ids.includes(x)),
    outside: expected.filter((x) => !ids.slice(0, 5).includes(x)),
  }
}
function swap(s, i) {
  if (s[i] === s[i + 1]) throw Error('No-op swap in ' + s)
  return s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)
}
const changeDigit = (s) => s.slice(0, -1) + ((Number(s.at(-1)) + 1) % 10)
const results = []
function family(label, make, pool = rows, filter = () => ({})) {
  const cases = pool.map((r) => run(label, make(r), [id(r)], filter(r)))
  const top = cases.filter((c) => !c.outside.length).length
  const found = cases.filter((c) => !c.missing.length).length
  const example =
    cases.find((c) => c.missing.length) ?? cases.find((c) => c.outside.length)
  results.push([
    label,
    cases.length,
    top,
    pct(top, cases.length),
    found,
    example
      ? '`' +
        example.q +
        '` → ' +
        (example.ids.indexOf(example.expected[0]) + 1 || 'absent')
      : '—',
  ])
  return cases
}
const base = (r, edit) => edit(...core(r.name).split(' '))
family('Registered name', (r) => r.name)
family('Brand + industry', (r) => core(r.name))
family('Brand deletion', (r) => r.name.slice(0, 2) + r.name.slice(3))
family('Brand adjacent swap', (r) => swap(r.name, 1))
family('Industry deletion', (r) =>
  base(r, (a, b) => a + ' ' + b[0] + b.slice(2)),
)
family('One error per word', (r) =>
  base(r, (a, b) => swap(a, 1) + ' ' + swap(b, 0)),
)
family(
  'Two letters missing in brand',
  (r) => r.name.slice(0, 2) + r.name.slice(4),
)
family('Digit in brand', (r) => r.name.slice(0, 2) + '0' + r.name.slice(3))
family('Misspelled legal suffix', (r) => r.name.replace('Limited', 'Limted'))
family('Punctuated abbreviation', (r) =>
  r.name.replace('Private', 'Pvt.').replace('Limited', 'Ltd.'),
)
family(
  'P. Ltd.',
  (r) => r.name.replace('Private Limited', 'P. Ltd.'),
  rows.filter((r) => r.name.endsWith('Private Limited')),
)
family('Joined words + swap', (r) => swap(core(r.name).replace(' ', ''), 1))
family('Former name', (r) => r.old_name, former)
family('Former name + swap', (r) => swap(r.old_name, 1), former)
family(
  'Overlapping former name',
  (r) => r.old_name,
  former.filter((r) => overlaps.includes(legal(r.old_name))),
)
family(
  'Swap + both filters',
  (r) => swap(core(r.name), 1),
  rows,
  ({ state, status }) => ({ state, status }),
)
family(
  'Former name + both filters',
  (r) => r.old_name,
  former,
  ({ state, status }) => ({ state, status }),
)
family('Exact CIN', id)
const single = family('CIN last digit changed', (r) => changeDigit(id(r)))
const swaps = family('CIN swap across digit/state boundary', (r) =>
  swap(id(r), 5),
)
const deleted = family('CIN last digit omitted', (r) => id(r).slice(0, -1))
family(
  'CIN two digits changed',
  (r) =>
    id(r).slice(0, -2) + changeDigit(id(r).at(-2)) + changeDigit(id(r).at(-1)),
)
family('Six registration digits', (r) => id(r).slice(-6))
family('Registration last digit changed', (r) => changeDigit(id(r).slice(-6)))
log('## Target retrieval\n')
log(
  'Each trial targets one source CIN. Shared queries count once per intended company. Top five counts any rank from 1 to 5, including labelled suggestions. Anywhere checks the full list. The example column shows the first missing target, otherwise the first target below rank five. Variants use fixed positions so results are repeatable. These are stress tests, not estimates of real traffic. Rows overlap, especially former-name subsets.\n',
)
table(
  ['Query family', 'Trials', 'Top five', 'Rate', 'Anywhere', 'Example → rank'],
  results,
)
const total = results.reduce(
  (t, r) => [t[0] + r[1], t[1] + r[2], t[2] + r[4]],
  [0, 0, 0],
)
log(
  'Pooled across this mix of trials, ' +
    total[1] +
    '/' +
    total[0] +
    ' (' +
    pct(total[1], total[0]) +
    ') in the top five and ' +
    total[2] +
    ' anywhere.\n',
)
for (const [label, cases] of [
  ['One digit changed', single],
  ['Two characters swapped', swaps],
  ['Last digit omitted', deleted],
]) {
  log(
    '- ' +
      label +
      ' — ' +
      unique(cases.map((c) => c.hits[0]?.kind))
        .map((k) => cases.filter((c) => c.hits[0]?.kind === k).length + ' ' + k)
        .join(', ') +
      '. ' +
      cases.filter((c) => c.ids.length > 1).length +
      ' trials returned multiple candidates.',
  )
}
log('\n## Single-edit position sweep\n')
log(
  'Separate from the pooled score. For each full current name, vary every letter of the first two words. Duplicate spellings from a repeated letter count once per company and operation. Substitution uses x (or z for x). Insertions add x immediately before a letter. Equal adjacent letters are never swapped.\n',
)
const sweep = []
for (const [label, edit] of Object.entries({
  Delete: (s, i) => s.slice(0, i) + s.slice(i + 1),
  Insert: (s, i) => s.slice(0, i) + 'x' + s.slice(i),
  Substitute: (s, i) =>
    s.slice(0, i) + (s[i] === 'x' ? 'z' : 'x') + s.slice(i + 1),
  Swap: (s, i) => (i + 1 < s.length && s[i] !== s[i + 1] ? swap(s, i) : s),
})) {
  let trials = 0,
    top = 0,
    any = 0
  for (const r of rows) {
    const variants = new Set()
    for (const j of [0, 1]) {
      const words = r.name.split(' '),
        original = words[j]
      for (let i = 0; i < original.length; i++) {
        words[j] = edit(original, i)
        if (words[j] !== original) variants.add(words.join(' '))
      }
    }
    for (const q of variants) {
      const trial = run('Sweep ' + label, q, [id(r)])
      trials++
      if (!trial.outside.length) top++
      if (!trial.missing.length) any++
    }
  }
  sweep.push([label, trials, top, pct(top, trials), any])
}
table(['Operation', 'Trials', 'Top five', 'Rate', 'Anywhere'], sweep)
log('\n## Ambiguous queries\n')
log(
  'Each distinct query counts once. Required owners come directly from the CSV. Legal equivalence expands Pvt Ltd and removes parentheses around India. Core means the first two words, across both name columns. Additional partial variants are allowed.\n',
)
const sets = []
function coverage(label, queries, predicate) {
  const groups = queries
    .map((q) => [q, rows.filter((r) => predicate(r, q)).map(id)])
    .filter(([, ids]) => ids.length > 1)
  const cases = groups.map(([q, ids]) => run(label, q, ids))
  sets.push([
    label,
    cases.length,
    cases.filter((c) => !c.missing.length).length,
    cases.filter((c) => !c.outside.length).length,
    cases.filter((c) => c.expected.length > 5).length,
    Math.max(...cases.map((c) => c.expected.length)),
  ])
}
coverage(
  'Identical current names',
  unique(rows.map((r) => r.name)),
  (r, q) => r.name === q,
)
coverage(
  'Identical former names',
  unique(former.map((r) => r.old_name)),
  (r, q) => r.old_name === q,
)
coverage('Current/former overlap', overlaps, (r, q) =>
  names(r).map(legal).includes(q),
)
coverage('Shared core', cores, (r, q) => names(r).map(core).includes(q))
table(
  [
    'Group',
    'Queries',
    'All anywhere',
    'All in five',
    'Over five owners',
    'Max owners',
  ],
  sets,
)
const matrix = []
for (const q of cores) {
  const owners = rows.filter((r) => names(r).map(core).includes(q))
  for (const state of unique(rows.map((r) => r.state)))
    for (const status of unique(rows.map((r) => r.status))) {
      const expected = owners
        .filter((r) => r.state === state && r.status === status)
        .map(id)
      matrix.push(run('Filter grid', q, expected, { state, status }))
    }
}
log('## Filter grid\n')
log(
  cores.length +
    ' cores × 10 states × 4 statuses = ' +
    matrix.length +
    ' searches. ' +
    matrix.filter((c) => !c.expected.length).length +
    ' expected empty. ' +
    matrix.filter((c) => c.missing.length).length +
    ' searches missed owners, ' +
    matrix.filter((c) => c.ids.some((x) => !c.expected.includes(x))).length +
    ' returned unexpected records.\n',
)
log('## Negative controls\n')
log(
  'Each query has an intended empty result. Short dictionary words probe fuzzy collisions. Mixed alphanumeric inputs probe identifier routing. Common terms alone are checked separately.\n',
)
const negatives = {
  'Unrelated phrases': [
    'Quantum Banana',
    'Silver Spoon Bakery',
    'Mercury Aviation',
    'Redwood Robotics',
    'Oceanic Motors',
    'Acme Holdings',
    'Mumbai Metro',
    'Zenith Insurance',
    'Delta Aerospace',
    'Pineapple Pizza',
    'Coffee Roasters',
    'Northern Lights',
    'Cloud Nine LLP',
    'Sunrise Ventures',
    'Evergreen Renewable Energy',
    'Oxford University',
    'Tata Motors',
    'Reliance Industries',
    'State Bank of India',
    'Apple Computer',
  ],
  'Unrelated single words': [
    'aero',
    'intra',
    'apple',
    'orbit',
    'umbrella',
    'bank',
    'azure',
    'finance',
    'royal',
    'panda',
    'bridge',
    'mountain',
    'mirror',
    'ocean',
    'capital',
    'gaming',
    'fitness',
    'rocket',
    'travel',
    'laptop',
  ],
  'Common terms or noise': [
    'private limited',
    'Pvt. Ltd.',
    'India Ltd',
    '!!!',
    'zzzzzz',
    'qwerty',
    'unknown private limited',
    'xyz ltd',
    '000000',
    '999999',
  ],
  'Real term with unrelated word': [
    'Manthan Bananas',
    'Bluepeak Aerospace',
    'Kaveriya Cars',
    'Orchidale Unicorn',
    'Harbourly Banking',
    'Girnar Furniture',
    'Manthan 2024',
    'Aarohan Space',
    'Quillon Tea',
    'Yashodeep Hotels',
  ],
}
for (const [label, queries] of Object.entries(negatives)) {
  const bad = queries.map((q) => run(label, q, [])).filter((c) => c.ids.length)
  log(
    '- ' +
      label +
      ' — ' +
      bad.length +
      '/' +
      queries.length +
      ' triggered hits. ' +
      bad
        .map(
          (c) =>
            c.q + ' → ' + c.ids.length + ' (' + c.hits[0].company.name + ')',
        )
        .join(', '),
  )
}
log('\n## Inspect individual rankings\n')
for (const q of [
  'Manthan Logistics',
  'Harbourly Electricals Pvt Ltd',
  'Manthan Logistcs',
  'Manthan Logistics P. Ltd.',
  'Aero',
  'Intra',
]) {
  const hits = search(q)
  log('### ' + q + ' (' + hits.length + ')')
  if (hits.length)
    table(
      ['Rank', 'Name', 'CIN', 'Match', 'Former name if matched'],
      hits
        .slice(0, 10)
        .map(({ company: r, field, kind }, i) => [
          i + 1,
          r.name,
          id(r),
          kind,
          field === 'old_name' ? r.old_name : '',
        ]),
    )
}
