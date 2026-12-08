# Tallyo: rebuild from scratch

This folder is the whole of Tallyo: the website and app (the HTML, `css/` and `js/` files), the
backend (`convex/`), and the files that make it installable (`manifest.webmanifest`, `sw.js`,
`offline.html`, `img/icons/`). It contains **no keys or passwords**. You add those yourself in
step 4, and they only ever live inside Convex.

Because your old copy was compromised, treat every old key as stolen. Do steps 1 and 2 first,
from a computer or phone you trust.

---

## 1. Lock your accounts (before anything else)
For each account below: change the password, turn on two-step sign-in, and use "sign out of
all other sessions" if it has one.

- Your email (it can reset everything else)
- GitHub, Netlify, Convex
- Paystack, Google (AI Studio / Gemini), Resend, Cloudflare (only if you use them)

## 2. Replace every key
Create a new key in each service and **delete the old one**. Deleting the old key is what locks
the attacker out.

| Service | Where | Convex name |
|---|---|---|
| Paystack | Dashboard → Settings → API Keys & Webhooks → generate new secret key | `PAYSTACK_SECRET_KEY` |
| Gemini | aistudio.google.com → Get API key → delete old, create new | `GEMINI_API_KEY` |
| Resend | resend.com → API Keys → delete old, create new | `RESEND_API_KEY` |
| Anthropic (only if used) | console.anthropic.com → API Keys | `ANTHROPIC_API_KEY` |
| Cloudflare TURN (only if used) | Cloudflare → Calls → TURN keys | `CLOUDFLARE_TURN_KEY_ID`, `CLOUDFLARE_TURN_API_TOKEN` |
| Convex | dashboard.convex.dev → your old project → Settings → delete every deploy key | none |
| Netlify | User settings → Applications → delete personal access tokens you didn't make | none |

## 3. Set up the project
You need Node.js 20 or newer.

```bash
cd tallyo
npm install
npx convex dev
```
`npx convex dev` asks you to log in, then to **create a new project**. Pick a new project, not
the old one. Leave it running.

Then copy `js/config.example.js` to `js/config.js` and paste in the `.convex.cloud` URL it
printed.

## 4. Add your keys to Convex (type them in the terminal, never in chat or in code)
```bash
npx convex env set APP_URL https://your-site.netlify.app
npx convex env set ADMIN_EMAILS you@yourdomain.com
npx convex env set AI_PROVIDER gemini
npx convex env set GEMINI_API_KEY <your new key>
npx convex env set PAYSTACK_SECRET_KEY <your new sk_live_ or sk_test_ key>
npx convex env set RESEND_API_KEY <your new key>
npx convex env set MAIL_FROM "Tallyo <hello@yourdomain.com>"
```
Optional, for video calls through firewalls: `TURN_URLS`, `TURN_USERNAME`, `TURN_CREDENTIAL`, or
`CLOUDFLARE_TURN_KEY_ID` and `CLOUDFLARE_TURN_API_TOKEN`. Optional, if you switch the AI to
Claude: `AI_PROVIDER anthropic`, `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL`.

Use `--prod` on each command (for example `npx convex env set --prod APP_URL …`) to set the same
values on the live deployment in step 5.

## 5. Go live
```bash
npx convex deploy
```
- Put the **production** `.convex.cloud` URL into `js/config.js`.
- In Paystack, set the webhook URL to `https://<your-production-deployment>.convex.site/paystack/webhook`.
- Netlify: create a new site and drag this `tallyo` folder in (or connect a fresh GitHub repo).
  The `_headers` file is picked up by itself. It lets the app update properly and adds
  basic security headers.
- Sign up on your site, then make yourself admin:
  `npx convex run --prod admin:makeAdmin '{"email":"you@yourdomain.com"}'`

## 6. Your old data (only if you still trust it)
If the old Convex project wasn't touched, you can copy its records across. Download a backup of
the old project from its Convex dashboard (Backups), then import it into the new one:
`npx convex import --prod <the-export>.zip`. If you're not sure the old data is clean, start
fresh instead.

---

## Check the convex folder (do this before `npx convex dev`)
Only these files belong in `convex/` (plus the `_generated` folder). Delete anything else, especially files left over from an old copy, such as `authDb.ts`:

- admin.ts
- ads.ts
- ai.ts
- auditlog.ts
- auth.ts
- authInternal.ts
- backup.ts
- billing.ts
- billingInternal.ts
- business.ts
- crons.ts
- customers.ts
- files.ts
- http.ts
- invoicepay.ts
- invoicepayInternal.ts
- ledger.ts
- lib.ts
- links.ts
- lock.ts
- meet.ts
- notifications.ts
- orders.ts
- plans.ts
- prefs.ts
- presence.ts
- products.ts
- receipts.ts
- records.ts
- schema.ts
- sheets.ts
- site.ts
- staff.ts
- support.ts
- teams.ts
- trash.ts
- tsconfig.json
- usage.ts
- users.ts

The safest way: unzip the new project into a fresh, empty folder. Copy only `js/config.js` and `.env.local` across from your old folder, then run `npx convex dev` there.

## Updating an existing Tallyo (October 31 update)
This update changes the backend (stock tracking and pictures on products, and files, folders and spreadsheets now go to the recycle bin). After copying the new files:
1. Run `npx convex deploy` so the new backend goes live. Existing data is kept; stock is only tracked on products where you switch it on.
2. Deploy the website folder to Netlify as usual.
3. Open the site once and clear old site data (see "If the site looks like a mix of old and new").

## Installing Tallyo as an app
It works on Android, iPhone, Windows, Mac and ChromeOS. Nothing goes through an app store.

- **Android / Chrome / Edge:** open the site and tap **Install** on the "Get the Tallyo app" pop-up,
  or use the **Install the app** button on the homepage.
- **iPhone / iPad (Safari):** tap the Install button and follow the three steps it shows
  (Share → Add to Home Screen).
- Once installed it opens full screen with its own icon. Long-press the icon for shortcuts:
  Record a sale, Who owes me, My tasks, Ask Tally AI.
- Without internet, Tallyo shows the last data it loaded, and new sales, expenses, payments and
  customers are saved on the device. They sync by themselves when the connection is back (or tap
  **Send now**). Saved data is wiped from the device when someone logs out.
- When you deploy a new version, people see "A new version of Tallyo is ready" and tap Refresh.

The app needs **https**. Netlify gives you that automatically.

## If the site looks like a mix of old and new
Your browser is still holding files from before. Open the site, press **F12**, go to **Application → Storage**, click **Clear site data**, then reload. (On a phone: browser settings → Site settings → your site → Clear data.) From this version on, the app always fetches fresh pages, css and js when online, so this won't happen again.

## When you change files
The service worker (`sw.js`) is generated. After editing pages, css or js, regenerate it so
installed apps pick up the change: `python3 builders/pwa_build.py` (see `builders/README.md`). If you can't run the builders, at
least change the `VERSION` line at the top of `sw.js` to any new text before deploying.

## Keeping it safe from now on
- Keys only ever go in `npx convex env set`. Never paste them in chat, in `js/`, or in a commit.
- `js/config.js` holds only the public Convex URL. That's fine to deploy.
- Admin rights are checked on the server (`ADMIN_EMAILS` plus `admin:makeAdmin`), not in the browser.
- Keep two-step sign-in on for GitHub, Netlify, Convex and Paystack.
