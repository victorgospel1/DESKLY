from base import *

# ---------- Generic section page ----------
app_page("app/m.html", "Section", "m", '<div id="mod"></div>', '''
const k = param("k"); await Mods.page(k, document.getElementById("mod"));
''')

# ---------- Onboarding: 3-step setup ----------
onb = head("Set up Tallyo", 1, '<script src="../js/kit.js"></script><script src="../js/modules.js"></script>') + """<body class="min-h-screen bg-paper lg:grid lg:grid-cols-[400px_1fr]">
<aside class="bg-[#0E1117] text-white lg:min-h-screen lg:sticky lg:top-0 p-6 lg:p-9 flex flex-col">
  <div class="flex items-center justify-between"><span id="lg"></span><button id="out" class="text-sm font-bold text-white/50 hover:text-white lg:hidden">Log out</button></div>
  <ol class="mt-8 lg:mt-14 flex lg:flex-col gap-2 lg:gap-5" id="steps"></ol>
  <div class="hidden lg:block mt-12"><div class="text-[11px] font-bold uppercase tracking-widest text-white/40">Your sidebar</div><div id="side" class="mt-3 space-y-1"></div></div>
  <button id="out2" class="hidden lg:block mt-auto pt-10 text-sm font-bold text-white/40 hover:text-white text-left">Log out</button>
</aside>
<main class="px-5 md:px-10 py-8 lg:py-14 pb-32 max-w-5xl w-full mx-auto" id="main"></main>
<div class="fixed inset-x-0 lg:left-[400px] bottom-0 bg-white/90 backdrop-blur border-t border-line z-20">
  <div class="max-w-5xl mx-auto px-5 md:px-10 py-3.5 flex items-center gap-3"><button id="back" class="bz-btn bz-btn-ghost">Back</button><div class="text-sm min-w-0 flex-1 truncate" id="hint"></div><button id="next" class="bz-btn bz-btn-primary !px-6" data-busy="Setting up…">Continue <i class="fa-solid fa-arrow-right"></i></button></div>
</div>
<script>
(async () => {
  const { api, esc, toast } = BZ, $ = (id) => document.getElementById(id);
  $("lg").innerHTML = BZ.logo({ dark: true });
  if (!BZ.Token.get()) { location.href = "../login.html"; return; }
  const me = await api.q("users:me"); if (!me) { location.href = "../login.html"; return; }
  BZ.me = me;
  let step = 0, main = me.profession || null, side = [...(me.sideJobs || [])];
  const STEPS = ["What you do", "Anything else?", "Your setup"];
  const short = (p) => p.label.split(" /")[0].split(" (")[0];
  function sidebar() { const mods = main ? Mods.myModules({ profession: main, sideJobs: side }) : [];
    const row = (i, t, on) => `<div class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold ${on ? "bg-white/10 text-white" : "text-white/60"}"><i class="fa-solid ${i} w-4 text-center ${on ? "text-yellow" : "text-white/35"}"></i>${t}</div>`;
    $("side").innerHTML = row("fa-house", "Dashboard", 1) + row("fa-list-check", "Tasks") + row("fa-book", "Ledger") + mods.map((m) => `<div class="bz-pop">${row(Mods.M[m].icon, Mods.M[m].label)}</div>`).join("") + row("fa-users", main ? Mods.prof(main).people : "Customers") + row("fa-folder-open", "Files") + row("fa-calculator", "Business tools") + (Mods.myExtras({ profession: main, sideJobs: side }).includes("devtools") ? row("fa-terminal", "Developer tools") : ""); }
  function stepsUI() { $("steps").innerHTML = STEPS.map((t, i) => `<li class="flex items-center gap-3 ${i > step ? "opacity-40" : ""}"><span class="w-9 h-9 shrink-0 rounded-full grid place-items-center font-extrabold text-sm ${i < step ? "bg-yellow text-ink" : i === step ? "bg-blue text-white" : "bg-white/10"}">${i < step ? '<i class="fa-solid fa-check"></i>' : i + 1}</span><span class="hidden lg:block font-bold">${t}</span></li>`).join(""); }
  function card(p, state) { return `<button data-p="${p.k}" class="group relative bz-card p-5 text-left transition hover:-translate-y-0.5 ${state === "main" ? "!border-blue ring-2 ring-blue" : state === "side" ? "!border-ink ring-2 ring-ink" : ""}">
      <span class="absolute top-4 right-4 w-6 h-6 rounded-full grid place-items-center text-[11px] ${state ? (state === "main" ? "bg-blue text-white" : "bg-ink text-white") : "ring-2 ring-line"}">${state ? '<i class="fa-solid fa-check"></i>' : ""}</span>
      <span class="w-14 h-14 rounded-full grid place-items-center text-xl transition group-hover:scale-110 ${state === "main" ? "bg-blue text-white" : state === "side" ? "bg-ink text-yellow" : "bg-paper text-ink"}"><i class="fa-solid ${p.icon}"></i></span>
      <span class="block font-extrabold mt-4 leading-snug">${esc(p.label)}</span>
      <span class="flex flex-wrap gap-1 mt-2.5">${p.mods.map((m) => `<span class="text-[11px] font-bold rounded-full bg-paper px-2 py-0.5">${Mods.M[m].label}</span>`).join("")}</span></button>`; }
  function render() {
    stepsUI(); sidebar(); const M = $("main");
    if (step === 0) {
      M.innerHTML = `<div class="bz-load"><div class="bz-kicker">Step 1 of 3</div><h1 class="text-3xl md:text-[2.4rem] font-extrabold tracking-tightest mt-2 leading-tight">What do you do, ${esc(me.name.split(" ")[0])}?</h1><p class="text-muted text-lg mt-2 max-w-[54ch]">Pick your main work from 32 options. Tallyo will set up the right sections and dashboard for you.</p>
        <div class="flex flex-wrap items-center gap-2 mt-6"><input id="q" class="bz-input !rounded-full !py-3 !px-5 max-w-sm" placeholder="Search, e.g. lawyer, baker, DJ" aria-label="Search jobs"></div>
        <div class="flex flex-wrap gap-2 mt-4" id="cats">${[["all", "All"], ...Mods.CATS].map(([k, l], i) => `<button data-c="${k}" class="bz-tab !py-2 !text-[13.5px] ${i ? "" : "on"}">${l}</button>`).join("")}</div></div>
        <div id="grid" class="mt-6"></div>`;
      let cat = "all";
      const draw = () => { const q = $("q").value.toLowerCase(), list = Mods.PROFESSIONS.filter((p) => (!q || (p.label + " " + p.mods.join(" ")).toLowerCase().includes(q)) && (cat === "all" || q || p.cat === cat));
        if (!list.length) { $("grid").innerHTML = `<p class="text-muted">No match. Pick “Something else”.</p>`; return; }
        const groups = cat === "all" && !q ? Mods.CATS.map(([k, l]) => [l, list.filter((p) => p.cat === k)]) : [["", list]];
        $("grid").innerHTML = groups.filter((g) => g[1].length).map(([l, ps]) => `${l ? `<h2 class="bz-kicker mt-8 mb-3 first:mt-0">${l}</h2>` : ""}<div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">${ps.map((p) => card(p, p.k === main ? "main" : "")).join("")}</div>`).join(""); };
      $("q").oninput = draw; draw();
      $("cats").onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; cat = b.dataset.c; $("cats").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); draw(); };
      $("grid").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; main = b.dataset.p; side = side.filter((x) => x !== main); draw(); sidebar(); hint(); };
    } else if (step === 1) {
      M.innerHTML = `<div class="bz-load"><div class="bz-kicker">Step 2 of 3 · optional</div><h1 class="text-3xl md:text-[2.4rem] font-extrabold tracking-tightest mt-2 leading-tight">Anything else on the side?</h1><p class="text-muted text-lg mt-2 max-w-[54ch]">Lots of people do more than one thing. Add up to 4 side jobs, or skip this.</p></div>
        <div id="grid" class="mt-2"></div>`;
      const draw = () => { $("grid").innerHTML = Mods.CATS.map(([k, l]) => { const ps = Mods.PROFESSIONS.filter((p) => p.k !== main && p.cat === k); return ps.length ? `<h2 class="bz-kicker mt-8 mb-3">${l}</h2><div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">${ps.map((p) => card(p, side.includes(p.k) ? "side" : "")).join("")}</div>` : ""; }).join(""); };
      draw(); $("grid").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; const k = b.dataset.p; if (side.includes(k)) side = side.filter((x) => x !== k); else if (side.length < 4) side.push(k); else return toast("Up to 4 side jobs.", "err"); draw(); sidebar(); hint(); };
    } else {
      const P = Mods.prof(main), mods = Mods.myModules({ profession: main, sideJobs: side });
      M.innerHTML = `<div class="bz-load"><div class="bz-kicker">Step 3 of 3</div><h1 class="text-3xl md:text-[2.4rem] font-extrabold tracking-tightest mt-2 leading-tight">Your Tallyo is ready</h1><p class="text-muted text-lg mt-2">Here's what you'll find in your sidebar.</p></div>
        <div class="grid sm:grid-cols-2 gap-3 mt-6">${mods.map((m) => `<div class="bz-card p-4 flex gap-3.5 items-start bz-pop"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid ${Mods.M[m].icon}"></i></span><div><div class="font-extrabold">${Mods.M[m].label}</div><div class="text-sm text-muted">${Mods.M[m].desc}</div></div></div>`).join("")}
          <div class="bz-card p-4 flex gap-3.5 items-start sm:col-span-2 bg-[#FAFAF8]"><span class="w-11 h-11 shrink-0 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid fa-plus"></i></span><div><div class="font-extrabold">And for everyone</div><div class="text-sm text-muted">Tasks, notes & docs, goals, expense reports, ledger, receipts, ${esc(P.people.toLowerCase())}, files & folders, spreadsheets, Excel analysis, business tools${Mods.myExtras({ profession: main, sideJobs: side }).includes("devtools") ? ", developer tools" : ""}, quick links and the AI assistant.</div></div></div></div>
        <div class="bz-card p-5 mt-4"><label class="bz-label" for="bn">What should we call your ${main === "programmer" || main === "freelancer" ? "brand or studio" : "business"}?</label><input id="bn" class="bz-input" value="${esc(me.businessName || "")}"><p class="bz-help">Shown on your invoices, public pages and sidebar. You can add a logo later in Profile.</p></div>`;
    }
    hint(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function hint() { const P = main && Mods.prof(main);
    $("hint").innerHTML = step === 0 ? (P ? `<b>${esc(short(P))}</b> <span class="text-muted">selected</span>` : `<span class="text-muted">Pick your main work to continue</span>`) : step === 1 ? `<span class="text-muted">${side.length ? side.map((s) => esc(short(Mods.prof(s)))).join(", ") : "No side jobs. That's fine."}</span>` : `<span class="text-muted">${Mods.myModules({ profession: main, sideJobs: side }).length} sections ready</span>`;
    $("next").disabled = !main; $("next").innerHTML = step === 2 ? 'Go to my dashboard <i class="fa-solid fa-arrow-right"></i>' : step === 1 && !side.length ? 'Skip <i class="fa-solid fa-arrow-right"></i>' : 'Continue <i class="fa-solid fa-arrow-right"></i>';
    $("back").style.visibility = step ? "visible" : "hidden"; }
  $("back").onclick = () => { if (step) { step--; render(); } };
  $("next").onclick = (e) => { if (step < 2) { step++; render(); return; } BZ.busy(e.currentTarget, async () => {
    await api.m("business:setProfession", { profession: main, sideJobs: side });
    const nm = $("bn").value.trim(); if (nm && nm !== me.businessName) { const b = (await api.q("business:get")) || {};
      await api.m("business:save", { name: nm, phone: b.phone, email: b.email, address: b.address, bankName: b.bankName, accountNumber: b.accountNumber, accountName: b.accountName, footerNote: b.footerNote, displayMode: b.displayMode, bannerColor: b.bannerColor }); }
    location.href = "dashboard.html?welcome=1"; }); };
  const logout = async () => { try { await api.m("users:logout"); } catch {} BZ.Token.clear(); location.href = "../login.html"; };
  $("out").onclick = logout; $("out2").onclick = logout;
  render();
})();
</script></body></html>"""
write("app/onboarding.html", onb)

# ---------- Public menu & portfolio ----------
def public_page(path, module, title_word):
    html = head(title_word, 0) + '''<body class="min-h-screen">
<main id="page" class="max-w-3xl mx-auto px-5 py-10"><div class="bz-skel h-28 w-28 rounded-full mx-auto"></div></main>
<script>
(async () => {
  const { esc, money } = BZ, slug = BZ.param("u") || "";
  const p = await BZ.api.q("records:publicList", { slug, module: "''' + module + '''" }, { auth: false }).catch(() => null);
  const main = document.getElementById("page");
  if (!p) { main.innerHTML = `<h1 class="text-2xl font-extrabold text-center">Page not found</h1>`; return; }
  document.title = p.name + " · ''' + title_word + '''";
  const head = `<div class="rounded-[28px] p-8 text-center text-white" style="background:${esc(p.bannerColor)}">
    ${p.logoUrl ? `<img src="${esc(p.logoUrl)}" alt="" class="w-24 h-24 mx-auto rounded-full object-cover bg-white ring-4 ring-white/30">` : `<div class="w-24 h-24 mx-auto rounded-full bg-white/20 grid place-items-center text-3xl font-extrabold">${esc(p.name[0] || "?")}</div>`}
    <h1 class="text-3xl font-extrabold mt-4">${esc(p.name)}</h1><p class="opacity-80 mt-1">''' + title_word + '''${p.address ? " · " + esc(p.address) : ""}</p>
    ${p.phone ? `<a href="https://wa.me/${p.phone.replace(/[^\\d]/g, "").replace(/^0/, "234")}" class="inline-flex items-center gap-2 mt-5 bz-btn !bg-white !text-ink"><i class="fa-brands fa-whatsapp"></i>Order on WhatsApp</a>` : ""}</div>`;
  const groups = {}; p.items.forEach((i) => (groups[i.category || ""] ??= []).push(i));
  main.innerHTML = head + (p.items.length ? Object.entries(groups).map(([g, items]) => `${g ? `<h2 class="bz-kicker mt-10 mb-3">${esc(g)}</h2>` : '<div class="mt-8"></div>'}
    <div class="grid ''' + ('sm:grid-cols-2' if module=='menu' else 'grid-cols-2 sm:grid-cols-3') + ''' gap-3">${items.map((i) => ''' + ("""`<div class="bz-card p-4 flex gap-4 items-center">${i.imageUrls[0] ? `<img src="${esc(i.imageUrls[0])}" alt="" class="w-20 h-20 rounded-full object-cover shrink-0">` : `<span class="w-20 h-20 rounded-full bg-paper grid place-items-center text-2xl shrink-0"><i class="fa-solid fa-bowl-food"></i></span>`}
      <div class="min-w-0 flex-1"><div class="font-extrabold">${esc(i.title)} ${i.special ? '<span class="bz-chip bz-chip-yellow ml-1">Special</span>' : ""}</div>${i.description ? `<p class="text-sm text-muted mt-0.5">${esc(i.description)}</p>` : ""}<div class="bz-figure mt-1">${i.amount ? money(i.amount) : ""}</div></div></div>`""" if module=='menu' else """`<figure class="text-center">${i.imageUrls.length ? `<a href="${esc(i.imageUrls[0])}" target="_blank" rel="noopener"><img src="${esc(i.imageUrls[0])}" alt="${esc(i.title)}" class="w-full aspect-square rounded-full object-cover ring-4 ring-white shadow-lg hover:scale-[1.03] transition"></a>` : ""}<figcaption class="mt-3 font-bold">${esc(i.title)}</figcaption>${i.description ? `<p class="text-xs text-muted">${esc(i.description)}</p>` : ""}${i.imageUrls.length > 1 ? `<div class="flex justify-center gap-1.5 mt-2">${i.imageUrls.slice(1, 5).map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="" class="w-9 h-9 rounded-full object-cover"></a>`).join("")}</div>` : ""}</figure>`""") + ''').join("")}</div>`).join("") : `<p class="text-center text-muted mt-10">Nothing here yet.</p>`) + `<p class="text-center text-xs text-muted mt-14">Made with <a href="index.html" class="font-bold text-ink">tallyo</a></p>`;
})();
</script></body></html>'''
    write(path, html)
public_page("menu.html", "menu", "Menu")
public_page("work.html", "portfolio", "Portfolio")
print("ok")
