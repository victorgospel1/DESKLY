from base import *

# ---------------- HOME ----------------
home = head("BizSuite: invoices, receipts and business analytics", 0) + '''<body>
''' + pub_header() + '''
<main>
<section class="max-w-6xl mx-auto px-5 pt-14 md:pt-20 pb-16 grid lg:grid-cols-[1.1fr_.9fr] gap-12 items-center">
  <div>
    <h1 class="font-display font-bold text-[2.6rem] leading-[1.05] md:text-6xl md:leading-[1.02] max-w-[14ch]">Get paid, keep records, know your numbers.</h1>
    <p class="mt-6 text-lg text-ink/75 max-w-[52ch] leading-relaxed">Send invoices and receipts from your phone, record every sale and expense, and see exactly how much your business is making each month.</p>
    <div class="mt-8 flex flex-wrap gap-3">
      <a href="signup.html" class="bz-btn bz-btn-primary !px-5 !py-3 !text-base">Create free account</a>
      <a href="#tools" class="bz-btn bz-btn-ghost !px-5 !py-3 !text-base">See the tools</a>
    </div>
    <p class="mt-4 text-sm text-muted">Free plan, no card needed. Pay in Naira when you upgrade.</p>
  </div>

  <!-- Hero: a real invoice, stamped paid -->
  <div class="relative">
    <div class="bz-panel shadow-[0_30px_60px_-30px_rgba(22,35,46,.35)] p-6 md:p-7 relative overflow-hidden bz-num" aria-label="Example invoice">
      <div class="flex items-start justify-between">
        <div><div class="font-display font-bold text-lg">Adaeze Fabrics</div><div class="text-sm text-muted">Main Market, Onitsha</div></div>
        <div class="text-right"><div class="text-xs text-muted">Invoice</div><div class="font-semibold">INV-0042</div></div>
      </div>
      <div class="bz-stamp">PAID</div>
      <div class="mt-6 text-sm"><span class="text-muted">Billed to</span><div class="font-semibold">Chuks Okafor</div></div>
      <table class="w-full mt-5 text-sm">
        <thead><tr class="text-muted text-xs"><th class="text-left font-semibold pb-2 border-b-2 border-ink">Item</th><th class="text-right font-semibold pb-2 border-b-2 border-ink">Qty</th><th class="text-right font-semibold pb-2 border-b-2 border-ink">Amount</th></tr></thead>
        <tbody>
          <tr><td class="py-2.5 border-b border-line">Ankara wax, 6 yards</td><td class="text-right border-b border-line">4</td><td class="text-right border-b border-line">₦72,000</td></tr>
          <tr><td class="py-2.5 border-b border-line">Lace, George</td><td class="text-right border-b border-line">2</td><td class="text-right border-b border-line">₦96,000</td></tr>
          <tr><td class="py-2.5 border-b border-line">Delivery</td><td class="text-right border-b border-line">1</td><td class="text-right border-b border-line">₦3,500</td></tr>
        </tbody>
      </table>
      <div class="flex justify-between items-end mt-5"><span class="text-sm text-muted">Paid by transfer · 2 Oct</span><div class="text-right"><div class="text-xs text-muted">Total</div><div class="font-display font-bold text-2xl">₦171,500</div></div></div>
    </div>
    <div class="hidden sm:flex absolute -bottom-6 -left-6 bz-panel px-4 py-3 items-center gap-3 shadow-lg bz-num">
      <span class="w-9 h-9 rounded-full bg-ledger-mint text-ledger grid place-items-center"><i class="fa-solid fa-arrow-trend-up"></i></span>
      <div><div class="text-xs text-muted">October sales so far</div><div class="font-semibold">₦1,284,000 <span class="text-ledger text-sm">+18%</span></div></div>
    </div>
  </div>
</section>

<section id="tools" class="border-t border-line bg-white">
  <div class="max-w-6xl mx-auto px-5 py-16 md:py-20">
    <h2 class="font-display font-bold text-3xl md:text-4xl max-w-[22ch]">One account for the paperwork, the records and the marketing.</h2>
    <p class="text-muted mt-3 max-w-[60ch] text-lg">Your customers, products and business details are shared across every tool, so you type them once.</p>
    <div class="grid md:grid-cols-3 gap-x-10 gap-y-12 mt-12">
      <div>
        <h3 class="font-semibold text-lg flex items-center gap-2"><i class="fa-solid fa-file-invoice text-ledger"></i>Get paid</h3>
        <ul class="mt-4 space-y-4 text-[15px]">
          <li><b>Invoices</b><div class="text-muted">Track paid, part-paid and overdue. Share on WhatsApp or as PDF.</div></li>
          <li><b>Receipts</b><div class="text-muted">Numbered receipts with your logo in a few taps.</div></li>
          <li><b>Quotations</b><div class="text-muted">Send prices first, turn them into an invoice when the customer agrees.</div></li>
          <li><b>Proposals & contracts</b><div class="text-muted">AI drafts the document; your client signs online.</div></li>
        </ul>
      </div>
      <div>
        <h3 class="font-semibold text-lg flex items-center gap-2"><i class="fa-solid fa-chart-line text-ledger"></i>Know your numbers</h3>
        <ul class="mt-4 space-y-4 text-[15px]">
          <li><b>Business analytics</b><div class="text-muted">Sales, expenses, profit, best products, best customers and who owes you.</div></li>
          <li><b>Expenses</b><div class="text-muted">Log spending by category, or import from Excel.</div></li>
          <li><b>Monthly goals</b><div class="text-muted">Set a sales target and watch progress all month.</div></li>
          <li><b>AI insights</b><div class="text-muted">Ask "which product made me the most money in August?" and get a straight answer.</div></li>
        </ul>
      </div>
      <div>
        <h3 class="font-semibold text-lg flex items-center gap-2"><i class="fa-solid fa-bullhorn text-ledger"></i>Sell more</h3>
        <ul class="mt-4 space-y-4 text-[15px]">
          <li><b>AI writer</b><div class="text-muted">Captions, product descriptions, adverts and WhatsApp broadcasts, including Pidgin.</div></li>
          <li><b>Image tools</b><div class="text-muted">Enhance phone photos, remove backgrounds, resize for Instagram and Jiji.</div></li>
          <li><b>Link page & QR codes</b><div class="text-muted">One page with your WhatsApp, socials and links. QR codes for payments and menus.</div></li>
          <li><b>PDF tools</b><div class="text-muted">Merge, split and turn photos into PDFs.</div></li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="max-w-6xl mx-auto px-5 py-16 md:py-20">
  <h2 class="font-display font-bold text-3xl md:text-4xl">How the numbers fill themselves in</h2>
  <ol class="grid md:grid-cols-3 gap-8 mt-10">
    <li class="border-t-2 border-ink pt-5"><div class="font-display font-bold text-2xl text-ledger">1</div><h3 class="font-semibold text-lg mt-2">Send an invoice or receipt</h3><p class="text-muted mt-1">Pick the customer and products you saved once. Totals calculate for you.</p></li>
    <li class="border-t-2 border-ink pt-5"><div class="font-display font-bold text-2xl text-ledger">2</div><h3 class="font-semibold text-lg mt-2">Mark it paid</h3><p class="text-muted mt-1">Record full or part payments by cash, transfer or POS.</p></li>
    <li class="border-t-2 border-ink pt-5"><div class="font-display font-bold text-2xl text-ledger">3</div><h3 class="font-semibold text-lg mt-2">Your analytics update</h3><p class="text-muted mt-1">Sales, profit, top products and customers who owe you, without a spreadsheet.</p></li>
  </ol>
</section>

<section class="bg-ink text-white">
  <div class="max-w-6xl mx-auto px-5 py-16 grid md:grid-cols-2 gap-10 items-center">
    <div><h2 class="font-display font-bold text-3xl md:text-4xl">Start free. Upgrade when it pays for itself.</h2>
    <p class="mt-4 text-white/75 text-lg max-w-[48ch]">The free plan covers 20 documents a month and 30 days of analytics. Pro removes the limits and adds monthly AI credits.</p></div>
    <div class="flex flex-wrap gap-3 md:justify-end"><a href="pricing.html" class="bz-btn !bg-white !text-ink !px-5 !py-3">Compare plans</a><a href="signup.html" class="bz-btn bz-btn-primary !px-5 !py-3">Create free account</a></div>
  </div>
</section>

<section class="max-w-3xl mx-auto px-5 py-16 md:py-20">
  <h2 class="font-display font-bold text-3xl">Questions</h2>
  <div class="mt-8 divide-y divide-line border-y border-line">
    <details class="py-4 group"><summary class="font-semibold cursor-pointer list-none flex justify-between">Do I need an accountant to use this?<i class="fa-solid fa-plus text-muted group-open:rotate-45 transition-transform"></i></summary><p class="text-muted mt-3">No. You record sales and expenses as they happen and the reports are built for you in plain language.</p></details>
    <details class="py-4 group"><summary class="font-semibold cursor-pointer list-none flex justify-between">Can I use it on my phone?<i class="fa-solid fa-plus text-muted group-open:rotate-45 transition-transform"></i></summary><p class="text-muted mt-3">Yes. Every tool works in your phone's browser, and pages are kept light for slow networks.</p></details>
    <details class="py-4 group"><summary class="font-semibold cursor-pointer list-none flex justify-between">How do I pay for Pro?<i class="fa-solid fa-plus text-muted group-open:rotate-45 transition-transform"></i></summary><p class="text-muted mt-3">With card, bank transfer or USSD through Paystack, in Naira.</p></details>
    <details class="py-4 group"><summary class="font-semibold cursor-pointer list-none flex justify-between">What are credits?<i class="fa-solid fa-plus text-muted group-open:rotate-45 transition-transform"></i></summary><p class="text-muted mt-3">AI writing and AI image editing use credits after your free daily uses. Pro includes credits every month, and you can top up anytime.</p></details>
    <details class="py-4 group"><summary class="font-semibold cursor-pointer list-none flex justify-between">Is my business data private?<i class="fa-solid fa-plus text-muted group-open:rotate-45 transition-transform"></i></summary><p class="text-muted mt-3">Yes. Only you can see your records. We never sell your data.</p></details>
  </div>
</section>
</main>
''' + pub_footer() + '</body></html>'
write("index.html", home)

# ---------------- PRICING ----------------
pricing = head("Pricing", 0) + '<body>' + pub_header() + '''
<main class="max-w-6xl mx-auto px-5 pt-14 pb-10">
  <h1 class="font-display font-bold text-4xl md:text-5xl">Pricing</h1>
  <p class="text-muted text-lg mt-3 max-w-[56ch]">Start on the free plan. Pay in Naira with card, transfer or USSD when you need more.</p>
  <div class="grid md:grid-cols-2 gap-6 mt-10 max-w-4xl">
    <div class="bz-panel bz-panel-pad">
      <h2 class="font-display font-bold text-2xl">Free</h2><div class="font-display font-bold text-4xl mt-3 bz-num">₦0</div><div class="text-muted">forever</div>
      <ul class="mt-6 space-y-3 text-[15px]">
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>20 invoices, receipts or quotations a month</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>Analytics for the last 30 days</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>3 AI writer uses a day</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>2 free AI image edits a day</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>Link page with 5 links</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>PDF tools, QR codes, resize and compress: unlimited</li>
      </ul>
      <a href="signup.html" class="bz-btn bz-btn-ghost w-full mt-8">Create free account</a>
    </div>
    <div class="bz-panel bz-panel-pad !border-ledger !border-2">
      <h2 class="font-display font-bold text-2xl">Pro</h2>
      <div class="font-display font-bold text-4xl mt-3 bz-num" id="p-month">…</div><div class="text-muted">per month, or <span id="p-year" class="bz-num">…</span> a year</div>
      <ul class="mt-6 space-y-3 text-[15px]">
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>Unlimited invoices, receipts and quotations</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>Full analytics history, reports and exports</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>AI business insights</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>300 credits every month for AI and image tools</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>Batch image editing</li>
        <li><i class="fa-solid fa-check text-ledger mr-2"></i>Link page with up to 30 links</li>
      </ul>
      <a href="app/billing.html" class="bz-btn bz-btn-primary w-full mt-8">Upgrade to Pro</a>
    </div>
  </div>
  <div class="mt-14 max-w-4xl">
    <h2 class="font-display font-bold text-2xl">Credit top-ups</h2>
    <p class="text-muted mt-2">For extra AI writing and image editing. Credits never expire.</p>
    <div class="bz-panel mt-5 bz-scroll-x"><table class="bz-table"><thead><tr><th>Use</th><th>Cost</th></tr></thead><tbody>
      <tr><td>AI writer, AI insights, contract drafting</td><td>1 credit</td></tr>
      <tr><td>Enhance, upscale or remove background</td><td>2 credits per image</td></tr>
      <tr><td id="c-100">100 credits</td><td class="bz-num" id="c-100p">…</td></tr>
      <tr><td id="c-500">500 credits</td><td class="bz-num" id="c-500p">…</td></tr>
    </tbody></table></div>
  </div>
</main>''' + pub_footer() + '''
<script>
BZ.api.q("billing:prices", {}, { auth: false }).then((p) => {
  const n = (k) => BZ.money(p[k].amount / 100);
  document.getElementById("p-month").textContent = n("pro_monthly");
  document.getElementById("p-year").textContent = n("pro_yearly");
  document.getElementById("c-100p").textContent = n("credits_100");
  document.getElementById("c-500p").textContent = n("credits_500");
}).catch(() => {});
</script></body></html>'''
write("pricing.html", pricing)

# ---------------- ABOUT ----------------
about = head("About", 0) + '<body>' + pub_header() + '''
<main class="max-w-3xl mx-auto px-5 pt-14">
  <h1 class="font-display font-bold text-4xl md:text-5xl">Built for the way Nigerian businesses actually work</h1>
  <div class="mt-8 space-y-5 text-lg leading-relaxed text-ink/85">
    <p>Most small businesses run on WhatsApp chats, paper receipts and memory. That works until you need to know who still owes you, which product actually makes money, or whether this month was better than last.</p>
    <p><span data-app-name></span> puts the everyday paperwork and the numbers behind it in one place. Create an invoice, get paid, and your sales report updates on its own. Write a product caption, clean up a product photo, share your link page, all from the same account.</p>
    <p>Everything is priced in Naira, works on a phone browser, and is kept light for slow networks.</p>
  </div>
  <a href="signup.html" class="bz-btn bz-btn-primary mt-10">Create free account</a>
</main>''' + pub_footer() + '</body></html>'
write("about.html", about)

# ---------------- CONTACT ----------------
contact = head("Contact", 0) + '<body>' + pub_header() + '''
<main class="max-w-6xl mx-auto px-5 pt-14 grid md:grid-cols-2 gap-12">
  <div><h1 class="font-display font-bold text-4xl md:text-5xl">Contact us</h1>
  <p class="text-muted text-lg mt-4 max-w-[44ch]">Questions about your account, payments or a tool? Send a message and we'll reply by email, usually within a day.</p>
  <p class="mt-6"><i class="fa-regular fa-envelope mr-2 text-ledger"></i><a id="sup-mail" class="font-semibold hover:underline"></a></p></div>
  <form id="f" class="bz-panel bz-panel-pad space-y-4">
    <div><label class="bz-label" for="n">Your name</label><input id="n" name="name" class="bz-input" required></div>
    <div><label class="bz-label" for="e">Email</label><input id="e" name="email" type="email" class="bz-input" required></div>
    <div><label class="bz-label" for="m">Message</label><textarea id="m" name="message" class="bz-input" rows="6" required></textarea></div>
    <button class="bz-btn bz-btn-primary w-full" data-busy="Sending…">Send message</button>
  </form>
</main>''' + pub_footer() + '''
<script>
const mail = BZ.CFG.SUPPORT_EMAIL; const a = document.getElementById("sup-mail"); a.textContent = mail; a.href = "mailto:" + mail;
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => { await BZ.api.m("support:submit", BZ.formData(f), { silent: true }); f.reset(); BZ.toast("Message sent. We'll reply by email."); }); };
</script></body></html>'''
write("contact.html", contact)

# ---------------- LEGAL ----------------
legal = head("Terms & privacy", 0) + '<body>' + pub_header() + '''
<main class="max-w-3xl mx-auto px-5 pt-14 leading-relaxed">
  <h1 class="font-display font-bold text-4xl">Terms & privacy</h1>
  <p class="text-muted mt-2">⚠️ Template text. Have a lawyer review before launch.</p>
  <h2 id="terms" class="font-display font-bold text-2xl mt-10">Terms of service</h2>
  <p class="mt-3">By creating an account you agree to use <span data-app-name></span> lawfully and to keep your login details private. You are responsible for the accuracy of documents you create and send. We may suspend accounts used for fraud or abuse.</p>
  <p class="mt-3">Paid plans run for the period purchased and do not renew automatically. Credits are added to your account immediately after payment and do not expire.</p>
  <h2 id="privacy" class="font-display font-bold text-2xl mt-10">Privacy policy</h2>
  <p class="mt-3">We store the information you enter (business details, customers, products, documents, expenses) to provide the service. Only you can see your business records. Payment card details are handled by Paystack and never touch our servers.</p>
  <p class="mt-3">When you use AI tools, the text or image you submit is sent to our AI providers only to produce your result. We don't sell your data. You can ask us to delete your account and data at any time from the contact page.</p>
  <h2 id="refunds" class="font-display font-bold text-2xl mt-10">Refund policy</h2>
  <p class="mt-3">If a payment goes through but your plan or credits don't appear, contact us with your payment reference and we'll fix it or refund you. Unused Pro time can be refunded within 7 days of purchase.</p>
</main>''' + pub_footer() + '</body></html>'
write("legal.html", legal)

# ---------------- BLOG ----------------
blog = head("Guides", 0) + '<body>' + pub_header() + '''
<main class="max-w-3xl mx-auto px-5 pt-14">
  <h1 class="font-display font-bold text-4xl md:text-5xl">Guides</h1>
  <p class="text-muted text-lg mt-3">Practical help with pricing, records, getting paid and selling online.</p>
  <div id="list" class="mt-10 divide-y divide-line border-y border-line"><div class="py-6"><div class="bz-skel h-5 w-2/3"></div><div class="bz-skel h-4 w-full mt-3"></div></div></div>
</main>''' + pub_footer() + '''
<script>
BZ.api.q("posts:list", {}, { auth: false }).then((rows) => {
  const el = document.getElementById("list");
  el.innerHTML = rows.length ? rows.map((p) => `<a href="post.html?s=${encodeURIComponent(p.slug)}" class="block py-6 group"><div class="text-sm text-muted">${BZ.date(p.createdAt)}</div>
    <h2 class="font-display font-semibold text-2xl mt-1 group-hover:text-ledger">${BZ.esc(p.title)}</h2><p class="text-muted mt-2">${BZ.esc(p.excerpt)}</p></a>`).join("")
    : `<p class="py-8 text-muted">No guides published yet.</p>`;
}).catch((e) => document.getElementById("list").innerHTML = `<p class="py-8 text-danger">${BZ.esc(e.message)}</p>`);
</script></body></html>'''
write("blog.html", blog)

post = head("Guide", 0) + '<body>' + pub_header() + '''
<main class="max-w-2xl mx-auto px-5 pt-14"><article id="post"><div class="bz-skel h-10 w-3/4"></div></article>
<a href="blog.html" class="inline-block mt-12 text-ledger font-semibold">All guides</a></main>''' + pub_footer() + '''
<script>
BZ.api.q("posts:get", { slug: BZ.param("s") || "" }, { auth: false }).then((p) => {
  const el = document.getElementById("post");
  if (!p) { el.innerHTML = `<h1 class="font-display font-bold text-3xl">Guide not found</h1>`; return; }
  document.title = p.title;
  const body = BZ.esc(p.body).split(/\\n{2,}/).map((para) => `<p class="mt-5">${para.replace(/\\n/g, "<br>")}</p>`).join("");
  el.innerHTML = `<div class="text-sm text-muted">${BZ.date(p.createdAt)}</div><h1 class="font-display font-bold text-4xl md:text-5xl mt-2 leading-tight">${BZ.esc(p.title)}</h1><div class="text-lg leading-relaxed text-ink/85 mt-6">${body}</div>`;
});
</script></body></html>'''
write("post.html", post)

# ---------------- AUTH ----------------
def auth_shell(title, inner, script):
    return head(title, 0) + '''<body class="min-h-screen grid lg:grid-cols-2">
<div class="flex flex-col px-5 py-8 md:px-12">
  <a href="index.html" class="flex items-center gap-2.5"><span class="w-8 h-8 rounded-lg bg-ledger text-white grid place-items-center"><i class="fa-solid fa-book-open text-sm"></i></span><span class="font-display font-bold text-lg" data-app-name></span></a>
  <div class="flex-1 flex items-center"><div class="w-full max-w-sm mx-auto py-10">''' + inner + '''</div></div>
</div>
<div class="hidden lg:flex bg-ledger text-white p-14 flex-col justify-end">
  <p class="font-display font-semibold text-3xl leading-snug max-w-[24ch]">Every invoice you send becomes a line in your sales report.</p>
  <p class="mt-4 text-white/75 max-w-[44ch]">Invoices, receipts, expenses and analytics in one place, priced in Naira.</p>
</div>
<script>''' + script + '''</script></body></html>'''

login = auth_shell("Log in", '''
  <h1 class="font-display font-bold text-3xl">Log in</h1>
  <p class="text-muted mt-2">New here? <a href="signup.html" class="text-ledger font-semibold hover:underline">Create a free account</a></p>
  <form id="f" class="mt-8 space-y-4">
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" class="bz-input" required></div>
    <div><div class="flex justify-between"><label class="bz-label" for="pw">Password</label><a href="forgot.html" class="text-sm text-ledger hover:underline">Forgot password?</a></div>
    <input id="pw" name="password" type="password" autocomplete="current-password" class="bz-input" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3" data-busy="Logging in…">Log in</button>
  </form>''', '''
if (BZ.Token.get()) location.href = "app/dashboard.html";
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    const r = await BZ.api.a("auth:login", BZ.formData(f), { auth: false });
    BZ.Token.set(r.token);
    const next = BZ.param("next");
    location.href = next && /^(app|admin)\\//.test(next) ? next : "app/dashboard.html";
  });
};''')
write("login.html", login)

signup = auth_shell("Create account", '''
  <h1 class="font-display font-bold text-3xl">Create your free account</h1>
  <p class="text-muted mt-2">Already have one? <a href="login.html" class="text-ledger font-semibold hover:underline">Log in</a></p>
  <form id="f" class="mt-8 space-y-4">
    <div><label class="bz-label" for="name">Your name</label><input id="name" name="name" autocomplete="name" class="bz-input" required></div>
    <div><label class="bz-label" for="biz">Business name</label><input id="biz" name="businessName" autocomplete="organization" class="bz-input" placeholder="e.g. Adaeze Fabrics"></div>
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" class="bz-input" required></div>
    <div><label class="bz-label" for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="new-password" minlength="8" class="bz-input" required><p class="bz-help">At least 8 characters.</p></div>
    <button class="bz-btn bz-btn-primary w-full !py-3" data-busy="Creating account…">Create account</button>
    <p class="text-xs text-muted">By creating an account you agree to the <a href="legal.html" class="underline">terms and privacy policy</a>.</p>
  </form>''', '''
if (BZ.Token.get()) location.href = "app/dashboard.html";
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    const r = await BZ.api.a("auth:signup", BZ.formData(f), { auth: false });
    BZ.Token.set(r.token); location.href = "app/dashboard.html?welcome=1";
  });
};''')
write("signup.html", signup)

forgot = auth_shell("Reset password", '''
  <h1 class="font-display font-bold text-3xl">Reset your password</h1>
  <p class="text-muted mt-2">Enter your account email and we'll send you a reset link.</p>
  <form id="f" class="mt-8 space-y-4">
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" class="bz-input" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3" data-busy="Sending…">Send reset link</button>
  </form>
  <p id="done" hidden class="mt-6 p-4 rounded-lg bg-ledger-mint text-ledger-deep">If that email has an account, a reset link is on its way. Check your inbox and spam folder.</p>
  <a href="login.html" class="inline-block mt-6 text-ledger font-semibold">Back to log in</a>''', '''
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => { await BZ.api.a("auth:requestReset", BZ.formData(f), { auth: false }); f.hidden = true; document.getElementById("done").hidden = false; });
};''')
write("forgot.html", forgot)

reset = auth_shell("Set new password", '''
  <h1 class="font-display font-bold text-3xl">Set a new password</h1>
  <form id="f" class="mt-8 space-y-4">
    <div><label class="bz-label" for="pw">New password</label><input id="pw" name="password" type="password" minlength="8" autocomplete="new-password" class="bz-input" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3" data-busy="Saving…">Save password</button>
  </form>''', '''
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    await BZ.api.a("auth:resetPassword", { token: BZ.param("t") || "", password: f.password.value }, { auth: false });
    BZ.toast("Password saved. Log in with your new password."); setTimeout(() => location.href = "login.html", 1200);
  });
};''')
write("reset.html", reset)
print("public ok")
