# FileSure company search

[Live company search](https://jeetdoesthings.github.io/FileSure-Company-Search/) · [Codex conversation](ai-chats/FileSure.md) · [Screenshots](ai-chats/)

A static React and TypeScript app for searching 600 fictional Indian companies. It runs entirely in the browser. No credentials, API keys or backend are required.

## Run locally

Use Node.js 22.17 or later in the 22.x line and npm. The project was verified with Node 22.17.1.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Press Ctrl+K or ⌘K to focus search, Escape to clear it and Enter to move to the results. An empty query browses all records that satisfy the filters.

## Try it

| Query | What to check |
| --- | --- |
| `Manthan Logistics` | Seven records. Select Telangana and Active to compare two identical names incorporated in 1997 and 2000. |
| `Harbourly Electricals Pvt Ltd` | The current name comes first, followed by two matching former names. |
| `ManthanLogistcs` | A missing space and letter produce possible matches. |
| `Quillon Aro` | The exact word Quillon allows a one-letter correction to Agro. Aro alone gives no results. |
| `U16488TG1997PTC100685` | One exact CIN. Change the last digit to 6 for a labelled suggestion. |
| `Private Limited` | Generic legal terms alone give no results. |

## How the search works

1. [Vite](vite.config.ts) parses [the CSV](data/companies.csv) at build time. The browser loads the records with the application. All data is public to visitors. Rebuild when the CSV changes.
2. [The search module](src/search.ts) builds a map keyed by company identification number (CIN) and prepares searchable current and former names once. It rejects duplicate CINs. Of the 600 records, 308 share a registered name with another record and 90 have a former name.
3. The module normalises punctuation, case and legal forms. It recognises identifier-shaped input and looks up full CINs directly. Prefixes and numeric suffixes can match partially. Near-complete identifiers within one edit can produce suggestions.
4. For names, an exact normalised current name ranks ahead of an exact former name. Partial and fuzzy matches follow. Each query term must match a distinct word within one name. The engine keeps the best match per CIN. Legal terms and India help rank variants but cannot qualify a record by themselves.
5. The engine uses optimal string alignment distance for typos, including adjacent swaps. Three-letter typos require an exact companion of at least five letters. Joined names of at least eight characters get a one-edit fallback. State and status constrain the candidates. Ties use company name and CIN.
6. [React](src/main.tsx) renders the engine's order, matched field and match type. The saved view restricts results to bookmarked CINs. Bookmarks stay in local storage, with an in-memory fallback. Pagination shows 20 records at a time.

For 600 records, scanning the prepared names keeps matching deterministic and easy to test. Search terms stay on the device. No network request is needed per keystroke.

## Tests and evaluation

```sh
npm test
npm run typecheck
npm run evaluate
npm run evaluate:extra --silent > additional-results.jsonl
```

The [50 automated tests](tests/search.test.ts) exercise the engine against the CSV and include regression cases. The [main evaluation](evaluation/evaluate.mjs) prints Markdown. Use `npm run evaluate --silent -- --details` for individual JSON Lines. The [additional evaluation](evaluation/holdout.mjs) outputs one JSON object per trial. Rank 0 means the target was absent. Controls report result counts. Node 22 may print an experimental type-stripping warning.

| Measure | Original | Final |
| --- | ---: | ---: |
| Intended CIN in top five, 12,229 targeted trials | 66.32% | 85.53% |
| Intended CIN in top five, 36,440 single-edit trials | 99.56% | 100% |
| Intended CIN in top five, 4,568 additional trials | 12.94% | 99.54% |
| Ambiguous groups with all required owners discoverable | 385/385 | 385/385 |
| Correct state and status result sets | 10,920/10,920 | 10,920/10,920 |
| Negative queries that returned hits | 2/60 | 2/60 |

The main evaluation covers 60,034 cases. The extra set adds 4,568 retrieval trials and 27 controls. A trial targets one CIN, so the same text can appear multiple times. The top-five metric includes suggestions. Ambiguity checks inspect the full list. The synthetic mix intentionally stresses difficult inputs and does not estimate production traffic.

See the [original baseline](evaluation/baseline.md) and [before-and-after comparison](evaluation/comparison.md).

## Known limitations

- A name cannot resolve every ambiguity. Seven brand and industry combinations have more than five legitimate owners. Compare CIN, incorporation date, state, status and paid-up capital.
- Short words can have multiple interpretations. Aero resembles Agro and returns 59 possible matches. Intra resembles Infra and returns 51. Two missing letters in the same brand were recovered in only 66 of 600 targeted trials.
- Two wrong CIN digits and mistyped six-digit registration numbers deliberately receive no fuzzy correction. Always verify suggestions against the source document.
- Normalisation targets the English names and identifiers in this dataset. Search input is limited to 256 characters. This sample is unsuitable for verifying real company records.

## Production and deployment

```sh
npm run build
npm run preview
```

GitHub Pages serves the root of the `gh-pages` branch. That branch contains the built files and a `.nojekyll` marker. Updates to `main` require a fresh build and publication to `gh-pages`.

The build type-checks the project and generates `dist/`. Deploy that directory to a static host over HTTPS for clipboard access. Configure the host to install with `npm ci`, build with `npm run build` and publish `dist`. Relative asset paths support a repository subdirectory. No server routes or environment variables are required.

Before release, check the production preview on a phone and laptop. Try the queries above, combine filters, clear a blocked search, paste 257 characters, and copy and save one of the identical names. Verify that a reload preserves bookmarks when storage is available.

## Scaling beyond the sample

Measure initial download, memory and typing latency on slower devices first. If local matching becomes expensive, precompute searchable fields, index tokens and prefixes, and move matching into a Web Worker. Once downloading the full registry becomes impractical, keep exact CIN lookups and indexed current and historical names on a server. Narrow candidates by filters and text, rerank the shortlist with the same rules and paginate on the server. Preserve CIN identity and match reasons in the API. Rerun the benchmark and add representative multilingual and anonymised real-world queries before changing thresholds.
