from base import *

app_page("app/_old_files.html", "My files", "files", '''
<h2 class="font-display font-bold text-2xl">My files</h2><p class="text-muted">Every document you've created, in one place.</p>
<div class="flex flex-wrap gap-2 mt-6"><select id="type" class="bz-input !w-auto" aria-label="Type"><option value="">All types</option><option value="invoice">Invoices</option><option value="receipt">Receipts</option><option value="quotation">Quotations</option><option value="proposal">Proposals</option><option value="contract">Contracts</option></select>
<input id="q" class="bz-input sm:!w-72" placeholder="Search by name or number" aria-label="Search"></div>
<section class="bz-panel mt-4 overflow-hidden"><div id="tbl" class="bz-scroll-x"></div></section>''', '''
const [docs, cons] = await Promise.all([api.q("documents:list", {}), api.q("contracts:list")]);
const all = [...docs.map((d) => ({ type: d.kind, name: d.number + " · " + d.customerName, date: d.createdAt, status: d.status, amount: d.total, href: "document.html?id=" + d._id })),
  ...cons.map((c) => ({ type: c.kind, name: c.title + " · " + c.clientName, date: c.createdAt, status: c.status, href: "contracts.html?id=" + c._id }))].sort((a, b) => b.date - a.date);
const ICON = { invoice: "fa-file-invoice", receipt: "fa-receipt", quotation: "fa-file-lines", proposal: "fa-file-signature", contract: "fa-file-contract" };
function render() {
  const t = document.getElementById("type").value, q = document.getElementById("q").value.toLowerCase();
  const list = all.filter((f) => (!t || f.type === t) && (!q || f.name.toLowerCase().includes(q)));
  document.getElementById("tbl").innerHTML = list.length ? `<table class="bz-table"><thead><tr><th>Name</th><th>Type</th><th>Created</th><th class="text-right">Amount</th><th>Status</th></tr></thead><tbody>` +
    list.map((f) => `<tr class="cursor-pointer" onclick="location.href='${f.href}'"><td><i class="fa-solid ${ICON[f.type]} text-muted mr-2"></i><span class="font-semibold">${esc(f.name)}</span></td><td class="capitalize text-muted">${f.type}</td><td class="text-muted">${date(f.date)}</td><td class="text-right bz-num">${f.amount != null ? money(f.amount) : ""}</td><td><span class="bz-chip bz-chip-${f.status}">${f.status}</span></td></tr>`).join("") + `</tbody></table>`
    : all.length ? `<p class="p-6 text-muted">Nothing matches.</p>` : empty("fa-folder-open", "No files yet", "Invoices, receipts, quotations and contracts you create appear here.", `<a href="document.html?kind=invoice" class="bz-btn bz-btn-primary">Create invoice</a>`);
}
document.getElementById("type").onchange = render; document.getElementById("q").oninput = render; render();
''')

app_page("app/settings.html", "Settings", "settings", '''
<div class="max-w-3xl space-y-6">
<form id="bf" class="bz-panel bz-panel-pad space-y-4">
  <div><h2 class="font-display font-bold text-xl">Business profile</h2><p class="text-sm text-muted">Shown on your invoices, receipts, quotations and link page.</p></div>
  <div class="flex items-center gap-4"><div id="logo" class="w-20 h-20 rounded-xl border border-line bg-paper grid place-items-center overflow-hidden text-muted"><i class="fa-regular fa-image text-xl"></i></div>
    <label class="bz-btn bz-btn-ghost bz-btn-sm cursor-pointer"><i class="fa-solid fa-upload"></i>Upload logo<input type="file" id="lf" accept="image/png,image/jpeg,image/webp" class="sr-only"></label></div>
  <div><label class="bz-label" for="bn">Business name</label><input id="bn" name="name" class="bz-input" required></div>
  <div class="grid sm:grid-cols-2 gap-3"><div><label class="bz-label" for="bp">Phone</label><input id="bp" name="phone" class="bz-input"></div><div><label class="bz-label" for="be">Email</label><input id="be" name="email" type="email" class="bz-input"></div></div>
  <div><label class="bz-label" for="ba">Address</label><input id="ba" name="address" class="bz-input"></div>
  <div class="grid sm:grid-cols-3 gap-3"><div><label class="bz-label" for="bk">Bank</label><input id="bk" name="bankName" class="bz-input"></div><div><label class="bz-label" for="bacn">Account number</label><input id="bacn" name="accountNumber" inputmode="numeric" class="bz-input"></div><div><label class="bz-label" for="bacm">Account name</label><input id="bacm" name="accountName" class="bz-input"></div></div>
  <div><label class="bz-label" for="bfn">Footer note</label><input id="bfn" name="footerNote" class="bz-input" placeholder="e.g. RC 1234567 · Thank you for your patronage"></div>
  <button class="bz-btn bz-btn-primary" data-busy="Saving…">Save business profile</button>
</form>
<form id="pf" class="bz-panel bz-panel-pad space-y-4"><h2 class="font-display font-bold text-xl">Your profile</h2>
  <div><label class="bz-label" for="un">Name</label><input id="un" class="bz-input" required></div><div><span class="bz-label">Email</span><p id="ue" class="text-muted"></p></div>
  <button class="bz-btn bz-btn-primary" data-busy="Saving…">Save profile</button></form>
<form id="wf" class="bz-panel bz-panel-pad space-y-4"><h2 class="font-display font-bold text-xl">Change password</h2>
  <div class="grid sm:grid-cols-2 gap-3"><div><label class="bz-label" for="cp">Current password</label><input id="cp" type="password" class="bz-input" autocomplete="current-password" required></div>
  <div><label class="bz-label" for="np">New password</label><input id="np" type="password" minlength="8" class="bz-input" autocomplete="new-password" required></div></div>
  <button class="bz-btn bz-btn-primary" data-busy="Saving…">Change password</button><p class="bz-help">This signs you out on other devices.</p></form>
<section class="bz-panel bz-panel-pad"><h2 class="font-display font-bold text-xl">Sessions</h2><p class="text-sm text-muted mt-1">Lost a phone? Sign out everywhere, including here.</p><button id="outall" class="bz-btn bz-btn-danger mt-4">Sign out of all devices</button></section>
</div>''', '''
const $ = (id) => document.getElementById(id);
let biz = await api.q("business:get");
const showLogo = (u) => { if (u) $("logo").innerHTML = `<img src="${esc(u)}" alt="Logo" class="w-full h-full object-contain">`; };
if (biz) { const f = $("bf"); ["name", "phone", "email", "address", "bankName", "accountNumber", "accountName", "footerNote"].forEach((k) => f[k].value = biz[k] || ""); showLogo(biz.logoUrl); }
$("un").value = me.name; $("ue").textContent = me.email;
$("bf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("button"), async () => { const d = formData(e.target); Object.keys(d).forEach((k) => { if (!d[k]) d[k] = undefined; }); await api.m("business:save", d); toast("Business profile saved"); }); };
$("lf").onchange = async (e) => { const f = e.target.files[0]; if (!f) return;
  if (f.size > 2 * 1024 * 1024) return toast("Logo must be under 2 MB.", "err");
  try { const url = await api.m("business:uploadUrl"); const r = await fetch(url, { method: "POST", headers: { "Content-Type": f.type }, body: f });
    const { storageId } = await r.json(); await api.m("business:setLogo", { storageId }); biz = await api.q("business:get"); showLogo(biz.logoUrl); toast("Logo updated"); }
  catch (err) { toast(err.message, "err"); } };
$("pf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("button"), async () => { await api.m("users:updateProfile", { name: $("un").value }); toast("Profile saved"); }); };
$("wf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("button"), async () => { await api.a("auth:changePassword", { current: $("cp").value, next: $("np").value }); e.target.reset(); toast("Password changed"); }); };
$("outall").onclick = async () => { if (!(await BZ.confirm("Sign out of every device, including this one?", { ok: "Sign out everywhere" }))) return; await api.m("users:logoutAll", {}, { silent: true }).catch(() => {}); BZ.Token.clear(); location.href = "../login.html"; };
''')

# app/billing.html now built by billing_v2.py

app_page("app/help.html", "Help", "help", '''
<div class="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
<div>
  <h2 class="text-2xl font-extrabold tracking-tight">Help</h2>
  <div class="mt-6 divide-y divide-line border-y border-line bg-white rounded-xl px-5">
''' + ''.join(f'<details class="py-4 group"><summary class="font-semibold cursor-pointer list-none flex justify-between gap-4">{q}<i class="fa-solid fa-plus text-muted group-open:rotate-45 transition-transform"></i></summary><p class="text-muted mt-3 leading-relaxed">{a}</p></details>' for q,a in [
  ("How do I add a sale or expense?", "Tap + Sale or + Expense on the dashboard or in the Ledger. Enter what it was and the amount; everything else is optional."),
  ("What's a credit sale?", "A sale the customer hasn't fully paid for. Tick “Customer hasn't paid in full”, enter what they paid, and Tallyo tracks the balance under “Who owes you” until you record the rest."),
  ("How do orders reach my ledger?", "When you mark an order as delivered, Tallyo adds it to your ledger as a sale, including any unpaid balance."),
  ("How does receipt reading work?", "Snap or upload a receipt, then tap “Fill in with AI”. Tallyo reads the vendor, total and date for you to check. You get 2 free reads a day, then 2 credits each."),
  ("What can the chat bubble answer?", "Questions about your own business: sales, spending, best sellers, who owes you, orders due. It only uses what you've recorded in Tallyo. Free accounts get 3 questions a day."),
  ("How do I analyse an Excel file?", "Open Analyse Excel, upload the file, and check that the Date, Item and Amount columns are picked correctly. Tallyo shows totals, best sellers and trends, and can add the rows to your ledger."),
  ("How do tasks, notes and goals work?", "They're under Workspace in the sidebar for everyone. Tasks have boards, a calendar, priorities and checklists; tick them off right from the dashboard. Notes support headings, lists and checkboxes. Goals show a progress bar you update as you go."),
  ("How do I make an expense report?", "Open Expense reports, create a report, then tap “Add receipts” to pull in receipts you've snapped, add mileage, and download it as a PDF. Mark it “Paid back” when you get the money and it goes into your ledger."),
  ("How do I change what I do?", "Tap “Change” next to your job on the dashboard, or go to Profile → What you do. Your sections update straight away and your data stays."),
  ("Can I keep files for a project?", "Yes. Open a project and tap Files, or use Files in the sidebar. Create folders, upload files or whole folders, and drag files in from your computer."),
  ("How do I put my logo on Tallyo?", "Go to Profile, upload your logo, choose “Logo image” and save. Pick a banner colour there too."),
  ("I paid but my plan didn't change", "Payments usually confirm within seconds. If not, send us your payment reference from Plan & billing using the form on this page."),
]) + '''
  </div>
</div>
<form id="f" class="bz-panel bz-panel-pad space-y-4 lg:sticky lg:top-24"><h3 class="font-semibold text-lg">Contact support</h3>
  <div><label class="bz-label" for="msg">How can we help?</label><textarea id="msg" class="bz-input" rows="6" required></textarea></div>
  <button class="bz-btn bz-btn-primary w-full" data-busy="Sending…">Send message</button><p class="bz-help">We reply to your account email.</p></form>
</div><div class="bz-card p-5 mt-6 flex flex-wrap items-center justify-between gap-3"><div><b>Page tips</b><p class="text-sm text-muted">The small card with tips and shortcuts that slides in when you open a page.</p></div><button class="bz-btn bz-btn-ghost bz-btn-sm" onclick="localStorage.removeItem('tally_tips_off');localStorage.removeItem('tally_tips_seen');BZ.toast('Tips are back on')"><i class="fa-solid fa-lightbulb"></i>Turn tips back on</button></div>''', '''
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("button"), async () => {
  await api.m("support:submit", { name: me.name, email: me.email, message: document.getElementById("msg").value }); e.target.reset(); toast("Message sent. We'll reply by email."); }); };
''')
print("ok")
