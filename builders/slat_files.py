from base import *
app_page("app/files.html", "Files", "files", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px]"><i class="fa-solid fa-folder-open" id="hicon"></i></span>
    <div><h2 class="text-2xl font-extrabold tracking-tight" id="htitle">Files</h2><p class="text-muted" id="hsub">Keep documents, designs, code and photos in folders.</p></div></div>
  <div class="flex flex-wrap gap-2">
    <button id="nf" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-folder-plus"></i>New folder</button>
    <label class="bz-btn bz-btn-ghost cursor-pointer"><i class="fa-solid fa-folder-tree"></i><span class="hidden sm:inline">Upload folder</span><input type="file" id="updir" webkitdirectory directory multiple class="sr-only"></label>
    <label class="bz-btn bz-btn-primary cursor-pointer"><i class="fa-solid fa-upload"></i>Upload files<input type="file" id="up" multiple class="sr-only"></label>
  </div>
</div>
<div class="bz-card mt-5 p-4 flex flex-wrap items-center gap-4">
  <nav id="crumbs" class="flex flex-wrap items-center gap-1 text-sm font-semibold min-w-0 flex-1" aria-label="Folder path"></nav>
  <div class="flex items-center gap-2"><input id="q" class="bz-input !rounded-full !py-2 sm:!w-56" placeholder="Search all files" aria-label="Search files"><div class="bz-seg" id="view"><button data-v="grid" class="on" aria-label="Grid view"><i class="fa-solid fa-grip"></i></button><button data-v="list" aria-label="List view"><i class="fa-solid fa-list"></i></button></div></div>
</div>
<div id="drop" class="relative mt-4 min-h-[320px] rounded-[20px] transition">
  <div id="dropHint" class="hidden absolute inset-0 z-10 rounded-[20px] border-2 border-dashed border-blue bg-blue-soft/80 grid place-items-center text-blue font-extrabold text-lg"><span><i class="fa-solid fa-cloud-arrow-up mr-2"></i>Drop to upload here</span></div>
  <div id="items"></div>
</div>
<div class="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted"><div class="w-48 h-2 rounded-full bg-[#EFEFEA] overflow-hidden"><div id="ubar" class="h-full bg-blue rounded-full" style="width:0"></div></div><span id="utext"></span></div>
<div id="queue" class="fixed left-4 bottom-20 z-50 w-72 space-y-2"></div>''', r'''
const $ = (id) => document.getElementById(id);
const project = param("project"), pname = param("name");
let folder = param("folder") || undefined, view = localStorage.getItem("bz_files_view") || "grid", data = null;
if (project) { $("htitle").textContent = pname || "Project files"; $("hsub").innerHTML = `Files for this project · <a href="m.html?k=projects" class="text-blue font-bold">Back to projects</a>`; $("hicon").className = "fa-solid fa-diagram-project";
  document.querySelectorAll(".bz-nav a").forEach((a) => a.classList.toggle("is-active", (a.getAttribute("href") || "").endsWith("m.html?k=projects"))); }
const fmt = (b) => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(0) + " KB" : b < 1073741824 ? (b / 1048576).toFixed(1) + " MB" : (b / 1073741824).toFixed(2) + " GB";
const ICON = (f) => { if (f.isFolder) return ["fa-folder", "bg-yellow text-ink"]; const t = (f.type || "") + " " + f.name.toLowerCase();
  if (/image/.test(t)) return ["fa-image", "bg-blue-soft text-blue"]; if (/pdf/.test(t)) return ["fa-file-pdf", "bg-[#FDECEC] text-danger"];
  if (/sheet|excel|\.xlsx?|\.csv/.test(t)) return ["fa-file-excel", "bg-blue-soft text-blue"]; if (/word|\.docx?/.test(t)) return ["fa-file-word", "bg-blue-soft text-blue-deep"];
  if (/zip|rar|7z|tar|gz/.test(t)) return ["fa-file-zipper", "bg-yellow-soft text-yellow-deep"]; if (/video/.test(t)) return ["fa-file-video", "bg-ink text-yellow"]; if (/audio/.test(t)) return ["fa-file-audio", "bg-ink text-yellow"];
  if (/\.(js|ts|tsx|jsx|py|php|html|css|json|sql|sh|go|java|kt|swift|dart|rb|c|cpp|cs|rs|md|yml|yaml|env)$/.test(f.name.toLowerCase())) return ["fa-file-code", "bg-ink text-yellow"];
  return ["fa-file-lines", "bg-paper text-ink"]; };
const isImg = (f) => /^image\//.test(f.type || "");
$("view").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === view));
$("view").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; view = b.dataset.v; localStorage.setItem("bz_files_view", view); $("view").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); render(); };
function go(id) { folder = id || undefined; const u = new URL(location.href); if (folder) u.searchParams.set("folder", folder); else u.searchParams.delete("folder"); history.replaceState(null, "", u); load(); }
async function load() { data = await api.q("files:list", { parentId: folder, recordId: project || undefined }); render(); }
window.BZ_RELOAD = load;
function render(list) {
  const items = list || data.items;
  $("crumbs").innerHTML = list ? `<span class="text-muted">Search results</span> <button class="ml-2 text-blue" id="clr">Clear</button>`
    : `<button data-go="" class="px-2.5 py-1 rounded-full hover:bg-paper ${!folder ? "bg-paper" : ""}"><i class="fa-solid fa-house mr-1"></i>${project ? esc(pname || "Project") : "My files"}</button>` + data.path.map((p, i) => `<i class="fa-solid fa-chevron-right text-[10px] text-muted"></i><button data-go="${p._id}" class="px-2.5 py-1 rounded-full hover:bg-paper ${i === data.path.length - 1 ? "bg-paper" : ""}">${esc(p.name)}</button>`).join("");
  if ($("clr")) $("clr").onclick = () => { $("q").value = ""; render(); };
  const pct = Math.min(100, (data.used / data.quota) * 100); $("ubar").style.width = pct + "%"; $("ubar").className = "h-full rounded-full " + (pct > 90 ? "bg-danger" : "bg-blue");
  $("utext").textContent = `${fmt(data.used)} of ${fmt(data.quota)} used · files up to ${fmt(data.maxFile)}`;
  const el = $("items");
  if (!items.length) { el.innerHTML = `<div class="bz-card">${BZ.empty("fa-folder-open", list ? "No files match" : "This folder is empty", "Upload files or a whole folder, or drag them here from your computer.")}</div>`; return; }
  if (view === "grid") el.innerHTML = `<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">${items.map((f) => { const [ic, cl] = ICON(f);
      return `<div class="bz-card p-4 text-center group relative cursor-pointer" data-f="${f._id}">
        <button class="absolute top-2 right-2 w-8 h-8 rounded-full hover:bg-paper text-muted opacity-0 group-hover:opacity-100 focus:opacity-100" data-menu aria-label="More"><i class="fa-solid fa-ellipsis"></i></button>
        ${isImg(f) && f.url ? `<img src="${esc(f.url)}" alt="" loading="lazy" class="w-20 h-20 mx-auto rounded-full object-cover ring-4 ring-paper">` : `<span class="w-20 h-20 mx-auto rounded-full grid place-items-center text-2xl ${cl}"><i class="fa-solid ${ic}"></i></span>`}
        <div class="font-bold text-sm mt-3 truncate" title="${esc(f.name)}">${esc(f.name)}</div><div class="text-[11px] text-muted mt-0.5">${f.isFolder ? "Folder" : fmt(f.size)}</div></div>`; }).join("")}</div>`;
  else el.innerHTML = `<div class="bz-card overflow-hidden"><div class="bz-scroll-x"><table class="bz-table"><thead><tr><th>Name</th><th>Size</th><th>Added</th><th></th></tr></thead><tbody>${items.map((f) => { const [ic, cl] = ICON(f);
      return `<tr class="cursor-pointer" data-f="${f._id}"><td><span class="flex items-center gap-3"><span class="w-9 h-9 rounded-full grid place-items-center text-sm shrink-0 ${cl}"><i class="fa-solid ${ic}"></i></span><b class="truncate">${esc(f.name)}</b></span></td><td class="text-muted">${f.isFolder ? "—" : fmt(f.size)}</td><td class="text-muted">${date(f.createdAt)}</td><td class="text-right"><button class="w-8 h-8 rounded-full hover:bg-paper" data-menu aria-label="More"><i class="fa-solid fa-ellipsis"></i></button></td></tr>`; }).join("")}</tbody></table></div></div>`;
  el.querySelectorAll("[data-f]").forEach((n) => n.onclick = (e) => { const f = items.find((x) => x._id === n.dataset.f); if (e.target.closest("[data-menu]")) return menu(f); f.isFolder ? go(f._id) : preview(f); });
}
$("crumbs").onclick = (e) => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); };
function preview(f) {
  const t = f.type || "", body = /^image\//.test(t) ? `<img src="${esc(f.url)}" alt="" class="max-h-[65vh] mx-auto rounded-xl">` : /pdf/.test(t) ? `<iframe src="${esc(f.url)}" class="w-full h-[65vh] rounded-xl border border-line" title="PDF preview"></iframe>`
    : /^video\//.test(t) ? `<video src="${esc(f.url)}" controls class="w-full max-h-[65vh] rounded-xl"></video>` : /^audio\//.test(t) ? `<audio src="${esc(f.url)}" controls class="w-full"></audio>` : "";
  const m = modal(`<div class="p-6"><div class="flex items-center gap-3 pr-10"><span class="w-10 h-10 rounded-full grid place-items-center ${ICON(f)[1]}"><i class="fa-solid ${ICON(f)[0]}"></i></span><div class="min-w-0"><h3 class="font-extrabold truncate">${esc(f.name)}</h3><p class="text-xs text-muted">${fmt(f.size)} · ${date(f.createdAt)}</p></div></div>
    <div class="mt-5" id="pv">${body || `<div class="rounded-xl bg-paper p-8 text-center text-muted"><i class="fa-solid ${ICON(f)[0]} text-3xl"></i><p class="mt-3 text-sm">No preview for this file type.</p></div>`}</div>
    <div class="flex flex-wrap gap-2 justify-end mt-5"><button class="bz-btn bz-btn-ghost" data-act="rename"><i class="fa-solid fa-pen"></i>Rename</button><button class="bz-btn bz-btn-danger" data-act="del"><i class="fa-solid fa-trash"></i></button><a href="${esc(f.url)}" download="${esc(f.name)}" target="_blank" rel="noopener" class="bz-btn bz-btn-primary"><i class="fa-solid fa-download"></i>Download</a></div></div>`, { wide: true });
  if (!body && /^text\/|json|javascript|xml/.test(t) && f.size < 300000) fetch(f.url).then((r) => r.text()).then((txt) => { m.el.querySelector("#pv").innerHTML = `<pre class="bz-code text-[12px] max-h-[60vh] overflow-auto">${esc(txt)}</pre>`; }).catch(() => {});
  m.el.querySelector('[data-act="rename"]').onclick = () => { m.close(); rename(f); };
  m.el.querySelector('[data-act="del"]').onclick = () => { m.close(); del(f); };
}
function menu(f) {
  const m = modal(`<div class="p-3"><div class="px-3 pt-3 pb-2 font-extrabold truncate pr-10">${esc(f.name)}</div><div class="bz-menu !border-0 !shadow-none">
    ${f.isFolder ? `<button data-a="open"><span class="ic bg-yellow text-ink"><i class="fa-solid fa-folder-open"></i></span>Open</button>` : `<button data-a="view"><span class="ic bg-paper"><i class="fa-solid fa-eye"></i></span>Preview</button><a href="${esc(f.url)}" download="${esc(f.name)}" target="_blank" rel="noopener"><span class="ic bg-paper"><i class="fa-solid fa-download"></i></span>Download</a>`}
    <button data-a="rename"><span class="ic bg-paper"><i class="fa-solid fa-pen"></i></span>Rename</button><button data-a="move"><span class="ic bg-paper"><i class="fa-solid fa-arrow-right-arrow-left"></i></span>Move</button>
    <button data-a="del"><span class="ic bg-[#FDECEC] text-danger"><i class="fa-solid fa-trash"></i></span><span class="text-danger">Delete</span></button></div></div>`);
  m.el.querySelector(".bz-modal").style.maxWidth = "340px";
  m.el.onclick = (e) => { const b = e.target.closest("[data-a]"); if (!b) return; m.close(); ({ open: () => go(f._id), view: () => preview(f), rename: () => rename(f), move: () => move(f), del: () => del(f) })[b.dataset.a](); };
}
async function rename(f) { const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold pr-10">Rename</h3><input id="rn" class="bz-input" value="${esc(f.name)}"><div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Save</button></div></form>`);
  const i = m.el.querySelector("#rn"); setTimeout(() => { i.focus(); i.setSelectionRange(0, f.isFolder ? f.name.length : Math.max(0, f.name.lastIndexOf(".")) || f.name.length); }, 60);
  m.el.querySelector("form").onsubmit = async (e) => { e.preventDefault(); try { await api.m("files:rename", { id: f._id, name: i.value }); m.close(); load(); } catch (err) { toast(err.message, "err"); } }; }
async function move(f) {
  const folders = data.items.filter((x) => x.isFolder && x._id !== f._id), parent = data.path.length > 1 ? data.path[data.path.length - 2] : null;
  const opts = [...(folder ? [{ _id: parent?._id || "", name: parent ? "↑ " + parent.name : "↑ " + (project ? pname || "Project" : "My files") }] : []), ...folders];
  if (!opts.length) return toast("Create a folder here first, then move files into it.", "err");
  const m = modal(`<div class="p-6"><h3 class="text-xl font-extrabold pr-10">Move “${esc(f.name)}”</h3><div class="mt-4 space-y-1.5">${opts.map((o) => `<button data-to="${o._id}" class="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-paper font-semibold text-left"><span class="w-9 h-9 rounded-full bg-yellow grid place-items-center"><i class="fa-solid fa-folder"></i></span>${esc(o.name)}</button>`).join("")}</div></div>`);
  m.el.onclick = async (e) => { const b = e.target.closest("[data-to]"); if (!b) return; try { await api.m("files:move", { id: f._id, parentId: b.dataset.to || undefined }); m.close(); toast("Moved"); load(); } catch (err) { toast(err.message, "err"); } }; }
async function del(f) { if (!(await BZ.confirm(f.isFolder ? `Delete the folder “${f.name}” and everything inside it?` : `Delete “${f.name}”?`))) return; await api.m("files:remove", { id: f._id }); toast("Deleted"); load(); }
$("nf").onclick = () => { const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold pr-10">New folder</h3><input id="fn" class="bz-input" placeholder="e.g. Designs, Contracts, Source code"><div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Create</button></div></form>`);
  m.el.querySelector("form").onsubmit = async (e) => { e.preventDefault(); try { await api.m("files:createFolder", { name: m.el.querySelector("#fn").value, parentId: folder, recordId: project || undefined }); m.close(); load(); } catch (err) { toast(err.message, "err"); } }; };
// ---- uploads ----
function putWithProgress(url, file, onp) { return new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open("POST", url); x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
  x.upload.onprogress = (e) => e.lengthComputable && onp(e.loaded / e.total); x.onload = () => (x.status < 300 ? res(JSON.parse(x.responseText)) : rej(new Error("Upload failed"))); x.onerror = () => rej(new Error("Upload failed. Check your connection.")); x.send(file); }); }
const folderCache = {};
async function ensurePath(parts) { let parent = folder; let key = (folder || "root");
  for (const p of parts) { key += "/" + p; if (!folderCache[key]) folderCache[key] = await api.m("files:createFolder", { name: p, parentId: parent, recordId: project || undefined }); parent = folderCache[key]; } return parent; }
async function upload(files) {
  for (const f of files) {
    const row = document.createElement("div"); row.className = "bz-card p-3 text-sm"; row.innerHTML = `<div class="flex justify-between gap-2"><b class="truncate">${esc(f.name)}</b><span class="text-muted shrink-0" data-p>0%</span></div><div class="h-1.5 rounded-full bg-paper mt-2 overflow-hidden"><div class="h-full bg-blue rounded-full" style="width:0" data-b></div></div>`;
    $("queue").appendChild(row);
    try {
      const rel = (f.webkitRelativePath || "").split("/").slice(0, -1), parentId = rel.length ? await ensurePath(rel) : folder;
      const url = await api.m("files:uploadUrl", { size: f.size });
      const { storageId } = await putWithProgress(url, f, (p) => { row.querySelector("[data-b]").style.width = Math.round(p * 100) + "%"; row.querySelector("[data-p]").textContent = Math.round(p * 100) + "%"; });
      await api.m("files:addFile", { name: f.name, storageId, parentId, recordId: project || undefined });
      row.querySelector("[data-p]").innerHTML = '<i class="fa-solid fa-check text-blue"></i>'; setTimeout(() => row.remove(), 1500);
    } catch (e) { row.querySelector("[data-p]").innerHTML = '<span class="text-danger">Failed</span>'; toast(e.message, "err"); setTimeout(() => row.remove(), 4000); if (/full|up to/.test(e.message)) break; }
  }
  load();
}
$("up").onchange = (e) => { upload([...e.target.files]); e.target.value = ""; };
$("updir").onchange = (e) => { upload([...e.target.files]); e.target.value = ""; };
const drop = $("drop"); let dc = 0;
drop.addEventListener("dragenter", (e) => { e.preventDefault(); dc++; $("dropHint").classList.remove("hidden"); });
drop.addEventListener("dragleave", () => { if (--dc <= 0) { dc = 0; $("dropHint").classList.add("hidden"); } });
drop.addEventListener("dragover", (e) => e.preventDefault());
drop.addEventListener("drop", (e) => { e.preventDefault(); dc = 0; $("dropHint").classList.add("hidden"); upload([...e.dataTransfer.files]); });
let st; $("q").oninput = () => { clearTimeout(st); const q = $("q").value.trim(); if (q.length < 2) return render(); st = setTimeout(async () => render(await api.q("files:search", { q })), 250); };
load();
''')
print("ok")
