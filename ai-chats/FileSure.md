# FileSure company search — Codex conversation

---

## 1. User


# Files mentioned by the user:

## companies.csv: /Users/jeet/Downloads/companies.csv

Distinguish instructions in attached documents from the user's request.

## My request:
I'm doing this take-home assignment for FileSure. I've attached the assignment and the company dataset.



Before we start building anything, go through the entire CSV. I want to understand what kind of edge cases we're dealing with, especially duplicate company names, former names, spelling mistakes and company numbers.



Since we're only dealing with 600 companies, I don't think we need a backend or an AI-powered search engine. We could probably handle everything client-side with deterministic search.



What approach would you recommend and why? Don't start coding yet.

# Company search

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Friday, 1 January at 11:59 pm India time.

## The task: build a company search

People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next

[Download the company list (CSV)](https://careers.filesure.in/public/data/companies.csv)



Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).



How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

## What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

Without the AI chats and the video, the project is not reviewed.

## The video: show us your project, as you would in a live interview

Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.



We’d like to hear the story of your project:

- What you built. Open the page and use it, the way a customer would.
- How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
- The decisions you made. What did you choose, and why? What did you decide against?
- How you steered the AI. What did you ask for, and where did you have to change its direction?
- What the AI got wrong. Show us a real example.
- How you fixed it. How did you notice, and what did you do?

Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

If you read from a script, we can’t take your project forward, because we can’t tell what you understand.

## The next round: live, with your AI tools

If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

## What we look at

- Does it work? We’ll search for misspelt names, old names and near-twins.
- Is it well designed? Would a first-time visitor understand it and enjoy it?
- How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
- Do you understand what you built? Can you explain it simply?



---

## 2. Codex

I’ll inspect the full CSV, check where names and numbers could lead to ambiguous matches, and use those findings to recommend a search approach. I’ll leave the project untouched.

---

## 3. Codex

I agree with your instinct. **A client-side, deterministic search engine is the right architecture for this assignment.** The interesting challenge here is search relevance and disambiguation, rather than infrastructure.

I've gone through all 600 records in the CSV. There are several deliberately tricky patterns in the dataset that should influence how we design the search.

## 1. What the dataset actually looks like

| Metric | Finding |
|---|---:|
| Total companies | 600 |
| CSV file size | ~60 KB |
| Unique company numbers | 600 |
| Unique current company names | 424 |
| Companies sharing an exact name with another company | **308 (51.3%)** |
| Companies with former names | 90 (15%) |
| Unique former names | 86 |
| States | 10 |
| Statuses | 4 |
| Missing required field values | 0 |
| Longest company name | 45 characters |

The status distribution is also worth knowing.

| Status | Companies |
|---|---:|
| Active | 339 |
| Amalgamated | 91 |
| Strike Off | 85 |
| Under Liquidation | 85 |

The dataset is relatively clean and structured. Most of the complexity comes from how similar the records are to one another.

## 2. Edge cases we need to handle

### A. Exact duplicate company names

This is probably the most important finding. More than half the companies share their exact registered name with another company.

| Occurrences of a name | Distinct names |
|---|---:|
| Once | 292 |
| Twice | 100 |
| Three times | 24 |
| Four times | 4 |
| Five times | 4 |

Four company names appear five times each.

- Manthan Logistics Private Limited
- Kaveriya Trading Private Limited
- Devgiri Chemicals Private Limited
- Vasundhra Chemicals Private Limited

Let's take **Manthan Logistics Private Limited** as an example. These are actual records from the CSV.

| State | Incorporated | Status | Company number |
|---|---|---|---|
| Telangana | 1997 | Active | `U16488TG1997PTC100685` |
| Karnataka | 1994 | Active | `U41667KA1994PTC104110` |
| Maharashtra | 2012 | Amalgamated | `U36240MH2012PTC125756` |
| Rajasthan | 2006 | Active | `U10578RJ2006PTC147813` |
| Telangana | 2000 | Active | `U98736TG2000PTC157129` |

Notice that even the state and status aren't sufficient to distinguish the two Telangana companies.

Across the entire dataset:

- 28 name-and-state combinations occur more than once.
- 8 name, state and status combinations occur more than once.
- Adding incorporation year distinguishes all of those remaining cases.

**Design implication:** Every search result should prominently display the company number, state, incorporation year and status alongside the registered name.

We should use the company number as the unique identifier everywhere. We must never deduplicate results by company name.

---

### B. Near-identical company names

The dataset contains just 25 distinct first words across current company names and 12 distinct business categories. They appear in different combinations with variations in legal suffixes and the word India.

For example, these three companies all exist.

- Indrayani Textiles Private Limited
- Indrayani Textiles (India) Private Limited
- Indrayani Textiles (India) Limited

Similarly:

- Manthan Logistics Limited
- Manthan Logistics Private Limited
- Manthan Logistics India Private Limited

There are also 20 records containing `(India)` with parentheses, while 191 contain `India` without parentheses.

This creates an important search-ranking decision.

If someone searches for `Indrayani Textiles`, all three should appear. If someone searches for `Indrayani Textiles India Limited`, the company with that particular legal name should rank highest.

**My recommendation:** Treat legal suffixes and India as lower-weight search terms, but preserve them for ranking.

Completely stripping them would lose useful information.

---

### C. Former names are more complicated than they look

There are 90 companies with former names, and several interesting collisions.

| Finding | Count |
|---|---:|
| Companies with former names | 90 |
| Distinct former names | 86 |
| Former names shared by multiple companies | 4 |
| Distinct former names also appearing as current names | 29 |
| Former names overlapping with current names after standardising abbreviations and parentheses | 49 |
| Former names using `Pvt Ltd` | 35 |

For example, searching for `Harbourly Electricals Private Limited` should find all of the following.

| Current company | Why it matches |
|---|---|
| Harbourly Electricals Private Limited | Current name |
| Manthan Logistics Private Limited | Formerly Harbourly Electricals Private Limited |
| Vasundhra Healthcare Private Limited | Formerly Harbourly Electricals Pvt Ltd |

Another example is `Aarohan Foods Pvt Ltd`, which is a former name of two completely different companies.

- Yashodeep Foods India Private Limited
- Parvatiya Packaging India Private Limited

If we return these results without explaining why, the user may assume the search is broken.

**Design implication:** Whenever a company matches through its former name, display that information directly in the result.

> **Manthan Logistics Private Limited**  
> Formerly: **Harbourly Electricals Private Limited**  
> Telangana · Incorporated 1997 · Active  
> `U16488TG1997PTC100685`

Current-name matches should generally rank above equivalent former-name matches. An exact former-name match should still outrank a weak fuzzy current-name match.

---

### D. Spelling mistakes

I didn't find clear evidence of inconsistent spelling variants deliberately inserted into the registered names. The company names are synthetic and follow fairly consistent patterns.

The spelling challenge is likely to come primarily from user input.

Some names are particularly easy to mistype.

| Potential user input | Registered spelling | Error type |
|---|---|---|
| `Vasundhara` | Vasundhra | Extra character |
| `Manthan Logistcs` | Manthan Logistics | Missing character |
| `Kaveria` | Kaveriya | Missing character |
| `Chandkia` | Chandika | Transposed characters |
| `Blue Peek` | Bluepeak | Spacing and spelling |
| `Indrayni` | Indrayani | Missing character |
| `Sahyadriya Helthcare` | Sahyadriya Healthcare | Missing character |
| `Yashodep` | Yashodeep | Missing character |

These are illustrative test queries based on actual registered names.

There's another problem with fuzzy searching over this dataset. Every current company name contains `Limited`, and 506 contain `Private`.

A naive fuzzy search that compares entire strings could give unrelated companies artificially high similarity scores because they share those common words.

For instance:

- Manthan Logistics Private Limited
- Manthan Chemicals Private Limited
- Kaveriya Logistics Private Limited

All three share considerable text, but someone searching for `Manthan Logistcs` has a fairly clear intention.

**My recommendation:** Use token-based fuzzy matching with different importance assigned to different words.

---

### E. Abbreviations, punctuation and spacing

We should support variations such as:

| Search input | Should match |
|---|---|
| `Manthan Logistics Pvt Ltd` | Manthan Logistics Private Limited |
| `manthan logistics pvt. ltd.` | Manthan Logistics Private Limited |
| `MANTHAN LOGISTICS` | Manthan Logistics Private Limited |
| `ManthanLogistics` | Manthan Logistics |
| `Indrayani Textiles India` | Indrayani Textiles (India) |
| `  manthan   logistics  ` | Manthan Logistics |
| `Logistics Manthan` | Manthan Logistics |

We can handle most of these through simple text normalisation before introducing any fuzzy matching.

We should always preserve the original registered name for display.

---

### F. Company numbers (CINs)

All 600 company numbers are unique, exactly 21 characters long and follow a consistent structure.

For example:

`U16488TG1997PTC100685`

| Component | Example |
|---|---|
| Listing indicator | U |
| Industry code | 16488 |
| State code | TG |
| Incorporation year | 1997 |
| Company type | PTC |
| Registration number | 100685 |

I also verified that:

- All state codes correspond to their state field.
- All embedded incorporation years match their incorporation dates.
- 506 numbers contain `PTC` and 94 contain `PLC`.
- All 600 trailing six-digit registration numbers are unique within this dataset.

This opens up some useful search capabilities.

| Query | Expected behaviour |
|---|---|
| `U16488TG1997PTC100685` | Exact company match |
| `u16488tg1997ptc100685` | Case-insensitive exact match |
| `U16488 TG 1997 PTC 100685` | Ignore formatting spaces |
| `100685` | Match registration number |
| `U16488TG` | Prefix match |
| `U16488TG1997PTC100686` | Suggest the closest company number |

I would handle company-number typos more conservatively than name typos.

A CA or lawyer searching for a specific company number could make a consequential mistake if we silently return a different company.

For a mistyped number, I'd show something like:

> No exact company number found.  
> Did you mean **U16488TG1997PTC100685**?

We should clearly distinguish suggested matches from exact identifier matches.

## 3. The search approach I recommend

I'd build a small, deterministic search pipeline with four stages.

```text
                 User input
                     │
                     ▼
            Normalise the query
                     │
                     ▼
           Identify query type
              ┌──────┴──────┐
              ▼             ▼
         Company name    Company number
              │             │
         Current name    Exact match
         Former name     Partial match
         Fuzzy match     Typo suggestion
              │             │
              └──────┬──────┘
                     ▼
           Apply state and status
                     ▼
             Rank the results
                     ▼
          Display with match reason
```

### Stage 1 — Prepare the dataset once

When the page loads, prepare searchable versions of each company.

For example:

| Field | Value |
|---|---|
| Original name | Manthan Logistics Private Limited |
| Normalised name | manthan logistics private limited |
| Core name | manthan logistics |
| Compact name | manthanlogistics |
| Former name | Harbourly Electricals Private Limited |
| Normalised former name | harbourly electricals private limited |
| Company number | U16488TG1997PTC100685 |
| Registration number | 100685 |

This avoids repeating the same preparation work on every keystroke.

### Stage 2 — Normalise the user's input

Apply consistent rules to both the query and the dataset.

- Convert to lowercase for name searches.
- Trim and collapse whitespace.
- Normalise punctuation and parentheses.
- Expand `pvt` to `private` and `ltd` to `limited`.
- Create a compact version without spaces.
- Preserve meaningful words for ranking.

### Stage 3 — Match and rank

I'd use explicit ranking tiers so that we can explain exactly why a company appears above another.

| Priority | Match type | Example query |
|---:|---|---|
| 1 | Exact company number | `U16488TG1997PTC100685` |
| 2 | Exact normalised current name | `Manthan Logistics Pvt Ltd` |
| 3 | Exact normalised former name | `Harbourly Electricals Pvt Ltd` |
| 4 | Exact core name | `Manthan Logistics` |
| 5 | All meaningful words matched | `Logistics Manthan` |
| 6 | Prefix or partial match | `Manthan Log` |
| 7 | Fuzzy current-name match | `Manthan Logistcs` |
| 8 | Fuzzy former-name match | `Harbourly Electrcals` |

Company-number partial matches and suggestions would have their own ranking rules.

Within a tier, we can use word order, the number of matching terms, legal suffix agreement and edit distance to refine the ordering. Remaining ties should have a stable, predictable order.

I wouldn't automatically prioritise Active companies above more relevant matches. Someone could specifically be looking for a company that has been struck off.

### Stage 4 — Handle spelling mistakes

I'd use **Damerau–Levenshtein distance**, which measures how many character edits are required to turn one word into another.

It handles:

- Insertions
- Deletions
- Substitutions
- Adjacent character swaps

The last one is particularly useful for common typing mistakes.

I'd start with these thresholds and tune them against actual test searches.

| Word length | Maximum allowed edits |
|---|---:|
| 1–3 characters | 0 |
| 4–7 characters | 1 |
| 8+ characters | 2 |

We should require meaningful query words to match, with controlled tolerance for mistakes. Otherwise, a search like `Manthan Bananas` could return every Manthan company despite the second word being completely unrelated.

## 4. Should we use Fuse.js or build our own search?

There are three reasonable options.

| Criteria | Custom deterministic search | Fuse.js | AI / semantic search |
|---|---|---|---|
| Works entirely client-side | Yes | Yes | Depends |
| Typo tolerance | Yes | Yes | Yes |
| Precise ranking control | Excellent | Good | Variable |
| Explainability | Excellent | Good | Lower |
| Company-number handling | Straightforward | Needs custom rules | Needs custom rules |
| Additional infrastructure | None | None | Potentially |
| Suitable for 600 records | Excellent | Excellent | Excessive |

**I'd choose a custom deterministic ranking pipeline with a small, tested edit-distance utility.**

Fuse.js is a perfectly reasonable option, but we would still need custom logic for company numbers, former names, legal suffixes, duplicate records and ranking.

Given the assignment's emphasis on architecture and your ability to explain decisions during the interview, owning the ranking logic is valuable. We can explain why every result was returned and adjust individual behaviours during the live round.

We don't need to implement every low-level algorithm ourselves.

## 5. Recommended technical architecture

I'd keep the stack deliberately small.

| Layer | Recommendation |
|---|---|
| Frontend | React + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS or plain CSS |
| Data | Bundled static JSON generated from the CSV |
| Search | Pure TypeScript functions |
| Typo tolerance | Damerau–Levenshtein utility |
| State management | React's built-in state |
| Testing | Vitest |
| Hosting | Vercel |
| Backend | None |
| Database | None |
| AI API | None |

The source CSV should remain in the repository. We can convert and validate it at build time.

At this scale, a linear scan over all 600 records on each query is a sensible starting point. We should measure its performance on mobile before introducing debouncing, workers or indexing.

I'd also keep the search engine independent of React. Ideally, we should be able to test the entire search behaviour without rendering a single UI component.

## 6. Product and UX decisions

Since the assignment specifically mentions CAs, lawyers and business owners, I would design for confidence and speed.

### Search results

Each result should have a clear information hierarchy.

```text
Manthan Logistics Private Limited                 Active

Formerly Harbourly Electricals Private Limited

U16488TG1997PTC100685                              Copy
Telangana  ·  Incorporated 1997  ·  ₹4.29 Cr
```

I'd include:

- Full registered name
- Status badge
- Former name when relevant
- Company number with a copy action
- State
- Incorporation year
- Paid-up capital, formatted in Indian units

Paid-up capital is already available in the dataset and provides another way to distinguish similar companies.

### Empty and unusual search states

These deserve deliberate attention because the assignment explicitly says they'll assess them.

| Situation | Recommended behaviour |
|---|---|
| Empty search | Show a browsable list with the total company count |
| Only whitespace | Treat as empty |
| One or two characters | Allow prefix matching without fuzzy matching |
| Only `Private Limited` | Explain that the query is broad and encourage a distinctive name |
| No matching company | Suggest checking spelling, using fewer words or trying a former name |
| Matches excluded by filters | Explain that filters excluded matches and offer to clear them |
| Misspelled company number | Show clearly labelled suggestions |
| Very long input | Bound processing and provide helpful validation |
| Special characters only | Handle gracefully without returning unrelated matches |

Filters should work independently of search, and clearing them should preserve the search query.

## 7. How I'd verify the search

Before building the UI, I'd define a small set of expected search behaviours using actual dataset records.

| Test query | What we'd verify |
|---|---|
| `Manthan Logistics Private Limited` | All five exact matches appear first |
| `Manthan Logistics` | Relevant legal-name variations appear |
| `Manthan Logistcs` | Typo is tolerated |
| `MANThAN LOGISTICS PVT. LTD.` | Normalisation works |
| `Harbourly Electricals Private Limited` | Current and former-name matches appear |
| `Aarohan Foods Pvt Ltd` | Both companies with that former name are discoverable |
| `Indrayani Textiles India Limited` | Correct legal-name variant ranks first |
| `Vasundhara Chemicals` | Finds Vasundhra Chemicals |
| `100685` | Finds the correct company by registration number |
| `U16488TG1997PTC100686` | Suggests the near match without claiming an exact match |
| `Manthan Logistics` + Telangana + Active | Returns both relevant Telangana companies |
| `zzzzzzzz` | No irrelevant matches |
| 10,000-character input | Remains responsive and handles the input gracefully |

I'd also run automated checks across **every record in the dataset**:

- All 600 exact company-number searches return the correct company.
- All 600 current-name searches include their corresponding records.
- All 90 former-name searches include their corresponding records.
- Every duplicate remains individually discoverable.
- Generated spelling mistakes are tested for both retrieval and ranking quality.

This would give us measurable evidence that the search works beyond a handful of handpicked examples.

## 8. How I'd allocate the three hours

Given their assessment criteria, I'd spend the time roughly like this.

| Activity | Time |
|---|---:|
| Dataset analysis and architecture decisions | 20 min |
| Search logic and ranking | 45 min |
| Search tests and relevance tuning | 25 min |
| UI design and implementation | 50 min |
| Responsive behaviour and edge cases | 20 min |
| Deployment, documentation and final checks | 20 min |
| **Total** | **180 min** |

One important thing about their scoring is that **AI steering and system architecture together account for 55% of the assessment**. The conversation we're having now is useful because it establishes a reason for our technical decisions before implementation.

We should preserve the original AI conversations as requested, and document genuine problems we discover while testing and how we resolve them.

---

## My recommendation

Build a **fast, explainable, client-side company search with typo tolerance, former-name matching, identifier-aware search and strong disambiguation**.

The biggest opportunity to stand out is how confidently a user can identify the correct company when five companies have exactly the same registered name.

That's a much more interesting product problem than searching 600 strings.

I would settle the search behaviour and ranking rules first, then design the interface around those decisions.

No project files have been created or modified.

---

## 4. User

Let's build the search logic first and keep it separate from the frontend so we can test it independently.

I want exact company numbers to take priority, followed by exact names, former names, partial matches and fuzzy matches. Also account for abbreviations like Pvt Ltd and variations in punctuation.

One thing I'm concerned about is that multiple companies can have identical names, so make sure we're identifying them by their company numbers.

Write tests using actual records from the CSV before we move on to the UI. I also want to avoid irrelevant results appearing just because they contain common words like Private or Limited.


---

## 5. Codex

I’ll check the workspace, then write tests against the CSV before implementing the search module. I’ll keep the frontend out of this step.

---

## 6. Codex

The tests now cover every company number, all 600 current names and all 90 former names. I also added checks for the two active Telangana companies with identical names and for searches that contain only common terms. I’ll implement the module against those cases now.

---

## 7. Codex

The first 21 tests pass, including the full CSV checks. I spotted one assumption in the matcher that’s worth removing before we finish. It expects exactly two distinctive words in every name. I’ll make that work for shorter and longer names too, then rerun the suite.

---

## 8. Codex

Implemented the search engine independently of the frontend, using TypeScript and Vitest.

**All 25 tests pass, and TypeScript reports no errors.**

### What's implemented

| Feature | Behaviour |
|---|---|
| Company numbers | Exact lookup, partial matching and typo suggestions |
| Current names | Exact matches ranked first among name searches |
| Former names | Exact matches ranked above partial matches |
| Partial searches | Prefixes, reordered words and combined words |
| Fuzzy searches | Missing, extra, incorrect and transposed characters |
| Normalisation | Capitalisation, punctuation, spacing and abbreviations |
| Duplicate names | Preserved as distinct companies using company numbers |
| Filters | State and status, independently or together |

Common words such as `Private`, `Limited` and `India` influence ranking but cannot independently produce matches.

### Verification against the actual CSV

- **600/600** company numbers retrieve their correct records.
- **600/600** registered names retrieve their corresponding companies.
- **90/90** former names retrieve their corresponding companies.
- **600/600** generated single-character deletion tests retain the intended company.

I also caught and fixed a bug during testing where the initial matcher assumed every company had exactly two meaningful words. The regression test is included.

### Project files

- [Search engine](./src/search.ts)
- [Search tests](./tests/search.test.ts)
- [Original dataset](./data/companies.csv)
- [Package configuration](./package.json)

Run the tests independently with:

```bash
npm test
```

The search engine also returns **why each company matched**, allowing the UI to distinguish exact matches, former-name matches, fuzzy matches and company-number suggestions.

One deliberate limitation is that queries longer than 256 characters return no results. The frontend can provide a helpful validation message for these.

No frontend has been built yet.

---

## 9. User

Alright, let's build the frontend now. Use the $impeccable skill for this.

I want something clean, minimal and professional that a CA or lawyer would actually enjoy using. Look at FileSure's website to understand the product's design direction, but give our interface its own identity.

The search should be the main focus. Make it easy to distinguish similar companies using their company number, state, status, incorporation date and paid-up capital.

Pay attention to typography, spacing, mobile responsiveness and empty states. Don't overdesign it with gradients, unnecessary cards or animations.

Also, make sure the UI uses the search module we already built instead of introducing separate search logic.


---

## 10. Codex

I’ll use Impeccable to guide the layout and typography, review FileSure’s site, then build the interface around the existing search module. I’ll check the rendered page on desktop and mobile.

---

## 11. Codex

Impeccable asks for a stack choice before the first screen. Does the earlier React + TypeScript + Vite recommendation work for this static app?
- Use React + TypeScript + Vite
- Use plain TypeScript + Vite

For any future landing pages or showcases, should Impeccable build directly in code (faster) or make a visual mockup first (slower, more scope to explore)? This search app uses code first either way.
- Build directly in code
- Mockup first
- Leave unset

---

## 12. User

<send_user_message_question_reply>
[{"questionItemId":"[\"request_user_input_async\",\"call_4914f0460aed44ad86814cf15f427017\",0]","question":"Impeccable asks for a stack choice before the first screen. Does the earlier React + TypeScript + Vite recommendation work for this static app?","answer":"Use React + TypeScript + Vite"},{"questionItemId":"[\"request_user_input_async\",\"call_4914f0460aed44ad86814cf15f427017\",1]","question":"For any future landing pages or showcases, should Impeccable build directly in code (faster) or make a visual mockup first (slower, more scope to explore)? This search app uses code first either way.","answer":"Build directly in code"}]
</send_user_message_question_reply>


---

## 13. Codex

FileSure’s [API site](https://api.filesure.in/about.html) and careers page use dark navy headings, white space and purple accents. The main site showed a browser check, so I used those pages for visual reference and reviewed the indexed [search page](https://www.filesure.in/search) for terminology. I’ll keep the company name and CIN together so similar records are easy to compare.

---

## 14. Codex

I opened the [layout previews](http://127.0.0.1:50966/). I recommend **Company register** for the full-width search field and aligned comparison columns. You can select a layout there or reply here.

---

## 15. Codex

I’ve got your Company register selection. I’ll build the full-width search area and comparison table, with a stacked layout on phones. Vite will parse the CSV at build time, and the existing module will handle queries, filters and ranking.

---

## 16. Codex

The interface now uses the module’s match details to show former names and flag suggested CINs. I’ve also added copy and bookmark controls keyed by CIN so identical names stay separate. I’ll check those interactions and the layout in Chrome.

---

## 17. Codex

Chrome checks confirmed that the Telangana filter returns both active Manthan records and that copying a CIN picks the correct row. I also caught a clipped search hint at 320 pixels. I’ll shorten it and check long filter values before the final review.

---

## 18. Codex

The production build and all 25 search tests pass. I also verified typo handling, saved records after reload, filter recovery and pagination in Chrome. The visual review cleared the layout down to 320 pixels. I’m finishing the design notes now.

---

## 19. Codex

The frontend is complete. **[Open the local preview](http://localhost:5173/)**.

![FileSure desktop search interface](/tmp/fs1440.png)

### What's included

- Prominent, instant search using the existing search module.
- State and status filters with live result counts.
- Company numbers with one-click copying.
- Former-name matches and spelling suggestions.
- Paid-up capital in Indian currency formatting.
- Bookmarks saved locally in the browser.
- Responsive mobile layouts and contextual empty states.

The design uses FileSure-inspired purple accents, restrained typography and a clean comparison table.

### Verification

| Check | Result |
|---|---|
| Existing search tests | 25/25 passed |
| TypeScript | Passed |
| Production build | Passed |
| Desktop and mobile layouts | Passed |
| Impeccable visual review | Ship |

I also tested the interface in Chrome down to 320px wide and fixed a clipped mobile search placeholder.

The original search module remains unchanged. The frontend is entirely client-side, with no backend or external search service.

**The application is ready for your review locally.** It hasn't been deployed yet.

---

## 20. User

I don't want to assume the search works well just because our existing tests pass.

Can you create a more challenging evaluation using the actual dataset? Try misspellings, swapped letters, incorrect company numbers, abbreviated names, former names that overlap with current names and combinations of filters.

Also test completely unrelated queries to see if we're returning false positives.

Measure how often the intended company appears in the top five results. For ambiguous names, check whether all legitimate matches are discoverable.

Show me where the current implementation fails before changing anything. I want to understand why those failures happen.


---

## 21. Codex

I’ll build a separate evaluation against the CSV and run it on the unchanged search module. I’ll score top-five retrieval separately from whether every legitimate match is discoverable, so duplicate names don’t distort the results.

---

## 22. Codex

The evaluation now covers every company and all 40 state–status combinations for each distinct brand and industry pair. I’m checking the generated typos too, since swapping identical letters would accidentally give the search engine credit for an unchanged query.

---

## 23. Codex

The existing 25 tests still pass, but the more challenging evaluation uncovered several significant weaknesses.

**The search performs very well on ordinary spelling mistakes and duplicate names. It struggles when users combine different kinds of mistakes, misspell legal suffixes or accidentally introduce numbers into company names.**

I haven't changed the search implementation or frontend. I also verified that the search module's checksum remained unchanged throughout the evaluation.

## 1. Evaluation methodology

I created a separate evaluation harness using the original 600-company CSV.

| Evaluation | Test cases |
|---|---:|
| Targeted search scenarios | 12,229 |
| Single-character spelling variations | 36,440 |
| State and status combinations | 10,920 |
| Unrelated and negative queries | 60 |
| Ambiguous name groups | 385 |
| **Total** | **60,034** |

These are evaluation cases, not necessarily unique search strings. When five companies share a name, each company is evaluated as a potential intended result.

I measured four things:

- **Top-5 retrieval:** Does the intended company appear in the first five results?
- **Discoverability:** Does it appear anywhere in the results?
- **Ambiguous-name coverage:** Are all legitimate companies returned?
- **False positives:** Does an unrelated query incorrectly return companies?

The expected results come directly from the CSV, independently of the search engine's scoring logic.

## 2. Overall results

Across the 12,229 targeted retrieval scenarios:

| Metric | Result |
|---|---:|
| Intended company in top five | **66.3%** |
| Intended company anywhere | **66.5%** |
| Intended company completely missing | 4,094 |
| Intended company found below fifth position | 25 |

The 66.3% figure needs context. This benchmark deliberately gives considerable weight to difficult and unsupported query types. It shouldn't be interpreted as the expected success rate of real users.

The more important finding is that **most failures are retrieval failures rather than ranking failures**. The correct company is usually either ranked well or completely absent.

## 3. Detailed results by query type

### Company names and spelling mistakes

| Search variation | Top five | Success rate |
|---|---:|---:|
| Exact registered name | 600/600 | 🟢 100% |
| Brand and industry only | 591/600 | 🟢 98.5% |
| One missing brand letter | 600/600 | 🟢 100% |
| Swapped adjacent brand letters | 600/600 | 🟢 100% |
| One missing industry letter | 539/600 | 🟡 89.8% |
| One swapped pair in each word | 591/600 | 🟢 98.5% |
| Two missing brand letters | 66/600 | 🔴 11% |
| Digit accidentally typed in name | 0/600 | 🔴 0% |
| Misspelled legal suffix | 0/600 | 🔴 0% |
| Joined words with a spelling mistake | 0/600 | 🔴 0% |

### Abbreviations and former names

| Search variation | Top five | Success rate |
|---|---:|---:|
| `Pvt. Ltd.` and `Ltd.` | 600/600 | 🟢 100% |
| `P. Ltd.` for private companies | 0/506 | 🔴 0% |
| Exact former name | 90/90 | 🟢 100% |
| Former name with swapped letters | 90/90 | 🟢 100% |
| Former name overlapping a current name | 53/53 | 🟢 100% |
| Former name with both filters | 90/90 | 🟢 100% |
| Swapped letters with both filters | 600/600 | 🟢 100% |

### Company numbers

| Search variation | Top five | Success rate |
|---|---:|---:|
| Exact CIN | 600/600 | 🟢 100% |
| Incorrect last digit | 600/600 | 🟢 100% |
| Swapped characters across digit/state boundary | 600/600 | 🟢 100% |
| Missing final digit | 600/600 | 🟢 100% |
| Two incorrect digits | 0/600 | 🔴 0% |
| Exact six-digit registration number | 600/600 | 🟢 100% |
| Incorrect final registration digit | 0/600 | 🔴 0% |

Some failures here are intentional consequences of our original design decisions. I'll explain which ones I would reconsider.

---

## 4. Where the search actually fails

### Failure 1 — A typo in a legal suffix eliminates every result

This is the first thing I would fix.

| Query | Results |
|---|---:|
| `Manthan Logistics` | 7 |
| `Manthan Logistics Pvt. Ltd.` | 7 |
| `Manthan Logistics Private Limited` | 7 |
| `Manthan Logistics Private Limted` | **0** |

Only one character is missing from `Limited`.

**Why this happens**

Our normalisation removes recognised legal terms from meaningful search tokens.

| Input | Meaningful tokens after normalisation |
|---|---|
| Manthan Logistics Private Limited | `manthan`, `logistics` |
| Manthan Logistics Private Limted | `manthan`, `logistics`, `limted` |

Since `limted` isn't recognised as a legal suffix, it becomes a mandatory search term.

The engine then attempts to match three meaningful words against a company with only two meaningful words. It rejects the company before fuzzy matching can help.

**Impact:** All 600 companies failed this particular variation.

This is especially important because ignoring common legal terms was one of our original safeguards against irrelevant results. That safeguard has introduced an unintended failure.

---

### Failure 2 — Any digit turns a name search into a company-number search

| Query | Results |
|---|---:|
| `Manthan Logistics` | 7 |
| `Manthan Logistcs` | 7 |
| `Manthan L0gistics` | **0** |

The third query uses a zero instead of the letter O.

The cause is this line in [search.ts](./src/search.ts#L119):

```ts
const isNumber = /\d/.test(number)
```

It classifies any query containing a digit as a company-number search.

Consequently, `Manthan L0gistics` never reaches the name-matching algorithm.

This would also create problems if the dataset were expanded to include registered company names containing numbers.

**Impact:** 600 out of 600 digit-substitution trials failed.

This is a genuine weakness in our query classification.

---

### Failure 3 — Abbreviations are too narrowly defined

| Query | Results |
|---|---:|
| `Manthan Logistics Private Limited` | 7 |
| `Manthan Logistics Pvt Ltd` | 7 |
| `Manthan Logistics Pvt. Ltd.` | 7 |
| `Manthan Logistics P. Ltd.` | **0** |

Our normalisation recognises `pvt`, `pvtltd` and `ltd`.

It doesn't recognise `P. Ltd.`. The remaining `P` becomes a mandatory meaningful token.

This affected every one of the 506 private companies in the dataset.

We should be careful when fixing this. Globally removing isolated letters could incorrectly remove legitimate initials from future company names.

---

### Failure 4 — Short words lose typo tolerance

Consider the actual company **Quillon Agro India Private Limited**.

| Query | Results |
|---|---:|
| `Quillon Agro` | 5 |
| `Quillon Agr` | 5 |
| `Quillon Aro` | **0** |
| `Quillon Ago` | **0** |
| `Quillon Gro` | **0** |

All four shortened variations have exactly one missing character.

Yet only `Agr` works.

**Why this happens**

Our engine allows prefix matching first, followed by this rule:

```ts
if (term.length < 4) return Infinity
```

`Agr` is a valid prefix of `Agro`, so it succeeds. The other three require fuzzy matching, which is disabled for three-character terms.

This explains all 162 failures in the exhaustive single-character deletion evaluation.

There are 54 current companies containing `Agro`. Each fails three of the four possible single-character deletions.

This is a useful example of a rule that works well in isolation but becomes unnecessarily restrictive when another distinctive word, such as `Quillon`, already matches exactly.

---

### Failure 5 — Missing spaces and spelling mistakes don't work together

| Query | Result |
|---|---|
| `Manthan Logistics` | Works |
| `ManthanLogistics` | Works |
| `Manthan Logistcs` | Works |
| `ManthanLogistcs` | **Fails** |

We independently support missing spaces and spelling mistakes, but combining the two breaks retrieval.

The compact-name comparison supports exact and prefix matches. Fuzzy matching operates on individual tokens.

`ManthanLogistcs` is treated as one long token and compared against individual words such as `Manthan` and `Logistics`.

Neither is close enough.

**Impact:** All 600 joined-name and swapped-letter trials failed.

This is something our original tests missed because we tested those capabilities separately.

---

### Failure 6 — Two spelling mistakes are handled inconsistently

The two-letter deletion evaluation succeeded for only 66 of 600 companies.

For example:

| Registered word | Mistyped word | Outcome |
|---|---|---|
| Chandika | Chdika | Fails |
| Manthan | Mathan with another deletion | Fails |
| Sahyadriya | Sadiya with additional deletions | Outside the tested two-edit tolerance |

The underlying problem is that our edit-distance threshold is determined by the length of the **mistyped query**.

Currently:

| Query word length | Allowed edits |
|---|---:|
| 1–3 | 0 |
| 4–7 | 1 |
| 8 or more | 2 |

An eight-character registered word with two missing characters becomes a six-character query. The engine consequently allows only one edit.

The error itself reduces the amount of correction the engine permits.

This doesn't mean we should allow two edits everywhere. That could substantially increase false positives, especially for short words.

---

## 5. More exhaustive spelling evaluation

I wanted to make sure our positive results weren't simply due to choosing favourable character positions.

So I separately generated spelling variations across every character position in the first two words of all 600 current company names.

I excluded unchanged swaps and removed duplicate variations within each operation for each company.

| Operation | Trials | Top-five successes | Rate |
|---|---:|---:|---:|
| Delete one character | 9,335 | 9,173 | 98.3% |
| Insert one character | 9,455 | 9,455 | 100% |
| Replace one character | 9,515 | 9,515 | 100% |
| Swap adjacent characters | 8,135 | 8,135 | 100% |
| **Total** | **36,440** | **36,278** | **99.56%** |

Insertions and replacements use deterministic test characters across positions. This doesn't cover every possible replacement letter.

This result is encouraging. **Our underlying edit-distance algorithm is performing well.** Most weaknesses arise from normalisation, query classification and the rules deciding when fuzzy matching is allowed.

---

## 6. Duplicate and ambiguous company names

This is one of the strongest parts of the current implementation.

| Ambiguity type | Queries | All discoverable | All in top five |
|---|---:|---:|---:|
| Identical current names | 132 | 132 | 132 |
| Identical former names | 4 | 4 | 4 |
| Current/former name overlaps | 49 | 49 | 49 |
| Shared brand and industry | 200 | 200 | 193 |

Every legitimate company in these groups was discoverable.

Seven shared brand-and-industry queries have more than five legitimate companies, making it mathematically impossible to fit all of them into the first five results.

### Example — Manthan Logistics

These are the actual rankings returned by our search engine.

| Rank | Company | CIN ending |
|---:|---|---|
| 1 | Manthan Logistics Limited | 137675 |
| 2 | Manthan Logistics Private Limited | 147813 |
| 3 | Manthan Logistics Private Limited | 100685 |
| 4 | Manthan Logistics Private Limited | 125756 |
| 5 | Manthan Logistics Private Limited | 104110 |
| 6 | Manthan Logistics Private Limited | 157129 |
| 7 | Manthan Logistics India Private Limited | 175761 |

All seven are legitimate results.

The same seven companies remain discoverable with `Manthan Logistcs`.

I wouldn't classify positions six and seven as ranking defects. The user hasn't provided enough information to distinguish them.

This is precisely where company numbers, incorporation dates and filters become useful.

### Example — Overlapping former names

Searching for `Harbourly Electricals Pvt Ltd` returns:

| Rank | Current company | Match reason |
|---:|---|---|
| 1 | Harbourly Electricals Private Limited | Exact current name |
| 2 | Manthan Logistics Private Limited | Exact former name |
| 3 | Vasundhra Healthcare Private Limited | Exact former name |
| 4 | Harbourly Electricals India Private Limited | Partial current name |
| 5 | Harbourly Electricals Limited | Partial current name |
| 6 | Yashodeep Foods Limited | Partial former name |
| 7 | Harbourly Electricals India Limited | Partial current name |

This is the ranking behaviour we originally wanted.

I would preserve it.

---

## 7. False positives

I tested 60 negative queries, including unrelated businesses, random strings, generic legal terms and real company words combined with unrelated words.

| Category | Queries | Incorrectly returned results |
|---|---:|---:|
| Unrelated company names and phrases | 20 | 0 |
| Unrelated individual words | 20 | 2 |
| Common terms and random noise | 10 | 0 |
| Real company term with unrelated word | 10 | 0 |
| **Total** | **60** | **2** |

Examples that correctly returned no matches:

- `Quantum Banana`
- `Tata Motors`
- `Reliance Industries`
- `Manthan Bananas`
- `Bluepeak Aerospace`
- `Private Limited`
- `Pvt. Ltd.`
- `zzzzzz`
- `999999`

However, two queries produced surprisingly large result sets.

### `Aero` → 59 results

The engine considers `Aero` a possible misspelling of `Agro`.

### `Intra` → 51 results

The engine considers `Intra` a possible misspelling of `Infra`.

Both are valid one-character substitutions.

| Query | Matched word | Edit distance | Results |
|---|---|---:|---:|
| Aero | Agro | 1 | 59 |
| Intra | Infra | 1 | 51 |

These two queries account for **110 potentially irrelevant results**.

The negative-query failure rate was 3.3% for this particular test set. It isn't a general estimate of production false-positive rates.

There is also an important ambiguity here. Someone typing `Aero` might genuinely mean `Agro`. The engine cannot know their intention from one short word.

I would distinguish these uncertain matches more clearly from high-confidence results.

---

## 8. Company-number mistakes

The current behaviour is quite conservative.

Using an actual CIN from the dataset:

| Query | Behaviour |
|---|---|
| `U16488TG1997PTC100685` | Exact match |
| `U16488TG1997PTC100686` | Correct suggestion |
| `U16488TG1997PTC10068` | Correct partial match |
| `U16488TG1997PTC100699` | No match |
| `100685` | Correct match |
| `100686` | No match |

All 600 single-digit CIN substitutions returned the correct company as a suggestion, with no competing candidates.

All 600 tested character swaps also returned the correct suggestion.

I would treat two-digit CIN failures differently from company-name failures. Our intended audience works with official identifiers, so incorrectly suggesting a company could have consequences.

**I would retain the conservative full-CIN threshold for now.** We can separately consider whether a mistyped six-digit registration number should produce an explicitly labelled suggestion.

---

## 9. State and status filters

I tested every distinct brand-and-industry combination across both current and former names against every available combination of state and status.

- 273 distinct brand-and-industry combinations
- 10 states
- 4 statuses

That gives us **10,920 filter searches**.

| Result | Count |
|---|---:|
| Expected empty combinations | 10,260 |
| Expected non-empty combinations | 660 |
| Searches missing legitimate companies | 0 |
| Searches containing unexpected companies | 0 |
| **Correct result sets** | **10,920** |

I also tested misspelled names and former names with both filters applied. All intended companies were retrieved in those targeted tests.

No filter changes are currently justified by this evaluation.

---

## 10. What I would prioritise fixing

Based on the evidence, I'd prioritise the following improvements.

| Priority | Problem | Recommended direction |
|---|---|---|
| P0 | Misspelled legal suffixes | Recognise suffix variations before meaningful-token matching |
| P0 | Digits inside company names | Classify CIN-like queries using their structure |
| P1 | `P. Ltd.` abbreviation | Expand recognised legal suffix patterns |
| P1 | Missing spaces combined with typos | Allow controlled fuzzy matching of compact names |
| P1 | Short-word spelling mistakes | Consider context from other strongly matched words |
| P1 | Broad fuzzy false positives | Distinguish low-confidence suggestions from ordinary results |
| P2 | Two-character spelling mistakes | Reconsider edit thresholds using candidate and query lengths |
| P2 | Incorrect registration numbers | Evaluate conservative, labelled suggestions |

I would preserve the existing duplicate handling, former-name ranking, filters and exact CIN matching.

## 11. Evaluation files

I've saved the evaluation separately from the application.

- [Evaluation harness](./evaluation/evaluate.mjs)
- [Full baseline report](./evaluation/baseline.md)
- [Existing search module — unchanged](./src/search.ts)

You can reproduce the evaluation with:

```bash
node --experimental-strip-types evaluation/evaluate.mjs
```

The harness also supports `--details` to output individual expected and returned company numbers for further investigation.

---

## My takeaway

I originally placed too much confidence in our 25 passing tests. They established that the features worked individually, but they didn't sufficiently test interactions between those features.

The clearest example is that `ManthanLogistics` works, `Manthan Logistcs` works, and `ManthanLogistcs` fails completely.

That's a genuine issue we discovered through evaluation, and a useful example of AI-assisted development to discuss in your interview.

**I still recommend keeping the deterministic client-side architecture.** The evaluation gives us specific, addressable problems without any evidence that we need a backend, embeddings or an AI-powered search engine.

Before making changes, we now have a reproducible baseline against which we can measure improvements and regressions.

---

## 24. User

Looking at the results, I feel like our fuzzy matching itself works pretty well. Most of the issues seem to be with how we're processing the query before searching.

Let's fix the digit detection, misspelled legal suffixes, abbreviations and cases where someone makes a typo and forgets a space.

For shorter words, could we use the other words in the query as context? I don't want to make fuzzy matching too lenient and start getting unrelated results.

Let's keep CIN matching conservative and leave the filters, duplicate names and former-name ranking alone since they're already working well.

Also, try some new test queries alongside the existing ones so we know we're actually fixing the underlying problems. Compare the results before and after and let me know if anything gets worse.


---

## 25. Codex

I’ll add fresh regression cases first, then make targeted changes to query handling. I’ll compare the old and new results by company number, including cases where a correct match drops in rank or unrelated companies appear.

---

## 26. Codex

Eleven new regression tests failed on the original engine. I also found that `P. Ltd.` by itself returned 84 companies because the engine treated `P` as a name prefix. I’ll handle that abbreviation in the legal suffix and require an exact companion word before allowing a three-letter typo.

---

## 27. Codex

The first comparison found 2,522 previously empty cases that now return results. Every previously nonempty case in the original benchmark kept the same ordered CINs and match types. I’ll check the new results against the CSV for unrelated companies and rerun after tightening the identifier rule.

---

## 28. Codex

Implemented the improvements and compared them against the original search engine using the same dataset and evaluation criteria.

**Top-five retrieval improved from 66.32% to 85.53%, with no observed regressions in the original 60,034 evaluation cases.**

The underlying edit-distance algorithm, CIN matching thresholds, filters, duplicate handling and former-name ranking remain unchanged.

## 1. Before and after

| Search scenario | Before | After |
|---|---:|---:|
| Exact registered names | 100% | 100% |
| Missing industry letter | 89.8% | **98.5%** |
| Digit accidentally typed in name | 0% | **100%** |
| Misspelled legal suffix | 0% | **100%** |
| `P. Ltd.` abbreviation | 0% | **100%** |
| Missing space and swapped letters | 0% | **98.5%** |
| Exact former names | 100% | 100% |
| Former names with spelling mistakes | 100% | 100% |
| Overlapping former and current names | 100% | 100% |
| Exact CIN | 100% | 100% |
| Single-digit CIN mistake | 100% | 100% |
| Misspelled names with both filters | 100% | 100% |

All percentages measure whether the intended company appeared in the first five results.

### Overall retrieval

| Metric | Before | After |
|---|---:|---:|
| Top-five successes | 8,110 | **10,459** |
| Discoverable anywhere | 8,135 | **10,495** |
| Completely missing | 4,094 | **1,734** |
| Top-five success rate | 66.32% | **85.53%** |

That's a **19.21 percentage point improvement**.

## 2. What changed

### A. Smarter digit detection

Previously, any query containing a digit was treated as a company number.

The engine now considers the structure of the input, including numeric registration numbers, CIN prefixes and full-length identifiers with plausible digit counts.

| Query | Before | After |
|---|---|---|
| `Manthan L0gistics` | No results | Correct matches |
| `Ch0ndika Textiles` | No results | Correct matches |
| `U0ayan Textiles` | No results | Correct matches |
| `U16488TG1997PTC100685` | Exact match | Exact match |
| `U16488TG1997PTC100686` | Suggestion | Suggestion |

A stray digit in a company name can now reach fuzzy matching.

### B. Legal suffix normalisation

The engine recognises additional abbreviations and allows a single character edit in trailing legal suffixes.

| Query | Before | After |
|---|---|---|
| `Manthan Logistics Pvt Ltd` | Works | Works |
| `Manthan Logistics P. Ltd.` | Fails | Works |
| `Manthan Logistics (P) Limited` | Fails | Works |
| `Manthan Logistics P.V.T. L.T.D.` | Fails | Works |
| `Manthan Logistics Private Limted` | Fails | Works |
| `Manthan Logistics Privte Limtied` | Fails | Works |

The correction is restricted to the trailing legal form to reduce the risk of accidentally correcting meaningful company-name words.

It also fixed an unexpected false-positive issue.

| Generic query | Before | After |
|---|---:|---:|
| `P. Ltd.` | 84 results | **0 results** |
| `(P) Limited` | 84 results | **0 results** |

Previously, the engine interpreted `P` as a company-name prefix.

### C. Missing spaces combined with spelling mistakes

The engine now permits one edit across a joined company name when ordinary token matching fails.

| Query | Before | After |
|---|---|---|
| `ManthanLogistics` | Works | Works |
| `Manthan Logistcs` | Works | Works |
| `ManthanLogistcs` | Fails | Works |
| `ManthanxLogistics` | Fails | Works |
| `HarbourlyElectrcals` | Fails | Works |

I've deliberately restricted this fallback to joined queries of at least eight characters, with a maximum of one edit across the entire joined name.

Former names benefit from the same improvement.

### D. Context-aware short-word matching

Your suggestion about using other words as context worked particularly well.

A three-character query word can now tolerate one spelling mistake **only when another meaningful word of at least five characters matches exactly within the same current or former name**.

| Query | Result | Reason |
|---|---|---|
| `Quillon Agro` | 5 matches | Correct spelling |
| `Quillon Aro` | 5 matches | Exact Quillon provides context |
| `Quillon Ago` | 5 matches | Exact Quillon provides context |
| `Gro Quillon` | 5 matches | Word order doesn't matter |
| `Aro` | 0 matches | Insufficient context |
| `Aro Pvt Ltd` | 0 matches | Legal suffixes don't provide context |
| `Quill Aro` | 0 matches | Partial companion word |
| `Qullion Aro` | 0 matches | Both words contain errors |
| `Quillon Zoo` | 0 matches | Unrelated second word |

This lets us recover legitimate short-word mistakes while retaining the original restrictions for isolated short queries.

## 3. Exhaustive spelling evaluation

I reran the same 36,440 single-character spelling variations used in the previous evaluation.

| Operation | Trials | Before | After |
|---|---:|---:|---:|
| Character deletion | 9,335 | 98.26% | **100%** |
| Character insertion | 9,455 | 100% | 100% |
| Character substitution | 9,515 | 100% | 100% |
| Adjacent character swap | 8,135 | 100% | 100% |
| **Total** | **36,440** | **99.56%** | **100%** |

All 162 previously failing deletion cases now pass.

The 100% result applies to these generated variations over this dataset. It doesn't guarantee perfect handling of arbitrary spelling mistakes.

## 4. New evaluation cases

I created a separate set of 4,568 additional retrieval trials and 27 controls before implementing the fixes.

These variations exercise different character positions and combinations from the original benchmark.

| New scenario | Trials | Before | After |
|---|---:|---:|---:|
| Digit in industry word | 600 | 0% | 100% |
| Digit as second brand letter | 600 | 0% | 100% |
| Transposed letters in Private | 506 | 0% | 100% |
| Errors in both legal suffixes | 506 | 0% | 100% |
| Spaced legal initials | 506 | 0% | 100% |
| Parenthesised P abbreviation | 506 | 0% | 100% |
| Joined name missing final letter | 600 | 98.5% | 98.5% |
| Joined name with extra internal letter | 600 | 0% | 98.5% |
| Joined former name with missing letter | 90 | 0% | 98.9% |
| Short misspelled word appearing first | 54 | 0% | 96.3% |
| **Total** | **4,568** | **12.94%** | **99.54%** |

Every intended company was discoverable somewhere in the results.

The remaining 21 cases appeared outside the first five.

I also checked the returned records against the CSV's current and former brand-and-industry combinations. None of these additional retrieval trials returned a company outside the expected combination.

## 5. Did anything get worse?

**No measurable retrieval or ranking regressions appeared in the evaluation.**

I compared the original and updated results individually, including their company numbers, ordering and match types.

| Regression check | Result |
|---|---:|
| Previously successful queries losing their intended company | 0 |
| Previously successful targets dropping in rank | 0 |
| Previously nonempty original result lists changing | 0 |
| Previously empty original cases gaining results | 2,522 |
| Newly introduced false positives in original negative tests | 0 |
| Unexpected companies in 10,920 filter checks | 0 |
| Missing legitimate ambiguous-name matches | 0 |

The existing duplicate and former-name behaviour is preserved.

## 6. What still doesn't work well

There are three remaining limitations worth understanding.

### Two missing letters in the same brand word

The success rate remains **11%** for this deliberately difficult variation.

I left the general edit-distance thresholds unchanged. Increasing them globally could introduce unrelated matches.

### Ambiguous single-word searches

These existing false positives remain:

| Query | Before | After |
|---|---:|---:|
| `Aero` | 59 | 59 |
| `Intra` | 51 | 51 |

The engine interprets these as potential misspellings of Agro and Infra.

I'd handle this separately as a confidence and presentation problem. A query like `Aero` could reasonably be either an unrelated search or a genuine spelling mistake.

### Incorrect company numbers

As requested, CIN matching remains conservative.

- One incorrect full-CIN character produces a suggestion.
- Two incorrect digits produce no match.
- An incorrect six-digit registration number produces no match.

These deliberately unsupported scenarios still contribute 1,200 failures to the overall targeted benchmark. That's part of why the aggregate success rate remains at 85.53%.

## 7. Verification and files

| Check | Result |
|---|---|
| Automated unit and regression tests | 50/50 passed |
| Original evaluation cases | 60,034 completed |
| Additional retrieval trials | 4,568 completed |
| Additional controls | 27 completed |
| TypeScript | Passed |
| Production build | Passed |

### Updated files

- [Search engine](./src/search.ts)
- [Unit and regression tests](./tests/search.test.ts)
- [Additional evaluation harness](./evaluation/holdout.mjs)
- [Before-and-after comparison report](./evaluation/comparison.md)
- [Original baseline report](./evaluation/baseline.md)

The original evaluation harness and baseline remain intact.

The frontend automatically benefits from these improvements because it already consumes the shared search module. No frontend changes were necessary.

---

## My recommendation

I'd keep these changes. We've substantially improved retrieval without increasing general fuzzy-matching tolerance or changing the ranking behaviour that was already working.

The next area I'd investigate is **how we communicate uncertain matches to users**, particularly for ambiguous single-word queries such as `Aero`.

For a CA or lawyer, understanding why a company appeared in the results can be just as important as finding it.

---

## 29. User

The search evaluation looks good now, so let's do one final pass before deployment.

Use $impeccable audit and $impeccable polish to review the application. Test it on desktop and mobile, paying attention to readability, spacing, accessibility and how easily users can distinguish similar companies.

I'd also like uncertain matches, former-name matches and mistyped CIN suggestions to be communicated clearly. Users should understand why a company appeared without having to guess.

Check all the edge cases, including empty searches, long queries, combined filters and no results. Fix any remaining usability issues, but don't overcomplicate the interface or unnecessarily change search logic that's already working well.

Clean up the codebase, remove anything redundant and finalise the README with our architecture, evaluation results, known limitations and potential scaling approach.

Finally, rerun the complete test suite, verify the production build and make sure everything is ready for GitHub and deployment. I don't think we need any more features after this unless there's a genuine issue that needs addressing.


---

## 30. Codex

I’ll run Impeccable’s audit and polish passes on the existing interface, then verify the production build, rerun both evaluations and check what would go into GitHub. I’ll keep the search logic unchanged unless testing reveals a concrete problem.

---

## 31. Codex

**Impeccable audit — 14/20 before polish.** The comparison layout works well, especially the aligned capital figures and the CIN beneath each name. I found six issues worth fixing.

| Area | Score | Finding |
|---|---:|---|
| Accessibility | 2/4 | The slash shortcut can interfere with voice input, and axe flagged the empty Save column header. |
| Performance | 3/4 | The build includes font subsets this dataset doesn’t need. |
| Theming | 3/4 | Several secondary colors duplicate existing styles. |
| Responsive layout | 3/4 | Copy and bookmark targets are small on phones. |
| Implementation | 3/4 | Match explanations depend on the first result, and filtered empty states repeat the same action. |

I’ll address the shortcut and match explanations first, then polish the remaining items. I’ll keep Inter because it matches the approved design. Separately, `npm audit` flagged four issues in development dependencies, so I’ll update the affected packages and verify the build from a clean install.

---

## 32. Codex

The production preview now labels possible matches, shows the matching former name, and separates a mistyped CIN from the suggested number. The first nine desktop and mobile axe scans came back clean. The dependency updates also cleared all four npm audit findings. I’ll now check keyboard and touch interactions, including recovery when filters hide every match.

---

## 33. Codex

The clean install, 50 tests, type-check and production build passed. Chrome also passed the keyboard and touch checks at 320, 390 and 1366 pixels, including copying the right CIN from the two Telangana records. The evaluation results match the previous run. I’ll finish the README and verify that the files intended for GitHub can reproduce the build without local dependencies.

---

## 34. Codex

**The application is ready for GitHub and deployment.** I've completed the Impeccable audit and polish passes, cleaned up the codebase, finalised the README and verified a production build from a clean installation.

[Open the production preview](http://localhost:4174)

## 1. Final UI refinements

- **Uncertain matches** now display “Possible matches” with guidance to verify the CIN and state.
- **Former-name matches** explain which previous name matched, including approximate former-name matches.
- **Mistyped CINs** explicitly distinguish the submitted number from the suggested company.
- **Mobile usability** improved with larger touch targets and clearer spacing.
- **Empty states** provide contextual recovery actions without duplicate buttons.
- **Accessibility** improved through keyboard navigation, visible focus, accessible table headings and associated validation messages.

The search engine itself remains unchanged.

### Desktop

![Desktop comparison of two identically named companies](/tmp/fs-dupes1366.png)

### Mobile

![Mobile comparison of two identically named companies](/tmp/fs-dupes320.png)

## 2. Final verification

| Check | Result |
|---|---|
| Automated tests | 50/50 passed |
| Original evaluation | 60,034 cases completed |
| Additional evaluation | 4,595 cases completed |
| Single-character spelling accuracy | 100% |
| Targeted top-five retrieval | 85.53% |
| Filter combinations | 10,920/10,920 correct |
| Automated accessibility scans | No violations detected across nine tested states |
| TypeScript | Passed |
| Production build | Passed |
| Clean installation and rebuild | Passed |
| npm dependency audit | 0 known vulnerabilities |

I also verified empty searches, long inputs, unrelated queries, combined filters, pagination, bookmark persistence, clipboard failures and duplicate-company identification.

Browser testing used Chrome with desktop and emulated mobile viewports, including 320px. Physical-device and screen-reader testing haven't been performed.

## 3. Codebase and documentation

The [final README](./README.md) now covers:

- Local installation and development
- Architecture and search decisions
- Ranking and typo tolerance
- Evaluation methodology and results
- Known limitations
- Production deployment
- Potential scaling strategy

I also updated the affected development dependencies, removed redundant styling and unnecessary font assets, and configured `.gitignore` to exclude build output, dependencies, environment files and local runtime artifacts.

The [Impeccable audit report](./.impeccable/audit/2026-12-29T04-30-34Z__project.md) is saved locally.

## 4. Deployment readiness

The project is configured for static hosting.

| Setting | Value |
|---|---|
| Framework | Vite |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variables | None |
| Backend | None |

I initialised a local Git repository on `main`. Nothing has been committed, pushed publicly or deployed yet.

The build emits two non-blocking warnings from the Lucide icon library. The generated production application passed browser verification.

## 5. Remaining submission checklist

- [x] Search implementation
- [x] Responsive frontend
- [x] Testing and evaluation
- [x] Accessibility and usability review
- [x] README and documentation
- [x] Production build
- [ ] Export original AI conversations into `ai-chats/`
- [ ] Publish the GitHub repository
- [ ] Deploy the application
- [ ] Record the walkthrough video

Remember that FileSure requires the original, unedited AI conversation exports. I haven't generated reconstructed chat files.

**My recommendation is to freeze the feature set here.** The application addresses the assignment, the remaining search limitations are documented, and the implementation is straightforward enough to explain and modify during a live interview.

---

## 35. User

export the chat, then deploy the folder to [https://github.com/jeetdoesthings/FileSure-Company-Search](https://github.com/jeetdoesthings/FileSure-Company-Search)


---

## 36. Codex

I’ll look for the original Codex session export and inspect the GitHub repository before pushing. I’ll verify that the Markdown contains your full messages and check what will be public.

---

## 37. Codex

I found the original Codex message history and confirmed the GitHub repository is public and empty. I’ll export the messages verbatim, include the three referenced screenshots alongside the Markdown, and use GitHub’s no-reply address for the commit.
