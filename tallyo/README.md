# Tallyo

One app for all your work: tasks, invoices, expenses, receipts, clients, files and your money, set up for 32 kinds of work.

## What's new
- **Name:** Tallyo (was Tallyo). Logo is four tally bars with a yellow strike. `js/kit.js` is now `js/kit.js`.
- **Workspace (everyone):** Tasks (board/list/calendar, priorities, checklists), Notes & docs (headings, lists, checkboxes, pinning), Goals (progress bars), Expense reports (receipts + mileage, PDF, paid-back tracking).
- **32 jobs** in 5 categories, with new sections: Cases (lawyers), POS transactions, Gigs, Bookings (shortlets/hotels), Members (churches, gyms, associations), Repairs.
- **Video ads:** five built-in animated Tallyo Pro ads; admins can upload an MP4/WebM or paste an MP4/YouTube link (Admin → Pop-up ads). Skip unlocks after 5 seconds. Pro users never see ads.
- **Saved items:** every record opens in a detail panel; cards show status colour, progress and actions.
- **Home page:** new hero (photo in `img/hero-person.webp`), product tour, job switcher, pricing and FAQ.


HTML + Tailwind + Plus Jakarta Sans + Font Awesome frontend, Convex backend.

## Pages
**Public:** landing (`index.html`), pricing, contact, terms, login, signup, password reset, public quick-links page (`p.html?u=yourname`).

**Jobs:** after signup everyone picks what they do (16 jobs, plus up to 4 side jobs) on `app/onboarding.html`. Tallyo then shows the sections for those jobs. All job sections run on one engine, configured in `js/modules.js`, and store data in the `records` table.

**Files:** `app/files.html`, folders, uploads (including whole folders), drag and drop, previews; projects get their own file space. Free 250 MB, Pro 10 GB (`convex/files.ts`).

**Developer tools:** `app/devtools.html`, 13 in-browser tools, shown to programmers. Programmers also get the Code snippets section.

**Job sections:** appointments, invoices, quotes, measurements, projects & time, inventory, menu (public link), portfolio (public link), students & fees, trips, farm records, listings, content planner, events, job cards, plus orders.

**App (`/app`):**
- Dashboard
- Ledger (sales, expenses, credit)
- Orders
- Receipts (camera + AI reading)
- Spreadsheets + Analyse Excel
- Customers, products
- Tools (calculators, QR codes, PDF tools)
- Quick links
- Profile (logo or name, banner colour, dashboard picture, business details)
- Plan & billing
- Help

**Everywhere in the app:** the AI chat bubble, and the pop-up ad for free users (2 shows, 1 hour apart, then stops).

**Admin (`/admin`):** stats, users, payments, pop-up ads, support inbox, pricing.

## Run it
```bash
npm install
npx convex dev        # keep this running
npx http-server -p 3000 -c-1 .
```
⚠️ `js/config.js` holds your `CONVEX_URL` (already set to your dev deployment).

Make yourself admin after signing up:
```bash
npx convex run admin:makeAdmin '{"email":"you@example.com"}'
```

## Environment variables (Convex dashboard → Settings → Environment variables)
| Name | For |
|---|---|
| `ANTHROPIC_API_KEY` | AI chat bubble and AI receipt reading |
| `PAYSTACK_SECRET_KEY` | Payments (use `sk_test_…` while testing) |
| `APP_URL` | Where the site is hosted, e.g. `http://localhost:3000` |
| `RESEND_API_KEY`, `MAIL_FROM` | Password reset emails |

⚠️ Paystack webhook URL: `https://<your-deployment>.convex.site/paystack/webhook`

## Limits and prices
`convex/plans.ts`: free history window, sheets, receipts per month, daily free AI uses, credit costs, Pro prices. Prices can also be changed in Admin → Pricing.

## Customising
- **Dashboard picture:** tap the camera on the dashboard circle (or Profile → Dashboard picture). Upload a photo, use your logo, pick a preset or the tallyo bars, or turn it off.
- **Built-in ads:** edit `HOUSE_ADS` in `js/core.js`. Admin ads (Admin → Pop-up ads) always show first.
- **Photos on the marketing pages:** change the IDs in `PHOTOS` inside the build helpers, or swap the image links in the HTML.

## Adding or changing a job
Edit `PROFESSIONS` in `js/modules.js`: each job lists its sections (`mods`) and what it calls customers (`people`). To add a section, add an entry to `M` with its fields, statuses, actions and dashboard widget, then add its key to `MODULES` in `convex/records.ts`.
