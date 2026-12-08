from base import *

# =============== Lobby inside the app (app/meet.html) ===============
app_page("app/meet.html", "Meet", "meet", '''
<header class="tl-dh">
  <div class="tl-eyebrow">Meet</div>
  <h2 class="tl-hello-h mt-4">Meet face to face<span class="fade">, from anywhere.</span></h2>
  <p class="tl-hello-sub">Video calls with your team and clients. Share a room code. They join from any phone, no app needed.</p>
</header>
<div class="mlo-grid mt-8">
  <section class="mlo-start">
    <div class="mlo-copy">
      <span class="mlo-tag"><i class="fa-solid fa-video"></i>New meeting</span>
      <h3>Start a meeting<span class="fade">.</span></h3>
      <p>You get a room code to share. Up to 8 people, with screen sharing and chat.</p>
      <label class="bz-label mt-6" for="teamSel">Who is it for?</label>
      <select id="teamSel" class="bz-input"><option value="">Anyone I send the code to</option></select>
      <label class="mlo-check"><input type="checkbox" id="guests" checked><span>Let people without a Tallyo account join</span></label>
      <button class="bz-btn bz-btn-primary mlo-go" id="newRoom"><i class="fa-solid fa-video"></i>Start meeting</button>
    </div>
    <figure class="mlo-photo" style="background-image:url(__PHOTO__)" aria-hidden="true">
      <figcaption><span class="mlo-dot"></span><b>Weekly check-in</b><small class="font-mono">kdw-prtn-xqa</small></figcaption>
    </figure>
  </section>
  <section class="mlo-join">
    <span class="mlo-tag"><i class="fa-solid fa-hashtag"></i>Room code</span>
    <h3>Join a meeting<span class="fade">.</span></h3>
    <p>Type the code someone sent you.</p>
    <form id="joinF" class="mlo-code"><input id="code" placeholder="abc-defg-hij" autocomplete="off" spellcheck="false" aria-label="Room code" maxlength="60"><button class="bz-btn bz-btn-primary" aria-label="Join">Join<i class="fa-solid fa-arrow-right"></i></button></form>
    <ul class="mlo-facts">
      <li><i class="fa-solid fa-mobile-screen"></i>Works in any phone browser</li>
      <li><i class="fa-solid fa-display"></i>Share your screen from a laptop</li>
      <li><i class="fa-solid fa-lock"></i>Video goes straight between devices</li>
    </ul>
  </section>
</div>
<section class="mt-10">
  <div class="tl-sec-h"><h3>Your rooms<span class="fade">.</span></h3><small>Rooms stay open, so you can reuse a code</small></div>
  <div id="rooms" class="mlo-rooms"></div>
</section>
<section class="mlo-steps mt-10">
  <div><span>01</span><h4>Start a meeting</h4><p>Your camera preview opens first, so you can check how you look and sound.</p></div>
  <div><span>02</span><h4>Share the room code</h4><p>Copy the invite and send it on WhatsApp, SMS or email.</p></div>
  <div><span>03</span><h4>They join from anywhere</h4><p>Any phone or laptop browser. Nothing to install.</p></div>
</section>'''.replace("__PHOTO__", img("laptop_woman", 900)), extra='<link rel="stylesheet" href="../css/meet.css?v=' + V + '">', script=r'''
const $ = (id) => document.getElementById(id);
const link = (c) => location.origin + location.pathname.replace(/app\/meet\.html$/, "meet.html") + "?code=" + c;
api.q("teams:mine").then((r) => { $("teamSel").innerHTML += r.teams.map((t) => `<option value="${t._id}">Team: ${esc(t.name)} (everyone gets notified)</option>`).join(""); if (param("team")) $("teamSel").value = param("team"); }).catch(() => {});
$("newRoom").onclick = (e) => busy(e.currentTarget, async () => { const code = await api.m("meet:create", { teamId: $("teamSel").value || undefined, allowGuests: $("guests").checked }); location.href = "../meet.html?code=" + code; }).catch(() => {});
$("joinF").onsubmit = (e) => { e.preventDefault(); const c = $("code").value.trim(); if (c) location.href = "../meet.html?code=" + encodeURIComponent(c.replace(/^.*[?&]code=/, "")); };
async function rooms() {
  const list = await api.q("meet:mine");
  $("rooms").innerHTML = list.length ? list.map((r) => `<div class="mlo-room ${r.live ? "live" : ""}"><span class="mlo-ric"><i class="fa-solid fa-video"></i></span>
    <span class="min-w-0 flex-1"><b>${esc(r.title)}</b><small><span class="font-mono">${esc(r.code)}</span> · ${r.ended ? "Ended" : r.live ? `<span class="mlo-live">${r.live} in the call now</span>` : "Started " + date(r.createdAt)}</small></span>
    <button class="bz-icbtn" data-copy="${esc(r.code)}" title="Copy invite link" aria-label="Copy invite link"><i class="fa-regular fa-copy"></i></button>
    <button class="bz-btn bz-btn-sm ${r.live ? "bz-btn-primary" : "bz-btn-ghost"}" data-go="${esc(r.code)}" ${r.ended ? "disabled" : ""}>${r.live ? "Join" : "Open"}</button></div>`).join("")
    : `<div class="mlo-none"><i class="fa-regular fa-calendar"></i><span>No meetings yet. Start one and it shows up here.</span></div>`;
}
$("rooms").onclick = async (e) => { const c = e.target.closest("[data-copy]"), g = e.target.closest("[data-go]");
  if (c) { const t = `Join my Tallyo meeting\nRoom code: ${c.dataset.copy}\n${link(c.dataset.copy)}`; try { await navigator.clipboard.writeText(t); } catch {} toast("Invite copied. Paste it on WhatsApp or SMS."); }
  if (g) location.href = "../meet.html?code=" + g.dataset.go; };
rooms(); setInterval(() => !document.hidden && rooms().catch(() => {}), 15000);
''')

# =============== The call itself (meet.html at the site root, works for guests) ===============
LOGO = LOGO_SVG.format(s=26)
call = head("Meet", 0, '<link rel="stylesheet" href="css/meet.css?v=' + V + '">') + f'''<body class="mt-body">
<script>(function(){{var t="light";try{{t=localStorage.getItem("tl_meet_theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}}catch(e){{}}document.documentElement.dataset.mt=t}})()</script>
<div id="mt" class="mt-app">

  <!-- 1. enter a code -->
  <section class="mt-screen" id="scCode" hidden>
    <header class="mt-head"><a href="index.html" class="mt-brand">{LOGO}<span>tallyo</span><em>Meet</em></a><button class="mt-theme" data-theme-t aria-label="Switch between light and dark" title="Light or dark"><i class="fa-solid fa-moon"></i></button></header>
    <div class="mt-center">
      <span class="mt-eyebrow">Tallyo Meet</span>
      <h1 class="mt-h">Join a meeting<span class="g">.</span></h1>
      <p class="mt-p">Type the room code you were sent.</p>
      <form id="codeF" class="mt-codebox big"><input id="codeIn" placeholder="abc-defg-hij" autocomplete="off" spellcheck="false" aria-label="Room code"><button aria-label="Continue"><i class="fa-solid fa-arrow-right"></i></button></form>
      <p class="mt-err" id="codeErr"></p>
      <div id="codeNew" hidden class="mt-or"><span>or</span><button class="mt-btn" id="codeNewBtn"><i class="fa-solid fa-video"></i>Start a new meeting</button></div>
    </div>
  </section>

  <!-- 2. lobby: check camera and mic -->
  <section class="mt-screen" id="scLobby" hidden>
    <header class="mt-head"><a href="index.html" class="mt-brand">{LOGO}<span>tallyo</span><em>Meet</em></a><button class="mt-theme" data-theme-t aria-label="Switch between light and dark" title="Light or dark"><i class="fa-solid fa-moon"></i></button></header>
    <div class="mt-lobby">
      <div class="mt-prev">
        <video id="prevV" autoplay playsinline muted></video>
        <div class="mt-prev-off" id="prevOff"><span id="prevAv">?</span><small>Camera is off</small></div>
        <div class="mt-meter" aria-hidden="true"><i id="meter"></i></div>
        <div class="mt-prev-ctl"><button class="mt-cb" id="pMic" aria-label="Microphone"><i class="fa-solid fa-microphone"></i></button><button class="mt-cb" id="pCam" aria-label="Camera"><i class="fa-solid fa-video"></i></button></div>
      </div>
      <div class="mt-join">
        <span class="mt-eyebrow">Ready to join?</span>
        <div class="mt-chip" id="lCode"><i class="fa-solid fa-hashtag"></i><span></span><button id="lCopy" aria-label="Copy invite"><i class="fa-regular fa-copy"></i></button></div>
        <h1 class="mt-h" id="lTitle">Meeting</h1>
        <p class="mt-p" id="lWho"></p>
        <div class="mt-faces" id="lFaces"></div>
        <div class="mt-photo"><button type="button" id="phBtn" class="mt-phbtn" aria-label="Choose a profile photo"><span id="phPrev"></span><i class="fa-solid fa-camera"></i></button>
          <div class="min-w-0 flex-1"><b>Profile photo</b><small>People see it when your camera is off</small></div>
          <button type="button" class="mt-btn sm" id="phPick"><i class="fa-regular fa-image"></i><span id="phPickL">Add photo</span></button><button type="button" class="mt-x sm" id="phDel" aria-label="Remove photo" hidden><i class="fa-solid fa-trash"></i></button>
          <input type="file" id="phIn" accept="image/*" hidden></div>
        <label class="mt-name" id="lNameWrap"><span>Your name</span><input id="lName" maxlength="40" placeholder="e.g. Ada" autocomplete="name"></label>
        <div class="mt-devs"><select id="camSel" aria-label="Camera"></select><select id="micSel" aria-label="Microphone"></select></div>
        <button class="mt-btn primary big" id="joinBtn"><i class="fa-solid fa-right-to-bracket"></i>Join now</button>
        <p class="mt-err" id="lErr"></p>
        <p class="mt-fine"><i class="fa-solid fa-lock"></i>Video and audio go straight between the people in the call.</p>
      </div>
    </div>
  </section>

  <!-- 3. in the call -->
  <section class="mt-call" id="scCall" hidden>
    <header class="mt-top">
      <a href="app/meet.html" class="mt-brand sm" title="Back to Tallyo">{LOGO}</a>
      <div class="min-w-0"><b id="cTitle">Meeting</b><span><span id="cTime">00:00</span> · <button id="cCode" class="mt-codebtn" title="Copy invite"><span></span><i class="fa-regular fa-copy"></i></button></span></div>
      <div class="mt-top-r"><span class="mt-pill" id="cLock" hidden><i class="fa-solid fa-lock"></i>Locked</span><span class="mt-pill" id="cNet"><i class="fa-solid fa-signal"></i><span>Connecting</span></span><button class="mt-pill btn" id="cPeople" title="People"><i class="fa-solid fa-user-group"></i><span id="cCount">1</span></button><button class="mt-pill btn icon" data-theme-t aria-label="Switch between light and dark" title="Light or dark"><i class="fa-solid fa-moon"></i></button></div>
    </header>
    <div class="mt-main">
      <div class="mt-stage" id="stage"></div>
      <aside class="mt-side" id="side" hidden>
        <div class="mt-side-h"><div class="mt-tabs"><button data-pane="chat" class="on">Chat<span id="unread" hidden></span></button><button data-pane="people">People</button></div><button class="mt-x" id="sideX" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
        <div class="mt-pane" id="paneChat"><div class="mt-msgs" id="msgs"><p class="mt-empty">Messages here are seen by everyone in the call.</p></div>
          <form class="mt-send" id="chatF"><input id="chatIn" placeholder="Send a message" maxlength="600" autocomplete="off"><button aria-label="Send"><i class="fa-solid fa-arrow-up"></i></button></form></div>
        <div class="mt-pane" id="panePeople" hidden><div id="plist"></div><div class="mt-invite"><b>Invite people</b><p>Share this room code or link. They can join from any browser.</p><button class="mt-btn sm" id="inviteBtn"><i class="fa-regular fa-copy"></i>Copy invite</button></div><div id="hostTools"></div></div>
      </aside>
    </div>
    <nav class="mt-dock" aria-label="Call controls">
      <button class="mt-cb" id="bMic" aria-label="Mute"><i class="fa-solid fa-microphone"></i><span>Mic</span></button>
      <button class="mt-cb" id="bCam" aria-label="Camera"><i class="fa-solid fa-video"></i><span>Camera</span></button>
      <button class="mt-cb" id="bScreen" aria-label="Share screen"><i class="fa-solid fa-display"></i><span>Share</span></button>
      <button class="mt-cb" id="bHand" aria-label="Raise hand"><i class="fa-solid fa-hand"></i><span>Hand</span></button>
      <button class="mt-cb" id="bChat" aria-label="Chat"><i class="fa-solid fa-message"></i><span>Chat</span><em id="dockUnread" hidden></em></button>
      <button class="mt-cb leave" id="bLeave" aria-label="Leave"><i class="fa-solid fa-phone-slash"></i><span>Leave</span></button>
    </nav>
    <div class="mt-toasts" id="toasts"></div>
  </section>

  <!-- 4. after the call -->
  <section class="mt-screen" id="scEnd" hidden>
    <header class="mt-head"><a href="index.html" class="mt-brand">{LOGO}<span>tallyo</span><em>Meet</em></a><button class="mt-theme" data-theme-t aria-label="Switch between light and dark" title="Light or dark"><i class="fa-solid fa-moon"></i></button></header>
    <div class="mt-center"><span class="mt-endic"><i class="fa-solid fa-phone-slash"></i></span><h1 class="mt-h" id="eTitle">You left the meeting<span class="g">.</span></h1><p class="mt-p" id="eSub"></p>
      <div class="flex flex-wrap justify-center gap-2 mt-6"><button class="mt-btn primary" id="rejoin"><i class="fa-solid fa-rotate-left"></i>Rejoin</button><a class="mt-btn" href="app/meet.html" id="eHome"><i class="fa-solid fa-house"></i>Back to Tallyo</a></div></div>
  </section>
</div>
<script>
(() => {{
const {{ api, esc, toast }} = BZ;
const $ = (id) => document.getElementById(id);
const NA = {{ auth: false }};
function setTheme(t) {{ document.documentElement.dataset.mt = t; try {{ localStorage.setItem("tl_meet_theme", t); }} catch {{}} document.querySelectorAll("[data-theme-t] i").forEach((i) => (i.className = "fa-solid " + (t === "dark" ? "fa-sun" : "fa-moon"))); }}
setTheme(document.documentElement.dataset.mt || "light");
document.addEventListener("click", (e) => {{ if (e.target.closest("[data-theme-t]")) setTheme(document.documentElement.dataset.mt === "dark" ? "light" : "dark"); }});
document.querySelectorAll(".mt-dock .mt-cb").forEach((b) => (b.title = b.querySelector("span").textContent));
const show = (id) => ["scCode", "scLobby", "scCall", "scEnd"].forEach((s) => ($(s).hidden = s !== id));
const initials = (n) => (String(n || "").replace(/[^\\p{{L}}\\p{{N}}\\s]/gu, " ").trim().split(/\\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("") || "?").toUpperCase();
const COLORS = ["#3D2EFF", "#FF6B2C", "#E0177A", "#14B8A0", "#8A2BFF", "#F2B300"];
const colorOf = (s) => COLORS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const inviteText = (c) => `Join my meeting on Tallyo\\nRoom code: ${{c}}\\n${{location.origin + location.pathname}}?code=${{c}}`;
async function copyInvite(c) {{ try {{ await navigator.clipboard.writeText(inviteText(c)); }} catch {{}} note("Invite copied. Paste it on WhatsApp, SMS or email.", "fa-copy"); }}

let code = (new URLSearchParams(location.search).get("code") || "").trim(), info = null;
let local = null, micOn = true, camOn = true, screenTrack = null, hand = false;
let me = null; // {{ roomId, peerId, secret, isHost }}
let photo = ""; try {{ photo = localStorage.getItem("tl_meet_photo") || ""; }} catch {{}}
let photos = {{}}, stopPhotos;
const peers = new Map(); // id -> {{ pc, el, video, stream, initiator, pending: [], name, analyser }}
let ICE = {{ iceServers: [{{ urls: ["stun:stun.l.google.com:19302"] }}] }}, stopState, stopInbox, beatT, timerT, lastState = null, chatCount = 0, seenChat = 0, seenAt = 0, lastChat = [], sidePane = "chat";

// ---------- step 1: code ----------
async function start() {{
  if (!code) {{ show("scCode"); if (BZ.Token.get()) $("codeNew").hidden = false; setTimeout(() => $("codeIn").focus(), 50); return; }}
  info = await api.q("meet:info", {{ code }}).catch(() => null);
  if (!info) {{ show("scCode"); $("codeIn").value = code; $("codeErr").textContent = "No meeting has that code. Check it and try again."; if (BZ.Token.get()) $("codeNew").hidden = false; return; }}
  code = info.code; history.replaceState(null, "", "?code=" + code);
  if (info.ended) return ended("This meeting has ended", "The host closed this room. Ask them for a new code.", false);
  lobby();
}}
$("codeF").onsubmit = (e) => {{ e.preventDefault(); code = $("codeIn").value.trim().replace(/^.*[?&]code=/, ""); if (code) start(); }};
$("codeNewBtn").onclick = async () => {{ try {{ code = await api.m("meet:create", {{}}); start(); }} catch (e) {{ $("codeErr").textContent = e.message; }} }};

// ---------- step 2: lobby ----------
async function getMedia(camId, micId) {{
  if (!navigator.mediaDevices?.getUserMedia) {{ micOn = false; camOn = false; $("lErr").textContent = location.protocol === "http:" && !/^(localhost|127[.])/.test(location.hostname) ? "Camera and mic need a secure link (https). Open Tallyo from its https address." : "This browser can't use the camera. Try Chrome or Safari."; return new MediaStream(); }}
  const vc = {{ width: {{ ideal: 1280 }}, height: {{ ideal: 720 }}, frameRate: {{ ideal: 24, max: 30 }}, ...(camId ? {{ deviceId: {{ exact: camId }} }} : {{ facingMode: "user" }}) }};
  const ac = {{ echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(micId ? {{ deviceId: {{ exact: micId }} }} : {{}}) }};
  try {{ return await navigator.mediaDevices.getUserMedia({{ video: vc, audio: ac }}); }}
  catch {{ try {{ camOn = false; return await navigator.mediaDevices.getUserMedia({{ audio: ac }}); }} catch {{ micOn = false; camOn = false; return new MediaStream(); }} }}
}}
let meterRaf, meterCtx;
function meterOn(stream) {{
  cancelAnimationFrame(meterRaf); try {{ meterCtx?.close(); }} catch {{}}
  if (!stream.getAudioTracks().length) return;
  meterCtx = new (window.AudioContext || window.webkitAudioContext)(); const an = meterCtx.createAnalyser(); an.fftSize = 256; meterCtx.createMediaStreamSource(stream).connect(an);
  const buf = new Uint8Array(an.frequencyBinCount);
  const loop = () => {{ an.getByteFrequencyData(buf); const lv = buf.reduce((a, b) => a + b, 0) / buf.length; $("meter").style.width = Math.min(100, lv * 2.2) + "%"; meterRaf = requestAnimationFrame(loop); }}; loop();
}}
function drawPrev() {{
  $("prevV").srcObject = local; const hasV = camOn && local.getVideoTracks().length;
  $("prevV").style.opacity = hasV ? 1 : 0; $("prevOff").style.display = hasV ? "none" : "";
  $("pMic").classList.toggle("off", !micOn); $("pMic").innerHTML = `<i class="fa-solid fa-microphone${{micOn ? "" : "-slash"}}"></i>`;
  $("pCam").classList.toggle("off", !hasV); $("pCam").innerHTML = `<i class="fa-solid fa-video${{hasV ? "" : "-slash"}}"></i>`;
  local.getAudioTracks().forEach((t) => (t.enabled = micOn));
}}
async function devices() {{
  const ds = navigator.mediaDevices?.enumerateDevices ? await navigator.mediaDevices.enumerateDevices().catch(() => []) : [];
  const cams = ds.filter((d) => d.kind === "videoinput"), mics = ds.filter((d) => d.kind === "audioinput");
  const cur = (k) => local.getTracks().find((t) => t.kind === k)?.getSettings().deviceId;
  $("camSel").innerHTML = cams.length ? cams.map((d, i) => `<option value="${{d.deviceId}}" ${{d.deviceId === cur("video") ? "selected" : ""}}>📷 ${{esc(d.label || "Camera " + (i + 1))}}</option>`).join("") : `<option>No camera found</option>`;
  $("micSel").innerHTML = mics.length ? mics.map((d, i) => `<option value="${{d.deviceId}}" ${{d.deviceId === cur("audio") ? "selected" : ""}}>🎙️ ${{esc(d.label || "Microphone " + (i + 1))}}</option>`).join("") : `<option>No microphone found</option>`;
}}
// ---------- profile photo ----------
function shrink(file) {{
  return new Promise((ok, bad) => {{ const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {{ const S = 160, c = document.createElement("canvas"); c.width = c.height = S; const k = Math.min(img.width, img.height), x = (img.width - k) / 2, y = (img.height - k) / 2;
      c.getContext("2d").drawImage(img, x, y, k, k, 0, 0, S, S); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", .82)); }};
    img.onerror = () => {{ URL.revokeObjectURL(url); bad(new Error("That file isn't a photo we can read.")); }}; img.src = url; }});
}}
function drawPhoto() {{
  const has = !!photo;
  $("phPrev").style.backgroundImage = has ? `url(${{photo}})` : ""; $("phBtn").classList.toggle("has", has);
  $("prevAv").style.backgroundImage = has ? `url(${{photo}})` : ""; $("prevAv").classList.toggle("photo", has);
  $("phDel").hidden = !has; $("phPickL").textContent = has ? "Change" : "Add photo";
}}
$("phBtn").onclick = $("phPick").onclick = () => $("phIn").click();
$("phIn").onchange = async () => {{ const f = $("phIn").files[0]; $("phIn").value = ""; if (!f) return;
  try {{ photo = await shrink(f); try {{ localStorage.setItem("tl_meet_photo", photo); }} catch {{}} drawPhoto();
    if (me) {{ await api.m("meet:setPhoto", {{ peerId: me.peerId, secret: me.secret, photo }}, NA); }} }} catch (e) {{ $("lErr").textContent = e.message; }} }};
$("phDel").onclick = () => {{ photo = ""; try {{ localStorage.removeItem("tl_meet_photo"); }} catch {{}} drawPhoto(); }};
function paintPhotos() {{
  document.querySelectorAll("[data-tile]").forEach((t) => {{ const ph = photos[t.dataset.tile], sp = t.querySelector(".mt-avatar span"); sp.style.backgroundImage = ph ? `url(${{ph}})` : ""; sp.classList.toggle("photo", !!ph); }});
  document.querySelectorAll("[data-pav]").forEach((a) => {{ const ph = photos[a.dataset.pav]; a.style.backgroundImage = ph ? `url(${{ph}})` : ""; a.classList.toggle("photo", !!ph); }});
}}

async function lobby() {{
  show("scLobby");
  $("lCode").querySelector("span").textContent = code; $("lTitle").innerHTML = esc(info.title) + '<span class="g">.</span>';
  $("lWho").textContent = info.inRoom ? `${{info.inRoom}} ${{info.inRoom === 1 ? "person is" : "people are"}} in the call${{info.host ? " · hosted by " + info.host : ""}}` : `No one is here yet${{info.host ? " · hosted by " + info.host : ""}}`;
  $("lFaces").innerHTML = info.names.map((n) => `<span style="background:${{colorOf(n)}}" title="${{esc(n)}}">${{esc(initials(n))}}</span>`).join("");
  $("lNameWrap").hidden = !!info.me; if (!info.me) {{ try {{ $("lName").value = localStorage.getItem("tl_meet_name") || ""; }} catch {{}} }}
  $("prevAv").textContent = initials(info.me?.name || $("lName").value || "You");
  if (info.full) $("lErr").textContent = "This meeting is full right now.";
  if (info.locked && !info.me?.isHost) $("lErr").textContent = "The host has locked this meeting.";
  if (!info.me && !info.allowGuests) {{ $("lErr").innerHTML = `This meeting is for Tallyo users. <a href="login.html?next=${{encodeURIComponent("meet.html?code=" + code)}}" class="underline">Log in</a> to join.`; $("joinBtn").disabled = true; }}
  drawPhoto(); local = await getMedia(); drawPrev(); meterOn(local); devices();
  api.a("meet:ice", {{}}, NA).then((x) => (ICE = {{ iceServers: x.iceServers }})).catch(() => {{}});
}}
$("pMic").onclick = () => {{ micOn = !micOn; drawPrev(); }};
$("pCam").onclick = async () => {{ if (camOn && local.getVideoTracks().length) {{ local.getVideoTracks().forEach((t) => {{ t.stop(); local.removeTrack(t); }}); camOn = false; }} else {{ const s = await navigator.mediaDevices.getUserMedia({{ video: true }}).catch(() => null); if (s) {{ local.addTrack(s.getVideoTracks()[0]); camOn = true; }} else note("Couldn't turn the camera on.", "fa-video-slash"); }} drawPrev(); }};
$("camSel").onchange = $("micSel").onchange = async () => {{ local.getTracks().forEach((t) => t.stop()); camOn = true; local = await getMedia($("camSel").value, $("micSel").value); drawPrev(); meterOn(local); }};
$("lCopy").onclick = () => copyInvite(code);
$("lName").oninput = () => ($("prevAv").textContent = initials($("lName").value || "You"));
$("joinBtn").onclick = () => join();

// ---------- step 3: in the call ----------
async function join() {{
  $("lErr").textContent = ""; const name = $("lName").value.trim();
  if (!info.me && !name) {{ $("lErr").textContent = "Type your name so people know who joined."; $("lName").focus(); return; }}
  try {{ localStorage.setItem("tl_meet_name", name); }} catch {{}}
  $("joinBtn").disabled = true; $("joinBtn").innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>Joining…';
  try {{ me = await api.m("meet:join", {{ code, name, mic: micOn, cam: camOn && local.getVideoTracks().length > 0, photo: photo || undefined }}); }}
  catch (e) {{ $("lErr").textContent = e.message; $("joinBtn").disabled = false; $("joinBtn").innerHTML = '<i class="fa-solid fa-right-to-bracket"></i>Join now'; return; }}
  cancelAnimationFrame(meterRaf);
  show("scCall"); $("cTitle").textContent = info.title; $("cCode").querySelector("span").textContent = code;
  addTile(me.peerId, info.me?.name || name || "You", true);
  attach(me.peerId, local);
  const t0 = Date.now(); timerT = setInterval(() => {{ const s = Math.floor((Date.now() - t0) / 1000); $("cTime").textContent = `${{String(Math.floor(s / 60)).padStart(2, "0")}}:${{String(s % 60).padStart(2, "0")}}`; }}, 1000);
  stopState = api.watch("meet:state", {{ peerId: me.peerId, secret: me.secret }}, onState, NA);
  stopPhotos = api.watch("meet:photos", {{ peerId: me.peerId, secret: me.secret }}, (m) => {{ photos = m || {{}}; paintPhotos(); }}, {{ ...NA, every: 6000 }});
  stopInbox = api.watch("meet:inbox", {{ peerId: me.peerId, secret: me.secret }}, onInbox, {{ ...NA, every: 1200 }});
  for (const id of me.others) await connect(id, true);
  beatT = setInterval(beat, 8000); dockState(); layout();
  addEventListener("beforeunload", () => {{ try {{ api.m("meet:leave", {{ peerId: me.peerId, secret: me.secret }}, NA); }} catch {{}} }});
}}
async function beat() {{
  if (!me) return;
  const r = await api.m("meet:beat", {{ peerId: me.peerId, secret: me.secret, mic: micOn, cam: camOn && !!local.getVideoTracks().length, screen: !!screenTrack, hand }}, NA).catch(() => null);
  if (r?.ended) ended("The host ended the meeting", "Thanks for joining.", false);
  else if (r?.removed) ended("You were removed from the meeting", "The host took you out of the call.", false);
}}
const signal = (to, kind, payload) => api.m("meet:signal", {{ peerId: me.peerId, secret: me.secret, to, kind, payload: JSON.stringify(payload) }}, NA).catch(() => {{}});

function makePC(id, initiator) {{
  const pc = new RTCPeerConnection(ICE);
  const P = {{ pc, initiator, pending: [], stream: new MediaStream(), name: "" }}; peers.set(id, P);
  pc.onicecandidate = (e) => {{ if (e.candidate) signal(id, "ice", e.candidate); }};
  pc.ontrack = (e) => {{
    const vids = pc.getTransceivers().filter((t) => t.receiver.track.kind === "video");
    if (e.track.kind === "video" && vids.indexOf(e.transceiver) === 1) {{ P.screenStream = new MediaStream([e.track]); e.track.onunmute = () => syncScr(id); syncScr(id); return; }}
    if (!P.stream.getTracks().includes(e.track)) P.stream.addTrack(e.track); attach(id, P.stream); e.track.onunmute = () => attach(id, P.stream); }};
  pc.onconnectionstatechange = () => {{ net();
    if (pc.connectionState === "failed" && P.initiator) {{ pc.restartIce(); offer(id, true); }}
    if (pc.connectionState === "failed" && !P.initiator) setTimeout(() => {{ if (pc.connectionState === "failed") note("Can't reach " + (P.name || "someone") + ". Their network may be blocking calls.", "fa-triangle-exclamation"); }}, 6000); }};
  return P;
}}
function addLocalTracks(P) {{
  const a = local.getAudioTracks()[0] || null, v = local.getVideoTracks()[0] || null;
  // three channels per person: microphone, camera, and screen (so the camera keeps going while presenting)
  if (P.initiator) {{ P.ta = P.pc.addTransceiver("audio", {{ direction: "sendrecv", streams: [local] }}); P.tv = P.pc.addTransceiver("video", {{ direction: "sendrecv", streams: [local] }}); P.ts = P.pc.addTransceiver("video", {{ direction: "sendrecv" }}); }}
  else {{ const ts = P.pc.getTransceivers(), vids = ts.filter((t) => t.receiver.track.kind === "video"); P.ta = ts.find((t) => t.receiver.track.kind === "audio"); P.tv = vids[0]; P.ts = vids[1];
    [P.ta, P.tv, P.ts].forEach((t) => t && (t.direction = "sendrecv")); }}
  if (P.ta) P.ta.sender.replaceTrack(a); if (P.tv) P.tv.sender.replaceTrack(v); if (P.ts) P.ts.sender.replaceTrack(screenTrack || null);
}}
async function offer(id, restart) {{ const P = peers.get(id); if (!P) return; const o = await P.pc.createOffer(restart ? {{ iceRestart: true }} : {{}}); await P.pc.setLocalDescription(o); signal(id, "offer", P.pc.localDescription); }}
async function connect(id, initiator) {{ if (peers.has(id)) return; const P = makePC(id, initiator); ensureTile(id); if (initiator) {{ addLocalTracks(P); await offer(id); }} }}
const seen = new Set();
async function onInbox(list) {{
  if (!list || !me) return; const done = [];
  for (const s of list.sort((a, b) => a.at - b.at)) {{
    if (seen.has(s.id)) continue; seen.add(s.id); done.push(s.id);
    const from = s.from, data = JSON.parse(s.payload);
    try {{
      if (s.kind === "offer") {{
        if (!peers.has(from)) {{ makePC(from, false); ensureTile(from); }}
        const P = peers.get(from); await P.pc.setRemoteDescription(data);
        if (!P.ta) addLocalTracks(P);
        const ans = await P.pc.createAnswer(); await P.pc.setLocalDescription(ans); signal(from, "answer", P.pc.localDescription);
        for (const c of P.pending.splice(0)) await P.pc.addIceCandidate(c).catch(() => {{}});
      }} else if (s.kind === "answer") {{ const P = peers.get(from); if (P && P.pc.signalingState === "have-local-offer") {{ await P.pc.setRemoteDescription(data); for (const c of P.pending.splice(0)) await P.pc.addIceCandidate(c).catch(() => {{}}); }} }}
      else if (s.kind === "ice") {{ const P = peers.get(from); if (!P) continue; if (P.pc.remoteDescription) await P.pc.addIceCandidate(data).catch(() => {{}}); else P.pending.push(data); }}
    }} catch (err) {{ console.warn("signal", err); }}
  }}
  if (done.length) api.m("meet:ack", {{ peerId: me.peerId, secret: me.secret, ids: done }}, NA).catch(() => {{}});
}}
function onState(st) {{
  if (!st || !me) return; lastState = st;
  if (st.room.ended) return ended("The host ended the meeting", "Thanks for joining.", false);
  const ids = new Set(st.peers.map((p) => p.id));
  if (!ids.has(me.peerId)) return ended("You were removed from the meeting", "The host took you out of the call.", false);
  for (const p of st.peers) {{
    if (p.me) {{ tileMeta(p.id, p); continue; }}
    if (!peers.has(p.id)) {{ ensureTile(p.id); if (!(lastState._known || new Set()).has(p.id) && lastState._ready) note(`${{p.name}} joined`, "fa-right-to-bracket"); }}
    const P = peers.get(p.id); if (P) {{ P.name = p.name; P.sharing = !!p.screen; }} tileMeta(p.id, p); syncScr(p.id);
  }}
  for (const [id, P] of peers) if (!ids.has(id)) {{ note(`${{P.name || "Someone"}} left`, "fa-right-from-bracket"); try {{ P.pc.close(); }} catch {{}} peers.delete(id); document.querySelector(`[data-tile="${{id}}"]`)?.remove(); document.querySelector(`[data-scr="${{id}}"]`)?.remove(); }}
  lastState._known = ids; lastState._ready = true;
  $("cCount").textContent = st.peers.length; $("cLock").hidden = !st.room.locked;
  drawPeople(st); drawChat(st.chat); paintPhotos(); layout();
}}

// ---------- tiles ----------
function addTile(id, name, mine) {{
  const el = document.createElement("div"); el.className = "mt-tile" + (mine ? " me" : ""); el.dataset.tile = id; el.style.setProperty("--c", colorOf(name));
  el.innerHTML = `<video autoplay playsinline ${{mine ? "muted" : ""}}></video><div class="mt-avatar"><span>${{esc(initials(name))}}</span></div>
    <div class="mt-label"><i class="fa-solid fa-microphone-slash mt-mute"></i><b>${{esc(mine ? name + " (you)" : name)}}</b></div><span class="mt-hand"><i class="fa-solid fa-hand"></i></span><span class="mt-shr"><i class="fa-solid fa-display"></i>Presenting</span>`;
  $("stage").appendChild(el); layout(); return el;
}}
function ensureTile(id) {{ return document.querySelector(`[data-tile="${{id}}"]`) || addTile(id, lastState?.peers.find((p) => p.id === id)?.name || "Connecting…", false); }}
function attach(id, stream) {{
  const el = ensureTile(id), v = el.querySelector("video"); if (v.srcObject !== stream) v.srcObject = stream; v.play().catch(() => {{}});
  const hasV = stream.getVideoTracks().some((t) => t.readyState === "live" && !t.muted); el.classList.toggle("nocam", !hasV);
  if (id !== me?.peerId) talkMeter(id, stream);
}}
function tileMeta(id, p) {{
  const el = ensureTile(id); el.querySelector(".mt-label b").textContent = p.me ? p.name + " (you)" : p.name + (p.host ? " · Host" : "");
  el.querySelector(".mt-avatar span").textContent = initials(p.name); el.style.setProperty("--c", colorOf(p.name));
  el.classList.toggle("muted", !p.mic); el.classList.toggle("hand", !!p.hand); el.classList.toggle("pres", !!p.screen);
  if (!p.cam) el.classList.add("nocam"); else if (!p.me) el.classList.remove("nocam");
  if (p.me) el.classList.toggle("nocam", !(camOn && local.getVideoTracks().length));
}}
const talkCtx = {{}};
function talkMeter(id, stream) {{
  const P = peers.get(id); if (!P || P.analyser || !stream.getAudioTracks().length) return;
  try {{ const ac = talkCtx.ac || (talkCtx.ac = new (window.AudioContext || window.webkitAudioContext)()); const an = ac.createAnalyser(); an.fftSize = 256; ac.createMediaStreamSource(stream).connect(an); P.analyser = an; }} catch {{}}
}}
setInterval(() => {{ const buf = new Uint8Array(128);
  for (const [id, P] of peers) {{ if (!P.analyser) continue; P.analyser.getByteFrequencyData(buf); const lv = buf.reduce((a, b) => a + b, 0) / buf.length; document.querySelector(`[data-tile="${{id}}"]`)?.classList.toggle("talk", lv > 14); }}
}}, 220);
// A shared screen gets its own big tile; the presenter's camera floats on top of it
function scrTile(id, name, stream, mine) {{
  let el = document.querySelector(`[data-scr="${{id}}"]`);
  if (!el) {{ el = document.createElement("div"); el.className = "mt-scr" + (mine ? " me" : ""); el.dataset.scr = id;
    el.innerHTML = `<video autoplay playsinline muted></video><div class="mt-scr-bar"><span><i class="fa-solid fa-display"></i><b></b></span>${{mine ? '<button class="mt-btn danger sm" data-stop><i class="fa-solid fa-stop"></i>Stop presenting</button>' : ""}}<button class="mt-fs" data-fs aria-label="Full screen" title="Full screen"><i class="fa-solid fa-expand"></i></button></div>`;
    el.querySelector("[data-fs]").onclick = () => fullscreen(el); el.ondblclick = () => fullscreen(el);
    const st = el.querySelector("[data-stop]"); if (st) st.onclick = () => stopShare();
    $("stage").prepend(el); }}
  el.querySelector(".mt-scr-bar b").textContent = mine ? "You're presenting · everyone sees this" : `${{name}} is presenting`;
  const v = el.querySelector("video"); if (v.srcObject !== stream) v.srcObject = stream; v.play().catch(() => {{}});
  layout(); return el;
}}
function syncScr(id) {{
  if (id === me?.peerId) return; const P = peers.get(id);
  const live = P && P.sharing && P.screenStream && P.screenStream.getVideoTracks().some((t) => t.readyState === "live");
  if (live) scrTile(id, P.name || "Someone", P.screenStream, false); else if (document.querySelector(`[data-scr="${{id}}"]`)) {{ document.querySelector(`[data-scr="${{id}}"]`).remove(); layout(); }}
}}
function fullscreen(el) {{
  if (document.fullscreenElement || document.webkitFullscreenElement) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  const v = el.querySelector("video");
  if (el.requestFullscreen) el.requestFullscreen().catch(() => {{}}); else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
}}
function layout() {{
  const s = $("stage"), tiles = [...s.querySelectorAll("[data-tile]")], scrs = [...s.querySelectorAll("[data-scr]")];
  s.dataset.n = Math.min(tiles.length, 9);
  const main = scrs[scrs.length - 1] || null, presenter = main?.dataset.scr;
  s.classList.toggle("present", !!main); s.classList.toggle("solo", !!main && tiles.length <= 1 && scrs.length === 1);
  scrs.forEach((x) => x.classList.toggle("main", x === main));
  tiles.forEach((t) => t.classList.toggle("pip", !!main && t.dataset.tile === presenter));
}}

// ---------- controls ----------
function dockState() {{
  const camLive = camOn && !!local.getVideoTracks().length;
  $("bMic").classList.toggle("off", !micOn); $("bMic").querySelector("i").className = "fa-solid fa-microphone" + (micOn ? "" : "-slash");
  $("bCam").classList.toggle("off", !camLive); $("bCam").querySelector("i").className = "fa-solid fa-video" + (camLive ? "" : "-slash");
  $("bScreen").classList.toggle("on", !!screenTrack); $("bHand").classList.toggle("on", hand);
  const mine = document.querySelector(`[data-tile="${{me?.peerId}}"]`); if (mine) {{ mine.classList.toggle("muted", !micOn); mine.classList.toggle("nocam", !camLive); mine.classList.toggle("hand", hand); mine.classList.toggle("pres", !!screenTrack); }}
  layout();
}}
const allSenders = (kind) => [...peers.values()].map((P) => kind === "audio" ? P.ta : kind === "screen" ? P.ts : P.tv).filter(Boolean).map((t) => t.sender);
$("bMic").onclick = () => {{ micOn = !micOn; local.getAudioTracks().forEach((t) => (t.enabled = micOn)); if (!local.getAudioTracks().length && micOn) navigator.mediaDevices.getUserMedia({{ audio: true }}).then((s) => {{ const t = s.getAudioTracks()[0]; local.addTrack(t); allSenders("audio").forEach((x) => x.replaceTrack(t)); }}).catch(() => {{ micOn = false; note("Couldn't turn the microphone on.", "fa-microphone-slash"); dockState(); }}); dockState(); beat(); }};
$("bCam").onclick = async () => {{
  if (camOn && local.getVideoTracks().length) {{ local.getVideoTracks().forEach((t) => {{ t.stop(); local.removeTrack(t); }}); camOn = false; allSenders("video").forEach((s) => s.replaceTrack(null)); }}
  else {{ const s = await navigator.mediaDevices.getUserMedia({{ video: {{ width: {{ ideal: 1280 }}, height: {{ ideal: 720 }}, facingMode: "user" }} }}).catch(() => null);
    if (!s) return note("Couldn't turn the camera on. Check your browser's camera permission.", "fa-video-slash");
    const t = s.getVideoTracks()[0]; local.addTrack(t); camOn = true; allSenders("video").forEach((x) => x.replaceTrack(t)); }}
  attach(me.peerId, local); dockState(); beat();
}};
$("bScreen").onclick = async () => {{
  if (screenTrack) return stopShare();
  if (!navigator.mediaDevices.getDisplayMedia) return note("Screen sharing works on computers (Chrome, Edge, Firefox).", "fa-display");
  try {{ const s = await navigator.mediaDevices.getDisplayMedia({{ video: {{ frameRate: 15 }}, audio: false }}); screenTrack = s.getVideoTracks()[0]; screenTrack.contentHint = "detail";
    screenTrack.onended = stopShare; allSenders("screen").forEach((x) => x.replaceTrack(screenTrack)); scrTile(me.peerId, "You", new MediaStream([screenTrack]), true); dockState(); beat(); note("You're presenting. Everyone sees your screen.", "fa-display"); }} catch {{}}
}};
function stopShare() {{ if (!screenTrack) return; screenTrack.stop(); screenTrack = null; allSenders("screen").forEach((x) => x.replaceTrack(null)); document.querySelector(`[data-scr="${{me.peerId}}"]`)?.remove(); dockState(); beat(); }}
$("bHand").onclick = () => {{ hand = !hand; dockState(); beat(); if (hand) note("Hand raised", "fa-hand"); }};
const openSide = (pane) => {{ sidePane = pane; $("side").hidden = false; document.querySelectorAll(".mt-tabs [data-pane]").forEach((b) => b.classList.toggle("on", b.dataset.pane === pane)); $("paneChat").hidden = pane !== "chat"; $("panePeople").hidden = pane !== "people"; if (pane === "chat") {{ seenAt = Date.now() + 5e3; unread(); setTimeout(() => $("chatIn").focus(), 30); }} $("scCall").classList.add("side-open"); }};
const closeSide = () => {{ $("side").hidden = true; $("scCall").classList.remove("side-open"); }};
$("bChat").onclick = () => ($("side").hidden || sidePane !== "chat" ? openSide("chat") : closeSide());
$("cPeople").onclick = () => ($("side").hidden || sidePane !== "people" ? openSide("people") : closeSide());
document.querySelector(".mt-tabs").onclick = (e) => {{ const b = e.target.closest("[data-pane]"); if (b) openSide(b.dataset.pane); }};
$("sideX").onclick = closeSide;
$("cCode").onclick = $("inviteBtn").onclick = () => copyInvite(code);
$("chatF").onsubmit = (e) => {{ e.preventDefault(); const t = $("chatIn").value.trim(); if (!t) return; $("chatIn").value = ""; api.m("meet:chat", {{ peerId: me.peerId, secret: me.secret, text: t }}, NA).catch((err) => note(err.message, "fa-triangle-exclamation")); }};
function drawChat(chat) {{
  const box = $("msgs"), atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 30;
  if (chat.length > chatCount && chatCount && $("side").hidden) {{ const last = chat[chat.length - 1]; if (last.from !== me.peerId) note(`${{last.name}}: ${{last.text}}`, "fa-message"); }}
  chatCount = chat.length; lastChat = chat; if (!$("side").hidden && sidePane === "chat") seenAt = Math.max(seenAt, ...chat.map((c) => c.at)); unread();
  box.innerHTML = chat.length ? chat.map((c) => `<div class="mt-msg ${{c.from === me.peerId ? "mine" : ""}}"><b>${{esc(c.from === me.peerId ? "You" : c.name)}} <small>${{new Date(c.at).toLocaleTimeString("en-GB", {{ hour: "2-digit", minute: "2-digit" }})}}</small></b><p>${{esc(c.text).replace(/(https?:\\/\\/[^\\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')}}</p></div>`).join("") : `<p class="mt-empty">Messages here are seen by everyone in the call.</p>`;
  if (atEnd) box.scrollTop = box.scrollHeight;
}}
function unread() {{ const n = lastChat.filter((c) => c.at > seenAt && c.from !== me?.peerId).length; $("unread").hidden = $("dockUnread").hidden = !n; $("unread").textContent = $("dockUnread").textContent = n; }}
function drawPeople(st) {{
  $("plist").innerHTML = st.peers.map((p) => `<div class="mt-person"><span class="mt-pav" data-pav="${{p.id}}" style="background-color:${{colorOf(p.name)}}">${{esc(initials(p.name))}}</span><span class="min-w-0 flex-1"><b>${{esc(p.name)}}${{p.me ? " (you)" : ""}}</b><small>${{p.host ? "Host" : "Joined " + new Date(p.joinedAt).toLocaleTimeString("en-GB", {{ hour: "2-digit", minute: "2-digit" }})}}</small></span>
    ${{p.hand ? '<i class="fa-solid fa-hand" title="Hand raised"></i>' : ""}}<i class="fa-solid fa-microphone${{p.mic ? "" : "-slash"}}"></i>
    ${{me.isHost && !p.me ? `<button class="mt-x sm" data-kick="${{p.id}}" title="Remove from call" aria-label="Remove ${{esc(p.name)}}"><i class="fa-solid fa-user-minus"></i></button>` : ""}}</div>`).join("");
  $("hostTools").innerHTML = me.isHost ? `<div class="mt-host"><b>Host controls</b><label class="mt-row"><span>Lock the meeting<small>No one new can join</small></span><button class="ty-switch" role="switch" id="lockSw" aria-checked="${{st.room.locked}}"><i></i></button></label><button class="mt-btn danger sm" id="endAll"><i class="fa-solid fa-circle-stop"></i>End meeting for everyone</button></div>` : "";
}}
$("panePeople").addEventListener("click", async (e) => {{
  const k = e.target.closest("[data-kick]"); if (k) await api.m("meet:removePeer", {{ peerId: me.peerId, secret: me.secret, target: k.dataset.kick }}, NA).catch((err) => note(err.message));
  if (e.target.closest("#lockSw")) await api.m("meet:setLock", {{ peerId: me.peerId, secret: me.secret, locked: !lastState.room.locked }}, NA).catch((err) => note(err.message));
  if (e.target.closest("#endAll")) {{ await api.m("meet:end", {{ peerId: me.peerId, secret: me.secret }}, NA).catch(() => {{}}); ended("You ended the meeting", "Everyone has been disconnected.", false); }}
}});
$("bLeave").onclick = () => leave();
async function leave() {{ if (me) api.m("meet:leave", {{ peerId: me.peerId, secret: me.secret }}, NA).catch(() => {{}}); ended("You left the meeting", info?.title || "", true); }}
function ended(title, sub, canRejoin) {{
  if (stopState) stopState(); if (stopInbox) stopInbox(); if (stopPhotos) stopPhotos(); clearInterval(beatT); clearInterval(timerT);
  for (const [, P] of peers) try {{ P.pc.close(); }} catch {{}} peers.clear(); $("stage").innerHTML = "";
  local?.getTracks().forEach((t) => t.stop()); screenTrack?.stop(); screenTrack = null; me = null;
  show("scEnd"); $("eTitle").innerHTML = esc(title) + '<span class="g">.</span>'; $("eSub").textContent = sub; $("rejoin").hidden = !canRejoin;
}}
$("rejoin").onclick = () => {{ lastState = null; chatCount = seenChat = seenAt = 0; lastChat = []; micOn = camOn = true; hand = false; start(); }};
function net() {{
  const st = [...peers.values()].map((P) => P.pc.connectionState), el = $("cNet");
  const ok = st.filter((s) => s === "connected").length, bad = st.filter((s) => s === "failed" || s === "disconnected").length;
  el.className = "mt-pill " + (bad ? "bad" : ok === st.length ? "good" : "");
  el.querySelector("span").textContent = !st.length ? "Waiting for others" : bad ? "Weak connection" : ok === st.length ? "Connected" : "Connecting";
}}
setInterval(() => me && net(), 3000);
function note(text, icon = "fa-circle-info") {{ const t = document.createElement("div"); t.className = "mt-toast"; t.innerHTML = `<i class="fa-solid ${{icon}}"></i><span>${{esc(text)}}</span>`; $("toasts").appendChild(t); setTimeout(() => t.classList.add("out"), 3800); setTimeout(() => t.remove(), 4300); }}
addEventListener("keydown", (e) => {{ if (!me || /input|textarea/i.test(e.target.tagName)) return; if (e.key === "m") $("bMic").click(); if (e.key === "v") $("bCam").click(); if (e.key === "f") {{ const m = document.querySelector(".mt-scr.main"); if (m) fullscreen(m); }} }});
if (!BZ.Token.get()) document.querySelectorAll('a[href="app/meet.html"]').forEach((a) => (a.href = "index.html"));
start();
}})();
</script>
</body></html>'''
write("meet.html", call)
print("ok")
