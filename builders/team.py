from base import *

TF = "".join(f'<i style="background-image:url({av(k, 240)})"></i>' for k in ["team_laptop", "smiling_woman2", "phone_man"])
app_page("app/team.html", "Teams", "team", '''
<header class="tl-dh">
  <div class="flex flex-wrap items-end justify-between gap-5">
    <div class="min-w-0"><div class="tl-eyebrow">Team</div>
      <h2 class="tl-hello-h mt-4">Your teams<span class="fade">, working together.</span></h2>
      <p class="tl-hello-sub">Share spreadsheets, files, charts and updates with your people. Meet face to face from anywhere.</p></div>
    <div class="flex flex-wrap gap-2"><button class="bz-btn bz-btn-primary" id="newTeam"><i class="fa-solid fa-plus"></i>New team</button><button class="bz-btn bz-btn-ghost" id="joinTeam"><i class="fa-solid fa-key"></i>Join with a code</button></div>
  </div>
</header>
<div id="invites" class="mt-6 space-y-2"></div>
<div id="body" class="mt-6"></div>''', r'''
const $ = (id) => document.getElementById(id);
let teams = [], invites = [], cur = param("t"), tab = param("tab") || "feed", detail = null, filter = "all", charts = [];
const KIND = { sheet: ["Spreadsheet", "fa-table-cells", "#1F9D55"], file: ["File", "fa-file", "#FF6B2C"], chart: ["Chart", "fa-chart-column", "#1A7F45"], info: ["Update", "fa-note-sticky", "#E0177A"] };
const ROLE = { owner: "Owner", admin: "Admin", member: "Member", viewer: "Viewer" };
const ROLE_HELP = { admin: "Can invite people, share, and manage everything", member: "Can share things and edit what's shared for editing", viewer: "Can only look. Can't share or edit" };
const ago = (t) => { const s = (Date.now() - t) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + "m ago" : s < 86400 ? Math.floor(s / 3600) + "h ago" : date(t); };
const initials = (n) => (n || "?").trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
const AVC = ["#3D2EFF", "#FF6B2C", "#E0177A", "#14B8A0", "#8A2BFF", "#0E0E10"];
const av = (n, i = 0, size = "w-9 h-9 text-[12px]") => `<span class="tm-av ${size}" style="background:${AVC[(n || "").length % AVC.length]}" title="${esc(n)}">${esc(initials(n))}</span>`;
const fsize = (b) => b > 1e6 ? (b / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1e3)) + " KB";

async function loadList() { const r = await api.q("teams:mine"); teams = r.teams; invites = r.invites; drawInvites(); if (!cur && teams.length) cur = teams[0]._id; if (cur && !teams.some((t) => t._id === cur)) cur = teams[0]?._id || null; await loadDetail(); }
async function loadDetail() { detail = cur ? await api.q("teams:detail", { teamId: cur }).catch((e) => { toast(e.message, "err"); return null; }) : null; draw(); }
window.BZ_RELOAD = () => loadList();

function drawInvites() {
  $("invites").innerHTML = invites.map((i) => `<div class="tm-invite"><span class="tm-tdot" style="background:${esc(i.color)}"><i class="fa-solid fa-people-group"></i></span>
    <span class="flex-1 min-w-0"><b>${esc(i.ownerName)} invited you to ${esc(i.name)}</b><small>You'll join as ${ROLE[i.role] || "Member"}. Nothing is shared with you until you accept.</small></span>
    <button class="bz-btn bz-btn-sm bz-btn-ghost" data-dec="${i.memberId}">Decline</button><button class="bz-btn bz-btn-sm bz-btn-primary" data-acc="${i.memberId}">Accept</button></div>`).join("");
}
$("invites").onclick = (e) => { const a = e.target.closest("[data-acc],[data-dec]"); if (!a) return;
  busy(a, async () => { await api.m("teams:respond", { memberId: a.dataset.acc || a.dataset.dec, accept: !!a.dataset.acc }); toast(a.dataset.acc ? "You joined the team" : "Invite declined"); if (a.dataset.acc) cur = invites.find((i) => i.memberId === a.dataset.acc)?._id || cur; await loadList(); }).catch(() => {}); };

function draw() {
  charts.forEach((c) => c.destroy()); charts = [];
  if (!teams.length) { $("body").innerHTML = `<section class="tm-empty"><div class="tm-empty-art" aria-hidden="true">__TFACES__<span class="fa-solid fa-people-group"></span></div>
    <h3>Bring your people in.</h3><p>Create a team for your shop, office or crew. Invite them by email, or give them your team code. Nothing is shared until they accept and you allow it.</p>
    <div class="flex flex-wrap justify-center gap-2 mt-6"><button class="bz-btn bz-btn-primary" onclick="document.getElementById('newTeam').click()"><i class="fa-solid fa-plus"></i>Create a team</button><button class="bz-btn bz-btn-ghost" onclick="document.getElementById('joinTeam').click()"><i class="fa-solid fa-key"></i>I have a code</button></div></section>`; return; }
  const T = detail?.team, mgr = detail && (detail.me.role === "owner" || detail.me.role === "admin"), viewer = detail?.me.role === "viewer";
  const active = (detail?.people || []).filter((p) => p.status === "active"), pending = (detail?.people || []).filter((p) => p.status !== "active");
  $("body").innerHTML = `<div class="tm-grid">
    <aside class="tm-list">${teams.map((t) => `<button class="tm-tcard ${t._id === cur ? "on" : ""}" data-team="${t._id}"><span class="tm-tdot" style="background:${esc(t.color)}">${esc(initials(t.name))}</span>
      <span class="min-w-0 flex-1"><b>${esc(t.name)}</b><small>${t.count} ${t.count === 1 ? "person" : "people"} · ${ROLE[t.role]}</small></span><i class="fa-solid fa-chevron-right text-[11px] text-muted"></i></button>`).join("")}</aside>
    <section class="min-w-0">${!detail ? `<div class="tl-panel p-8 text-muted">Loading…</div>` : `
      <div class="tm-head" style="--tc:${esc(T.color)}">
        <div class="flex flex-wrap items-center gap-4">
          <span class="tm-big" style="background:${esc(T.color)}">${esc(initials(T.name))}</span>
          <div class="min-w-0 flex-1"><h3>${esc(T.name)}</h3><div class="flex items-center gap-2 mt-2 flex-wrap"><span class="tm-faces">${active.slice(0, 6).map((p, i) => av(p.name, i, "w-8 h-8 text-[11px]")).join("")}</span><span class="text-[13px] text-muted">${active.length} ${active.length === 1 ? "person" : "people"}${pending.length && mgr ? ` · ${pending.length} waiting` : ""}</span></div></div>
          <div class="flex flex-wrap gap-2">${T.code ? `<button class="tm-code" id="copyCode" title="Copy team code"><span>Team code</span><b>${esc(T.code)}</b><i class="fa-regular fa-copy"></i></button>` : ""}
            <button class="bz-btn bz-btn-primary" id="meetNow"><i class="fa-solid fa-video"></i>Start meeting</button></div>
        </div>
        <div class="tl-views mt-5" id="tabs"><button data-tab="feed" class="${tab === "feed" ? "on" : ""}"><i class="fa-solid fa-layer-group"></i>Shared</button><button data-tab="people" class="${tab === "people" ? "on" : ""}"><i class="fa-solid fa-user-group"></i>People${pending.length && mgr ? `<span class="tm-badge">${pending.length}</span>` : ""}</button>${mgr ? `<button data-tab="settings" class="${tab === "settings" ? "on" : ""}"><i class="fa-solid fa-gear"></i>Settings</button>` : ""}</div>
      </div>
      <div id="pane" class="mt-4">${tab === "people" ? people(active, pending, mgr) : tab === "settings" && mgr ? settings(T) : feed(viewer)}</div>`}
    </section></div>`;
  if (detail && tab === "feed") drawCharts();
}

// ---------- shared feed ----------
function feed(viewer) {
  const items = detail.feed.filter((p) => filter === "all" || p.kind === filter);
  return `${viewer ? `<div class="tm-note"><i class="fa-solid fa-eye"></i>You're a viewer in this team. You can see everything shared here, but can't share or edit. Ask the owner if you need more.</div>` : `
    <div class="tm-compose">${Object.entries(KIND).map(([k, [l, ic, c]]) => `<button data-new="${k}"><span style="background:${c}"><i class="fa-solid ${ic}"></i></span><b>${k === "info" ? "Post an update" : "Share " + l.toLowerCase()}</b><small>${{ sheet: "Live, view or edit", file: "PDF, photo, doc…", chart: "From your records", info: "Notes, reports, records" }[k]}</small></button>`).join("")}</div>`}
    <div class="flex flex-wrap gap-1.5 mt-5" id="filt">${[["all", "Everything"], ...Object.entries(KIND).map(([k, v]) => [k, v[0] + "s"])].map(([k, l]) => `<button class="tm-chip ${filter === k ? "on" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
    <div class="tm-feed mt-3">${items.length ? items.map(post).join("") : `<div class="tl-panel p-8 text-center"><span class="w-14 h-14 mx-auto rounded-full bg-ink text-lime grid place-items-center text-xl"><i class="fa-solid fa-layer-group"></i></span><p class="font-semibold mt-3">Nothing shared yet</p><p class="text-sm text-muted">${viewer ? "Things the team shares will appear here." : "Share a spreadsheet, a file, a chart or a quick update. Everyone in the team sees it here."}</p></div>`}</div>`;
}
function post(p) {
  const [l, ic, c] = KIND[p.kind] || KIND.info, perm = p.kind === "file" || p.kind === "chart" ? "" : `<span class="tm-perm ${p.permission}"><i class="fa-solid ${p.permission === "edit" ? "fa-pen" : "fa-eye"}"></i>${p.permission === "edit" ? "Team can edit" : "View only"}</span>`;
  let inner = "";
  if (p.kind === "sheet") inner = p.sheet ? `<a href="sheet.html?id=${p.refId}" class="tm-sheet"><table>${p.sheet.grid.map((r, i) => `<tr>${r.map((c) => i === 0 ? `<th>${esc(c)}</th>` : `<td>${/^=/.test(String(c)) ? '<span class="tm-fx" title="' + esc(c) + '">ƒx formula</span>' : esc(c)}</td>`).join("")}</tr>`).join("")}</table><span class="tm-open"><i class="fa-solid fa-table-cells"></i>${p.canEdit ? "Open and edit" : "Open"} · ${p.sheet.rows} rows</span></a>` : `<p class="text-sm text-muted">This spreadsheet was deleted by its owner.</p>`;
  if (p.kind === "file") inner = p.file ? `<div class="tm-file">${/^image\//.test(p.file.type) ? `<img src="${esc(p.file.url)}" alt="" loading="lazy">` : `<span class="tm-ficon"><i class="fa-solid ${/pdf/.test(p.file.type) ? "fa-file-pdf" : /sheet|excel|csv/.test(p.file.type) ? "fa-file-excel" : /word|document/.test(p.file.type) ? "fa-file-word" : /video/.test(p.file.type) ? "fa-file-video" : "fa-file"}"></i></span>`}
      <span class="min-w-0 flex-1"><b>${esc(p.file.name)}</b><small>${fsize(p.file.size)}</small></span><a class="bz-btn bz-btn-sm bz-btn-ghost" href="${esc(p.file.url)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i>Open</a><a class="bz-btn bz-btn-sm bz-btn-primary" href="${esc(p.file.url)}" download="${esc(p.file.name)}"><i class="fa-solid fa-download"></i></a></div>` : `<p class="text-sm text-muted">This file was deleted by its owner.</p>`;
  if (p.kind === "chart") inner = `<div class="tm-chart"><canvas data-chart="${p._id}"></canvas></div>`;
  if (p.kind === "info") inner = p.body ? `<div class="tm-body">${Mods.md ? Mods.md(p.body) : esc(p.body).replace(/\n/g, "<br>")}</div>` : "";
  return `<article class="tm-post" data-p="${p._id}"><div class="tm-ph"><span class="tm-kind" style="background:${c}"><i class="fa-solid ${ic}"></i></span>
      <span class="min-w-0 flex-1"><b>${esc(p.title)}</b><small>${esc(p.author)} · ${ago(p.createdAt)}${p.updatedAt ? " · edited" : ""}</small></span>${perm}
      ${(p.mine || p.canEdit) ? `<div class="relative"><button class="bz-icbtn !w-8 !h-8" data-menu="${p._id}" aria-label="More"><i class="fa-solid fa-ellipsis"></i></button></div>` : ""}</div>
    ${p.kind === "info" || p.kind === "chart" ? (p.kind === "chart" && p.body ? `<p class="text-[13.5px] text-[#45454C] mt-3">${esc(p.body)}</p>` : "") : p.body ? `<p class="text-[13.5px] text-[#45454C] mt-3">${esc(p.body)}</p>` : ""}
    <div class="mt-3">${inner}</div></article>`;
}
function drawCharts() {
  document.querySelectorAll("#body [data-chart]").forEach((cv) => { const p = detail.feed.find((x) => x._id === cv.dataset.chart); if (p?.data) charts.push(chartOn(cv, p.data)); });
}
function chartOn(cv, d) { if (!window.Chart) return { destroy() {} };
    const pal = ["#3D2EFF", "#DDFF4A", "#FF6B2C", "#E0177A", "#14B8A0", "#8A2BFF", "#0E0E10", "#F2B300"];
    const ring = d.type === "doughnut";
    return new Chart(cv.getContext("2d"), { type: d.type || "bar", data: { labels: d.labels, datasets: (d.sets || []).map((s, i) => ({ label: s.label, data: s.data, backgroundColor: ring ? pal : s.color || pal[i], borderColor: d.type === "line" ? s.color || pal[i] : ring ? "#fff" : undefined, borderWidth: d.type === "line" ? 3 : ring ? 2 : 0, borderRadius: d.type === "bar" ? 8 : 0, tension: .35, pointRadius: d.type === "line" ? 3 : 0, maxBarThickness: 34 })) },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: ring || (d.sets || []).length > 1, position: "bottom", labels: { usePointStyle: true, boxWidth: 8, font: { family: "Inter" } } }, tooltip: { backgroundColor: "#0E0E10", padding: 10, cornerRadius: 10, callbacks: { label: (c) => ` ${c.dataset.label || c.label}: ${d.money ? money(c.parsed.y ?? c.parsed) : (c.parsed.y ?? c.parsed).toLocaleString()}` } } },
        scales: ring ? {} : { y: { ticks: { callback: (v) => (d.money ? moneyShort(v) : v), font: { family: "Inter" } }, grid: { color: "#F0F0EB" }, border: { display: false } }, x: { grid: { display: false }, border: { display: false }, ticks: { font: { family: "Inter" }, maxRotation: 0, autoSkip: true } } } } });
}

// ---------- people ----------
function people(active, pending, mgr) {
  const requests = pending.filter((p) => p.status === "requested"), invited = pending.filter((p) => p.status === "invited");
  return `${mgr ? `<form class="tm-inviteF" id="invF"><div class="flex-1 min-w-[200px]"><label class="bz-label" for="ie">Invite by email</label><input id="ie" type="email" class="bz-input" placeholder="name@example.com" required></div>
      <div><label class="bz-label" for="ir">As</label><select id="ir" class="bz-input">${["member", "viewer", "admin"].map((r) => `<option value="${r}">${ROLE[r]}</option>`).join("")}</select></div><button class="bz-btn bz-btn-primary" data-busy="Inviting…"><i class="fa-solid fa-paper-plane"></i>Invite</button>
      <p class="bz-help w-full">They accept from their Tallyo account. Not on Tallyo yet? They'll see the invite after signing up with that email. Or share your team code${detail.team.code ? ` <b>${esc(detail.team.code)}</b>` : ""}: people who use it wait for your approval.</p></form>` : ""}
    ${requests.length && mgr ? `<div class="tl-mh !px-1">Asking to join</div><div class="tm-people">${requests.map((p) => `<div class="tm-person req">${av(p.name)}<span class="min-w-0 flex-1"><b>${esc(p.name)}</b><small>${esc(p.email || "")} · used your team code</small></span>
      <select class="bz-input !w-auto !py-1.5 !text-[13px] !rounded-full" data-reqrole="${p._id}">${["member", "viewer", "admin"].map((r) => `<option value="${r}">${ROLE[r]}</option>`).join("")}</select><button class="bz-btn bz-btn-sm bz-btn-ghost" data-deny="${p._id}">Decline</button><button class="bz-btn bz-btn-sm bz-btn-primary" data-allow="${p._id}">Approve</button></div>`).join("")}</div>` : ""}
    <div class="tl-mh !px-1">In the team</div><div class="tm-people">${active.map((p) => `<div class="tm-person">${av(p.name)}<span class="min-w-0 flex-1"><b>${esc(p.name)}${p.me ? ' <span class="text-muted font-normal">(you)</span>' : ""}</b><small>${esc(p.email || "")}${p.joinedAt ? " · joined " + date(p.joinedAt) : ""}</small></span>
      ${mgr && p.role !== "owner" && !p.me ? `<select class="bz-input !w-auto !py-1.5 !text-[13px] !rounded-full" data-role="${p._id}" title="${esc(ROLE_HELP[p.role] || "")}">${["admin", "member", "viewer"].map((r) => `<option value="${r}" ${p.role === r ? "selected" : ""}>${ROLE[r]}</option>`).join("")}</select><button class="bz-icbtn !w-8 !h-8" data-rm="${p._id}" title="Remove from team" aria-label="Remove"><i class="fa-solid fa-user-minus text-[12px]"></i></button>`
        : `<span class="tm-role ${p.role}">${ROLE[p.role]}</span>${p.me && p.role !== "owner" ? `<button class="bz-btn bz-btn-sm bz-btn-ghost" data-leave="${p._id}">Leave</button>` : ""}`}</div>`).join("")}</div>
    ${invited.length && mgr ? `<div class="tl-mh !px-1">Invited, waiting for them</div><div class="tm-people">${invited.map((p) => `<div class="tm-person muted">${av(p.name)}<span class="min-w-0 flex-1"><b>${esc(p.name)}</b><small>Invited as ${ROLE[p.role]}</small></span><button class="bz-btn bz-btn-sm bz-btn-ghost" data-rm="${p._id}">Cancel invite</button></div>`).join("")}</div>` : ""}
    <div class="tm-roles">${Object.entries(ROLE_HELP).map(([k, v]) => `<div><span class="tm-role ${k}">${ROLE[k]}</span><small>${v}</small></div>`).join("")}</div>`;
}
function settings(T) {
  return `<div class="tl-panel p-6 space-y-5 max-w-xl"><form id="renF" class="space-y-3"><div><label class="bz-label" for="tn">Team name</label><input id="tn" class="bz-input" value="${esc(T.name)}" maxlength="60"></div>
      <div><span class="bz-label">Colour</span><div class="flex gap-2" id="tcol">${["#1A7F45", "#3D2EFF", "#FF6B2C", "#E0177A", "#14B8A0", "#0E0E10", "#8A2BFF"].map((c) => `<button type="button" class="tm-swatch ${c === T.color ? "on" : ""}" data-c="${c}" style="background:${c}" aria-label="Colour"></button>`).join("")}</div></div>
      <button class="bz-btn bz-btn-primary" data-busy="Saving…">Save</button></form>
    <div class="border-t border-line pt-5"><b class="text-[14.5px] font-semibold">Team code</b><p class="text-sm text-muted mt-1">People can ask to join with this code. You approve each one. Make a new code if the old one got around.</p>
      <div class="flex items-center gap-2 mt-3"><span class="tm-code static"><b>${esc(T.code)}</b></span><button class="bz-btn bz-btn-ghost bz-btn-sm" id="regen"><i class="fa-solid fa-rotate"></i>New code</button></div></div>
    ${T.owner ? `<div class="border-t border-line pt-5"><b class="text-[14.5px] font-semibold text-danger">Delete team</b><p class="text-sm text-muted mt-1">Removes the team and everything shared in it. Your own spreadsheets and files stay in your account.</p><button class="bz-btn bz-btn-danger mt-3" id="delTeam"><i class="fa-solid fa-trash"></i>Delete ${esc(T.name)}</button></div>` : ""}</div>`;
}

// ---------- clicks ----------
$("body").addEventListener("click", async (e) => {
  const t = e.target.closest("[data-team]"); if (t) { cur = t.dataset.team; tab = "feed"; filter = "all"; history.replaceState(null, "", "?t=" + cur); return loadDetail(); }
  const tb = e.target.closest("[data-tab]"); if (tb) { tab = tb.dataset.tab; draw(); return; }
  const f = e.target.closest("[data-f]"); if (f) { filter = f.dataset.f; draw(); return; }
  const n = e.target.closest("[data-new]"); if (n) return shareForm(n.dataset.new);
  if (e.target.closest("#copyCode")) { try { await navigator.clipboard.writeText(detail.team.code); } catch {} return toast("Team code copied. Send it to people you want to add."); }
  if (e.target.closest("#meetNow")) return busy(e.target.closest("#meetNow"), async () => { const code = await api.m("meet:create", { teamId: cur }); location.href = "../meet.html?code=" + code; }).catch(() => {});
  const mn = e.target.closest("[data-menu]"); if (mn) return postMenu(detail.feed.find((x) => x._id === mn.dataset.menu));
  const al = e.target.closest("[data-allow],[data-deny]"); if (al) { const id = al.dataset.allow || al.dataset.deny; return busy(al, async () => { await api.m("teams:approve", { memberId: id, accept: !!al.dataset.allow, role: document.querySelector(`[data-reqrole="${id}"]`)?.value }); toast(al.dataset.allow ? "Approved. They're in." : "Request declined"); await loadList(); }).catch(() => {}); }
  const rm = e.target.closest("[data-rm]"); if (rm) { if (!(await BZ.confirm("Remove this person from the team? They'll lose access to everything shared here."))) return; await api.m("teams:removeMember", { memberId: rm.dataset.rm }); toast("Removed"); return loadList(); }
  const lv = e.target.closest("[data-leave]"); if (lv) { if (!(await BZ.confirm("Leave this team? You'll stop seeing what's shared in it.", { ok: "Leave" }))) return; await api.m("teams:removeMember", { memberId: lv.dataset.leave }); toast("You left the team"); cur = null; return loadList(); }
  const sw = e.target.closest("[data-c]"); if (sw) { document.querySelectorAll("#tcol [data-c]").forEach((x) => x.classList.toggle("on", x === sw)); return; }
  if (e.target.closest("#regen")) { const code = await api.m("teams:newCode", { teamId: cur }); toast("New code: " + code); return loadDetail(); }
  if (e.target.closest("#delTeam")) { if (!(await BZ.confirm(`Delete ${detail.team.name}? Everything shared in it is removed for everyone.`))) return; await api.m("teams:remove", { teamId: cur }); toast("Team deleted"); cur = null; return loadList(); }
});
$("body").addEventListener("change", async (e) => { const r = e.target.closest("[data-role]"); if (!r) return; try { await api.m("teams:setRole", { memberId: r.dataset.role, role: r.value }); toast("Role changed to " + ROLE[r.value]); loadDetail(); } catch (err) { toast(err.message, "err"); } });
$("body").addEventListener("submit", (e) => {
  if (e.target.id === "invF") { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => { const r = await api.m("teams:invite", { teamId: cur, email: $("ie").value, role: $("ir").value }); toast(r.onTallyo ? "Invite sent. They'll see it in Tallyo." : "Invite saved. They'll see it when they sign up with that email."); await loadDetail(); }).catch(() => {}); }
  if (e.target.id === "renF") { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => { await api.m("teams:rename", { teamId: cur, name: $("tn").value, color: document.querySelector("#tcol .on")?.dataset.c }); toast("Saved"); await loadList(); }).catch(() => {}); }
});

// ---------- new team / join ----------
$("newTeam").onclick = () => { const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">New team</h3><p class="text-sm text-muted mt-1">For your shop, office, family business or crew.</p>
  <label class="bz-label mt-5" for="ntn">Team name</label><input id="ntn" class="bz-input" placeholder="e.g. Adaeze Fabrics staff" maxlength="60" required>
  <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Creating…">Create team</button></div></form>`);
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => { cur = await api.m("teams:create", { name: m.el.querySelector("#ntn").value }); m.close(); tab = "people"; toast("Team created. Now invite your people."); await loadList(); }).catch(() => {}); }; };
$("joinTeam").onclick = () => { const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Join a team</h3><p class="text-sm text-muted mt-1">Type the team code someone gave you. The team owner approves you before you can see anything.</p>
  <input id="jc" class="bz-input mt-5 !text-center !text-xl !tracking-[.2em] uppercase" placeholder="TLY-XXXX" maxlength="12" required>
  <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Sending…">Ask to join</button></div></form>`);
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => { const r = await api.m("teams:requestJoin", { code: m.el.querySelector("#jc").value }); m.close(); toast(r.joined ? `You joined ${r.name}` : `Request sent to ${r.name}. You'll be notified when they approve.`); await loadList(); }).catch(() => {}); }; };

// ---------- share ----------
const permSeg = (def = "view") => `<div><span class="bz-label">What can the team do?</span><div class="bz-seg" data-perm><button type="button" data-v="view" class="${def === "view" ? "on" : ""}"><i class="fa-solid fa-eye mr-1"></i>View only</button><button type="button" data-v="edit" class="${def === "edit" ? "on" : ""}"><i class="fa-solid fa-pen mr-1"></i>View and edit</button></div><p class="bz-help">Viewers in the team can never edit.</p></div>`;
const wirePerm = (el) => { const s = el.querySelector("[data-perm]"); if (!s) return () => "view"; s.onclick = (e) => { const b = e.target.closest("[data-v]"); if (b) s.querySelectorAll("[data-v]").forEach((x) => x.classList.toggle("on", x === b)); }; return () => s.querySelector(".on")?.dataset.v || "view"; };
async function shareForm(kind) {
  if (kind === "info") { const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Post an update</h3><p class="text-sm text-muted mt-1">Daily reports, notes, prices, instructions… kept as a record for the team.</p>
      <label class="bz-label mt-5" for="it">Title</label><input id="it" class="bz-input" placeholder="e.g. Sales report, Monday" required maxlength="140">
      <label class="bz-label mt-3" for="ib">Details</label><textarea id="ib" class="bz-input" rows="7" placeholder="Write it here. Use **bold** and - lists."></textarea><div class="mt-3">${permSeg("view")}</div>
      <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Posting…">Post</button></div></form>`, { wide: true });
    const perm = wirePerm(m.el);
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => { await api.m("teams:share", { teamId: cur, kind, title: m.el.querySelector("#it").value, body: m.el.querySelector("#ib").value, permission: perm() }); m.close(); toast("Posted to the team"); await loadDetail(); }).catch(() => {}); }; return; }
  if (kind === "sheet") { const sheets = await api.q("sheets:list");
    const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Share a spreadsheet</h3><p class="text-sm text-muted mt-1">The team opens your live spreadsheet. Changes show up for everyone.</p>
      <div class="tm-pick mt-5">${sheets.length ? sheets.map((s, i) => `<label><input type="radio" name="sh" value="${s._id}" ${i ? "" : "checked"}><span class="tm-pi"><i class="fa-solid fa-table-cells"></i></span><span class="min-w-0 flex-1"><b>${esc(s.title)}</b><small>${s.rows} rows · edited ${date(s.updatedAt)}</small></span></label>`).join("") : `<p class="text-sm text-muted p-4">You don't have a spreadsheet yet. <a href="sheets.html?new=1" class="font-semibold text-ink underline">Make one</a> first.</p>`}</div>
      <label class="bz-label mt-4" for="sn">Message (optional)</label><input id="sn" class="bz-input" placeholder="e.g. Fill in today's stock count"><div class="mt-3">${permSeg("edit")}</div>
      <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Sharing…" ${sheets.length ? "" : "disabled"}>Share</button></div></form>`, { wide: true });
    const perm = wirePerm(m.el);
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); const id = m.el.querySelector("input[name=sh]:checked")?.value; if (!id) return; const s = sheets.find((x) => x._id === id);
      busy(m.el.querySelector("[data-busy]"), async () => { await api.m("teams:share", { teamId: cur, kind, refId: id, title: s.title, body: m.el.querySelector("#sn").value, permission: perm() }); m.close(); toast("Spreadsheet shared"); await loadDetail(); }).catch(() => {}); }; return; }
  if (kind === "file") { const list = (await api.q("files:list", {})).items.filter((f) => !f.isFolder);
    const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Share a file</h3><p class="text-sm text-muted mt-1">Upload something new, or pick from My files.</p>
      <label class="tm-drop mt-5"><input type="file" id="fu" class="sr-only"><i class="fa-solid fa-cloud-arrow-up"></i><b id="fuL">Choose a file to upload</b><small>PDF, photos, Word, Excel, videos…</small></label>
      ${list.length ? `<div class="tl-mh !px-1">Or from My files</div><div class="tm-pick max-h-[240px] overflow-y-auto">${list.slice(0, 60).map((f) => `<label><input type="radio" name="fl" value="${f._id}"><span class="tm-pi"><i class="fa-solid fa-file"></i></span><span class="min-w-0 flex-1"><b>${esc(f.name)}</b><small>${fsize(f.size)}</small></span></label>`).join("")}</div>` : ""}
      <label class="bz-label mt-4" for="fn">Message (optional)</label><input id="fn" class="bz-input" placeholder="e.g. Signed delivery note">
      <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Sharing…">Share</button></div></form>`, { wide: true });
    m.el.querySelector("#fu").onchange = (e) => { const f = e.target.files[0]; m.el.querySelector("#fuL").textContent = f ? f.name : "Choose a file to upload"; m.el.querySelectorAll("input[name=fl]").forEach((r) => (r.checked = false)); };
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => {
      let id = m.el.querySelector("input[name=fl]:checked")?.value, name = list.find((x) => x._id === id)?.name; const file = m.el.querySelector("#fu").files[0];
      if (file) { const url = await api.m("files:uploadUrl", { size: file.size }); const r = await fetch(url, { method: "POST", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file });
        if (!r.ok) throw new Error("Upload failed. Check your connection."); id = await api.m("files:addFile", { name: file.name, storageId: (await r.json()).storageId }); name = file.name; }
      if (!id) throw new Error("Choose a file first.");
      await api.m("teams:share", { teamId: cur, kind, refId: id, title: name, body: m.el.querySelector("#fn").value, permission: "view" }); m.close(); toast("File shared"); await loadDetail(); }).catch(() => {}); }; return; }
  if (kind === "chart") {
    const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Share a chart</h3><p class="text-sm text-muted mt-1">A snapshot from your records, or your own numbers. It's saved as a record for the team.</p>
      <div class="tm-src mt-5" id="src">${[["flow", "fa-chart-column", "Money in vs out", "Last 30 days"], ["months", "fa-chart-line", "Monthly sales", "Last 6 months"], ["top", "fa-crown", "Best sellers", "This month"], ["spend", "fa-chart-pie", "Spending by category", "This month"], ["custom", "fa-pen-ruler", "My own numbers", "Type them in"]]
        .map(([k, ic, l, s], i) => `<button type="button" data-s="${k}" class="${i ? "" : "on"}"><i class="fa-solid ${ic}"></i><b>${l}</b><small>${s}</small></button>`).join("")}</div>
      <div id="custom" hidden class="mt-3"><label class="bz-label" for="cv">One per line: label, number</label><textarea id="cv" class="bz-input" rows="5" placeholder="Monday, 45000&#10;Tuesday, 38000&#10;Wednesday, 52000"></textarea>
        <div class="flex gap-2 mt-2"><select id="ct" class="bz-input !w-auto"><option value="bar">Bars</option><option value="line">Line</option><option value="doughnut">Ring</option></select><label class="flex items-center gap-2 text-sm"><input type="checkbox" id="cm" checked class="accent-[#0E0E10]">Numbers are Naira</label></div></div>
      <div class="tm-chart mt-4"><canvas id="prev"></canvas></div>
      <label class="bz-label mt-4" for="ctt">Title</label><input id="ctt" class="bz-input" maxlength="140" required><label class="bz-label mt-3" for="cn">Note (optional)</label><input id="cn" class="bz-input" placeholder="What should the team notice?">
      <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Sharing…">Share chart</button></div></form>`, { wide: true });
    const q = (id) => m.el.querySelector("#" + id); let src = "flow", data = null, pc;
    const DAY = 864e5, now = Date.now(), start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    const K30 = await api.q("ledger:summary", { from: now - 30 * DAY, to: now }), KM = await api.q("ledger:summary", { from: start, to: now }), K6 = await api.q("ledger:summary", { from: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1).getTime(), to: now });
    const build = () => { if (src === "flow") return { title: "Money in vs out · last 30 days", d: { type: "bar", money: true, labels: K30.series.map((s) => new Date(s.label).toLocaleDateString("en-GB", { day: "numeric", month: "short" })), sets: [{ label: "Money in", data: K30.series.map((s) => s.sales), color: "#1A7F45" }, { label: "Money out", data: K30.series.map((s) => s.expenses), color: "#FF6B2C" }] } };
      if (src === "months") { const ser = K6.monthlySeries || K6.series; return { title: "Monthly sales · last 6 months", d: { type: "line", money: true, labels: ser.map((s) => new Date((s.label.length === 7 ? s.label + "-01" : s.label)).toLocaleString("en-GB", { month: "short" })), sets: [{ label: "Sales", data: ser.map((s) => s.sales), color: "#1A7F45" }, { label: "Expenses", data: ser.map((s) => s.expenses), color: "#FF6B2C" }] } }; }
      if (src === "top") return { title: "Best sellers this month", d: { type: "bar", money: true, labels: KM.topItems.map((x) => x.name), sets: [{ label: "Sales", data: KM.topItems.map((x) => x.amount), color: "#3D2EFF" }] } };
      if (src === "spend") return { title: "Where the money went this month", d: { type: "doughnut", money: true, labels: KM.expenseCats.map((x) => x.name), sets: [{ label: "Spent", data: KM.expenseCats.map((x) => x.amount) }] } };
      const rows = q("cv").value.split("\n").map((l) => l.split(/[,\t]/)).filter((r) => r[0] && r[0].trim() && !isNaN(parseFloat(String(r[1] || "").replace(/[^\d.\-]/g, ""))));
      return { title: q("ctt").value || "My chart", d: { type: q("ct").value, money: q("cm").checked, labels: rows.map((r) => r[0].trim()), sets: [{ label: "Value", data: rows.map((r) => parseFloat(r[1].replace(/[^\d.\-]/g, ""))), color: "#3D2EFF" }] } }; };
    const render = (setTitle) => { const b = build(); data = b.d; if (setTitle && src !== "custom") q("ctt").value = b.title; if (pc) pc.destroy();
      const empty = !data.labels.length || !data.sets[0].data.some((x) => x); q("prev").parentElement.classList.toggle("empty", empty);
      if (empty) return; pc = chartOn(q("prev"), data); };
    q("src").onclick = (e) => { const b = e.target.closest("[data-s]"); if (!b) return; src = b.dataset.s; q("src").querySelectorAll("[data-s]").forEach((x) => x.classList.toggle("on", x === b)); q("custom").hidden = src !== "custom"; render(true); };
    ["cv", "ct", "cm"].forEach((id) => q(id).addEventListener("input", () => render(false))); q("ct").onchange = () => render(false);
    render(true);
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); if (!data || !data.labels.length) return toast("There are no numbers to chart yet.", "err");
      busy(m.el.querySelector("[data-busy]"), async () => { await api.m("teams:share", { teamId: cur, kind, title: q("ctt").value, body: q("cn").value, data, permission: "view" }); if (pc) pc.destroy(); m.close(); toast("Chart shared"); await loadDetail(); }).catch(() => {}); };
    m.el.addEventListener("click", (e) => { if (e.target.closest("[data-close]") && pc) pc.destroy(); });
  }
}
function postMenu(p) {
  const m = modal(`<div class="p-6"><h3 class="text-lg font-semibold pr-10">${esc(p.title)}</h3><div class="mt-4 space-y-2">
    ${p.kind === "info" && p.canEdit ? `<button class="bz-btn bz-btn-ghost w-full !justify-start" data-act="edit"><i class="fa-solid fa-pen"></i>Edit this update</button>` : ""}
    ${p.mine && (p.kind === "sheet" || p.kind === "info") ? `<button class="bz-btn bz-btn-ghost w-full !justify-start" data-act="perm"><i class="fa-solid ${p.permission === "edit" ? "fa-eye" : "fa-pen"}"></i>Change to ${p.permission === "edit" ? "view only" : "team can edit"}</button>` : ""}
    ${p.mine || detail.me.role === "owner" || detail.me.role === "admin" ? `<button class="bz-btn bz-btn-danger w-full !justify-start" data-act="rm"><i class="fa-solid fa-trash"></i>Stop sharing</button>` : ""}</div></div>`);
  m.el.addEventListener("click", async (e) => { const a = e.target.closest("[data-act]"); if (!a) return;
    if (a.dataset.act === "rm") { m.close(); if (!(await BZ.confirm("Stop sharing this with the team? Your own copy stays in your account.", { ok: "Stop sharing" }))) return; await api.m("teams:unshare", { postId: p._id }); toast("No longer shared"); return loadDetail(); }
    if (a.dataset.act === "perm") { await api.m("teams:editPost", { postId: p._id, permission: p.permission === "edit" ? "view" : "edit" }); m.close(); toast("Permission changed"); return loadDetail(); }
    if (a.dataset.act === "edit") { m.close(); const e2 = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Edit update</h3><label class="bz-label mt-5" for="et">Title</label><input id="et" class="bz-input" value="${esc(p.title)}" maxlength="140"><label class="bz-label mt-3" for="eb">Details</label><textarea id="eb" class="bz-input" rows="8">${esc(p.body)}</textarea>
      <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save</button></div></form>`, { wide: true });
      e2.el.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); busy(e2.el.querySelector("[data-busy]"), async () => { await api.m("teams:editPost", { postId: p._id, title: e2.el.querySelector("#et").value, body: e2.el.querySelector("#eb").value }); e2.close(); toast("Saved"); await loadDetail(); }).catch(() => {}); }; }
  });
}
loadList();
// keep the feed fresh when teammates share things
setInterval(() => { if (!document.hidden && !document.querySelector(".bz-modal-wrap") && cur) api.q("teams:detail", { teamId: cur }, { silent: true }).then((d) => { if (d && JSON.stringify(d.feed.map((x) => x._id + (x.updatedAt || ""))) !== JSON.stringify(detail?.feed.map((x) => x._id + (x.updatedAt || "")))) { detail = d; draw(); } }).catch(() => {}); }, 15000);
'''.replace("__TFACES__", TF), extra='<script src="/vendor/chart.umd.min.js"></script>')
print("ok")
