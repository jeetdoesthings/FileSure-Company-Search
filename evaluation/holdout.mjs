// Run with node --experimental-strip-types evaluation/holdout.mjs
import { parse } from 'csv-parse/sync'
import { readFileSync } from 'node:fs'
import { createSearch } from '../src/search.ts'
const rows = parse(readFileSync('data/companies.csv'), { columns: true })
const search = createSearch(rows)
const core = (s) => s.split(' ').slice(0, 2).join(' ')
const id = (r) => r.company_number
const priv = rows.filter((r) => r.name.endsWith('Private Limited'))
const aliases = rows.filter((r) => r.old_name)
const agro = rows.filter((r) => r.name.includes(' Agro '))
function check(label, rows, make) {
  for (const r of rows) {
    const q = make(r)
    const hits = search(q)
    // Allow other legal variants and former names with the same two distinctive words.
    const target = core(rows === aliases ? r.old_name : r.name)
    const extra = hits.filter(
      (h) =>
        ![h.company.name, h.company.old_name].some((n) => core(n) === target),
    )
    console.log(
      JSON.stringify({
        label,
        q,
        target: id(r),
        rank: hits.findIndex((h) => id(h.company) === id(r)) + 1,
        extra: extra.map((h) => id(h.company)),
      }),
    )
  }
}
check('Digit in industry', rows, (r) =>
  r.name.replace(/ (\w)(\w)/, (_, a) => ' ' + a + '7'),
)
check('Digit as second letter', rows, (r) => r.name[0] + '0' + r.name.slice(2))
check('Transposed private', priv, (r) => r.name.replace('Private', 'Prviate'))
check('Two suffix typos', priv, (r) =>
  r.name.replace('Private Limited', 'Privte Limtied'),
)
check('Spaced initials', priv, (r) =>
  r.name.replace('Private Limited', 'P.V.T. L.T.D.'),
)
check('Parenthesised P', priv, (r) =>
  r.name.replace('Private Limited', '(P) Limited'),
)
check('Joined missing final letter', rows, (r) =>
  core(r.name).replace(' ', '').slice(0, -1),
)
check('Joined extra internal letter', rows, (r) =>
  core(r.name).replace(' ', 'x'),
)
check('Joined former name deletion', aliases, (r) =>
  core(r.old_name).replace(/ (.)/, ''),
)
check('Short word first', agro, (r) => 'Gro ' + r.name.split(' ')[0])
for (const q of [
  'Aro',
  'Gro',
  'Ago',
  'Quill Aro',
  'Qullion Aro',
  'Aro Pvt Ltd',
  'Ag',
  'Private Limtied',
  'P. Ltd.',
  '(P) Limited',
  'P.V.T. L.T.D.',
  'Manthan 2024',
  'Manthan 123',
  'Quillon Art',
  'Quillon Air',
  'Quillon Zoo',
  'Manthan Overseas',
  'Manthan Pirate Limited',
  'Manthan Logistics Studios',
  'BluepeakFoodxyz',
  '000000',
  '100686',
  'U16488TG1997PTC100699',
  'Alpha Holdings',
  'Tango Hotels',
  'Aero',
  'Intra',
]) {
  console.log(JSON.stringify({ label: 'Controls', q, count: search(q).length }))
}
