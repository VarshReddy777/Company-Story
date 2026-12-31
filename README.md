# Company story from filings
A one-page site that turns a company's raw filings into a story a business owner can read quickly. All data is made up.

Live Link: https://varshreddy777.github.io/Company-Story/ 

## Assumptions
- FY 2023-24 figures labelled lakhs are treated as crores. Shown as an assumption on the page.
- A later accounts filing replaces an earlier one for the same year.
- Missing years are never estimated.
- The doubtful loan repayment keeps its recorded date; it is only grouped by filing-number order.
- Headline growth starts at the second year on file, as the first may be a part year.

## Data problems and how they are handled
| Problem | Handling |
|---|---|
| A date written as day/month/year | Converted to one format |
| The same filing listed twice | Counted once |
| Accounts revised for FY 2021-22 | Later filing used, earlier figures shown |
| FY 2023-24 unit looks wrong | Read as crore, marked as an assumption |
| No accounts for FY 2020-21 | Shown as a gap, not estimated |
| Loan repaid before it was registered | Date marked as doubtful |
| Annual returns missing for some years | Reported as absent from this file |

## How it works

`filings.json` → `story.js` → `app.js` → the page

| File | Job |
|---|---|
| `filings.json` | Raw filing data |
| `story.js` | Cleans, checks and groups the data |
| `app.js` | Draws the headline, cards, charts, timeline and checks |
| `index.html` | Page structure |
| `styles.css` | Colours, spacing and phone layout |
| `test.js` | Tests for the main data rules |

### Steps inside `story.js`
1. Rejects a file that is empty, the wrong shape or too long.
2. Converts dates to one format.
3. Removes exact duplicate filings.
4. Converts rupees, lakhs and crores into rupees.
5. Uses the later accounts when a year is filed twice.
6. Checks for a unit that looks wrong.
7. Finds missing years and a loan repaid before it was registered.
8. Groups filings by financial year (April to March).

### Example: FY 2023-24
The file says revenue is 8.91 lakh. The year before is ₹6.38 crore and the year after is ₹11.25 crore, so 8.91 lakh is very unlikely. The page reads it as ₹8.91 crore, draws a dashed bar and explains the assumption. This is a judgement and should be checked against the original document.

### What could go wrong
- A wrong unit in the first or last year is not detected.
- A real one-year collapse followed by a recovery could be wrongly corrected.

## What you can see
- A one-line headline and three summary figures
- Revenue and profit or loss for each financial year
- A year-by-year timeline of filings, loans, shares and directors
- The problems found in the data and how each was handled
- A button to open another filings file in the same format
  

## Limits
The unit check needs a year on both sides, so it cannot catch a wrong first or last year.
