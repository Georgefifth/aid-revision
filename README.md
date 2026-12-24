# Aid Revision

[Open Aid Revision](https://aid-revision.vercel.app) and choose **Try an example**. A canceled estimate and a replacement award can appear together in a revised offer. Here the Pell amount stays at $3,200 while a separate Campus Grant falls by $300. Open either award to see the lines that explain the difference.

## Compare your own offers

Use two versions from the same school and term. Copy the award rows into Original offer and Revised offer. Omit identifying information, dates, totals and balances. Enter one award name and one dollar amount per line. This fictional pair illustrates the format.

Original offer

```text
State Grant estimated $900
Access Scholarship $800
```

Revised offer

```text
State Grant actual $900
Access Scholarship $620
```

Confirm the school and term, then select **Compare offers**. The scholarship decreased by $180. Open its row and copy the question for the financial aid office. Check that it reflects your situation before sharing it. **Edit offers** returns to your text. **Clear** removes both entries.

## How the comparison works

The browser groups awards by normalized name and keeps the original lines for inspection. An explicitly canceled row contributes no active dollars. A replacement contributes once. The parser checks for duplicate active rows and ambiguous amounts. The comparison subtracts earlier cents from revised cents and shows loans and work-study separately. It flags unmatched names for review.

Use plain English text in US dollars. For multi-column letters, select the correct term first. Verify the same school, term, names and award status yourself. An older copy is necessary. Your school can confirm balances, refunds, eligibility and the reasons behind changes. The app sends no offer text to a server. A copied question goes to the system clipboard.

## Run locally

Use Node.js 22.12 or newer in the Node 22 line, or Node 24, with npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run check` for syntax and comparison tests, and `npm run build` for the static site in `dist/`.

## Project and credits

Created for Cosmo Hacks 2026, College/University. The problem came from students trying to reconcile revised awards in [Rutgers](https://www.reddit.com/r/rutgers/comments/d08628/) and [Cal Poly Pomona](https://www.reddit.com/r/CalPolyPomona/comments/1do9njw/) discussions. [UC Berkeley](https://financialaid.berkeley.edu/how-aid-works/adjustments-to-your-award-offer/) documents an in-portal comparison. Aid Revision is for students working from two saved copies. Examples are fictional. Student adoption and time savings remain unmeasured.

Built with JavaScript, Vite, Lucide icons, DM Sans and Newsreader via Fontsource. Mobbin references informed the paired layout. The development pipeline and recording tools predate the event. The application, comparison logic, examples and tests were created during the event. Codex assisted with research, design, implementation, testing, documentation and demo production. Qwen reviewed ideas and visual alternatives. Sound generated the demo narration.
