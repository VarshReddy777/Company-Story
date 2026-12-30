# Company story from filings
Live: (add link)

Run: `python3 -m http.server` then open http://localhost:8000. Test: `node test.js`.

`filings.json` → `story.js` (clean, check, group) → `app.js` (draw) → `index.html`.

## Assumptions
- FY 2023-24 figures labelled lakhs are treated as crores. Shown as an assumption on the page.
- A later accounts filing replaces an earlier one for the same year.
- Missing years are never estimated.
- The doubtful loan repayment keeps its recorded date; it is only grouped by filing-number order.
- Headline growth starts at the second year on file, as the first may be a part year.

## Limits
The unit check needs a year on both sides, so it cannot catch a wrong first or last year.
