import { readFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'
import { expect, test } from 'vitest'
import { createSearch, type Company } from '../src/search'

const rows: Company[] = parse(readFileSync(new URL('../data/companies.csv', import.meta.url)), {
  columns: true, bom: true, skip_empty_lines: true,
})
const search = createSearch(rows)
const ids = (query: string) => search(query).map(hit => hit.company.company_number)
const manthan = 'U16488TG1997PTC100685'

test('every CIN retrieves just its own record', () => {
  expect(rows).toHaveLength(600)
  expect(new Set(rows.map(row => row.company_number)).size).toBe(600)
  for (const row of rows) {
    expect(search(row.company_number)).toEqual([{ company: row, field: 'company_number', kind: 'exact' }])
  }
})

test('every registered and former name retrieves its owner once as an exact match', () => {
  expect(rows.filter(row => row.old_name)).toHaveLength(90)
  for (const row of rows) {
    for (const field of ['name', 'old_name'] as const) {
      if (!row[field]) continue
      const matches = search(row[field]).filter(hit => hit.company.company_number === row.company_number)
      expect(matches).toEqual([{ company: row, field, kind: 'exact' }])
    }
  }
})

test('formatting, registration digits and prefixes work independently of name matching', () => {
  expect(ids('u16488-tg 1997 ptc.100685')).toEqual([manthan])
  expect(ids('100685')).toEqual([manthan])
  expect(ids('U16488TG')).toContain(manthan)
  expect(search('U16488TG1997PTC100686')).toEqual([
    { company: expect.objectContaining({ company_number: manthan }), field: 'company_number', kind: 'suggestion' },
  ])
  expect(ids('U16488TG1997PTC100699')).toEqual([])
})

test('five identical names stay distinct and rank before variants', () => {
  const hits = search('  MANTHAN-Logistics, Pvt. Ltd. ')
  expect(hits.filter(h => h.kind === 'exact').map(h => h.company.company_number).sort()).toEqual([
    'U10578RJ2006PTC147813', manthan, 'U36240MH2012PTC125756', 'U41667KA1994PTC104110', 'U98736TG2000PTC157129',
  ])
  expect(hits.slice(0, 5).every(h => h.kind === 'exact')).toBe(true)
  expect(hits[5].kind).toBe('partial')
  expect(search('Manthan Logistics', { state: 'Telangana', status: 'Active' })).toHaveLength(2)
})

test('current name precedes both former names, then partial results', () => {
  const hits = search('Harbourly Electricals Pvt Ltd')
  expect(hits.slice(0, 3).map(h => [h.field, h.kind])).toEqual([
    ['name', 'exact'], ['old_name', 'exact'], ['old_name', 'exact'],
  ])
  expect(hits[3].kind).toBe('partial')
  expect(ids('Aarohan Foods Pvt Ltd')).toEqual(expect.arrayContaining(['U86370TN2015PTC152471', 'U96869UP1985PTC178638']))
})

test('India and the legal form help distinguish variants', () => {
  expect(ids('Indrayani Textiles India Ltd')[0]).toBe('U95914UP2005PLC175487')
  expect(ids('Indrayani Textiles (India) Pvt.Ltd.')[0]).toBe('U88166TG2004PTC165212')
})

test.each(['Manthan Log', 'Logistics Manthan', 'ManthanLogistics'])('partial %s', q => {
  expect(ids(q)).toContain(manthan)
})
test.each(['Manthan Logistcs', 'Manhtan Logistics', 'Harbourly Electrcals'])('typo %s', q => {
  expect(search(q).find(h => h.company.company_number === manthan)?.kind).toBe('fuzzy')
})
test.each(['Private', 'Limited', 'Pvt. Ltd.', 'India Private Limited', 'Manthan Bananas Pvt Ltd',
  'zzzzzzzz Limited', '!!!', 'x'.repeat(10000)])('rejects noise %#', q => {
  expect(search(q)).toEqual([])
})

test('empty input browses all records with optional filters', () => {
  expect(search('  ')).toHaveLength(600)
  expect(search('', { status: 'Active' })).toHaveLength(339)
})

test('only meaningful terms can match and they must belong to the same name', () => {
  expect(ids('Manthan Electricals Pvt Ltd')).not.toContain(manthan)
  expect(ids('Manthan Manthan Limited')).toEqual([])
  expect(ids('Vasundhara Chemicals Pvt Ltd')).toHaveLength(5)
  expect(ids('Blue Peak Foods')).toContain(rows.find(r => r.name === 'Bluepeak Foods Private Limited')!.company_number)
})

test('duplicate identifiers fail explicitly', () => {
  expect(() => createSearch([rows[0], rows[0]])).toThrow(/duplicate company number/i)
})

test('one meaningful word and longer names also support partial and fuzzy queries', () => {
  const custom = createSearch([
    { ...rows[0], name: 'Chandika Limited' },
    { ...rows[1], name: 'Bluepeak Textile Trading Private Limited' },
  ])
  expect(custom('Chandkia')[0].kind).toBe('fuzzy')
  expect(custom('Trading Bluepeak Text')[0].kind).toBe('partial')
})

test('single-character typos in distinctive words retain the original company', () => {
  const queries = new Map<string, Set<string>>()
  for (const row of rows) {
    const [brand, industry] = row.name.split(' ')
    const typo = brand.slice(0, 2) + brand.slice(3) + ' ' + industry
    if (!queries.has(typo)) queries.set(typo, new Set(ids(typo)))
    expect(queries.get(typo)).toContain(row.company_number)
  }
})

test.each(['Manthan L0gistics', 'ManthanLogistcs', 'ManthanxLogistics',
  'Manthan Logistics Privte Limtied', 'Manthan Logistics (P) Ltd.',
  'Manthan Logistics P.V.T. L.T.D.', 'Manthan Logistics Pvt.Limted',
])('recovers %s without unrelated owners', q => {
  expect(ids(q).sort()).toEqual(ids('Manthan Logistics').sort())
})

test('a digit after U in a name is not a CIN prefix', () => {
  expect(ids('U0ayan Textiles').sort()).toEqual(ids('Udayan Textiles').sort())
  expect(ids('Udayan Textiles')).not.toHaveLength(0)
  expect(ids('U16488')).toContain(manthan)
})

test('one missing letter in a short term needs an exact companion in the same name', () => {
  const owners = ids('Quillon Agro').sort()
  expect(owners).toHaveLength(5)
  for (const q of ['Quillon Aro', 'Gro Quillon', 'Quillon Ago Ltd']) {
    expect(ids(q).sort()).toEqual(owners)
    expect(search(q).every(h => h.kind === 'fuzzy')).toBe(true)
  }
})

test.each(['Gro', 'Ago', 'Aro Limited', 'Quill Aro', 'Qullion Aro', 'Quillon Zoo',
  'Manthan 2024', 'Manthan Logistics Studios', 'P. Ltd.', 'Privte Limted',
  'ManthanLogstcs', '100686', 'U16488TG1997PTC100699',
])('keeps tight boundaries for %s', q => expect(ids(q)).toEqual([]))

test('joined alias with a typo still identifies the former name', () => {
  const hit = search('HarbourlyElectrcals').find(h => h.company.company_number === manthan)
  expect(hit).toMatchObject({ field: 'old_name', kind: 'fuzzy' })
})

test('a typo at the start of a CIN still gives only a suggestion', () => {
  for (const q of [manthan.slice(1), 'X' + manthan.slice(1), 'U1X488TG1997PTC100685']) {
    expect(search(q)).toEqual([{
      company: expect.objectContaining({company_number: manthan}),
      field: 'company_number', kind: 'suggestion',
    }])
  }
})

test('a joined typo can affect the first or last character', () => {
  for (const q of ['XanthanLogistics', 'ManthanLogisticz']) {
    expect(ids(q).sort()).toEqual(ids('Manthan Logistics').sort())
  }
})
