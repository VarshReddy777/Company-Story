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
`filings.json` → `story.js` (reads, checks and groups) → `app.js` (draws) → `index.html` and `styles.css`

The data logic is kept separate from the page so it can be tested on its own.


## What you can see
- A one-line headline and three summary figures
- Revenue and profit or loss for each financial year
- A year-by-year timeline of filings, loans, shares and directors
- The problems found in the data and how each was handled
- A button to open another filings file in the same format
  

## Limits
The unit check needs a year on both sides, so it cannot catch a wrong first or last year.
