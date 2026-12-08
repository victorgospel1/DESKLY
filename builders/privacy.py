from base import *

app_page("app/privacy.html", "Lock & privacy", "privacy", '''
<header class="tl-dh">
  <div class="tl-eyebrow">Settings</div>
  <h2 class="tl-hello-h mt-4">Lock <span class="fade">&amp; privacy.</span></h2>
  <p class="tl-hello-sub">Lock Tallyo with one shortcut, and hide sections you don't need right now.</p>
</header>

<div class="grid lg:grid-cols-[1fr_1.15fr] gap-4 mt-8 items-start">
  <!-- LOCK MODE -->
  <section class="tl-panel p-6 min-w-0" id="lockCard">
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full bg-ink text-lime grid place-items-center"><i class="fa-solid fa-lock"></i></span>
        <div><h3 class="text-[19px] font-semibold tracking-tight">Lock mode</h3><p class="text-[13px] text-muted">Press <kbd class="tl-kbd">Ctrl</kbd> + <kbd class="tl-kbd">M</kbd> to lock</p></div></div>
      <span class="bz-chip" id="lockPill">…</span>
    </div>
    <div class="mt-5 rounded-[20px] bg-[#F4F4F1] p-4 text-[13.5px] leading-relaxed text-[#45454C]">
      When you press <b>Ctrl+M</b>, Tallyo turns grey on every tab and device you're signed in on, and a lock screen asks for your code. Nothing can be opened or changed until the right code goes in.
      Forgot it? Log out from the lock screen and sign back in with your password.</div>

    <div class="flex items-center justify-between gap-4 mt-5 py-3 border-y border-line">
      <div><b class="text-[14.5px] font-semibold">Lock with Ctrl+M</b><p class="text-[12.5px] text-muted">You need a lock code before you can turn this on.</p></div>
      <button class="ty-switch" id="lockSw" role="switch" aria-checked="false" aria-label="Lock with Ctrl+M"><i></i></button>
    </div>

    <form id="codeF" class="mt-5 space-y-3" autocomplete="off">
      <b class="block text-[14.5px] font-semibold" id="codeTitle">Set your lock code</b>
      <div id="curWrap" hidden><label class="bz-label" for="cur">Current lock code</label><input id="cur" type="password" class="bz-input" maxlength="32" autocomplete="off"></div>
      <div class="grid sm:grid-cols-2 gap-3">
        <div><label class="bz-label" for="nc">New lock code</label><input id="nc" type="password" class="bz-input" minlength="4" maxlength="32" autocomplete="new-password" required></div>
        <div><label class="bz-label" for="nc2">Type it again</label><input id="nc2" type="password" class="bz-input" minlength="4" maxlength="32" autocomplete="new-password" required></div>
      </div>
      <p class="bz-help">4 to 32 characters. Numbers, letters or both. Different from your password is best.</p>
      <div class="flex flex-wrap gap-2 pt-1"><button class="bz-btn bz-btn-primary" data-busy="Saving…" id="codeBtn">Save lock code</button>
        <button type="button" class="bz-btn bz-btn-ghost" id="lockNow"><i class="fa-solid fa-lock"></i>Lock now</button>
        <button type="button" class="bz-btn bz-btn-danger ml-auto" id="rmCode" hidden>Remove code</button></div>
    </form>
  </section>

  <!-- AUTO-LOCK -->
  <section class="tl-panel p-6 min-w-0" id="autoCard">
    <div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-hourglass-half"></i></span>
      <div><h3 class="text-[19px] font-semibold tracking-tight">Auto-lock</h3><p class="text-[13px] text-muted">Lock Tallyo by itself when nobody has touched it for a while. Uses your lock code.</p></div></div>
    <div class="bz-seg mt-5 flex-wrap" id="alSeg"><button type="button" data-al="0">Off</button><button type="button" data-al="1">1 min</button><button type="button" data-al="2">2 min</button><button type="button" data-al="5">5 min</button><button type="button" data-al="10">10 min</button><button type="button" data-al="15">15 min</button></div>
    <p class="text-[13px] text-muted mt-3" id="alNote"></p>
  </section>

  <!-- DEVICES -->
  <section class="tl-panel p-6 min-w-0" id="devCard">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-laptop"></i></span>
        <div><h3 class="text-[19px] font-semibold tracking-tight">Your devices</h3><p class="text-[13px] text-muted">Phones and computers that are logged in to your account. Don't recognise one? Log it out.</p></div></div>
      <button class="bz-btn bz-btn-ghost bz-btn-sm" id="devOthers" hidden><i class="fa-solid fa-right-from-bracket"></i>Log out every other device</button></div>
    <div id="devList" class="mt-4 space-y-2"></div>
  </section>

  <!-- HIDE SECTIONS -->
  <section class="tl-panel p-6 min-w-0">
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid fa-eye-slash"></i></span>
        <div><h3 class="text-[19px] font-semibold tracking-tight">Hide from dashboard</h3><p class="text-[13px] text-muted">Hide sections for a while. Nothing is deleted.</p></div></div>
      <button class="tl-plink" id="showAll">Show everything</button>
    </div>
    <p class="text-[12.5px] text-muted mt-4" id="hidSum"></p>
    <div id="hideList" class="mt-2"></div>
  </section>
</div>''', r'''
const $ = (id) => document.getElementById(id);
let st = me.lock || { hasCode: false, enabled: false, locked: false };

// ---------- lock mode ----------
function drawLock() {
  $("lockPill").className = "bz-chip " + (st.hasCode && st.enabled ? "!bg-ink !text-lime" : st.hasCode ? "" : "bz-chip-yellow");
  $("lockPill").innerHTML = st.hasCode && st.enabled ? '<i class="fa-solid fa-circle text-[7px]"></i>On' : st.hasCode ? "Off" : "No code yet";
  $("lockSw").setAttribute("aria-checked", st.hasCode && st.enabled ? "true" : "false");
  $("lockSw").disabled = !st.hasCode;
  $("curWrap").hidden = !st.hasCode; $("cur").required = st.hasCode;
  $("codeTitle").textContent = st.hasCode ? "Change your lock code" : "Set your lock code";
  $("codeBtn").textContent = st.hasCode ? "Change lock code" : "Save lock code";
  $("rmCode").hidden = !st.hasCode;
  $("lockNow").disabled = !(st.hasCode && st.enabled);
}
drawLock();
api.watch("lock:state", {}, (s) => { if (s) { st = s; drawLock(); } });
$("lockSw").onclick = async () => { if (!st.hasCode) return toast("Set a lock code first.", "err");
  const next = !(st.enabled); try { await api.m("lock:setEnabled", { enabled: next }); st.enabled = next; drawLock(); toast(next ? "Ctrl+M lock is on" : "Ctrl+M lock is off"); } catch (e) { toast(e.message, "err"); } };
$("codeF").onsubmit = (e) => { e.preventDefault();
  if ($("nc").value !== $("nc2").value) return toast("The two codes don't match.", "err");
  busy($("codeBtn"), async () => { await api.m("lock:setCode", { code: $("nc").value, current: st.hasCode ? $("cur").value : undefined });
    const first = !st.hasCode; st.hasCode = true; if (first) st.enabled = true; ["cur", "nc", "nc2"].forEach((i) => ($(i).value = "")); drawLock();
    toast(first ? "Lock code saved. Press Ctrl+M any time to lock." : "Lock code changed"); }).catch(() => {}); };
$("lockNow").onclick = () => BZ.lockNow();
$("rmCode").onclick = () => { const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Remove lock code</h3><p class="text-sm text-muted mt-1">Ctrl+M will stop working until you set a new code.</p>
  <label class="bz-label mt-5" for="rmc">Current lock code</label><input id="rmc" type="password" class="bz-input" required autocomplete="off">
  <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-danger" data-busy="Removing…">Remove</button></div></form>`);
  m.el.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => { await api.m("lock:removeCode", { current: m.el.querySelector("#rmc").value }); st = { hasCode: false, enabled: false, locked: false }; drawLock(); m.close(); toast("Lock code removed"); }).catch(() => {}); }; };

// ---------- hide from dashboard ----------
const MODS = Mods.myModules(me);
const GROUPS = [
  ["Sidebar", [["g:money", "Money", "fa-wallet"], ["g:work", "Your work", "fa-briefcase"], ["g:tasks", "Tasks", "fa-list-check"], ["g:docs", "Docs", "fa-file-lines"], ["g:files", "Files", "fa-folder-open"], ["g:sheets", "Sheets", "fa-table-cells"], ["g:team", "Team & meet", "fa-people-group"], ["g:ai", "Tally AI", "fa-wand-magic-sparkles"], ["g:games", "Games", "fa-gamepad"]]],
  ["Your sections", MODS.map((k) => ["m-" + k, Mods.M[k].label, Mods.M[k].icon])],
  ["Money pages", [["ledger", "Ledger", "fa-book"], ["receipts", "Receipts", "fa-receipt"], ["m-reports", "Expense reports", "fa-file-invoice-dollar"], ["customers", "Clients", "fa-users"], ["products", "Products & prices", "fa-tag"]]],
  ["Dashboard blocks", [["w:foryou", "For you today", "fa-sun"], ["w:money", "Money cards", "fa-sack-dollar"], ["w:chart", "Cash flow chart", "fa-chart-column"], ["w:assistant", "Tally AI card", "fa-wand-magic-sparkles"], ["w:tasks", "My tasks", "fa-list-check"], ["w:agenda", "Coming up", "fa-calendar-day"], ["w:goals", "Goals", "fa-bullseye"], ["w:insights", "What your records are saying", "fa-lightbulb"], ["w:owed", "Who owes you", "fa-hand-holding-dollar"], ["w:docs", "Recent docs", "fa-file-lines"], ["w:receipts", "Latest receipts", "fa-receipt"]]],
].filter((g) => g[1].length);
let hidden = (me.hiddenSections || []).slice();
const H = () => new Map(hidden.filter((h) => !h.until || h.until > Date.now()).map((h) => [h.k, h]));
const endOfDay = () => { const d = new Date(); d.setHours(23, 59, 59, 0); return d.getTime(); };
const DUR = [["show", "Showing"], ["forever", "Hide until I show it"], ["1h", "Hide for 1 hour"], ["today", "Hide for today"], ["week", "Hide for a week"], ["month", "Hide for a month"]];
const untilFor = (d) => ({ "1h": Date.now() + 36e5, today: endOfDay(), week: Date.now() + 7 * 864e5, month: Date.now() + 30 * 864e5 })[d];
function drawHide() {
  const h = H();
  $("hidSum").textContent = h.size ? `${h.size} hidden right now. They come back on their own when the time runs out.` : "Everything is showing.";
  $("hideList").innerHTML = GROUPS.map(([title, rows]) => `<div class="tl-mh !px-0 !pt-5">${esc(title)}</div><div class="rounded-[18px] border border-line divide-y divide-line overflow-hidden">${rows.map(([k, l, ic]) => { const x = h.get(k);
    return `<div class="flex items-center gap-3 px-3.5 py-2.5 ${x ? "bg-[#F7F7F5]" : "bg-white"}"><span class="w-8 h-8 rounded-full grid place-items-center text-[12px] ${x ? "bg-[#E7E7E3] text-muted" : "bg-ink text-lime"}"><i class="fa-solid ${ic}"></i></span>
      <span class="flex-1 min-w-0"><b class="block text-[13.5px] font-semibold truncate ${x ? "text-muted line-through decoration-1" : ""}">${esc(l)}</b><span class="block text-[11.5px] text-muted">${x ? (x.until ? "Hidden until " + new Date(x.until).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Hidden until you show it") : "Showing"}</span></span>
      <select data-k="${k}" class="bz-input !w-auto !py-1.5 !text-[12.5px] !rounded-full" aria-label="Show or hide ${esc(l)}">${DUR.map(([v, t]) => `<option value="${v}" ${(!x && v === "show") || (x && !x.until && v === "forever") ? "selected" : ""}>${t}</option>`).join("")}${x && x.until ? `<option selected disabled>Hidden for now</option>` : ""}</select></div>`; }).join("")}</div>`).join("");
}
async function saveHidden(msg) { try { await api.m("prefs:setHidden", { hidden }); BZ.me.hiddenSections = hidden; drawHide(); toast(msg); } catch (e) { toast(e.message, "err"); } }
$("hideList").onchange = (e) => { const s = e.target.closest("select[data-k]"); if (!s) return; const k = s.dataset.k, d = s.value;
  hidden = hidden.filter((h) => h.k !== k); if (d !== "show") hidden.push(d === "forever" ? { k } : { k, until: untilFor(d) });
  saveHidden(d === "show" ? "Showing again" : "Hidden. Reload other pages to see the change."); };
$("showAll").onclick = () => { hidden = []; saveHidden("Everything is showing again"); };
drawHide();

// ---- auto-lock ----
const AL = () => { try { return Number(localStorage.getItem("tl_autolock") || 0); } catch { return 0; } };
function drawAl() { const m = AL(); document.querySelectorAll("[data-al]").forEach((b) => b.classList.toggle("on", Number(b.dataset.al) === m));
  $("alNote").innerHTML = !m ? "Tallyo stays open until you lock it or log out." : !st.hasCode ? '<span class="text-danger">Set a lock code above first, or auto-lock can\'t work.</span>' : `Locks after ${m} minute${m === 1 ? "" : "s"} with no taps or typing, and when you come back to the app after ${m} minute${m === 1 ? "" : "s"} away. This setting is for this device.`; }
document.getElementById("alSeg").onclick = async (e) => { const b = e.target.closest("[data-al]"); if (!b) return; const m = Number(b.dataset.al);
  if (m && !st.hasCode) { toast("Set a lock code first.", "err"); $("nc").focus(); return; }
  try { localStorage.setItem("tl_autolock", String(m)); } catch {}
  if (m && !st.enabled) { try { await api.m("lock:setEnabled", { enabled: true }); st.enabled = true; drawLock(); } catch {} }
  drawAl(); toast(m ? `Auto-lock after ${m} minute${m === 1 ? "" : "s"}` : "Auto-lock is off"); };
// ---- devices ----
const ago2 = (t) => { const s = Math.round((Date.now() - t) / 1000); return s < 90 ? "active now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago"; };
const devIcon = (d) => /iPhone|Android|phone/i.test(d) ? "fa-mobile-screen" : /iPad/.test(d) ? "fa-tablet-screen-button" : "fa-laptop";
async function loadDev() { const list = await api.q("users:sessions");
  $("devOthers").hidden = list.filter((x) => !x.current).length === 0;
  $("devList").innerHTML = list.map((d) => `<div class="flex items-center gap-3 p-3 rounded-2xl ${d.current ? "bg-paper" : "border border-line"}"><span class="w-10 h-10 rounded-full bg-white grid place-items-center shrink-0"><i class="fa-solid ${devIcon(d.device)}"></i></span>
    <div class="min-w-0 flex-1"><b class="block truncate">${esc(d.device)}${d.current ? ' <span class="bz-chip ml-1">This device</span>' : ""}</b><small class="text-muted">Signed in ${new Date(d.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · ${ago2(d.lastSeenAt)}</small></div>
    ${d.current ? "" : `<button class="bz-btn bz-btn-ghost bz-btn-sm" data-rev="${d._id}">Log out</button>`}</div>`).join(""); }
$("devList").onclick = async (e) => { const b = e.target.closest("[data-rev]"); if (!b) return; await api.m("users:revokeSession", { id: b.dataset.rev }); toast("That device is logged out"); loadDev(); };
$("devOthers").onclick = async () => { if (!(await BZ.confirm("Log out every other phone and computer? You'll stay logged in here.", { ok: "Log them out", danger: false }))) return; const n = await api.m("users:revokeOthers", {}); toast(`${n} device${n === 1 ? "" : "s"} logged out`); loadDev(); };
const _drawLock = drawLock; drawLock = function () { _drawLock(); drawAl(); };
drawAl(); loadDev();
''')
print("ok")
