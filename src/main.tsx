import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Copy,
  MapPin,
  Search,
  SearchX,
  CircleDot,
  X,
} from 'lucide-react'
import './style.css'
import mark from '../mark.svg'
import companies from '../data/companies.csv'
import { createSearch, MAX_QUERY_LENGTH, type SearchHit } from './search'

const search = createSearch(companies)
const states = [...new Set(companies.map((c) => c.state))].sort()
const statuses = [...new Set(companies.map((c) => c.status))].sort()
const date = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})
const pageSize = 20
const shortcutLabel = /Mac|iPhone|iPad/.test(navigator.platform)
  ? '⌘ K'
  : 'Ctrl K'
const storageKey = 'filesure.saved'
function readSaved(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return companies
      .map((c) => c.company_number)
      .filter((id) => Array.isArray(ids) && ids.includes(id))
  } catch {
    return []
  }
}

function Filter({
  label,
  options,
  value,
  change,
}: {
  label: string
  options: string[]
  value: string
  change: (value: string) => void
}) {
  return (
    <label className={'filter' + (value ? ' selected' : '')}>
      {label === 'State' ? <MapPin /> : <CircleDot />}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        <option value="">
          All {label === 'State' ? 'states' : 'statuses'}
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown />
    </label>
  )
}

function Cin({ id }: { id: string }) {
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 2000)
    return () => clearTimeout(timer)
  }, [message])
  async function copy() {
    try {
      await navigator.clipboard.writeText(id)
      setMessage('Copied')
    } catch {
      setMessage('Select the CIN to copy it manually')
    }
  }
  return (
    <div className="cin">
      <code>{id}</code>
      <button title="Copy CIN" aria-label={'Copy CIN ' + id} onClick={copy}>
        {message === 'Copied' ? <Check /> : <Copy />}
      </button>
      <span role="status">{message}</span>
    </div>
  )
}

function RecordRow({
  hit,
  approximate,
  saved,
  toggle,
}: {
  hit: SearchHit
  approximate: boolean
  saved: boolean
  toggle: () => void
}) {
  const { company: c } = hit
  return (
    <tr>
      <td>
        <strong>{c.name}</strong>
        {hit.field === 'old_name' && (
          <div className="match-reason">
            {hit.kind === 'fuzzy' ? 'Similar former name' : 'Former name'} ·{' '}
            {c.old_name}
          </div>
        )}
        {!approximate && hit.field === 'name' && hit.kind === 'fuzzy' && (
          <div className="match-reason">Similar spelling</div>
        )}
        {hit.kind === 'suggestion' && (
          <div className="match-reason">Suggested CIN</div>
        )}
        <Cin id={c.company_number} />
      </td>
      <td data-label="State">{c.state}</td>
      <td data-label="Status">
        <span className="status" data-status={c.status}>
          {c.status}
        </span>
      </td>
      <td data-label="Incorporated">{date.format(new Date(c.incorporated))}</td>
      <td data-label="Paid-up capital">
        {money.format(Number(c.paid_up_capital_inr))}
      </td>
      <td>
        <button
          className="save"
          aria-label={'Save ' + c.company_number}
          aria-pressed={saved}
          title={saved ? 'Remove from saved' : 'Save company'}
          onClick={toggle}
        >
          <Bookmark fill={saved ? 'currentColor' : 'none'} />
        </button>
      </td>
    </tr>
  )
}

function App() {
  const [query, setQuery] = useState('')
  const [state, setState] = useState('')
  const [status, setStatus] = useState('')
  const [saved, setSaved] = useState(readSaved)
  const [onlySaved, setOnlySaved] = useState(false)
  const [sessionOnly, setSessionOnly] = useState(false)
  const [page, setPage] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key.toLowerCase() === 'k' &&
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        !help.current?.open
      ) {
        e.preventDefault()
        input.current?.select()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  const hits = useMemo(
    () => search(query, { state, status }),
    [query, state, status],
  )
  const results = onlySaved
    ? hits.filter((h) => saved.includes(h.company.company_number))
    : hits
  const count = results.length
  const pages = Math.ceil(count / pageSize)
  const current = Math.max(0, Math.min(page, pages - 1))
  const start = current * pageSize
  const filtered = Boolean(state || status)
  const tooLong = query.length > MAX_QUERY_LENGTH
  const excluded =
    !count &&
    filtered &&
    search(query).some(
      (h) => !onlySaved || saved.includes(h.company.company_number),
    )
  const suggestions =
    count > 0 && results.every((hit) => hit.kind === 'suggestion')
  const approximate = count > 0 && results.every((hit) => hit.kind === 'fuzzy')
  const labels = suggestions
    ? ['suggestion', 'suggestions']
    : approximate
      ? ['possible match', 'possible matches']
      : ['company', 'companies']
  const heading = count + ' ' + labels[count === 1 ? 0 : 1]
  const clear = () => {
    setState('')
    setStatus('')
    setPage(0)
  }
  const changeQuery = (value: string) => {
    setQuery(value)
    setPage(0)
  }
  function toggleSaved(id: string) {
    const updated = saved.includes(id)
      ? saved.filter((item) => item !== id)
      : [...saved, id]
    setSaved(updated)
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated))
    } catch {
      setSessionOnly(true)
    }
  }
  function changePage(next: number) {
    setPage(next)
    toolbar.current?.focus({ preventScroll: true })
    toolbar.current?.scrollIntoView({ block: 'start' })
  }

  function recover() {
    if (excluded) clear()
    else if (onlySaved && !tooLong) {
      setOnlySaved(false)
      setPage(0)
    } else changeQuery('')
    input.current?.focus()
  }

  function emptyMessage() {
    if (tooLong)
      return [
        'Search is too long',
        `Use up to ${MAX_QUERY_LENGTH} characters. Try just the company name or CIN.`,
        'Clear search',
      ]
    if (excluded)
      return [
        'No companies match these filters',
        'Remove the filters to see matching companies without changing your search.',
        'Clear filters',
      ]
    if (onlySaved)
      return saved.length
        ? [
            'No matches in saved companies',
            'Try the same search across all companies.',
            'Search all companies',
          ]
        : [
            'No saved companies yet',
            'Use the bookmark beside a company to save it here.',
            'View all companies',
          ]
    return [
      'No companies found',
      'Try a distinctive word from the current or former name, or check the last six digits of the CIN.',
      'Clear search',
    ]
  }
  const [title, guidance, action] = count ? [] : emptyMessage()

  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <img src={mark} alt="" />
            FileSure
          </div>
          <button
            className="help"
            onClick={() => help.current?.showModal()}
            aria-label="Search tips"
          >
            <CircleHelp />
            <span>Search tips</span>
          </button>
          <button
            className="saved"
            aria-pressed={onlySaved}
            onClick={() => {
              setOnlySaved(!onlySaved)
              setPage(0)
            }}
          >
            <Bookmark fill={onlySaved ? 'currentColor' : 'none'} />
            Saved <b>{saved.length}</b>
          </button>
        </div>
      </header>
      <main>
        <section>
          <div className="wrap">
            <h1>{onlySaved ? 'Saved companies' : 'Company search'}</h1>
            <div className="search" role="search">
              <Search />
              <input
                ref={input}
                aria-label="Company name, former name or CIN"
                aria-keyshortcuts="Control+k Meta+k"
                aria-describedby={tooLong ? 'guidance' : undefined}
                placeholder="Name, former name or CIN"
                value={query}
                onChange={(e) => changeQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') changeQuery('')
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing)
                    toolbar.current?.focus()
                }}
                enterKeyHint="search"
                spellCheck={false}
                autoComplete="off"
                aria-invalid={tooLong}
              />
              {query ? (
                <button
                  aria-label="Clear search"
                  onClick={() => {
                    changeQuery('')
                    input.current?.focus()
                  }}
                >
                  <X />
                </button>
              ) : (
                <kbd>{shortcutLabel}</kbd>
              )}
            </div>
          </div>
        </section>
        <div className="wrap">
          {sessionOnly && (
            <p role="status">
              Browser storage is unavailable. Bookmarks will be lost on reload.
            </p>
          )}
          <div
            className="toolbar"
            ref={toolbar}
            tabIndex={-1}
            role="group"
            aria-label={
              pages > 1
                ? `Results ${start + 1} to ${Math.min(count, start + pageSize)} of ${count}`
                : heading
            }
          >
            <h2 aria-live="polite">{heading}</h2>
            {filtered && !excluded && (
              <button
                className="link"
                onClick={() => {
                  clear()
                  input.current?.focus()
                }}
              >
                Clear filters
              </button>
            )}
            <div className="filters">
              <Filter
                label="State"
                value={state}
                options={states}
                change={(v) => {
                  setState(v)
                  setPage(0)
                }}
              />
              <Filter
                label="Status"
                value={status}
                options={statuses}
                change={(v) => {
                  setStatus(v)
                  setPage(0)
                }}
              />
            </div>
          </div>
          {suggestions && (
            <p className="notice" role="status">
              No exact CIN match for <code>{query.trim()}</code>. Verify the
              suggested number before using it.
            </p>
          )}
          {approximate && (
            <p className="notice" role="status">
              These names have a similar spelling. Check the CIN and state to
              confirm the company.
            </p>
          )}
          {count ? (
            <table aria-label="Company results" role="table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>State</th>
                  <th>Status</th>
                  <th>Incorporated</th>
                  <th>Paid-up capital</th>
                  <th>
                    <span className="sr-only">Save company</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.slice(start, start + pageSize).map((hit) => {
                  const id = hit.company.company_number
                  return (
                    <RecordRow
                      key={id}
                      hit={hit}
                      approximate={approximate}
                      saved={saved.includes(id)}
                      toggle={() => toggleSaved(id)}
                    />
                  )
                })}
              </tbody>
            </table>
          ) : (
            <div className="empty" role="status">
              <SearchX />
              <h2>{title}</h2>
              <p id="guidance">{guidance}</p>
              <button className="link" onClick={recover}>
                {action}
              </button>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Pages">
              <span>
                {start + 1}–{Math.min(count, start + pageSize)} of {count}
              </span>
              <button
                disabled={!current}
                onClick={() => changePage(current - 1)}
              >
                <ChevronLeft />
                Previous
              </button>
              <button
                disabled={current + 1 >= pages}
                onClick={() => changePage(current + 1)}
              >
                Next
                <ChevronRight />
              </button>
            </nav>
          )}
          <footer>Sample data · {companies.length} fictional companies</footer>
        </div>
      </main>
      <dialog ref={help} aria-labelledby="tips">
        <button aria-label="Close" onClick={() => help.current?.close()}>
          <X />
        </button>
        <h2 id="tips">Search tips</h2>
        <p>
          Enter a current or former name. A few words like “Manthan Log” are
          enough. Try a distinctive word instead of “India” or “Pvt Ltd” alone.
        </p>
        <p>
          For identical names, compare the company identification number (CIN).
          You can also search by its last six digits.
        </p>
        <p>Press {shortcutLabel} to focus search or Esc to clear the field.</p>
      </dialog>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
