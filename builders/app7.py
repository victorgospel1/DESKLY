from base import *

app_page("app/link-page.html", "Link page", "link-page", '''
<h2 class="font-display font-bold text-2xl">Link page</h2><p class="text-muted">One link for your Instagram bio, WhatsApp status and flyers.</p>
<div class="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-6 mt-6 items-start">
  <form id="f" class="space-y-4">
    <section class="bz-panel bz-panel-pad space-y-4">
      <div><label class="bz-label" for="slug">Page address</label><div class="flex items-center gap-0 border border-line rounded-lg bg-white overflow-hidden focus-within:border-ledger"><span class="pl-3 text-muted text-sm whitespace-nowrap" id="base"></span><input id="slug" class="flex-1 py-2.5 pr-3 outline-none min-w-0" placeholder="yourbusiness" required></div></div>
      <div><label class="bz-label" for="title">Title</label><input id="title" class="bz-input" required></div>
      <div><label class="bz-label" for="bio">Short description</label><textarea id="bio" class="bz-input" rows="2" maxlength="300"></textarea></div>
      <div><label class="bz-label" for="wa">WhatsApp number</label><input id="wa" class="bz-input" placeholder="2348030000000"><p class="bz-help">Adds a "Chat on WhatsApp" button. Use country code, no plus sign.</p></div>
      <div><span class="bz-label">Theme</span><div id="themes" class="flex gap-2"></div></div>
    </section>
    <section class="bz-panel bz-panel-pad"><div class="flex justify-between items-center"><h3 class="font-semibold">Links</h3><span class="text-xs text-muted" id="lim"></span></div>
      <div id="links" class="space-y-2 mt-3"></div><button type="button" id="addl" class="bz-btn bz-btn-ghost bz-btn-sm mt-3"><i class="fa-solid fa-plus"></i>Add link</button></section>
    <button class="bz-btn bz-btn-primary" data-busy="Publishing…">Save and publish</button>
  </form>
  <aside class="lg:sticky lg:top-24 space-y-4">
    <div id="prev" class="rounded-[28px] border-8 border-ink overflow-hidden h-[520px] overflow-y-auto"></div>
    <div id="stats" class="bz-panel bz-panel-pad text-sm hidden"></div>
  </aside>
</div>''', '''
const THEMES = { ledger: ["#2D5BFF", "#fff", "#fff", "#1F44D6"], ink: ["#16232E", "#fff", "#F7F8F5", "#16232E"], sand: ["#F3EDE2", "#2B2418", "#2B2418", "#F3EDE2"], clay: ["#7A3B2E", "#fff", "#FBEFE9", "#7A3B2E"] };
const MAXL = me.plan === "pro" ? 30 : 5; document.getElementById("lim").textContent = `Up to ${MAXL} links on your plan`;
const baseUrl = location.origin + location.pathname.replace(/app\\/[^/]*$/, "") + "p.html?u=";
document.getElementById("base").textContent = baseUrl.replace(/^https?:\\/\\//, "");
let theme = "ledger"; const page = await api.q("linkpage:mine");
const $ = (id) => document.getElementById(id);
function linkRow(l = { label: "", url: "" }) {
  const d = document.createElement("div"); d.className = "grid grid-cols-[1fr_1.4fr_2rem] gap-2";
  d.innerHTML = `<input class="bz-input" placeholder="Label, e.g. Instagram" value="${esc(l.label)}" data-k="label" aria-label="Link label"><input class="bz-input" placeholder="https://" value="${esc(l.url)}" data-k="url" aria-label="Link address"><button type="button" class="text-muted hover:text-danger" aria-label="Remove link"><i class="fa-solid fa-xmark"></i></button>`;
  d.querySelector("button").onclick = () => { d.remove(); prev(); }; return d;
}
$("addl").onclick = () => { if ($("links").children.length >= MAXL) return toast(`Your plan allows ${MAXL} links.`, "err"); $("links").appendChild(linkRow()); };
const drawThemes = () => $("themes").innerHTML = Object.entries(THEMES).map(([k, c]) => `<button type="button" data-t="${k}" class="w-10 h-10 rounded-full border-2 ${k === theme ? "border-ink" : "border-line"}" style="background:${c[0]}" aria-label="${k} theme"></button>`).join("");
$("themes").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { theme = b.dataset.t; drawThemes(); prev(); } };
const links = () => [...$("links").children].map((d) => ({ label: d.querySelector('[data-k="label"]').value.trim(), url: d.querySelector('[data-k="url"]').value.trim() })).filter((l) => l.label && l.url);
function prev() {
  const [bg, fg, btn, btnfg] = THEMES[theme]; const b = (t, ic = "") => `<div class="w-full py-3 px-3 rounded-xl font-semibold text-sm text-center" style="background:${btn};color:${btnfg}">${ic}${esc(t)}</div>`;
  $("prev").style.cssText = `background:${bg};color:${fg}`;
  $("prev").innerHTML = `<div class="px-5 py-10 text-center"><div class="w-16 h-16 rounded-full mx-auto grid place-items-center text-2xl font-bold" style="background:${btn};color:${btnfg}">${esc(($("title").value || "?")[0])}</div>
    <div class="font-display font-bold text-xl mt-3">${esc($("title").value || "Your business")}</div><p class="text-sm opacity-85 mt-1">${esc($("bio").value)}</p>
    <div class="mt-6 space-y-2.5">${$("wa").value ? b("Chat on WhatsApp", '<i class="fa-brands fa-whatsapp mr-1.5"></i>') : ""}${links().map((l) => b(l.label)).join("")}</div></div>`;
}
$("f").addEventListener("input", prev);
if (page) {
  $("slug").value = page.slug; $("title").value = page.title; $("bio").value = page.bio || ""; $("wa").value = page.whatsapp || ""; theme = page.theme;
  page.links.forEach((l) => $("links").appendChild(linkRow(l)));
  $("stats").classList.remove("hidden");
  $("stats").innerHTML = `<div class="flex justify-between"><b>Live at</b><a class="text-ledger font-semibold" target="_blank" href="${baseUrl + page.slug}">Open page</a></div>
    <div class="flex gap-2 mt-3"><input class="bz-input !text-sm" readonly value="${baseUrl + page.slug}" id="purl"><button class="bz-btn bz-btn-ghost bz-btn-sm" id="cp" aria-label="Copy link"><i class="fa-regular fa-copy"></i></button></div>
    <div class="mt-4 font-semibold">${page.views} page views</div>${page.links.map((l) => `<div class="flex justify-between mt-1.5 text-muted"><span class="truncate">${esc(l.label)}</span><span class="bz-num">${l.clicks} clicks</span></div>`).join("")}`;
  $("cp").onclick = async () => { await navigator.clipboard.writeText($("purl").value); toast("Link copied"); };
} else { $("title").value = me.businessName; $("slug").value = me.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30); $("links").appendChild(linkRow({ label: "Instagram", url: "" })); }
drawThemes(); prev();
$("f").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("button[data-busy]"), async () => {
  await api.m("linkpage:save", { slug: $("slug").value, title: $("title").value, bio: $("bio").value || undefined, whatsapp: $("wa").value || undefined, theme, links: links() });
  toast("Link page published"); setTimeout(() => location.reload(), 600); }).catch(() => {}); };
''')

app_page("app/contracts.html", "Proposals & contracts", "contracts", '''
<div id="listview">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div><h2 class="font-display font-bold text-2xl">Proposals & contracts</h2><p class="text-muted">Draft with AI, edit, then send a link for your client to sign.</p></div>
    <div class="flex gap-2"><button class="bz-btn bz-btn-ghost" data-new="proposal"><i class="fa-solid fa-plus"></i>Proposal</button><button class="bz-btn bz-btn-primary" data-new="contract"><i class="fa-solid fa-plus"></i>Contract</button></div>
  </div>
  <section class="bz-panel mt-6 overflow-hidden"><div id="tbl" class="bz-scroll-x"></div></section>
</div>
<div id="editview" hidden>
  <div class="flex flex-wrap items-center gap-3"><button id="back" class="w-9 h-9 grid place-items-center rounded-lg border border-line bg-white" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button>
    <h2 class="font-display font-bold text-2xl" id="etitle"></h2><span id="echip"></span><div class="ml-auto flex flex-wrap gap-2" id="eact"></div></div>
  <div class="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-6 mt-6 items-start">
    <aside class="bz-panel bz-panel-pad space-y-4">
      <div><label class="bz-label" for="ct">Title</label><input id="ct" class="bz-input"></div>
      <div><label class="bz-label" for="cn">Client name</label><input id="cn" class="bz-input"></div>
      <div><label class="bz-label" for="ce">Client email (optional)</label><input id="ce" type="email" class="bz-input"></div>
      <hr class="border-line">
      <div><label class="bz-label" for="cd">Describe the job or deal</label><textarea id="cd" class="bz-input" rows="6" placeholder="e.g. Catering for 200 guests on 14 Dec in Awka. Jollof, fried rice, small chops. ₦1,800,000 total, 50% deposit, balance 3 days before."></textarea></div>
      <button id="draft" class="bz-btn bz-btn-ghost w-full" data-busy="Drafting…"><i class="fa-solid fa-wand-magic-sparkles"></i>Draft with AI</button>
      <p class="text-xs text-muted">Uses 1 AI use. It replaces what's in the editor.</p>
    </aside>
    <section class="bz-panel"><textarea id="cb" class="w-full min-h-[60vh] p-6 md:p-8 rounded-[14px] outline-none leading-relaxed text-[15px] resize-y" placeholder="Write or draft your document here…"></textarea></section>
  </div>
</div>''', '''
let rows = [], cur = null, kind = "proposal";
const $ = (id) => document.getElementById(id);
const signUrl = (c) => location.origin + location.pathname.replace(/app\\/[^/]*$/, "") + `sign.html?id=${c._id}&k=${c.signKey}`;
async function loadList() {
  rows = await api.q("contracts:list");
  $("tbl").innerHTML = rows.length ? `<table class="bz-table"><thead><tr><th>Title</th><th>Client</th><th>Type</th><th>Created</th><th>Status</th></tr></thead><tbody>` +
    rows.map((c) => `<tr class="cursor-pointer" data-id="${c._id}"><td class="font-semibold">${esc(c.title)}</td><td>${esc(c.clientName)}</td><td class="capitalize">${c.kind}</td><td class="text-muted">${date(c.createdAt)}</td><td><span class="bz-chip bz-chip-${c.status}">${c.status}</span></td></tr>`).join("") + `</tbody></table>`
    : empty("fa-file-signature", "No proposals or contracts yet", "Describe the job and let AI draft it, then send a link for your client to sign.");
}
$("tbl").onclick = (e) => { const r = e.target.closest("[data-id]"); if (r) open(r.dataset.id); };
document.querySelectorAll("[data-new]").forEach((b) => b.onclick = () => edit(null, b.dataset.new));
$("back").onclick = () => { history.replaceState(null, "", "contracts.html"); $("editview").hidden = true; $("listview").hidden = false; loadList(); };
async function open(id) { const c = await api.q("contracts:get", { id }); edit(c, c.kind); history.replaceState(null, "", "contracts.html?id=" + id); }
function edit(c, k) {
  cur = c; kind = k; $("listview").hidden = true; $("editview").hidden = false;
  $("etitle").textContent = c ? c.title : "New " + k; $("echip").innerHTML = c ? `<span class="bz-chip bz-chip-${c.status}">${c.status}</span>` : "";
  $("ct").value = c?.title || (k === "contract" ? "Service agreement" : "Business proposal"); $("cn").value = c?.clientName || ""; $("ce").value = c?.clientEmail || ""; $("cb").value = c?.body || ""; $("cd").value = "";
  const signed = c?.status === "signed"; ["ct", "cn", "ce", "cb", "cd", "draft"].forEach((id) => $(id).disabled = signed);
  $("eact").innerHTML = (signed ? `<span class="text-sm text-ledger font-semibold self-center"><i class="fa-solid fa-signature mr-1"></i>Signed by ${esc(c.signedName)} on ${date(c.signedAt)}</span>` : `<button id="save" class="bz-btn bz-btn-primary" data-busy="Saving…">Save</button>`) +
    (c ? `<button id="send" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-link"></i>${signed ? "View signed copy" : "Get signing link"}</button><button id="del" class="bz-btn bz-btn-danger" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>` : "");
  if ($("save")) $("save").onclick = (e) => busy(e.currentTarget, async () => {
    const id = await api.m("contracts:save", { id: cur?._id, kind, title: $("ct").value, clientName: $("cn").value, clientEmail: $("ce").value || undefined, body: $("cb").value });
    toast("Saved"); open(id); });
  if ($("send")) $("send").onclick = async () => {
    if (!signed) await api.m("contracts:markSent", { id: c._id });
    const url = signUrl(c);
    const m = modal(`<div class="p-6"><h3 class="font-display font-bold text-xl">${signed ? "Signed copy" : "Send for signature"}</h3><p class="text-sm text-muted mt-1">Anyone with this link can view${signed ? "" : " and sign"} the document.</p>
      <div class="flex gap-2 mt-4"><input class="bz-input !text-sm" readonly value="${esc(url)}" id="su"><button class="bz-btn bz-btn-ghost" id="cpy" aria-label="Copy"><i class="fa-regular fa-copy"></i></button></div>
      <div class="flex flex-wrap gap-2 mt-4"><a class="bz-btn bz-btn-primary" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Hello ${c.clientName}, please review and sign "${c.title}" here: ${url}`)}"><i class="fa-brands fa-whatsapp"></i>Send on WhatsApp</a>
      ${c.clientEmail ? `<a class="bz-btn bz-btn-ghost" href="mailto:${esc(c.clientEmail)}?subject=${encodeURIComponent(c.title)}&body=${encodeURIComponent(`Hello ${c.clientName},\\n\\nPlease review and sign here: ${url}`)}"><i class="fa-regular fa-envelope"></i>Email</a>` : ""}
      <a class="bz-btn bz-btn-ghost" target="_blank" href="${esc(url)}">Open</a></div></div>`);
    m.el.querySelector("#cpy").onclick = async () => { await navigator.clipboard.writeText(url); toast("Link copied"); };
  };
  if ($("del")) $("del").onclick = async () => { if (await BZ.confirm("Delete this document?")) { await api.m("contracts:remove", { id: c._id }); $("back").click(); } };
}
$("draft").onclick = (e) => busy(e.currentTarget, async () => {
  if ($("cb").value.trim() && !(await BZ.confirm("Replace what's in the editor with a new AI draft?", { ok: "Replace", danger: false }))) return;
  const r = await api.a("ai:draftContract", { kind, details: $("cd").value, businessName: me.businessName, clientName: $("cn").value || undefined });
  $("cb").value = r.text; BZ.refreshMe(); toast("Draft ready. Read it through and edit before sending.");
}).catch(() => {});
if (param("id")) open(param("id")); else loadList();
''')
print("ok")
