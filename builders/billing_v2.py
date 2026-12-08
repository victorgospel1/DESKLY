from base import *

body = '''
<header class="tl-dh">
  <div class="tl-eyebrow">Plan &amp; billing</div>
  <h2 class="tl-hello-h mt-4">Your plan<span class="fade">, in Naira.</span></h2>
  <p class="tl-hello-sub">Pay by card, bank transfer or USSD. Pro switches on the moment your payment goes through.</p>
</header>
<div id="confirm" class="bl-confirm" hidden></div>
<section class="bl-now mt-8" id="now"></section>
<section class="mt-10" id="plans">
  <div class="tl-sec-h"><h3>Go Pro<span class="fade">.</span></h3><small>Buying more Pro time adds to your end date</small></div>
  <div class="bl-plans" id="proCards"></div>
</section>
<section class="mt-10" id="credits">
  <div class="tl-sec-h"><h3>Top up credits<span class="fade">.</span></h3><small>For extra AI questions and receipt reading. Credits never expire.</small></div>
  <div class="bl-plans two" id="crCards"></div>
</section>
<div class="bl-ways mt-6"><span><i class="fa-brands fa-cc-visa"></i>Visa</span><span><i class="fa-brands fa-cc-mastercard"></i>Mastercard</span><span><i class="fa-solid fa-credit-card"></i>Verve</span><span><i class="fa-solid fa-building-columns"></i>Bank transfer</span><span><i class="fa-solid fa-hashtag"></i>USSD</span><small><i class="fa-solid fa-lock"></i>Card payments are handled by Paystack. Tallyo never sees your card number.</small></div>
<section class="mt-10" id="openSec" hidden>
  <div class="tl-sec-h"><h3>Bank transfers in progress<span class="fade">.</span></h3><small>We switch on what you paid for once the money arrives</small></div>
  <div class="bl-open" id="open"></div>
</section>
<section class="mt-10">
  <div class="tl-sec-h"><h3>Payment history<span class="fade">.</span></h3><small>Every payment you've made on Tallyo</small></div>
  <div class="bl-hist" id="hist"></div>
</section>'''

script = r'''
const $ = (id) => document.getElementById(id);
const naira = (k) => money(k / 100);
const LABEL = { pro_monthly: "Pro · 1 month", pro_yearly: "Pro · 12 months", credits_100: "100 credits", credits_500: "500 credits" };
const CH = { card: "Card", bank_transfer: "Bank transfer", ussd: "USSD", bank: "Bank account", direct_transfer: "Direct transfer", mobile_money: "Mobile money", qr: "QR" };
const ST = { success: ["Paid", "ok"], pending: ["Not finished", "wait"], failed: ["Failed", "bad"], awaiting: ["Waiting for your transfer", "wait"], review: ["Checking your transfer", "wait"], rejected: ["Transfer not found", "bad"] };
let ME = BZ.me, P = {}, OPT = { paystack: false, bank: null }, HIST = [];

// ---------- coming back from Paystack ----------
const ref = param("reference") || param("trxref");
if (ref) {
  history.replaceState(null, "", "billing.html");
  $("confirm").hidden = false;
  $("confirm").innerHTML = `<div class="bl-spin"><i class="fa-solid fa-circle-notch fa-spin"></i></div><div><b>Confirming your payment…</b><span>This takes a few seconds. Please don't close this page.</span></div>`;
  let r = null;
  for (let i = 0; i < 6; i++) { try { r = await api.a("billing:verify", { reference: ref }, { silent: true }); } catch (e) { r = { status: "error", msg: e.message }; } if (r.status === "success" || r.status === "failed" || r.status === "abandoned") break; await new Promise((ok) => setTimeout(ok, 2500)); }
  if (r?.status === "success") {
    $("confirm").className = "bl-confirm good";
    $("confirm").innerHTML = `<div class="bl-spin"><i class="fa-solid fa-check"></i></div><div><b>Payment received. Thank you!</b><span>${r.until ? `You're on <b>Pro until ${date(r.until)}</b>. Everything in Pro is switched on now.` : "Your credits have been added."}</span></div><button class="bz-icbtn" onclick="this.parentNode.hidden=true" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>`;
  } else if (r?.status === "abandoned" || r?.status === "failed") {
    $("confirm").className = "bl-confirm bad";
    $("confirm").innerHTML = `<div class="bl-spin"><i class="fa-solid fa-xmark"></i></div><div><b>The payment didn't go through.</b><span>No money was taken for Tallyo. You can try again, or pay by bank transfer.</span></div>`;
  } else {
    $("confirm").innerHTML = `<div class="bl-spin"><i class="fa-solid fa-clock"></i></div><div><b>Still waiting for the bank.</b><span>Some banks take a minute. Pro switches on by itself as soon as Paystack confirms, and you'll get a notification.</span></div>`;
  }
}

async function load() {
  ME = await BZ.refreshMe();
  [P, OPT, HIST] = await Promise.all([api.q("billing:prices", {}, { auth: false }), api.q("billing:options", {}, { auth: false }), api.q("billing:history")]);
  draw();
}
function draw() {
  const pro = ME.plan === "pro" && ME.planExpiresAt > Date.now(), left = pro ? Math.ceil((ME.planExpiresAt - Date.now()) / 864e5) : 0;
  $("now").innerHTML = `
    <div class="bl-plan ${pro ? "pro" : ""}"><span class="tl-eyebrow">Current plan</span>
      <div class="bl-pname">${pro ? 'Pro <i class="fa-solid fa-bolt"></i>' : "Free"}</div>
      ${pro ? `<p>Active until <b>${date(ME.planExpiresAt)}</b> · ${left} day${left === 1 ? "" : "s"} left</p><div class="bl-bar"><i style="width:${Math.min(100, (left / (left > 31 ? 365 : 30)) * 100)}%"></i></div>`
        : `<p>30 days of history, 3 spreadsheets, 250 MB of files and a few free AI uses a day.</p><a href="#plans" class="bz-btn bz-btn-primary mt-4"><i class="fa-solid fa-bolt"></i>Go Pro</a>`}</div>
    <div class="bl-cred"><span class="tl-eyebrow">Credits</span><div class="bl-pname bz-num">${(ME.credits ?? 0).toLocaleString()}</div><p>1 credit = 1 AI question. 2 credits = 1 AI receipt read.</p><a href="#credits" class="bz-btn bz-btn-ghost mt-4"><i class="fa-solid fa-coins"></i>Top up</a></div>`;
  const card = (k, perks, tag, dark) => `<article class="bl-card ${dark ? "dark" : ""}">${tag ? `<em>${tag}</em>` : ""}<span class="bl-cl">${esc(P[k]?.label || LABEL[k])}</span>
    <div class="bl-price bz-num">${naira(P[k]?.amount || 0)}</div><ul>${perks.map((x) => `<li><i class="fa-solid fa-check"></i>${x}</li>`).join("")}</ul>
    <button class="bz-btn ${dark ? "bl-lime" : "bz-btn-primary"} w-full" data-buy="${k}">${k.startsWith("pro") ? (pro ? "Add more Pro time" : "Pay and go Pro") : "Buy credits"} <i class="fa-solid fa-arrow-right"></i></button></article>`;
  const m = P.pro_monthly?.amount || 0, y = P.pro_yearly?.amount || 0, save = m && y ? Math.max(0, Math.round((1 - y / (m * 12)) * 100)) : 0;
  $("proCards").innerHTML = card("pro_monthly", ["30 days of Pro", "300 AI credits added", "Full history, 10 GB files, no ads"], "", false) + card("pro_yearly", ["365 days of Pro", "3,600 AI credits added", "Everything in Pro for a full year"], save ? `Save ${save}%` : "Best value", true);
  $("crCards").innerHTML = card("credits_100", ["100 AI questions", "Never expire"], "", false) + card("credits_500", ["500 AI questions", "Never expire"], "Best value", false);
  const open = HIST.filter((p) => p.method === "transfer" && (p.status === "awaiting" || p.status === "review"));
  $("openSec").hidden = !open.length;
  $("open").innerHTML = open.map((p) => `<div class="bl-orow"><span class="bl-oic"><i class="fa-solid ${p.status === "review" ? "fa-hourglass-half" : "fa-building-columns"}"></i></span>
    <div class="min-w-0 flex-1"><b>${esc(P[p.purpose]?.label || LABEL[p.purpose] || p.purpose)} · ${naira(p.amount)}</b><small>${p.status === "review" ? `We're checking for your transfer from <b>${esc(p.sender || "")}</b>. You'll get a notification.` : "Waiting for you to send the money."} Reference <span class="font-mono">${esc(p.reference)}</span></small></div>
    ${p.status === "awaiting" ? `<button class="bz-btn bz-btn-sm bz-btn-primary" data-resume="${esc(p.reference)}" data-purpose="${p.purpose}">Continue</button><button class="bz-btn bz-btn-sm bz-btn-ghost" data-cancel="${esc(p.reference)}">Cancel</button>` : ""}</div>`).join("");
  const done = HIST.filter((p) => !(p.method === "transfer" && (p.status === "awaiting" || p.status === "review")));
  $("hist").innerHTML = done.length ? done.map((p) => { const [l, c] = ST[p.status] || [p.status, "wait"]; return `<div class="bl-hrow"><div class="min-w-0 flex-1"><b>${esc(P[p.purpose]?.label || LABEL[p.purpose] || p.purpose)}</b><small>${date(p.paidAt || p.createdAt)} · ${CH[p.channel] || (p.method === "transfer" ? "Direct transfer" : "Paystack")} · <span class="font-mono">${esc(p.reference)}</span>${p.note ? " · " + esc(p.note) : ""}</small></div><b class="bz-num">${naira(p.amount)}</b><span class="bl-st ${c}">${l}</span></div>`; }).join("")
    : `<div class="bl-none"><i class="fa-regular fa-credit-card"></i>No payments yet.</div>`;
}

// ---------- choosing how to pay ----------
function payModal(k, step) {
  const item = P[k]; if (!item) return;
  const isPro = k.startsWith("pro"), pro = ME.plan === "pro" && ME.planExpiresAt > Date.now();
  const days = k === "pro_yearly" ? 365 : 30, until = new Date(Math.max(Date.now(), pro ? ME.planExpiresAt : 0) + days * 864e5);
  const m = modal(`<div class="bl-pay"><div class="bl-pay-h"><span class="tl-eyebrow">Checkout</span><h3>${esc(item.label)}</h3><div class="bl-pay-amt bz-num">${naira(item.amount)}</div>
      <p>${isPro ? `Pro runs until <b>${until.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</b>${pro ? " (added to your current Pro time)" : ""}.` : `${k === "credits_500" ? 500 : 100} credits are added the moment you pay.`}</p></div>
    <div class="bl-pay-b" id="pb">
      ${!OPT.paystack && !OPT.bank ? `<div class="bl-off"><i class="fa-solid fa-plug-circle-xmark"></i><b>Payments aren't switched on yet</b><span>Please check back soon, or contact support from Help.</span></div>` : ""}
      ${OPT.paystack ? `<button class="bl-way" id="wPay"><span class="bl-wic"><i class="fa-solid fa-credit-card"></i></span><span class="min-w-0 flex-1"><b>Card, bank transfer or USSD</b><small>Visa, Mastercard, Verve, any Nigerian bank. <b>Instant</b>, switches on right away.</small><span class="bl-logos"><i class="fa-brands fa-cc-visa"></i><i class="fa-brands fa-cc-mastercard"></i><em>Verve</em><em>Transfer</em><em>USSD</em></span></span><i class="fa-solid fa-chevron-right"></i></button>` : ""}
      ${OPT.bank ? `<button class="bl-way" id="wBank"><span class="bl-wic"><i class="fa-solid fa-building-columns"></i></span><span class="min-w-0 flex-1"><b>Direct bank transfer</b><small>Send the money to Tallyo's account from your bank app. Switched on once we see it, usually within a few hours.</small></span><i class="fa-solid fa-chevron-right"></i></button>` : ""}
    </div><p class="bl-sec"><i class="fa-solid fa-lock"></i>Secure checkout · Prices in Naira</p></div>`, { wide: true });
  const pb = m.el.querySelector("#pb");
  if (m.el.querySelector("#wPay")) m.el.querySelector("#wPay").onclick = (e) => { const b = e.currentTarget; b.classList.add("busy"); b.querySelector(".fa-chevron-right").className = "fa-solid fa-circle-notch fa-spin";
    api.a("billing:initialize", { purpose: k }).then((r) => (location.href = r.url)).catch((err) => { b.classList.remove("busy"); b.querySelector(".fa-spin").className = "fa-solid fa-chevron-right"; toast(err.message, "err"); }); };
  const bankStep = async (reference) => {
    let r; try { r = reference ? { reference, amount: item.amount } : await api.m("billing:startTransfer", { purpose: k }); } catch (e) { return; }
    const B = OPT.bank, row = (l, v, copy, cv) => `<div class="bl-row"><small>${l}</small><b class="${copy === "mono" ? "font-mono" : ""}">${esc(v)}</b>${copy ? `<button type="button" class="bz-icbtn" data-copy="${esc(cv ?? v)}" aria-label="Copy ${l}"><i class="fa-regular fa-copy"></i></button>` : ""}</div>`;
    pb.innerHTML = `<div class="bl-steps"><span>1</span><p>Open your bank app and send <b>exactly ${naira(r.amount)}</b> to this account.</p></div>
      <div class="bl-acct">${row("Bank", B.bankName)}${row("Account number", B.accountNumber, "mono")}${row("Account name", B.accountName)}${row("Amount", naira(r.amount), true, String(r.amount / 100))}${row("Narration / description", r.reference, "mono")}</div>
      ${B.note ? `<p class="bl-note"><i class="fa-solid fa-circle-info"></i>${esc(B.note)}</p>` : ""}
      <div class="bl-steps"><span>2</span><p>Put <b class="font-mono">${esc(r.reference)}</b> in the narration so we can match it to you.</p></div>
      <div class="bl-steps"><span>3</span><p>Then tell us you've paid:</p></div>
      <form id="tf" class="bl-tf"><label class="bz-label" for="ts">Name on the account you paid from</label><input id="ts" class="bz-input" required maxlength="80" placeholder="e.g. Victor Chinedu" value="${esc(ME.name || "")}">
        <label class="bl-proof"><input type="file" id="tp" accept="image/*,application/pdf" class="sr-only"><i class="fa-solid fa-paperclip"></i><span id="tpl">Add a screenshot of the receipt (optional, but it's faster)</span></label>
        <button class="bz-btn bz-btn-primary w-full mt-4" data-busy="Sending…"><i class="fa-solid fa-paper-plane"></i>I've sent the money</button></form>`;
    pb.querySelectorAll("[data-copy]").forEach((c) => (c.onclick = async () => { try { await navigator.clipboard.writeText(c.dataset.copy); } catch {} toast("Copied"); }));
    pb.querySelector("#tp").onchange = (e) => { const f = e.target.files[0]; pb.querySelector("#tpl").textContent = f ? f.name : "Add a screenshot of the receipt (optional, but it's faster)"; };
    pb.querySelector("#tf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => {
      let proofId; const f = pb.querySelector("#tp").files[0];
      if (f) { if (f.size > 8 * 1024 * 1024) throw new Error("That file is too big. Use a screenshot under 8 MB."); const url = await api.m("billing:proofUploadUrl", {}); const up = await fetch(url, { method: "POST", headers: { "Content-Type": f.type || "application/octet-stream" }, body: f }); proofId = (await up.json()).storageId; }
      await api.m("billing:markTransferred", { reference: r.reference, sender: pb.querySelector("#ts").value, proofId });
      m.close(); toast("Thanks! We'll switch it on as soon as the money arrives."); await load(); }).catch(() => {}); };
  };
  if (m.el.querySelector("#wBank")) m.el.querySelector("#wBank").onclick = () => bankStep();
  if (step) bankStep(step);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-buy]"); if (b) return payModal(b.dataset.buy);
  const r = e.target.closest("[data-resume]"); if (r) return payModal(r.dataset.purpose, r.dataset.resume);
  const c = e.target.closest("[data-cancel]"); if (c) BZ.confirm("Cancel this bank transfer? Only do this if you haven't sent the money.", { ok: "Cancel transfer" }).then((ok) => ok && api.m("billing:cancelTransfer", { reference: c.dataset.cancel }).then(load));
});
await load();
const want = param("buy"); if (want && P[want]) { history.replaceState(null, "", "billing.html"); payModal(want); }
if (location.hash === "#credits") $("credits").scrollIntoView();
setInterval(() => { if (!document.hidden && !document.querySelector(".bz-modal-wrap") && HIST.some((p) => p.status === "review")) load().catch(() => {}); }, 20000);
'''

app_page("app/billing.html", "Plan & billing", "billing", body, script)
print("ok")
