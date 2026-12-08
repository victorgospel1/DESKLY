/* Deckly app shell, 2026: wide search field in the header, and the pop-out card opens right next
   to the sidebar item you clicked (with a little arrow pointing at it). */
(() => {
  "use strict";
  if (!document.querySelector || !/\/(app|admin)\//.test(location.pathname)) return;
  const wide = () => innerWidth >= 1024;

  function search(top) {
    if (top.querySelector(".t-search")) return;
    const find = top.querySelector("#tl-find"); if (!find) return;
    const host = top.querySelector(".fx-icons"); if (!host) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "t-search"; b.setAttribute("aria-label", "Search Deckly");
    const mac = /mac/i.test(navigator.platform);
    b.innerHTML = `<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><span>Search sales, customers, docs…</span><kbd>${mac ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd>`;
    b.addEventListener("click", () => find.click());
    host.parentElement.insertBefore(b, host);
  }

  function place(btn) {
    const side = document.getElementById("bz-side"); if (!side || !btn || !wide()) return;
    const r = btn.getBoundingClientRect(), h = Math.min(side.scrollHeight || 360, 560);
    const top = Math.max(92, Math.min(r.top - 14, innerHeight - h - 20));
    side.style.setProperty("--t-pop-top", top + "px");
    side.style.setProperty("--t-notch", Math.max(18, Math.min(h - 18, r.top + r.height / 2 - top)) + "px");
  }

  function wire(shell) {
    shell.querySelectorAll(".tl-r[data-g]").forEach((b) => b.addEventListener("click", () => requestAnimationFrame(() => place(b))));
    addEventListener("resize", () => { const open = shell.querySelector(".tl-r.open"); if (open) place(open); });
    const rail = shell.querySelector(".tl-rail"); if (rail) rail.addEventListener("scroll", () => { const open = shell.querySelector(".tl-r.open"); if (open) place(open); }, { passive: true });
  }

  // phone bar: a raised green + in the middle that records a sale (or opens Create)
  function fab(shell) {
    const tabs = shell.querySelector(".tl-tabs"); if (!tabs || tabs.querySelector(".t-fab")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "t-fab"; b.setAttribute("aria-label", "Record a sale");
    b.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i>';
    b.addEventListener("click", () => { if (window.Slat && Slat.entryForm) Slat.entryForm({ type: "sale", onSaved: () => window.BZ_RELOAD && window.BZ_RELOAD() }); else { const qa = document.getElementById("bz-qa"); if (qa) qa.click(); } });
    const kids = tabs.querySelectorAll("a"); const mid = kids[Math.floor(kids.length / 2)];
    if (mid) tabs.insertBefore(b, mid); else tabs.appendChild(b);
  }
  // dashboard: the period picker sits in the title row, like the reference
  function movePeriod() {
    let k = 0; const t3 = setInterval(() => { const sel = document.querySelector(".fx-bal-h .fx-sel"), hello = document.querySelector(".fx-hello"), reset = document.getElementById("tbReset");
      if (sel && hello && reset) { clearInterval(t3); sel.classList.add("t-period"); reset.before(sel); } else if (++k > 60) clearInterval(t3); }, 150);
  }
  // dashboard card names, as in the reference
  function titles() {
    const set = (sel, t) => { const e = document.querySelector(sel); if (e) e.textContent = t; };
    set(".fx-chart .fx-h3", "Revenue analytics");
    set('[data-w="chart"] .tl-pt h3', "Total income");
    const sub = document.getElementById("flowTitle"); if (sub && !sub.dataset.t) { sub.dataset.t = 1; sub.insertAdjacentHTML("beforebegin", '<span class="t-sub">View your income in a certain period of time</span>'); }
    set(".fx-act .fx-h3", "Recent orders");
  }
  // dashboard: numbers first, the getting-started checklist under them
  function moveSetup() {
    let k = 0; const t2 = setInterval(() => { const board = document.getElementById("tlBoard"), gs = document.getElementById("gs");
      if (board && gs) { clearInterval(t2); board.after(gs); gs.classList.add("t-moved"); } else if (++k > 60) clearInterval(t2); }, 150);
  }

  // sidebar sections like the reference: Menu / Workspace / General (with Settings), theme switch moved to the account menu
  function sections(shell) {
    const groups = shell.querySelector(".tl-rail .fx-groups"); if (!groups || groups.dataset.t) return; groups.dataset.t = 1;
    const kids = [...groups.querySelectorAll(".tl-r")];
    if (kids.length > 6) { const h = document.createElement("div"); h.className = "t-sec"; h.textContent = "Workspace"; kids[5].before(h); }
    const gen = shell.querySelector(".tl-rail > .fx-pill:last-child");
    if (gen && !gen.querySelector(".t-set")) {
      const a = document.createElement("a"); a.className = "fx-rb t-set"; a.href = (location.pathname.includes("/app/") ? "" : "app/") + "settings.html"; a.title = "Settings"; a.setAttribute("aria-label", "Settings"); a.innerHTML = '<i class="fa-solid fa-gear"></i>';
      if (/settings\.html$/.test(location.pathname)) a.classList.add("on");
      gen.prepend(a);
      const help = gen.querySelector('a[title="Help"]'); if (help) { help.title = "Help Desk"; help.setAttribute("aria-label", "Help Desk"); }
    }
    const pop = document.getElementById("bz-user-pop"), mode = shell.querySelector(".tl-rail .fx-mode");
    if (pop && mode && !pop.querySelector(".t-dark")) {
      const dark = document.documentElement.dataset.theme === "dark";
      const b = document.createElement("button"); b.type = "button"; b.className = "t-dark"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(dark));
      b.innerHTML = '<span class="ic bg-paper"><i class="fa-solid fa-moon"></i></span>Dark mode<span class="fx-switch ml-auto"><i></i></span>';
      b.addEventListener("click", () => { const now = document.documentElement.dataset.theme === "dark"; const t = mode.querySelector(`[data-mode="${now ? "light" : "dark"}"]`); if (t) t.click(); b.setAttribute("aria-checked", String(!now)); });
      const ins = document.createElement("button"); ins.type = "button"; ins.className = "t-ins"; ins.innerHTML = '<span class="ic bg-paper"><i class="fa-solid fa-download"></i></span>Install app';
      ins.addEventListener("click", () => window.TLInstall && window.TLInstall());
      const out = pop.querySelector("#bz-logout"); if (out) { out.before(b); if (!document.documentElement.classList.contains("tl-standalone")) out.before(ins); } else { pop.append(b, ins); }
    }
    // thin line icons, like the reference
    if (window.TLIcon) {
      shell.querySelectorAll(".tl-rail .tl-r[data-g]").forEach((r) => { const sp = r.querySelector(":scope > span"); const k = r.dataset.g; const svg = TLIcon(k) || TLIcon("work"); if (sp && svg) sp.innerHTML = svg; });
      shell.querySelectorAll(".tl-rail .fx-rb").forEach((r) => { const k = r.classList.contains("t-set") ? "settings" : r.id === "tl-rail-out" ? "logout" : "help"; r.innerHTML = TLIcon(k); });
      const bell = document.getElementById("bz-bell"); if (bell) { const i = bell.querySelector("i"); if (i) i.outerHTML = TLIcon("bell"); }
      const help = shell.querySelector('.fx-icons a[title="Help"]'); if (help) help.innerHTML = TLIcon("help");
      const sb = shell.querySelector(".t-search i"); if (sb) sb.outerHTML = TLIcon("search", 20);
    }
    // account pill: name + plan, like "Admin" in the reference
    const sm = shell.querySelector(".fx-uname small"); if (sm && window.BZ && BZ.me) sm.textContent = (BZ.me.plan === "pro" ? "Pro" : "Free") + " · Owner";
  }

  let n = 0;
  const t = setInterval(() => {
    const shell = document.querySelector(".tl-app"), top = shell && shell.querySelector(".fx-top");
    if (top) { clearInterval(t); search(top); wire(shell); fab(shell); sections(shell); setTimeout(() => sections(shell), 1500); if (document.getElementById("fxDash")) { moveSetup(); movePeriod(); setTimeout(titles, 800); setTimeout(titles, 2500); } }
    else if (++n > 80) clearInterval(t);
  }, 100);
})();
