from base import *
app_page("app/sections.html", "All sections", "sections", '''
<div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px]"><i class="fa-solid fa-grip"></i></span>
  <div><h2 class="text-2xl font-extrabold tracking-tight">All sections</h2><p class="text-muted">Your job's sections are already on. Add any other section to your sidebar with one tap.</p></div></div>
<h3 class="font-extrabold text-lg mt-8">On for your work</h3><div id="mine" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-3"></div>
<div id="bizWrap"><div class="flex items-end justify-between gap-3 mt-10"><div><h3 class="font-extrabold text-lg">Business toolkit</h3><p class="text-sm text-muted">Staff, suppliers, purchase orders, sales pipeline, assets, contracts, budgets and loans. Built for running a business.</p></div></div><div id="biz" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-3"></div></div>
<h3 class="font-extrabold text-lg mt-10">More sections</h3><div id="more" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-3"></div>''', r'''
const all = Object.keys(Mods.M), job = Mods.jobModules(me); let extra = [...(me.extraMods || [])];
const href = (k) => Mods.href(k, "../").replace("../app/", "");
const tile = (k, mode) => { const c = Mods.M[k]; return `<div class="bz-card p-5 flex flex-col gap-3">
  <div class="flex items-start gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full grid place-items-center text-lg ${mode === "job" || mode === "on" ? "bg-ink text-yellow" : "bg-paper text-ink"}"><i class="fa-solid ${c.icon}"></i></span>
    <div class="min-w-0"><div class="font-extrabold">${c.label}</div><div class="text-sm text-muted leading-snug mt-0.5">${c.desc}</div></div></div>
  <div class="flex items-center gap-2 mt-auto pt-1">${mode === "job" ? `<span class="bz-chip bz-chip-blue"><i class="fa-solid fa-check"></i>Included</span>` : mode === "on" ? `<button data-off="${k}" class="bz-btn bz-btn-ghost bz-btn-sm"><i class="fa-solid fa-minus"></i>Remove</button>` : `<button data-on="${k}" class="bz-btn bz-btn-primary bz-btn-sm"><i class="fa-solid fa-plus"></i>Add to sidebar</button>`}
    ${mode !== "off" ? `<a href="${href(k)}" class="text-sm font-bold text-blue ml-auto">Open →</a>` : ""}</div></div>`; };
function draw() {
  document.getElementById("mine").innerHTML = [...job.map((k) => tile(k, "job")), ...extra.filter((k) => !job.includes(k)).map((k) => tile(k, "on"))].join("");
  const rest0 = all.filter((k) => !job.includes(k) && !extra.includes(k) && !Mods.M[k].core && !Mods.CORE.includes(k) && k !== "aiskills");
  const bizK = rest0.filter((k) => Mods.M[k].group === "business"), rest = rest0.filter((k) => Mods.M[k].group !== "business");
  document.getElementById("biz").innerHTML = bizK.map((k) => tile(k, "off")).join(""); document.getElementById("bizWrap").hidden = !bizK.length;
  document.getElementById("more").innerHTML = rest.length ? rest.map((k) => tile(k, "off")).join("") : `<p class="text-muted">You've added every section.</p>`;
}
document.querySelector("main").addEventListener("click", async (e) => { const on = e.target.closest("[data-on]"), off = e.target.closest("[data-off]"); if (!on && !off) return;
  extra = on ? [...extra, on.dataset.on] : extra.filter((x) => x !== off.dataset.off);
  try { await api.m("business:setExtraMods", { mods: extra }); toast(on ? `${Mods.M[on.dataset.on].label} added to your sidebar` : "Removed from your sidebar"); setTimeout(() => location.reload(), 500); } catch (err) { toast(err.message, "err"); } });
draw();
''')
print("ok")
