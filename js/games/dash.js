GK.register("dash", {
  realtime: true,
  howto: `<p>Run down a Lagos street. <b>←</b> <b>→</b> (or A and D, or swipe) change lane, <b>↑</b> or <b>Space</b> jumps, <b>↓</b> slides. On a phone, swipe anywhere.</p><p>Jump the barriers and okadas, slide under the signs, and go around the danfo buses and crates. Grab naira coins. Hit one thing and the inspector and his dog start chasing you. Hit another before they lose you and it's over.</p><p>Pick up a <b>magnet</b> (red), a <b>shield</b> (green) or <b>double score</b> (orange).</p>`,
  async init(ctx) {
    await ctx.need("three");
    const T = window.THREE, host = ctx.el;
    const LANE = 2.3, LANES = [-LANE, 0, LANE], SEG = 36, NSEG = 9, SPAWN_Z = -130;
    const tall = innerWidth < 700, W = 760, H = tall ? 960 : 540;
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); }
    catch (e) { ctx.html('<p style="padding:28px;text-align:center">This game needs WebGL, and your browser has it turned off.</p>'); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H, false);
    const cv = renderer.domElement; cv.className = "tg-canvas"; cv.style.aspectRatio = W + " / " + H; host.appendChild(cv);
    ctx.cleanup(() => { try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) {} });
    ctx.css(`.dash-hud{position:absolute;left:12px;right:12px;top:10px;display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none;font:800 15px Inter,system-ui,sans-serif}
.dash-chip{background:rgba(255,255,255,.92);color:#111;border-radius:99px;padding:6px 14px;display:inline-flex;align-items:center;gap:7px;box-shadow:0 4px 12px -6px rgba(0,0,0,.4)}
.dash-chip i{width:14px;height:14px;border-radius:50%;background:#f5b800;box-shadow:inset 0 0 0 2px #c98a00}
.dash-pw{display:flex;flex-direction:column;gap:6px;align-items:flex-end}.dash-pw .dash-chip{font-size:12px;padding:5px 11px}
.dash-flash{position:absolute;inset:0;border-radius:14px;pointer-events:none;box-shadow:inset 0 0 90px 24px rgba(217,45,32,.0);transition:box-shadow .5s}.dash-flash.on{box-shadow:inset 0 0 90px 24px rgba(217,45,32,.75);transition:none}
.dash-ready{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.dash-ready>div{background:rgba(255,255,255,.94);color:#111;border-radius:18px;padding:18px 24px;text-align:center;font:600 14px/1.5 Inter,system-ui,sans-serif;max-width:300px}.dash-ready b{display:block;font:800 22px Inter,system-ui,sans-serif;margin-bottom:4px}
.dash-warn{position:absolute;left:0;right:0;bottom:16px;text-align:center;pointer-events:none}.dash-warn span{background:#d92d20;color:#fff;border-radius:99px;padding:6px 16px;font:800 13px Inter,system-ui,sans-serif;letter-spacing:.04em}`);
    host.insertAdjacentHTML("beforeend", `<div class="dash-hud"><span class="dash-chip"><i></i><b id="dCoins">0</b></span><div class="dash-pw" id="dPw"></div></div><div class="dash-flash" id="dFlash"></div><div class="dash-warn" id="dWarn" hidden><span>THE INSPECTOR IS RIGHT BEHIND YOU</span></div><div class="dash-ready" id="dReady"><div><b>Lagos Dash</b>Swipe or use the arrow keys.<br>← → lane · ↑ jump · ↓ slide<br><br>Tap or press a key to run</div></div>`);
    const $ = (id) => host.querySelector("#" + id), rnd = (a, b) => a + Math.random() * (b - a), pickOne = (a) => a[Math.floor(Math.random() * a.length)];
    // ---------- scene ----------
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(tall ? 62 : 54, W / H, 0.1, 220);
    const hemi = new T.HemisphereLight(0xffffff, 0x6b5a4a, 1), sun = new T.DirectionalLight(0xfff0d0, 1.1); sun.position.set(-6, 14, 8); scene.add(hemi, sun, sun.target);
    const SKY = [{ t: 0, c: 0xaee3ff, n: 0 }, { t: 0.3, c: 0xaee3ff, n: 0 }, { t: 0.42, c: 0xffa77a, n: 0.15 }, { t: 0.55, c: 0x1c2347, n: 1 }, { t: 0.85, c: 0x1c2347, n: 1 }, { t: 0.95, c: 0xff9a6b, n: 0.2 }, { t: 1, c: 0xaee3ff, n: 0 }];
    const tmpC = new T.Color(), colA = new T.Color(), colB = new T.Color();
    let night = 0;
    function skyAt(p) { let i = 0; while (i < SKY.length - 2 && p > SKY[i + 1].t) i++; const a = SKY[i], b = SKY[i + 1], k = Math.min(1, Math.max(0, (p - a.t) / (b.t - a.t))); colA.set(a.c); colB.set(b.c); tmpC.copy(colA).lerp(colB, k); night = a.n + (b.n - a.n) * k; return tmpC; }
    scene.background = new T.Color(0xaee3ff); scene.fog = new T.Fog(0xaee3ff, 36, 140);
    // ---------- materials ----------
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, flatShading: true, ...o });
    const mat = { road: M(0x2d2d31), side: M(0xd6cfc2), ground: M(0x3f4a3a), dash: M(0xc9f03f, { emissive: 0x555f10 }), yellow: M(0xf5b800), black: M(0x151517), white: M(0xffffff), orange: M(0xe4572e), lime: M(0xc9f03f), forest: M(0x1f3d36), red: M(0xd92d20), wood: M(0x9b6a3c), glass: M(0x3a4a52, { roughness: 0.3 }), skin: M(0x8a5a3c), skin2: M(0x6b4430), lampL: new T.MeshBasicMaterial({ color: 0xffe9a8 }), coin: M(0xffc928, { emissive: 0x6b4a00, metalness: 0.4, roughness: 0.4 }), coinE: M(0xe0a000), pole: M(0x55585e) };
    const geo = { box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 14), sph: new T.SphereGeometry(0.5, 14, 12), coin: new T.CylinderGeometry(0.42, 0.42, 0.1, 18) };
    geo.coin.rotateZ(Math.PI / 2);
    const box = (m, w, h, d, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo.box, m); o.scale.set(w, h, d); o.position.set(x, y, z); return o; };
    const cyl = (m, r, h, x, y, z, rz = 0, rx = 0) => { const o = new T.Mesh(geo.cyl, m); o.scale.set(r * 2, h, r * 2); o.position.set(x, y, z); o.rotation.z = rz; o.rotation.x = rx; return o; };
    const sph = (m, r, x, y, z) => { const o = new T.Mesh(geo.sph, m); o.scale.setScalar(r * 2); o.position.set(x, y, z); return o; };
    // building textures: wall colour + window grid, plus a lit-windows emissive map
    const PAL = ["#f1e3d3", "#e4572e", "#1f3d36", "#c9f03f", "#f0b96b", "#d9d4ca"];
    function bTex(wall, cols, rows, lit) {
      const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d");
      g.fillStyle = lit ? "#000" : wall; g.fillRect(0, 0, 128, 256);
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = 10 + q * (108 / cols), y = 12 + r * (232 / rows), w = 108 / cols - 12, h = 232 / rows - 14; if (lit) { if (Math.random() < 0.55) { g.fillStyle = Math.random() < 0.3 ? "#fff1b8" : "#ffd27a"; g.fillRect(x, y, w, h); } } else { g.fillStyle = "rgba(20,30,40,.78)"; g.fillRect(x, y, w, h); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x, y, w, 3); } }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    const bMats = PAL.map((w, i) => { const cols = 3 + (i % 2), rows = 6 + (i % 3) * 2; return new T.MeshStandardMaterial({ map: bTex(w, cols, rows, false), emissive: 0xffffff, emissiveMap: bTex(w, cols, rows, true), emissiveIntensity: 0, roughness: 0.9 }); });
    const signTex = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#e4572e"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 10); g.fillRect(0, 118, 512, 10); g.font = "900 78px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#c9f03f"; g.fillText("DECKLY", 256, 68); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const signMat = new T.MeshStandardMaterial({ map: signTex, roughness: 0.6 });
    // ---------- world segments ----------
    const ground = new T.Mesh(new T.PlaneGeometry(400, 400), mat.ground); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.03, -120); scene.add(ground);
    const bGeo = [8, 12, 17, 23].map((h) => ({ h, g: new T.BoxGeometry(7, h, 10) }));
    const segs = [];
    function makeSeg(i) {
      const g = new T.Group(); g.position.z = SEG - i * SEG;
      const road = new T.Mesh(new T.PlaneGeometry(9, SEG), mat.road); road.rotation.x = -Math.PI / 2; g.add(road);
      for (const s of [-1, 1]) { g.add(box(mat.side, 3.4, 0.28, SEG, s * 6.2, 0.1, 0)); g.add(box(mat.white, 0.14, 0.3, SEG, s * 4.55, 0.1, 0)); }
      for (const x of [-LANE / 2 - 0.35, LANE / 2 + 0.35]) for (let z = -SEG / 2 + 3; z < SEG / 2; z += 6) g.add(box(mat.dash, 0.14, 0.02, 2.2, x, 0.015, z));
      const deco = new T.Group(); g.add(deco); g.userData.deco = deco; fill(g); scene.add(g); segs.push(g); return g;
    }
    function fill(seg) {
      const d = seg.userData.deco; while (d.children.length) d.remove(d.children[0]);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 2; k++) { const b = pickOne(bGeo), m = new T.Mesh(b.g, pickOne(bMats)); m.position.set(s * (11.6 + rnd(0, 1.5)), b.h / 2, -SEG / 2 + 9 + k * 18 + rnd(-2, 2)); d.add(m); if (Math.random() < 0.5) d.add(box(mat.orange, 5, 0.9, 0.2, m.position.x - s * 3.55, 4.2, m.position.z)); }
        for (const z of [-SEG / 4, SEG / 4]) { d.add(cyl(mat.pole, 0.09, 5.2, s * 4.9, 2.6, z)); d.add(box(mat.pole, 1.1, 0.1, 0.1, s * 4.35, 5.1, z)); d.add(sph(mat.lampL, 0.22, s * 3.85, 4.98, z)); }
        if (Math.random() < 0.6) { const z = rnd(-SEG / 2 + 4, SEG / 2 - 4), c = pickOne([mat.orange, mat.lime, mat.red, mat.yellow]); d.add(box(mat.wood, 2.2, 0.9, 1.3, s * 7.2, 0.7, z)); d.add(box(c, 2.6, 0.12, 1.9, s * 7.0, 2.35, z)); d.add(cyl(mat.pole, 0.05, 2.2, s * 6.0, 1.3, z - 0.8)); d.add(cyl(mat.pole, 0.05, 2.2, s * 6.0, 1.3, z + 0.8)); }
        if (Math.random() < 0.3) d.add(box(mat.forest, 0.9, 0.9, 0.9, s * 5.5, 0.55, rnd(-14, 14)));
      }
    }
    for (let i = 0; i < NSEG; i++) makeSeg(i);
    // ---------- characters (with faces) ----------
    function face(head, r, eyeCol = 0x111111) {
      const eg = new T.Group();
      for (const s of [-1, 1]) { eg.add(sph(mat.white, r * 0.2, s * r * 0.36, r * 0.12, -r * 0.82)); eg.add(sph(new T.MeshBasicMaterial({ color: eyeCol }), r * 0.11, s * r * 0.36, r * 0.1, -r * 0.97)); eg.add(box(mat.black, r * 0.34, r * 0.07, r * 0.07, s * r * 0.36, r * 0.42, -r * 0.88)); }
      eg.add(box(mat.white, r * 0.5, r * 0.12, r * 0.06, 0, -r * 0.38, -r * 0.9)); eg.add(box(M(0x7a2a22), r * 0.48, r * 0.07, r * 0.05, 0, -r * 0.38, -r * 0.93));
      eg.add(box(mat.skin2, r * 0.14, r * 0.2, r * 0.14, 0, -r * 0.05, -r * 0.98)); head.add(eg); return eg;
    }
    function person(o) {
      const g = new T.Group(), body = new T.Group(); g.add(body);
      body.add(box(o.shirt, 0.74, 0.92, 0.42, 0, 1.38, 0)); body.add(box(o.trim, 0.78, 0.14, 0.46, 0, 0.98, 0));
      const head = new T.Group(); head.position.set(0, 2.2, 0); body.add(head); head.add(sph(o.skin, 0.34, 0, 0, 0)); face(head, 0.34);
      if (o.cap) { const cap = box(o.cap, 0.7, 0.2, 0.7, 0, 0.26, 0); head.add(cap); head.add(box(o.cap, 0.5, 0.06, 0.34, 0, 0.18, -0.46)); }
      if (o.hat) { head.add(box(o.hat, 0.76, 0.12, 0.76, 0, 0.3, 0)); head.add(box(o.hat, 0.6, 0.3, 0.6, 0, 0.45, 0)); head.add(box(mat.black, 0.5, 0.05, 0.3, 0, 0.18, -0.5)); }
      if (o.pack) body.add(box(o.pack, 0.56, 0.7, 0.24, 0, 1.42, 0.33));
      const mkLimb = (m, w, h, x, y) => { const p = new T.Group(); p.position.set(x, y, 0); const b = box(m, w, h, w, 0, -h / 2, 0); p.add(b); body.add(p); return p; };
      const legL = mkLimb(o.pants, 0.3, 0.98, -0.2, 0.98), legR = mkLimb(o.pants, 0.3, 0.98, 0.2, 0.98), armL = mkLimb(o.shirt, 0.24, 0.8, -0.5, 1.8), armR = mkLimb(o.shirt, 0.24, 0.8, 0.5, 1.8);
      for (const l of [legL, legR]) l.add(box(o.shoe, 0.34, 0.16, 0.5, 0, -1.0, -0.08));
      for (const a of [armL, armR]) a.add(sph(o.skin, 0.14, 0, -0.84, 0));
      return { g, body, head, legL, legR, armL, armR };
    }
    function dog() {
      const g = new T.Group(), c = M(0x3b2a20);
      g.add(box(c, 0.6, 0.55, 1.3, 0, 0.7, 0)); const h = new T.Group(); h.position.set(0, 1.05, -0.8); g.add(h); h.add(box(c, 0.5, 0.45, 0.5, 0, 0, 0)); h.add(box(c, 0.28, 0.24, 0.34, 0, -0.08, -0.38)); h.add(box(mat.black, 0.1, 0.08, 0.06, 0, 0.02, -0.56));
      for (const s of [-1, 1]) { h.add(sph(mat.white, 0.07, s * 0.14, 0.1, -0.25)); h.add(sph(mat.black, 0.035, s * 0.14, 0.1, -0.31)); h.add(box(c, 0.1, 0.3, 0.14, s * 0.24, 0.1, 0.05)); }
      h.add(box(M(0xd9564a), 0.12, 0.08, 0.04, 0, -0.18, -0.52));
      const legs = []; for (const [x, z] of [[-0.2, -0.45], [0.2, -0.45], [-0.2, 0.45], [0.2, 0.45]]) { const p = new T.Group(); p.position.set(x, 0.55, z); p.add(box(c, 0.16, 0.55, 0.16, 0, -0.27, 0)); g.add(p); legs.push(p); }
      const tail = box(c, 0.1, 0.1, 0.5, 0, 1.0, 0.8); tail.rotation.x = 0.7; g.add(tail);
      return { g, legs, tail };
    }
    const hero = person({ shirt: mat.orange, trim: mat.lime, pants: M(0x1f3d36), shoe: mat.white, skin: mat.skin, cap: mat.lime, pack: mat.forest });
    const cop = person({ shirt: M(0x1d2a4a), trim: mat.black, pants: M(0x141c33), shoe: mat.black, skin: mat.skin2, hat: M(0x1d2a4a) });
    const pup = dog();
    const shadow = new T.Mesh(new T.CircleGeometry(0.55, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04;
    scene.add(hero.g, cop.g, pup.g, shadow); cop.g.visible = false; pup.g.visible = false;
    // ---------- entities ----------
    let ents = [];
    function danfo() { const g = new T.Group(); g.add(box(mat.yellow, 2.0, 2.0, 6, 0, 1.45, 0)); g.add(box(mat.black, 2.04, 0.34, 6.02, 0, 1.2, 0)); g.add(box(mat.glass, 2.02, 0.7, 4.8, 0, 2.15, 0.2)); g.add(box(mat.yellow, 1.9, 0.24, 5.9, 0, 2.58, 0)); g.add(box(mat.black, 1.4, 0.4, 0.06, 0, 2.2, -3.03)); g.add(box(mat.white, 1.2, 0.18, 0.04, 0, 2.2, -3.07));
      for (const s of [-1, 1]) { g.add(cyl(mat.black, 0.42, 0.3, s * 1.0, 0.42, -1.9, Math.PI / 2)); g.add(cyl(mat.black, 0.42, 0.3, s * 1.0, 0.42, 1.9, Math.PI / 2)); g.add(sph(mat.lampL, 0.17, s * 0.6, 0.95, -3.02)); } return g; }
    function okada() { const g = new T.Group(); g.add(box(mat.black, 0.5, 0.5, 1.6, 0, 0.62, 0)); g.add(cyl(mat.black, 0.38, 0.2, 0, 0.38, -0.7, Math.PI / 2)); g.add(cyl(mat.black, 0.38, 0.2, 0, 0.38, 0.7, Math.PI / 2)); g.add(box(mat.red, 0.46, 0.34, 0.9, 0, 0.98, 0.1)); const r = person({ shirt: mat.yellow, trim: mat.black, pants: M(0x333333), shoe: mat.black, skin: mat.skin }); r.g.scale.setScalar(0.5); r.g.position.set(0, 0.5, 0.2); r.legL.rotation.x = -1.3; r.legR.rotation.x = -1.3; r.armL.rotation.x = -1.2; r.armR.rotation.x = -1.2; g.add(r.g); return g; }
    function barrier() { const g = new T.Group(); for (const s of [-1, 1]) g.add(box(mat.white, 0.16, 0.95, 0.16, s * 1.0, 0.48, 0)); for (let i = 0; i < 5; i++) g.add(box(i % 2 ? mat.white : mat.orange, 0.42, 0.34, 0.2, -0.84 + i * 0.42, 0.72, 0)); g.add(box(mat.orange, 2.16, 0.06, 0.2, 0, 0.9, 0)); return g; }
    function beam() { const g = new T.Group(); for (const s of [-1, 1]) g.add(box(mat.pole, 0.3, 3.4, 0.3, s * 4.0, 1.7, 0)); g.add(box(mat.pole, 8.6, 0.2, 0.3, 0, 3.3, 0)); const sg = new T.Mesh(geo.box, signMat); sg.scale.set(8.2, 1.5, 0.22); sg.position.set(0, 2.3, 0); g.add(sg); return g; }
    function crates() { const g = new T.Group(); g.add(box(mat.wood, 1.9, 1.1, 1.5, 0, 0.55, 0)); g.add(box(M(0xb27a44), 1.7, 1.0, 1.4, 0.05, 1.6, 0)); for (const y of [0.55, 1.6]) g.add(box(mat.black, 1.95, 0.08, 1.52, 0, y, 0)); g.add(box(mat.lime, 0.9, 0.5, 0.05, 0, 1.6, -0.72)); return g; }
    const KIND = { bus: { mk: danfo, d: 6, y0: 0, y1: 2.8 }, okada: { mk: okada, d: 1.8, y0: 0, y1: 1.2 }, bar: { mk: barrier, d: 0.5, y0: 0, y1: 0.95 }, beam: { mk: beam, d: 0.6, y0: 1.3, y1: 3.0, wide: true }, crate: { mk: crates, d: 1.6, y0: 0, y1: 2.2 } };
    const PWC = { magnet: 0xff4d4d, shield: 0x3ddc6b, x2: 0xff8a3d };
    function add(kind, x, z) { const k = KIND[kind], g = k.mk(); g.position.set(x, 0, z); scene.add(g); ents.push({ kind, g, x, z, d: k.d, y0: k.y0, y1: k.y1, wide: !!k.wide }); }
    function addCoin(x, y, z) { const g = new T.Group(); g.add(new T.Mesh(geo.coin, mat.coin)); const r = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.06, 18), mat.coinE); r.rotation.z = Math.PI / 2; g.add(r); g.position.set(x, y, z); scene.add(g); ents.push({ kind: "coin", g, x, y, z, d: 0.6 }); }
    function addPW(type, x, z) { const g = new T.Group(); const c = new T.MeshStandardMaterial({ color: PWC[type], emissive: PWC[type], emissiveIntensity: 0.5, roughness: 0.4 }); g.add(type === "magnet" ? new T.Mesh(new T.TorusGeometry(0.32, 0.12, 8, 16), c) : type === "shield" ? sph(c, 0.4, 0, 0, 0) : box(c, 0.62, 0.62, 0.62)); g.add(sph(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }), 0.62, 0, 0, 0)); g.position.set(x, 1.1, z); scene.add(g); ents.push({ kind: "pw", type, g, x, y: 1.1, z, d: 0.8 }); }
    function rm(e) { scene.remove(e.g); }
    function coinsLine(lane, z0, n, y = 1) { for (let i = 0; i < n; i++) addCoin(LANES[lane], y, z0 - i * 2.2); }
    function coinsArc(lane, z0) { for (let i = 0; i < 7; i++) addCoin(LANES[lane], 1 + Math.sin((i / 6) * Math.PI) * 1.5, z0 - i * 1.5); }
    function spawnRow(z) {
      const r = Math.random(), free = Math.floor(Math.random() * 3), L = [0, 1, 2];
      if (r < 0.28) { // walls: two lanes blocked, one free
        for (const l of L) if (l !== free) add(pickOne(["bus", "bus", "crate"]), LANES[l], z - 1);
        coinsLine(free, z + 3, 7);
        if (Math.random() < 0.5) add("bar", LANES[free], z - 6);
      } else if (r < 0.5) { // jump row
        const n = 1 + Math.floor(Math.random() * 3), lanes = n === 3 ? L : [free, (free + 1) % 3].slice(0, n);
        for (const l of lanes) add("bar", LANES[l], z);
        coinsArc(lanes[0], z + 3);
      } else if (r < 0.66) { add("beam", 0, z); for (const l of L) coinsLine(l === free ? l : l, z + 2, 4, 0.7); }
      else if (r < 0.82) { // okadas
        add("okada", LANES[free], z); add("okada", LANES[(free + 1) % 3], z - 3); coinsArc(free, z + 3); coinsLine((free + 2) % 3, z + 4, 7);
      } else if (r < 0.92) { add("bus", LANES[free], z); coinsLine((free + 1) % 3, z + 2, 6); coinsLine((free + 2) % 3, z, 6); }
      else { coinsLine(free, z, 9); const t = pickOne(["magnet", "shield", "x2"]); addPW(t, LANES[(free + 1 + Math.floor(Math.random() * 2)) % 3], z - 4); }
      if (Math.random() < 0.18) addPW(pickOne(["magnet", "shield", "x2"]), LANES[Math.floor(Math.random() * 3)], z - 14);
    }
    // ---------- state ----------
    let state = "ready", lane = 1, px = 0, py = 0, vy = 0, slide = 0, speed = 0, dist = 0, coins = 0, coinPts = 0, stumble = 0, tRun = 0, shake = 0, rowGap = 0, since = 0, deadT = 0;
    let magnet = 0, shield = 0, x2 = 0, lastScore = -1, bank = 0;
    try { bank = +localStorage.getItem("dash_coins") || 0; } catch (e) {}
    const hud = { coins: $("dCoins"), pw: $("dPw"), flash: $("dFlash"), warn: $("dWarn"), ready: $("dReady") };
    function start() { if (state !== "ready") return; state = "play"; hud.ready.style.display = "none"; speed = 16; }
    function act(d) {
      if (state === "ready") return start(); if (state !== "play") return;
      if (d === "left" && lane > 0) { lane--; ctx.beep(380, 0.04, "triangle", 0.02); } else if (d === "right" && lane < 2) { lane++; ctx.beep(380, 0.04, "triangle", 0.02); }
      else if (d === "up" && py <= 0.01) { vy = 10.2; slide = 0; ctx.beep(560, 0.07, "square", 0.02); }
      else if (d === "down") { if (py > 0.01) vy = -20; slide = 0.75; ctx.beep(220, 0.06, "sawtooth", 0.02); }
    }
    ctx.keys((e, d) => { if (e.key === " " || e.key === "w" || e.key === "W") d = "up"; else if (e.key === "s" || e.key === "S") d = "down"; else if (e.key === "a" || e.key === "A") d = "left"; else if (e.key === "d" || e.key === "D") d = "right"; if (d) { e.preventDefault(); act(d); } else if (state === "ready" && e.key.length === 1) start(); });
    ctx.swipe(cv, (d) => { if (d === "tap") return state === "ready" ? start() : null; act(d); });
    ctx.on(cv, "pointerdown", (e) => { if (e.pointerType === "mouse" && state === "ready") start(); });
    ctx.pad([["left", "fa-arrow-left"], ["slide", "fa-arrow-down"], ["jump", "fa-arrow-up"], ["right", "fa-arrow-right"]], (k, dn) => { if (dn) act(k === "jump" ? "up" : k === "slide" ? "down" : k); });
    function flash() { hud.flash.classList.add("on"); requestAnimationFrame(() => requestAnimationFrame(() => hud.flash.classList.remove("on"))); }
    function pwChips() { const c = []; if (magnet > 0) c.push(["Magnet", magnet]); if (shield > 0) c.push(["Shield", 1]); if (x2 > 0) c.push(["x2 score", x2]); hud.pw.innerHTML = c.map(([n, t]) => `<span class="dash-chip">${n}${n === "Shield" ? "" : " " + Math.ceil(t) + "s"}</span>`).join(""); }
    function hit(e) {
      e.g.visible = false; e.dead = true;
      if (shield > 0) { shield = 0; ctx.beep(300, 0.18, "triangle", 0.04); shake = 0.3; return; }
      if (stumble > 0) return die();
      stumble = 3.6; speed *= 0.72; shake = 0.7; flash(); ctx.beep(150, 0.3, "sawtooth", 0.05); cop.g.visible = true; pup.g.visible = true; hud.warn.hidden = false; copZ = 8;
    }
    let copZ = 6;
    function die() {
      if (state === "dead") return; state = "dead"; shake = 1; flash(); ctx.beep(110, 0.5, "sawtooth", 0.06); copZ = 1.4; cop.g.visible = true; pup.g.visible = true; hud.warn.hidden = true;
      try { localStorage.setItem("dash_coins", String(bank + coins)); } catch (e) {}
      const sc = Math.floor(dist) + coinPts;
      ctx.after(1100, () => ctx.over({ title: "Caught!", big: sc + " pts", text: `${Math.floor(dist)} m · ${coins} coins collected`, score: sc }));
    }
    function pose(p, t, mode) {
      if (mode === "run") { const s = Math.sin(t * 15) * 0.95; p.legL.rotation.x = s; p.legR.rotation.x = -s; p.armL.rotation.x = -s * 0.9; p.armR.rotation.x = s * 0.9; p.body.position.y = Math.abs(Math.cos(t * 15)) * 0.06; p.body.rotation.x = -0.12; }
      else if (mode === "air") { p.legL.rotation.x = -0.9; p.legR.rotation.x = 0.5; p.armL.rotation.x = -2.3; p.armR.rotation.x = -2.3; p.body.position.y = 0; p.body.rotation.x = -0.05; }
      else if (mode === "slide") { p.legL.rotation.x = -1.3; p.legR.rotation.x = -1.2; p.armL.rotation.x = -2.6; p.armR.rotation.x = -2.6; p.body.rotation.x = 1.15; p.body.position.y = -0.55; }
      else if (mode === "idle") { p.legL.rotation.x = p.legR.rotation.x = 0; p.armL.rotation.x = p.armR.rotation.x = Math.sin(t * 2) * 0.05; p.body.position.y = Math.sin(t * 2) * 0.02; p.body.rotation.x = 0; }
    }
    // ---------- main loop ----------
    ctx.loop((dt, now) => {
      tRun += dt;
      if (state === "play") {
        if (stumble > 0) { stumble -= dt; if (stumble <= 0) { cop.g.visible = false; pup.g.visible = false; hud.warn.hidden = true; } }
        const target = 16 + Math.min(18, dist * 0.011); speed += (target * (stumble > 0 ? 0.82 : 1) - speed) * Math.min(1, dt * 1.5);
        dist += speed * dt; since += speed * dt;
        if (since >= rowGap) { since = 0; rowGap = rnd(20, 32); spawnRow(SPAWN_Z); }
        vy -= 28 * dt; py += vy * dt; if (py < 0) { py = 0; vy = 0; } if (slide > 0 && py <= 0.01) slide -= dt; else if (py > 0.01) slide = Math.max(slide, 0);
        px += (LANES[lane] - px) * Math.min(1, dt * 14);
        if (magnet > 0) magnet -= dt; if (x2 > 0) x2 -= dt;
        copZ += (3.3 - copZ) * Math.min(1, dt * 2);
      }
      // world scroll
      const mv = state === "play" ? speed * dt : state === "dead" ? 0 : 0;
      for (const s of segs) { s.position.z += mv; if (s.position.z > SEG) { s.position.z -= SEG * NSEG; fill(s); } }
      const pb = py, pt = py + (slide > 0 && py <= 0.05 ? 0.85 : 1.8), grounded = py <= 0.02;
      for (const e of ents) {
        e.z += mv; e.g.position.z = e.z;
        if (e.kind === "coin") { e.g.rotation.y += dt * 4; e.g.position.y = e.y + Math.sin(tRun * 4 + e.z) * 0.06; }
        else if (e.kind === "pw") { e.g.rotation.y += dt * 2.4; e.g.position.y = e.y + Math.sin(tRun * 3) * 0.12; }
        if (state !== "play" || e.dead) continue;
        if (e.kind === "coin" && magnet > 0 && e.z > -14 && e.z < 3 && Math.abs(e.x - px) < 6) { e.x += (px - e.x) * Math.min(1, dt * 9); e.y += (py + 0.9 - e.y) * Math.min(1, dt * 9); e.g.position.x = e.x; }
        if (e.z < -e.d / 2 - 2 || e.z > e.d / 2 + 2.5) continue;
        const dx = Math.abs((e.wide ? px : e.x) - px);
        if (e.kind === "coin") { if (dx < 1.15 && Math.abs(e.z) < 1 && Math.abs(e.y - (py + 0.9)) < 1.3) { e.dead = true; e.g.visible = false; coins++; coinPts += x2 > 0 ? 10 : 5; ctx.beep(900 + (coins % 8) * 60, 0.05, "triangle", 0.025); } }
        else if (e.kind === "pw") { if (dx < 1.2 && Math.abs(e.z) < 1.2) { e.dead = true; e.g.visible = false; if (e.type === "magnet") magnet = 9; else if (e.type === "shield") shield = 1; else x2 = 12; ctx.beep(660, 0.12, "square", 0.03); } }
        else if (dx < (e.wide ? 99 : 1.02) && Math.abs(e.z) < e.d / 2 + 0.3 && pt > e.y0 && pb < e.y1) { hit(e); if (state === "dead") break; }
      }
      ents = ents.filter((e) => { if (e.z > 12 || e.dead && e.z > -2 && e.kind !== "coin") { rm(e); return false; } if (e.z > 8) { rm(e); return false; } return true; });
      // player + chasers
      hero.g.position.set(px, py, 0); shadow.position.x = px; shadow.scale.setScalar(Math.max(0.4, 1 - py * 0.22));
      hero.g.rotation.z = (LANES[lane] - px) * -0.06; hero.g.rotation.y = (LANES[lane] - px) * -0.1;
      const sliding = slide > 0 && grounded; const lookT = (stumble > 0 || state === "dead") ? 2.6 : 0; hero.head.rotation.y += (lookT - hero.head.rotation.y) * Math.min(1, dt * 8);
      if (state === "ready") pose(hero, tRun, "idle"); else if (state === "dead") { hero.body.rotation.x += (1.4 - hero.body.rotation.x) * Math.min(1, dt * 6); hero.g.position.y = 0; hero.body.position.y += (-0.4 - hero.body.position.y) * Math.min(1, dt * 6); } else pose(hero, tRun, sliding ? "slide" : grounded ? "run" : "air");
      if (cop.g.visible) { cop.g.position.set(px + 1.0 + Math.sin(tRun * 2) * 0.2, 0, copZ); pose(cop, tRun + 1, state === "dead" ? "idle" : "run"); pup.g.position.set(px - 1.0 + (LANES[lane] - px) * 0.2, 0, copZ + 0.2 + Math.sin(tRun * 9) * 0.12); pup.legs.forEach((l, i) => (l.rotation.x = Math.sin(tRun * 18 + (i % 2) * Math.PI) * 0.9)); pup.tail.rotation.z = Math.sin(tRun * 20) * 0.5; }
      // sky + lights
      const phase = (dist / 1100) % 1, sc = skyAt(phase); scene.background.copy(sc); scene.fog.color.copy(sc); hemi.intensity = 1 - night * 0.62; sun.intensity = 1.1 - night * 0.9;
      for (const m of bMats) m.emissiveIntensity = night * 1.15;
      // camera
      const sx = shake > 0 ? (Math.random() - 0.5) * shake * 0.5 : 0, sy = shake > 0 ? (Math.random() - 0.5) * shake * 0.4 : 0; shake = Math.max(0, shake - dt * 1.8);
      cam.position.set(px * 0.62 + sx, 4.3 + py * 0.25 + sy, 7.4); cam.lookAt(px * 0.45, 1.5, -9); cam.fov = (tall ? 62 : 54) + Math.min(8, (speed - 16) * 0.35); cam.updateProjectionMatrix();
      renderer.render(scene, cam);
      // hud
      hud.coins.textContent = coins; const s = Math.floor(dist) + coinPts; if (s !== lastScore) { lastScore = s; ctx.score(s); }
      if ((now | 0) % 6 === 0) pwChips();
    });
    for (let i = 0; i < 1; i++) ctx.score(0);
  },
});
