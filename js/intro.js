/* Deckly intro: white screen, one logo that shakes, squeezes and folds into new designs for about a minute (add ?intro=1 to replay) */
(function () {
  try {
    if (!/[?&]intro=1/.test(location.search) && sessionStorage.getItem("dk_intro_s")) return;
    const ROOT = location.pathname.replace(/\/(app|admin)\/.*$/, "/").replace(/[^/]*$/, ""), TOTAL = 60000, CYCLE = 4200, SWAP = 2940, N = 6;
    const ov = document.createElement("div");
    ov.className = "dk-intro"; ov.style.setProperty("--mk", 'url("' + ROOT + 'img/deckly-mark.svg")'); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Welcome to Deckly");
    ov.innerHTML = '<div class="dk-lg v0"><i class="bg"></i><i class="mk"></i></div>';
    document.body.appendChild(ov);
    const lg = ov.querySelector(".dk-lg"); let v = 0, timers = [];
    setTimeout(() => { try { sessionStorage.setItem("dk_intro_s", "1"); } catch (e) {} }, 6000);
    const done = () => { try { sessionStorage.setItem("dk_intro_s", "1"); } catch (e) {} timers.forEach(clearTimeout); clearInterval(iv); ov.classList.add("out"); setTimeout(() => ov.remove(), 450); };
    const cycle = () => { lg.classList.remove("go"); ov.classList.remove("go"); void lg.offsetWidth; lg.classList.add("go"); ov.classList.add("go"); timers.push(setTimeout(() => { v = (v + 1) % N; lg.className = "dk-lg go v" + v; ov.dataset.v = v; }, SWAP)); };
    setTimeout(() => { ov.onclick = done; }, 1200);
    addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.contains(ov)) done(); });
    cycle(); const iv = setInterval(cycle, CYCLE); timers.push(setTimeout(done, TOTAL));
  } catch (e) {}
})();
