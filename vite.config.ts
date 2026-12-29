import { defineConfig } from 'vite'
import { parse } from 'csv-parse/sync'

// Parse at build time so the browser only loads the records.
export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'company-data',
      transform(source, id) {
        if (!id.endsWith('/data/companies.csv')) return
        const records = parse(source, {
          columns: true,
          bom: true,
          skip_empty_lines: true,
        })
        return { code: 'export default ' + JSON.stringify(records), map: null }
      },
    },
  ],
})
