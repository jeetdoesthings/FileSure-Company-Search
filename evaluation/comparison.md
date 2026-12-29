# Search evaluation after query handling changes

Engine SHA-256 283b06401c0615aaf7fe0d76a6d188e16c5440c1b117d0adbcd3c5960a326884

The original CSV and benchmark are unchanged. Each trial targets one CIN. Repeated queries can target different owners. The pooled stress mix intentionally includes unsupported cases and does not estimate user traffic.

Compared all 60,034 original cases by ordered CIN and match type. 2,522 previously empty cases gained results. All other lists stayed identical. New lists contained 0 records outside the target brand and industry across current and former names.

## Original targeted cases

| Family | Trials | Top 5 before | Top 5 after | Anywhere after | Rank worsened or lost |
|---|---:|---:|---:|---:|---:|
| Registered name | 600 | 600 | 600 | 600 | 0 |
| Brand + industry | 600 | 591 | 591 | 600 | 0 |
| Brand deletion | 600 | 600 | 600 | 600 | 0 |
| Brand adjacent swap | 600 | 600 | 600 | 600 | 0 |
| Industry deletion | 600 | 539 | 591 | 600 | 0 |
| One error per word | 600 | 591 | 591 | 600 | 0 |
| Two letters missing in brand | 600 | 66 | 66 | 66 | 0 |
| Digit in brand | 600 | 0 | 600 | 600 | 0 |
| Misspelled legal suffix | 600 | 0 | 600 | 600 | 0 |
| Punctuated abbreviation | 600 | 600 | 600 | 600 | 0 |
| P. Ltd. | 506 | 0 | 506 | 506 | 0 |
| Joined words + swap | 600 | 0 | 591 | 600 | 0 |
| Former name | 90 | 90 | 90 | 90 | 0 |
| Former name + swap | 90 | 90 | 90 | 90 | 0 |
| Overlapping former name | 53 | 53 | 53 | 53 | 0 |
| Swap + both filters | 600 | 600 | 600 | 600 | 0 |
| Former name + both filters | 90 | 90 | 90 | 90 | 0 |
| Exact CIN | 600 | 600 | 600 | 600 | 0 |
| CIN last digit changed | 600 | 600 | 600 | 600 | 0 |
| CIN swap across digit/state boundary | 600 | 600 | 600 | 600 | 0 |
| CIN last digit omitted | 600 | 600 | 600 | 600 | 0 |
| CIN two digits changed | 600 | 0 | 0 | 0 | 0 |
| Six registration digits | 600 | 600 | 600 | 600 | 0 |
| Registration last digit changed | 600 | 0 | 0 | 0 | 0 |
| **Total** | 12229 | 8110 | 10459 | 10495 | 0 |

Top five improved from 66.32% to 85.53%.

## Original position sweep

| Family | Trials | Top 5 before | Top 5 after | Anywhere after | Rank worsened or lost |
|---|---:|---:|---:|---:|---:|
| Sweep Delete | 9335 | 9173 | 9335 | 9335 | 0 |
| Sweep Insert | 9455 | 9455 | 9455 | 9455 | 0 |
| Sweep Substitute | 9515 | 9515 | 9515 | 9515 | 0 |
| Sweep Swap | 8135 | 8135 | 8135 | 8135 | 0 |
| **Total** | 36440 | 36278 | 36440 | 36440 | 0 |

Top five improved from 99.56% to 100.00%.

The 385 ambiguity checks and 10,920 filter checks were unchanged. All expected owners were discoverable. Two of 60 original negative queries still returned hits, Aero (59) and Intra (51).

## Additional challenge cases

| Family | Trials | Top 5 before | Top 5 after | Anywhere after | Rank worsened or lost |
|---|---:|---:|---:|---:|---:|
| Digit in industry | 600 | 0 | 600 | 600 | 0 |
| Digit as second letter | 600 | 0 | 600 | 600 | 0 |
| Transposed private | 506 | 0 | 506 | 506 | 0 |
| Two suffix typos | 506 | 0 | 506 | 506 | 0 |
| Spaced initials | 506 | 0 | 506 | 506 | 0 |
| Parenthesised P | 506 | 0 | 506 | 506 | 0 |
| Joined missing final letter | 600 | 591 | 591 | 600 | 0 |
| Joined extra internal letter | 600 | 0 | 591 | 600 | 0 |
| Joined former name deletion | 90 | 0 | 89 | 90 | 0 |
| Short word first | 54 | 0 | 52 | 54 | 0 |
| **Total** | 4568 | 591 | 4547 | 4568 | 0 |

Top five improved from 12.94% to 99.54%.

Additional hits outside the expected brand and industry: 0

## Additional controls

All controls with any hits in either run appear below. Ag is an intentional prefix check.

|Query|Before|After|
|---|---:|---:|
| Ag | 59 | 59 |
| P. Ltd. | 84 | 0 |
| (P) Limited | 84 | 0 |
| Aero | 59 | 59 |
| Intra | 51 | 51 |

Run `node --experimental-strip-types evaluation/evaluate.mjs --details` and `node --experimental-strip-types evaluation/holdout.mjs` from the project root with Node 22.17+ for per-case JSON Lines. The latter includes 27 controls. The original summary is in [baseline.md](baseline.md).
