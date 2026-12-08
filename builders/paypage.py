# Public invoice payment page: pay.html?t=<token>
from base import head, write, logo

STYLE = '''<style>
.pp{min-height:100vh;background:#F4F5F7;padding:28px 16px 60px;font-family:Inter,system-ui,sans-serif;color:#14161A}
.pp-card{max-width:560px;margin:0 auto;background:#fff;border:1px solid #E6E8EC;border-radius:22px;box-shadow:0 18px 50px -24px rgba(20,22,26,.25);overflow:hidden}
.pp-top{padding:24px 24px 18px;display:flex;gap:14px;align-items:center;border-bottom:1px solid #EEF0F3}
.pp-logo{width:48px;height:48px;border-radius:14px;background:#14161A;color:#fff;display:grid;place-items:center;font-weight:800;font-size:20px;flex:none;overflow:hidden}
.pp-logo img{width:100%;height:100%;object-fit:cover}
.pp-biz{font-weight:700;font-size:17px;line-height:1.2}.pp-sub{color:#6B7280;font-size:13px;margin-top:2px}
.pp-amt{padding:22px 24px;background:linear-gradient(135deg,#16A34A,#0E7A3A);color:#fff}
.pp-amt small{opacity:.85;font-size:13px;font-weight:600}.pp-amt b{display:block;font-size:34px;letter-spacing:-.02em;margin-top:2px;font-variant-numeric:tabular-nums}
.pp-amt .pp-due{font-size:13px;opacity:.9;margin-top:4px}
.pp-paid{background:linear-gradient(135deg,#2563EB,#1E40AF)}
.pp-sec{padding:18px 24px;border-bottom:1px solid #EEF0F3}
.pp-sec h3{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#6B7280;font-weight:700;margin:0 0 10px}
.pp-line{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:6px 0}.pp-line span:first-child{min-width:0;overflow-wrap:anywhere}
.pp-line b,.pp-line span:last-child{font-variant-numeric:tabular-nums;white-space:nowrap}
.pp-tot{border-top:1px dashed #D9DCE1;margin-top:8px;padding-top:10px;font-weight:700}
.pp-in{width:100%;border:1.5px solid #D9DCE1;border-radius:12px;padding:12px 14px;font-size:15px;outline:none;font-family:inherit}
.pp-in:focus{border-color:#16A34A;box-shadow:0 0 0 4px rgba(22,163,74,.15)}
.pp-btn{width:100%;margin-top:10px;border:0;border-radius:12px;padding:14px;font-weight:700;font-size:16px;background:#14161A;color:#fff;cursor:pointer;display:flex;gap:8px;align-items:center;justify-content:center}
.pp-btn:disabled{opacity:.6;cursor:wait}
.pp-bank{background:#F7F8FA;border-radius:14px;padding:14px;font-size:14px}
.pp-bank .n{font-size:20px;font-weight:800;letter-spacing:.04em;font-variant-numeric:tabular-nums}
.pp-copy{border:1px solid #D9DCE1;background:#fff;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600;cursor:pointer;margin-left:8px}
.pp-msg{margin:0 24px 0;padding:12px 14px;border-radius:12px;font-size:14px;font-weight:600}
.pp-ok{background:#E8F7EE;color:#0E7A3A}.pp-err{background:#FDECEC;color:#B42318}.pp-wait{background:#FFF7E0;color:#8A5A00}
.pp-foot{text-align:center;color:#8A9099;font-size:12px;margin-top:18px}.pp-foot a{color:inherit;font-weight:600}
.pp-note{font-size:12px;color:#6B7280;margin-top:8px}
.pp-skel{height:14px;border-radius:7px;background:linear-gradient(90deg,#EEF0F3,#F7F8FA,#EEF0F3);background-size:200% 100%;animation:ppS 1.2s infinite;margin:10px 0}
@keyframes ppS{to{background-position:-200% 0}}
@media print{.pp{background:#fff;padding:0}.pp-card{box-shadow:none;border:0}.pp-noprint{display:none!important}}
</style>'''

BODY = '''<body>
<main class="pp">
  <div class="pp-card" id="card" aria-live="polite">
    <div class="pp-sec"><div class="pp-skel" style="width:40%"></div><div class="pp-skel" style="width:70%"></div><div class="pp-skel"></div><div class="pp-skel" style="width:55%"></div></div>
  </div>
  <p class="pp-foot">Invoice sent with <a href="index.html">Tallyo</a></p>
</main>
<script>
(async () => {
const { api, esc, money, date, param } = BZ;
const t = param("t") || "", card = document.getElementById("card");
const ref = param("reference") || param("trxref");
const fail = (m) => { card.innerHTML = `<div class="pp-sec" style="text-align:center;padding:40px 24px"><div style="font-size:40px">🔗</div><h2 style="font-size:20px;font-weight:700;margin:10px 0 6px">${esc(m)}</h2><p class="pp-sub">Ask the business to send you a new payment link.</p></div>`; };
if (!/^[A-Za-z0-9]{20,40}$/.test(t)) return fail("This payment link isn't complete");
let note = "";
if (ref) {
  card.innerHTML = `<div class="pp-sec" style="text-align:center;padding:40px 24px"><div class="pp-skel" style="width:50%;margin:0 auto 10px"></div><p class="pp-sub">Checking your payment with Paystack…</p></div>`;
  try { const v = await api.a("invoicepay:payVerify", { t, reference: ref }, { auth: false });
    note = v.status === "paid" ? `<div class="pp-msg pp-ok" style="margin-top:18px"><i class="fa-solid fa-circle-check"></i> Payment received. Thank you! A receipt is on its way to your email.</div>`
      : v.status === "failed" ? `<div class="pp-msg pp-err" style="margin-top:18px">That payment didn't go through. You weren't charged — you can try again below.</div>`
      : `<div class="pp-msg pp-wait" style="margin-top:18px">Your payment is still being confirmed. If you paid by transfer this can take a few minutes — refresh this page shortly.</div>`;
  } catch (e) { note = `<div class="pp-msg pp-wait" style="margin-top:18px">We couldn't confirm the payment yet. Refresh this page in a minute.</div>`; }
  history.replaceState(null, "", "pay.html?t=" + t);
}
let inv;
try { inv = await api.q("invoicepay:payInfo", { t }, { auth: false }); } catch (e) { return fail("We couldn't open this invoice"); }
if (!inv) return fail("This payment link is no longer valid");
document.title = `Pay ${inv.business} · ${money(inv.due_amount)}`;
const paid = inv.status === "paid";
const sub = inv.items.reduce((s, l) => s + (l.qty || 1) * l.price, 0);
const lines = inv.items.map((l) => `<div class="pp-line"><span>${esc(l.name || "Item")} <span class="pp-sub">× ${l.qty || 1}</span></span><span>${money((l.qty || 1) * l.price)}</span></div>`).join("");
const initial = esc((inv.business || "?").trim().charAt(0).toUpperCase());
card.innerHTML = `
  <div class="pp-top"><div class="pp-logo">${inv.logoUrl ? `<img src="${esc(inv.logoUrl)}" alt="">` : initial}</div>
    <div style="min-width:0"><div class="pp-biz">${esc(inv.business)}</div><div class="pp-sub">${esc([inv.phone, inv.address].filter(Boolean).join(" · "))}</div></div></div>
  <div class="pp-amt ${paid ? "pp-paid" : ""}"><small>${paid ? "Paid in full" : inv.paid > 0 ? "Balance to pay" : "Amount to pay"}</small><b>${money(paid ? inv.total : inv.due_amount)}</b>
    <div class="pp-due">${esc(inv.title)}${inv.party ? " · for " + esc(inv.party) : ""}${!paid && inv.due ? " · due " + date(inv.due) : ""}</div></div>
  ${note}
  ${lines ? `<div class="pp-sec"><h3>Invoice</h3>${lines}
    ${inv.discount ? `<div class="pp-line"><span>Discount</span><span>− ${money(inv.discount)}</span></div>` : ""}
    ${inv.taxRate ? `<div class="pp-line"><span>VAT (${inv.taxRate}%)</span><span>${money(Math.max(0, sub - inv.discount) * inv.taxRate / 100)}</span></div>` : ""}
    <div class="pp-line pp-tot"><span>Total</span><span>${money(inv.total)}</span></div>
    ${inv.paid > 0 && !paid ? `<div class="pp-line"><span>Already paid</span><span>− ${money(inv.paid)}</span></div><div class="pp-line pp-tot"><span>Balance</span><span>${money(inv.due_amount)}</span></div>` : ""}</div>` : ""}
  ${paid ? `<div class="pp-sec" style="text-align:center"><p style="font-weight:600">Nothing left to pay on this invoice. 🎉</p><button class="pp-btn pp-noprint" style="background:#fff;color:#14161A;border:1.5px solid #D9DCE1" onclick="print()"><i class="fa-solid fa-print"></i>Print or save</button></div>` : `
  ${inv.canPayOnline ? `<form class="pp-sec pp-noprint" id="payf"><h3>Pay online</h3>
    <label for="em" class="pp-sub" style="display:block;margin-bottom:6px">Your email (for the receipt)</label>
    <input id="em" class="pp-in" type="email" required autocomplete="email" inputmode="email" placeholder="you@example.com">
    <button class="pp-btn" type="submit"><i class="fa-solid fa-lock"></i>Pay ${money(inv.due_amount)}</button>
    <p class="pp-note">Card, bank transfer or USSD. You'll finish on Paystack's secure page and come back here.</p></form>` : ""}
  ${inv.bank ? `<div class="pp-sec"><h3>${inv.canPayOnline ? "Or pay by bank transfer" : "Pay by bank transfer"}</h3>
    <div class="pp-bank"><div class="pp-sub">${esc(inv.bank.bankName)}</div><div class="n">${esc(inv.bank.accountNumber)}<button type="button" class="pp-copy pp-noprint" id="cp">Copy</button></div><div>${esc(inv.bank.accountName)}</div></div>
    <p class="pp-note">After you transfer, send the receipt to ${esc(inv.business)}${inv.phone ? " on " + esc(inv.phone) : ""} so they can mark it paid.</p></div>` : ""}
  ${!inv.canPayOnline && !inv.bank ? `<div class="pp-sec"><p>Contact ${esc(inv.business)}${inv.phone ? " on <b>" + esc(inv.phone) + "</b>" : ""} for how to pay.</p></div>` : ""}`}
  ${inv.notes ? `<div class="pp-sec"><h3>Notes</h3><p style="font-size:14px;white-space:pre-wrap">${esc(inv.notes)}</p></div>` : ""}`;
const cp = document.getElementById("cp"); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(inv.bank.accountNumber); cp.textContent = "Copied"; } catch {} };
const f = document.getElementById("payf");
if (f) f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector("button"), old = b.innerHTML; b.disabled = true; b.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i>Opening Paystack…`;
  try { const r = await api.a("invoicepay:payStart", { t, email: f.em.value }, { auth: false }); location.href = r.url; }
  catch (err) { b.disabled = false; b.innerHTML = old; let m = f.querySelector(".pp-err"); if (!m) { m = document.createElement("div"); m.className = "pp-msg pp-err"; m.style.margin = "10px 0 0"; f.appendChild(m); } m.textContent = BZ.friendly(err.message || String(err)); } };
})();
</script>
</body></html>'''

write("pay.html", head("Pay invoice", 0, STYLE).replace('<meta name="description"', '<meta name="robots" content="noindex"><meta name="description"') + BODY)
print("pay.html")
