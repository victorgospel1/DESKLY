/* Deckly picture kit: flat product pictures and friendly customer faces, drawn in SVG so they work offline.
   TLArt.product(name, i) picks a picture from words in the item name. TLArt.face(name, size) gives a stable face per person. */
(() => {
  "use strict";
  const G = "#E4572E", D = "#E4572E", L = "#C8F25A", INK = "#22283A";
  const box = (bg, inner) => `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="22" fill="${bg}"/>${inner}</svg>`;
  const P = {
    gown: (bg = "#FDEBDD") => box(bg, `<path d="M48 22h24l4 14-6 10 22 54H28l22-54-6-10z" fill="${G}"/><path d="M50 46h20l-3 8H53z" fill="${D}"/><g fill="${L}"><circle cx="46" cy="72" r="4"/><circle cx="62" cy="66" r="4"/><circle cx="76" cy="80" r="4"/><circle cx="52" cy="88" r="4"/><circle cx="70" cy="94" r="3.5"/></g><path d="M52 22c2 6 14 6 16 0" fill="none" stroke="${D}" stroke-width="3"/>`),
    suit: (bg = "#FDEBDD") => box(bg, `<path d="M34 34l18-10h16l18 10 6 64H28z" fill="${INK}"/><path d="M52 24l8 22 8-22z" fill="#fff"/><path d="M58 30h4l2 6-4 30-4-30z" fill="${G}"/><path d="M52 24l-6 24 14 4zM68 24l6 24-14 4z" fill="#2F3750"/><circle cx="60" cy="74" r="2.5" fill="${L}"/><circle cx="60" cy="84" r="2.5" fill="${L}"/>`),
    shirt: (bg = "#FFE6D9") => box(bg, `<path d="M40 28l12-6h16l12 6 16 16-10 10-6-6v50H40V48l-6 6-10-10z" fill="#fff" stroke="#FFC4A5" stroke-width="2"/><path d="M52 22l8 10 8-10" fill="none" stroke="${G}" stroke-width="4"/><path d="M58 32h4l1 30-3 4-3-4z" fill="${G}"/><rect x="66" y="50" width="12" height="10" rx="2" fill="none" stroke="${G}" stroke-width="2.5"/>`),
    agbada: (bg = "#FFF3ED") => box(bg, `<path d="M20 44l30-20h20l30 20-8 52H28z" fill="#E9DCB5"/><path d="M50 24c2 8 18 8 20 0" fill="none" stroke="#B49A55" stroke-width="3"/><path d="M48 34c4 14 20 14 24 0l2 22c-6 8-22 8-28 0z" fill="none" stroke="${G}" stroke-width="3"/><path d="M54 44h12M56 50h8" stroke="${G}" stroke-width="2.5"/>`),
    fabric: (bg = "#FDEBDD") => box(bg, `<rect x="26" y="34" width="56" height="54" rx="8" fill="${G}"/><path d="M26 46h56M26 58h56M26 70h56" stroke="${L}" stroke-width="4"/><ellipse cx="82" cy="61" rx="12" ry="27" fill="#E4572E"/><ellipse cx="82" cy="61" rx="5" ry="11" fill="${D}"/><path d="M82 88c6 4 12 4 16 0" stroke="${G}" stroke-width="4" fill="none"/>`),
    kaftan: (bg = "#FDEBDD") => box(bg, `<path d="M36 26h48l14 18-10 6v48H32V50l-10-6z" fill="${D}"/><path d="M52 26l8 14 8-14" fill="none" stroke="${L}" stroke-width="3"/><path d="M60 40v34" stroke="${L}" stroke-width="2.5" stroke-dasharray="3 4"/>`),
    food: (bg = "#FFF0DE") => box(bg, `<ellipse cx="60" cy="70" rx="38" ry="12" fill="#fff"/><path d="M24 66c0 18 16 30 36 30s36-12 36-30z" fill="${G}"/><path d="M34 64c4-12 14-18 26-18s22 6 26 18z" fill="#F2A33A"/><g fill="#E8D7B0"><circle cx="48" cy="58" r="4"/><circle cx="60" cy="54" r="4"/><circle cx="72" cy="58" r="4"/></g><path d="M44 34c0-6 6-6 6-12M58 34c0-6 6-6 6-12M72 34c0-6 6-6 6-12" stroke="#D9C6A0" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    drink: (bg = "#FDEBDD") => box(bg, `<path d="M42 30h36l-6 64a6 6 0 0 1-6 5H54a6 6 0 0 1-6-5z" fill="#fff" stroke="#CFE0EA" stroke-width="2"/><path d="M45 52h30l-4 40a4 4 0 0 1-4 4H53a4 4 0 0 1-4-4z" fill="${G}"/><path d="M66 18l-4 34" stroke="${D}" stroke-width="4" stroke-linecap="round"/><circle cx="55" cy="70" r="3" fill="${L}"/><circle cx="64" cy="80" r="2.5" fill="${L}"/>`),
    cake: (bg = "#FDE7EF") => box(bg, `<rect x="28" y="58" width="64" height="36" rx="8" fill="#F7D9A8"/><path d="M28 70c8 6 16 6 24 0s16-6 24 0 12 6 16 0" fill="none" stroke="#fff" stroke-width="5"/><rect x="36" y="42" width="48" height="20" rx="6" fill="${G}"/><path d="M60 26v14" stroke="${D}" stroke-width="4" stroke-linecap="round"/><path d="M60 18c4 4 4 8 0 9-4-1-4-5 0-9z" fill="#F2A33A"/>`),
    phone: (bg = "#FDEBDD") => box(bg, `<rect x="40" y="18" width="40" height="84" rx="9" fill="${INK}"/><rect x="45" y="27" width="30" height="62" rx="4" fill="${G}"/><path d="M52 50l6 6 12-12" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="95" r="2.5" fill="#fff"/>`),
    shoe: (bg = "#F1EFE9") => box(bg, `<path d="M18 80c0-10 4-22 8-30l16 4c6 10 18 14 32 16 14 2 26 6 28 14v4H18z" fill="${INK}"/><path d="M18 88h84v6H18z" fill="${L}"/><path d="M44 58l6 6M52 60l5 6M60 62l4 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
    bag: (bg = "#FDEBDD") => box(bg, `<path d="M44 44c0-12 7-18 16-18s16 6 16 18" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/><rect x="30" y="42" width="60" height="54" rx="10" fill="${G}"/><rect x="30" y="56" width="60" height="8" fill="${D}"/><circle cx="60" cy="60" r="5" fill="${L}"/>`),
    hair: (bg = "#FFF3ED") => box(bg, `<circle cx="44" cy="80" r="11" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="76" cy="80" r="11" fill="none" stroke="${INK}" stroke-width="5"/><path d="M50 72l30-50M70 72L40 22" stroke="${G}" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="56" r="4" fill="${L}"/>`),
    tool: (bg = "#FDEBDD") => box(bg, `<path d="M78 24a18 18 0 0 0-22 24L28 76a8 8 0 0 0 12 12l28-28a18 18 0 0 0 24-22l-12 12-10-2-2-10z" fill="${INK}"/><circle cx="34" cy="82" r="3" fill="${L}"/><path d="M86 70l10 10-10 10-10-10z" fill="${G}"/>`),
    book: (bg = "#FFE6D9") => box(bg, `<rect x="30" y="26" width="52" height="68" rx="6" fill="${G}"/><rect x="36" y="26" width="6" height="68" fill="${D}"/><rect x="48" y="40" width="26" height="6" rx="3" fill="${L}"/><rect x="48" y="52" width="18" height="4" rx="2" fill="#fff"/><path d="M82 34h6v60H38" fill="none" stroke="#FFC4A5" stroke-width="3"/>`),
    service: (bg = "#FDEBDD") => box(bg, `<rect x="26" y="30" width="68" height="60" rx="12" fill="#fff" stroke="#FFC4A5" stroke-width="2"/><path d="M26 46h68" stroke="#FFC4A5" stroke-width="2"/><circle cx="38" cy="38" r="3" fill="${G}"/><circle cx="48" cy="38" r="3" fill="${L}"/><path d="M44 66l10 10 22-22" stroke="${G}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    box: (bg = "#F1EFE9") => box(bg, `<path d="M60 22l34 16v44L60 98 26 82V38z" fill="#E9C98F"/><path d="M26 38l34 16 34-16M60 54v44" fill="none" stroke="#C9A462" stroke-width="3"/><path d="M43 30l34 16v12" fill="none" stroke="${G}" stroke-width="6"/>`),
  };
  const MATCH = [
    [/gown|dress|ankara|skirt|blouse/i, "gown"], [/suit|tux|blazer|jacket/i, "suit"], [/uniform|shirt|polo|tee|t-shirt|top/i, "shirt"],
    [/agbada|senator|buba|native/i, "agbada"], [/kaftan|jalabiya|abaya/i, "kaftan"], [/fabric|lace|yard|material|cloth|aso/i, "fabric"],
    [/rice|jollof|food|meal|soup|stew|plate|chicken|fish|beans|yam|amala|suya|snack|pie|chops|catering/i, "food"],
    [/drink|juice|water|zobo|smoothie|tea|coffee|soda|wine|beer|chapman/i, "drink"], [/cake|bread|pastry|cupcake|doughnut|bake/i, "cake"],
    [/phone|laptop|charger|airtime|data|computer|repair screen|gadget|tv/i, "phone"], [/shoe|sneaker|sandal|slipper|heel/i, "shoe"],
    [/bag|purse|wallet|backpack/i, "bag"], [/hair|braid|wig|barb|cut|nail|makeup|lash|salon|beauty/i, "hair"],
    [/repair|fix|service.*car|mechanic|plumb|weld|install|wiring|engine/i, "tool"], [/book|lesson|class|tutor|course|training/i, "book"],
    [/consult|design|photo|video|website|delivery|cleaning|service|fee|job/i, "service"],
  ];
  const BGS = ["#FDEBDD", "#FDEBDD", "#E6F4EA", "#EFEAFB", "#FDEBDD", "#F1EFE9"];
  const kind = (name) => (MATCH.find(([re]) => re.test(name || "")) || [0, "box"])[1];
  const hash = (s) => { let h = 2166136261; for (const c of String(s || "")) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const product = (name, i = 0) => { const k = kind(name); return P[k](k === "box" ? BGS[i % BGS.length] : undefined); };

  const SK = ["#8D5524", "#E4572E", "#5C3317", "#A0522D", "#E0AC69", "#7B4B2A"], HAIR = ["#1B1B1B", "#2B1A10", "#141414", "#B8421F"];
  const FBG = ["#FDEBDD", "#FBF3D6", "#FDEBDD", "#FDEBDD", "#FDEBDD"], TOP = [G, INK, L, D];
  function face(name, size = 40) {
    const n = hash(name), s = SK[n % 6], h = HAIR[(n >> 3) % 4], b = FBG[(n >> 5) % 5], t = TOP[(n >> 7) % 4], hs = (n >> 9) % 4;
    const hair = [`<path d="M10 22c0-10 6-15 14-15s14 5 14 15c-3-5-7-7-14-7s-11 2-14 7z" fill="${h}"/>`,
      `<path d="M9 24c-1-12 6-18 15-18s16 6 15 18c-2-2-3-6-4-8-4 3-14 3-22 0-1 2-2 6-4 8z" fill="${h}"/>`,
      `<circle cx="24" cy="10" r="7" fill="${h}"/><path d="M11 22c0-9 6-13 13-13s13 4 13 13c-4-4-8-5-13-5s-9 1-13 5z" fill="${h}"/>`,
      `<path d="M10 20c2-9 8-12 14-12s12 3 14 12c-5-2-9-3-14-3s-9 1-14 3z" fill="${h}"/>`][hs];
    return `<svg class="tl-face" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${b}"/><path d="M8 48c2-9 8-13 16-13s14 4 16 13z" fill="${t}"/><rect x="20" y="28" width="8" height="8" rx="3" fill="${s}"/><ellipse cx="24" cy="22" rx="10" ry="11" fill="${s}"/>${hair}<circle cx="20.5" cy="23" r="1.3" fill="#141416"/><circle cx="27.5" cy="23" r="1.3" fill="#141416"/><path d="M21 28c2 1.6 4 1.6 6 0" stroke="#141416" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
  }
  const KINDS = ["gown", "suit", "shirt", "agbada", "kaftan", "fabric", "food", "drink", "cake", "phone", "shoe", "bag", "hair", "tool", "book", "service", "box"];
  const LABEL = { gown: "Dress", suit: "Suit", shirt: "Shirt", agbada: "Agbada", kaftan: "Kaftan", fabric: "Fabric", food: "Food", drink: "Drink", cake: "Cake", phone: "Gadget", shoe: "Shoe", bag: "Bag", hair: "Hair & beauty", tool: "Repair", book: "Lesson", service: "Service", box: "Other" };
  const render = (k, bgIdx) => (P[k] || P.box)(bgIdx != null && bgIdx !== "" ? BGS[+bgIdx % BGS.length] : k === "box" ? BGS[2] : undefined);
  // the picture for a product: the owner's photo, the drawing they chose, or one picked from the name
  const forProduct = (p, name, i = 0) => {
    if (p && p.photoUrl) return `<img src="${String(p.photoUrl).replace(/"/g, "&quot;")}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block">`;
    if (p && p.pic) { const [k, b] = String(p.pic).split(":"); return render(k, b); }
    return product((p && p.name) || name, i);
  };
  // pick a picture for a product (creates the product first if it does not exist yet)
  async function shrink(file) {
    const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
    const side = Math.min(img.width, img.height), out = Math.min(480, side), c = document.createElement("canvas"); c.width = c.height = out;
    c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, out, out);
    return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
  }
  function choose({ product: pr, name, price = 0, onDone } = {}) {
    const B = window.BZ; if (!B || !B.modal) return;
    const cur = pr && pr.pic ? String(pr.pic).split(":") : [kind(name || (pr && pr.name)), ""];
    let bg = cur[1] || "";
    const m = B.modal(`<div class="p-6 tla"><h3 class="text-xl font-semibold pr-10">Choose a picture</h3><p class="text-sm text-muted mt-1">For <b>${String(name || (pr && pr.name) || "").replace(/</g, "&lt;")}</b>. It shows on sales, the ledger and your products.</p>
      <div class="tla-up"><label class="bz-btn bz-btn-primary"><i class="fa-solid fa-camera"></i>Upload a photo<input type="file" accept="image/*" hidden></label><button type="button" class="bz-btn bz-btn-ghost" data-auto><i class="fa-solid fa-wand-magic-sparkles"></i>Back to automatic</button></div>
      <div class="tla-lb">Or pick a drawing</div><div class="tla-grid">${KINDS.map((k) => `<button type="button" class="tla-k ${k === cur[0] && !(pr && pr.photoUrl) ? "on" : ""}" data-k="${k}" title="${LABEL[k]}"><span>${render(k, bg)}</span><small>${LABEL[k]}</small></button>`).join("")}</div>
      <div class="tla-lb">Background</div><div class="tla-bg">${["", ...BGS.map((_, i) => i)].map((i) => `<button type="button" data-bg="${i}" class="${String(i) === String(bg) ? "on" : ""}" style="background:${i === "" ? "conic-gradient(#FDEBDD 0 25%,#FDEBDD 0 50%,#EAF6E2 0 75%,#FDEBDD 0)" : BGS[i]}" title="${i === "" ? "Automatic" : "Colour " + (i + 1)}"></button>`).join("")}</div></div>`);
    const el = m.el;
    const ensure = async () => { if (pr && pr._id) return pr._id; const id = await B.api.m("products:save", { name, price: Math.max(0, Math.round(price || 0)) }); pr = { _id: id, name }; return id; };
    const done = (msg) => { m.close(); B.toast(msg); if (window.Slat && Slat.resetCache) Slat.resetCache(); onDone && onDone(); };
    el.querySelector(".tla-bg").onclick = (e) => { const b = e.target.closest("[data-bg]"); if (!b) return; bg = b.dataset.bg; el.querySelectorAll(".tla-bg button").forEach((x) => x.classList.toggle("on", x === b)); el.querySelectorAll(".tla-k").forEach((x) => (x.querySelector("span").innerHTML = render(x.dataset.k, bg))); };
    el.querySelector(".tla-grid").onclick = async (e) => { const b = e.target.closest("[data-k]"); if (!b) return; try { const id = await ensure(); await B.api.m("products:setPic", { id, pic: b.dataset.k + (bg !== "" ? ":" + bg : "") }); done("Picture saved"); } catch (err) { B.toast(err.message, "err"); } };
    el.querySelector("[data-auto]").onclick = async () => { try { const id = await ensure(); await B.api.m("products:setPic", { id, pic: null, photoId: null }); done("Back to the automatic picture"); } catch (err) { B.toast(err.message, "err"); } };
    el.querySelector("input[type=file]").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { B.toast("Uploading…"); const blob = await shrink(f); const id = await ensure(); const url = await B.api.m("products:uploadUrl");
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob }); const { storageId } = await r.json(); await B.api.m("products:setPic", { id, photoId: storageId }); done("Photo saved"); } catch (err) { B.toast(err.message || "Upload failed", "err"); } };
  }
  if (!document.getElementById("tlaCss")) { const st = document.createElement("style"); st.id = "tlaCss"; st.textContent = `
    .tla-up{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.tla-up label{cursor:pointer}
    .tla-lb{margin:18px 0 8px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8B8D94}
    .tla-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:8px;max-height:300px;overflow:auto;padding:2px}
    .tla-k{display:flex;flex-direction:column;align-items:center;gap:5px;padding:6px;border:2px solid transparent;border-radius:16px;background:transparent;cursor:pointer;transition:transform .15s,border-color .15s}
    .tla-k span{width:58px;height:58px;border-radius:14px;overflow:hidden;display:block}.tla-k span svg{width:100%;height:100%;display:block}
    .tla-k small{font-size:11.5px;color:#45474D;white-space:nowrap}.tla-k:hover{transform:translateY(-2px)}.tla-k.on{border-color:#121212;background:#FFF6F0}
    .tla-bg{display:flex;gap:8px;flex-wrap:wrap}.tla-bg button{width:30px;height:30px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #E2E2DE;cursor:pointer}.tla-bg button.on{box-shadow:0 0 0 2px #E4572E}
    .tl-pickable{position:relative;cursor:pointer}.tl-pickable::after{content:"\\f303";font:900 10px "Font Awesome 6 Free";position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#141416;color:#fff;opacity:0;transform:scale(.6);transition:opacity .15s,transform .15s;box-shadow:0 0 0 2px #fff}
    .tl-pickable:hover::after,.tl-pickable:focus-visible::after{opacity:1;transform:none}`; document.head.appendChild(st); }
  window.TLArt = { product, face, kind, render, forProduct, choose, KINDS };
})();
