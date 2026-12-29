# FileSure search baseline

Run from the project root with Node 22.17+ using `node --experimental-strip-types evaluation/evaluate.mjs`. Add `--details` to emit JSON Lines with expected and returned CINs. Save a new run separately to preserve this baseline.

CSV SHA-256 `fad7d590ec092e0fd3c67a2cd499b39f7e7a84906cfc5357fde6277b1a572e09`  
Engine SHA-256 `e8917d651500efcde5ff9bd874f94ab0fc0d44bf9541fce7449e46188406b948`

## Target retrieval

Each trial targets one source CIN. Shared queries count once per intended company. Top five counts any rank from 1 to 5, including labelled suggestions. Anywhere checks the full list. The example column shows the first missing target, otherwise the first target below rank five. Variants use fixed positions so results are repeatable. These are stress tests, not estimates of real traffic. Rows overlap, especially former-name subsets.


| Query family | Trials | Top five | Rate | Anywhere | Example → rank |
|---|---|---|---|---|---|
| Registered name | 600 | 600 | 100.0% | 600 | — |
| Brand + industry | 600 | 591 | 98.5% | 600 | `Kaveriya Trading` → 6 |
| Brand deletion | 600 | 600 | 100.0% | 600 | — |
| Brand adjacent swap | 600 | 600 | 100.0% | 600 | — |
| Industry deletion | 600 | 539 | 89.8% | 546 | `Quillon Aro` → absent |
| One error per word | 600 | 591 | 98.5% | 600 | `Kvaeriya rTading` → 6 |
| Two letters missing in brand | 600 | 66 | 11.0% | 66 | `Chdika Textiles Private Limited` → absent |
| Digit in brand | 600 | 0 | 0.0% | 0 | `Ch0ndika Textiles Private Limited` → absent |
| Misspelled legal suffix | 600 | 0 | 0.0% | 0 | `Chandika Textiles Private Limted` → absent |
| Punctuated abbreviation | 600 | 600 | 100.0% | 600 | — |
| P. Ltd. | 506 | 0 | 0.0% | 0 | `Chandika Textiles P. Ltd.` → absent |
| Joined words + swap | 600 | 0 | 0.0% | 0 | `CahndikaTextiles` → absent |
| Former name | 90 | 90 | 100.0% | 90 | — |
| Former name + swap | 90 | 90 | 100.0% | 90 | — |
| Overlapping former name | 53 | 53 | 100.0% | 53 | — |
| Swap + both filters | 600 | 600 | 100.0% | 600 | — |
| Former name + both filters | 90 | 90 | 100.0% | 90 | — |
| Exact CIN | 600 | 600 | 100.0% | 600 | — |
| CIN last digit changed | 600 | 600 | 100.0% | 600 | — |
| CIN swap across digit/state boundary | 600 | 600 | 100.0% | 600 | — |
| CIN last digit omitted | 600 | 600 | 100.0% | 600 | — |
| CIN two digits changed | 600 | 0 | 0.0% | 0 | `U63241UP2023PTC100011` → absent |
| Six registration digits | 600 | 600 | 100.0% | 600 | — |
| Registration last digit changed | 600 | 0 | 0.0% | 0 | `100001` → absent |

Pooled across this mix of trials, 8110/12229 (66.3%) in the top five and 8135 anywhere.

- One digit changed — 600 suggestion. 0 trials returned multiple candidates.
- Two characters swapped — 600 suggestion. 0 trials returned multiple candidates.
- Last digit omitted — 600 partial. 0 trials returned multiple candidates.

## Single-edit position sweep

Separate from the pooled score. For each full current name, vary every letter of the first two words. Duplicate spellings from a repeated letter count once per company and operation. Substitution uses x (or z for x). Insertions add x immediately before a letter. Equal adjacent letters are never swapped.


| Operation | Trials | Top five | Rate | Anywhere |
|---|---|---|---|---|
| Delete | 9335 | 9173 | 98.3% | 9173 |
| Insert | 9455 | 9455 | 100.0% | 9455 |
| Substitute | 9515 | 9515 | 100.0% | 9515 |
| Swap | 8135 | 8135 | 100.0% | 8135 |


## Ambiguous queries

Each distinct query counts once. Required owners come directly from the CSV. Legal equivalence expands Pvt Ltd and removes parentheses around India. Core means the first two words, across both name columns. Additional partial variants are allowed.


| Group | Queries | All anywhere | All in five | Over five owners | Max owners |
|---|---|---|---|---|---|
| Identical current names | 132 | 132 | 132 | 0 | 5 |
| Identical former names | 4 | 4 | 4 | 0 | 2 |
| Current/former overlap | 49 | 49 | 49 | 0 | 4 |
| Shared core | 200 | 200 | 193 | 7 | 7 |

## Filter grid

273 cores × 10 states × 4 statuses = 10920 searches. 10260 expected empty. 0 searches missed owners, 0 returned unexpected records.

## Negative controls

Each query has an intended empty result. Short dictionary words probe fuzzy collisions. Mixed alphanumeric inputs probe identifier routing. Common terms alone are checked separately.

- Unrelated phrases — 0/20 triggered hits. 
- Unrelated single words — 2/20 triggered hits. aero → 59 (Aarohan Agro Limited), intra → 51 (Manthan Infra Limited)
- Common terms or noise — 0/10 triggered hits. 
- Real term with unrelated word — 0/10 triggered hits. 

## Inspect individual rankings

### Manthan Logistics (7)

| Rank | Name | CIN | Match | Former name if matched |
|---|---|---|---|---|
| 1 | Manthan Logistics Limited | U10105KL2018PLC137675 | partial |  |
| 2 | Manthan Logistics Private Limited | U10578RJ2006PTC147813 | partial |  |
| 3 | Manthan Logistics Private Limited | U16488TG1997PTC100685 | partial |  |
| 4 | Manthan Logistics Private Limited | U36240MH2012PTC125756 | partial |  |
| 5 | Manthan Logistics Private Limited | U41667KA1994PTC104110 | partial |  |
| 6 | Manthan Logistics Private Limited | U98736TG2000PTC157129 | partial |  |
| 7 | Manthan Logistics India Private Limited | U42931RJ2008PTC175761 | partial |  |

### Harbourly Electricals Pvt Ltd (7)

| Rank | Name | CIN | Match | Former name if matched |
|---|---|---|---|---|
| 1 | Harbourly Electricals Private Limited | U78609RJ2019PTC145210 | exact |  |
| 2 | Manthan Logistics Private Limited | U16488TG1997PTC100685 | exact | Harbourly Electricals Private Limited |
| 3 | Vasundhra Healthcare Private Limited | U80635KL2019PTC169733 | exact | Harbourly Electricals Pvt Ltd |
| 4 | Harbourly Electricals India Private Limited | U35672MH2006PTC114659 | partial |  |
| 5 | Harbourly Electricals Limited | U51316GJ2005PLC151786 | partial |  |
| 6 | Yashodeep Foods Limited | U24342WB1990PLC180556 | partial | Harbourly Electricals Limited |
| 7 | Harbourly Electricals India Limited | U53661WB1995PLC121783 | partial |  |

### Manthan Logistcs (7)

| Rank | Name | CIN | Match | Former name if matched |
|---|---|---|---|---|
| 1 | Manthan Logistics Limited | U10105KL2018PLC137675 | fuzzy |  |
| 2 | Manthan Logistics Private Limited | U10578RJ2006PTC147813 | fuzzy |  |
| 3 | Manthan Logistics Private Limited | U16488TG1997PTC100685 | fuzzy |  |
| 4 | Manthan Logistics Private Limited | U36240MH2012PTC125756 | fuzzy |  |
| 5 | Manthan Logistics Private Limited | U41667KA1994PTC104110 | fuzzy |  |
| 6 | Manthan Logistics Private Limited | U98736TG2000PTC157129 | fuzzy |  |
| 7 | Manthan Logistics India Private Limited | U42931RJ2008PTC175761 | fuzzy |  |

### Manthan Logistics P. Ltd. (0)
### Aero (59)

| Rank | Name | CIN | Match | Former name if matched |
|---|---|---|---|---|
| 1 | Aarohan Agro Limited | U84883GJ2013PLC125071 | fuzzy |  |
| 2 | Bluepeak Agro Limited | U75012KL1992PLC179597 | fuzzy |  |
| 3 | Sahyadriya Agro Limited | U67253KL2000PLC174802 | fuzzy |  |
| 4 | Yashodeep Agro Limited | U54185TN2012PLC152745 | fuzzy |  |
| 5 | Aarohan Agro Private Limited | U62177TG1996PTC124660 | fuzzy |  |
| 6 | Aarohan Agro Private Limited | U67246MH2007PTC135483 | fuzzy |  |
| 7 | Chandika Agro Private Limited | U27698TG2006PTC141511 | fuzzy |  |
| 8 | Chandika Agro Private Limited | U79530TN2001PTC112330 | fuzzy |  |
| 9 | Devgiri Agro Private Limited | U68945UP1997PTC109727 | fuzzy |  |
| 10 | Devgiri Agro Private Limited | U83523UP2008PTC136853 | fuzzy |  |

### Intra (51)

| Rank | Name | CIN | Match | Former name if matched |
|---|---|---|---|---|
| 1 | Manthan Infra Limited | U38567GJ1992PLC181104 | fuzzy |  |
| 2 | Parvatiya Infra Limited | U69598RJ2010PLC116577 | fuzzy |  |
| 3 | Parvatiya Infra Limited | U97378DL2011PLC116166 | fuzzy |  |
| 4 | Udayan Infra Limited | U64183RJ1994PLC104521 | fuzzy |  |
| 5 | Devgiri Healthcare India Limited | U72868GJ2008PLC181926 | fuzzy | Yashodeep Infra Limited |
| 6 | Nilgirica Textiles Limited | U21877DL1996PLC154115 | fuzzy | Harbourly Infra Limited |
| 7 | Bluepeak Infra India Limited | U26441RJ1988PLC100137 | fuzzy |  |
| 8 | Bluepeak Infra Private Limited | U86225WB2009PTC173706 | fuzzy |  |
| 9 | Chandika Infra Private Limited | U82246UP1986PTC110960 | fuzzy |  |
| 10 | Devgiri Infra Private Limited | U32719MH1985PTC157951 | fuzzy |  |

