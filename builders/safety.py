from base import *

# ================= RECYCLE BIN =================
app_page("app/trash.html", "Recycle bin", "trash", """
<div class="tl-ph flex flex-wrap items-end justify-between gap-4"><div><h2>Recycle bin</h2><p class="text-muted">Deleted things wait here for 30 days. Restore them with one tap, or delete them for good.</p></div>
  <button id="empty" class="bz-btn bz-btn-ghost" hidden><i class="fa-solid fa-broom"></i>Empty the bin</button></div>
<div class="flex flex-wrap items-center gap-2 mt-5"><div class="bz-seg" id="kinds"></div></div>
<div id="list" class="mt-4"></div>
""", r"""
const $ = (id) => document.getElementById(id);
const KIND = { entry: ["Sales & expenses", "fa-book"], record: ["Section items", "fa-layer-group"], customer: ["Clients", "fa-users"], product: ["Products", "fa-tag"], receipt: ["Receipts", "fa-receipt"], order: ["Orders", "fa-bag-shopping"] };
let rows = [], kind = "all";
const ago = (t) => { const d = Math.round((Date.now() - t) / 864e5); return d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago"; };
function draw() {
  const used = [...new Set(rows.map((r) => r.kind))];
  $("kinds").innerHTML = [["all", "All", rows.length], ...used.map((k) => [k, KIND[k]?.[0] || k, rows.filter((r) => r.kind === k).length])].map(([k, l, n]) => `<button data-k="${k}" class="${kind === k ? "on" : ""}">${esc(l)} <span class="opacity-60">${n}</span></button>`).join("");
  const list = rows.filter((r) => kind === "all" || r.kind === kind);
  $("empty").hidden = !rows.length;
  $("list").innerHTML = list.length ? `<div class="bz-card overflow-hidden">${list.map((r) => { const left = Math.max(0, Math.ceil((r.purgeAt - Date.now()) / 864e5));
    return `<div class="tb-row"><span class="tb-ic"><i class="fa-solid ${KIND[r.kind]?.[1] || "fa-file"}"></i></span>
      <div class="min-w-0 flex-1"><b class="block truncate">${esc(r.label)}</b><small class="text-muted">Deleted ${ago(r.deletedAt)}${r.deletedByName && r.deletedByName !== me.name ? " by " + esc(r.deletedByName) : ""} · <span class="${left <= 3 ? "text-danger" : ""}">gone for good in ${left} day${left === 1 ? "" : "s"}</span></small></div>
      ${r.amount != null ? `<b class="bz-num whitespace-nowrap hidden sm:block">${money(r.amount)}</b>` : ""}
      <div class="flex gap-1.5"><button class="bz-btn bz-btn-primary bz-btn-sm" data-restore="${r._id}"><i class="fa-solid fa-rotate-left"></i>Restore</button><button class="bz-icbtn" data-purge="${r._id}" title="Delete for good" aria-label="Delete for good"><i class="fa-solid fa-xmark"></i></button></div></div>`; }).join("")}</div>`
    : `<div class="bz-card"><div class="text-center py-14 px-6"><div class="w-12 h-12 mx-auto rounded-full grid place-items-center"><i class="fa-solid fa-trash-can"></i></div><h3 class="mt-4 font-semibold text-lg">The bin is empty</h3><p class="text-muted mt-1 max-w-sm mx-auto text-[15px]">When you delete a sale, client, product or invoice, it comes here first so you can change your mind.</p></div></div>`;
}
$("kinds").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) { kind = b.dataset.k; draw(); } };
$("list").onclick = async (e) => {
  const r = e.target.closest("[data-restore]"), p = e.target.closest("[data-purge]");
  if (r) await busy(r, async () => { const it = rows.find((x) => x._id === r.dataset.restore); await api.m("trash:restore", { id: it._id }); toast(`Restored “${it.label}”`); await load(); }).catch(() => {});
  if (p) { const it = rows.find((x) => x._id === p.dataset.purge); if (!(await BZ.confirm(`Delete “${it.label}” for good? This can't be undone.`, { ok: "Delete for good" }))) return; await api.m("trash:purge", { id: it._id }); toast("Deleted for good"); await load(); }
};
$("empty").onclick = async () => { if (!(await BZ.confirm(`Delete all ${rows.length} item${rows.length === 1 ? "" : "s"} in the bin for good? This can't be undone.`, { ok: "Empty the bin" }))) return; const n = await api.m("trash:empty", {}); toast(`${n} item${n === 1 ? "" : "s"} deleted for good`); await load(); };
async function load() { rows = await api.q("trash:list"); if (kind !== "all" && !rows.some((r) => r.kind === kind)) kind = "all"; draw(); }
load();
""")

# ================= ACTIVITY HISTORY =================
app_page("app/activity.html", "Activity history", "activity", """
<div class="tl-ph flex flex-wrap items-end justify-between gap-4"><div><h2>Activity history</h2><p class="text-muted">Every add, change, payment and delete in your workspace, and who did it. Nobody can edit or remove this list.</p></div></div>
<div class="flex flex-wrap items-center gap-2 mt-5"><div class="bz-seg" id="acts"></div>
  <select id="kind" class="bz-input !w-auto"><option value="">Everything</option><option value="entry">Sales & expenses</option><option value="record">Section items</option><option value="customer">Clients</option><option value="product">Products</option><option value="order">Orders</option><option value="receipt">Receipts</option><option value="staff">Staff</option></select></div>
<div id="list" class="mt-4"></div>
<div class="text-center mt-4"><button id="more" class="bz-btn bz-btn-ghost" hidden>Show older</button></div>
""", r"""
const $ = (id) => document.getElementById(id);
const ACT = { add: ["Added", "fa-plus", "#1A7F45"], edit: ["Changed", "fa-pen", "#2E90FA"], payment: ["Payment", "fa-money-bill-wave", "#1A7F45"], delete: ["Deleted", "fa-trash", "#D92D20"], restore: ["Restored", "fa-rotate-left", "#9E77ED"], purge: ["Deleted for good", "fa-xmark", "#D92D20"], login: ["Signed in", "fa-right-to-bracket", "#45474D"], staff: ["Staff", "fa-user-group", "#F79009"] };
let rows = [], act = "", kind = "", done = false;
$("acts").innerHTML = [["", "All"], ["add", "Added"], ["edit", "Changed"], ["payment", "Payments"], ["delete", "Deleted"], ["restore", "Restored"]].map(([k, l]) => `<button data-a="${k}" class="${k === act ? "on" : ""}">${l}</button>`).join("");
const dayLabel = (t) => { const d = new Date(t), today = new Date(); const y = new Date(); y.setDate(y.getDate() - 1);
  return d.toDateString() === today.toDateString() ? "Today" : d.toDateString() === y.toDateString() ? "Yesterday" : d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); };
function draw() {
  if (!rows.length) { $("list").innerHTML = `<div class="bz-card"><div class="text-center py-14 px-6"><div class="w-12 h-12 mx-auto rounded-full grid place-items-center"><i class="fa-solid fa-clock-rotate-left"></i></div><h3 class="mt-4 font-semibold text-lg">Nothing here yet</h3><p class="text-muted mt-1 max-w-sm mx-auto text-[15px]">From now on, every change in your workspace is listed here.</p></div></div>`; return; }
  const groups = []; rows.forEach((r) => { const k = dayLabel(r.at), g = groups[groups.length - 1]; if (g && g.k === k) g.rows.push(r); else groups.push({ k, rows: [r] }); });
  $("list").innerHTML = groups.map((g) => `<section class="bz-card overflow-hidden mb-3"><div class="tb-day">${g.k}</div>${g.rows.map((r) => { const [l, ic, c] = ACT[r.action] || [r.action, "fa-circle", "#45474D"];
    return `<div class="tb-row"><span class="tb-ic" style="--c:${c}"><i class="fa-solid ${ic}"></i></span><div class="min-w-0 flex-1"><b class="block truncate">${esc(r.label)}</b>
      <small class="text-muted">${l} · ${new Date(r.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}${r.actorName ? " · by " + esc(r.actorId === me._id ? "you" : r.actorName) : ""}</small></div>${r.amount != null ? `<b class="bz-num whitespace-nowrap">${money(r.amount)}</b>` : ""}</div>`; }).join("")}</section>`).join("");
}
async function load(more) {
  const before = more && rows.length ? rows[rows.length - 1].at : undefined;
  const got = await api.q("auditlog:list", { before, action: act || undefined, kind: kind || undefined });
  rows = more ? rows.concat(got) : got; done = got.length < 60; $("more").hidden = done; draw();
}
$("acts").onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b) return; act = b.dataset.a; document.querySelectorAll("#acts button").forEach((x) => x.classList.toggle("on", x === b)); load(); };
$("kind").onchange = () => { kind = $("kind").value; load(); };
$("more").onclick = (e) => busy(e.currentTarget, () => load(true)).catch(() => {});
load();
""")
