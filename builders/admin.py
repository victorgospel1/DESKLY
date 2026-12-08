from base import *

TABS = [("live", "Live", "fa-signal"), ("overview", "Overview", "fa-chart-pie"), ("users", "Users", "fa-users"), ("ads", "Video ads", "fa-film"),
        ("broadcast", "Broadcast", "fa-bullhorn"), ("payments", "Payments", "fa-credit-card"), ("support", "Support", "fa-inbox"), ("pricing", "Pricing", "fa-tag")]

body = '''
<header class="ad-head">
  <div class="ad-top">
    <div class="min-w-0">
      <div class="tl-eyebrow">Admin <span class="ad-owner">Owner</span></div>
      <h1 class="ad-title"><span id="adHello">Hello</span><span class="fade"> Here's Tallyo today.</span></h1>
    </div>
    <div class="ad-top-r">
      <a href="#live" class="ad-livepill" id="adLive"><span class="ad-dot"></span><b id="adOn">0</b> online</a>
      <a href="../index.html" target="_blank" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-arrow-up-right-from-square"></i>Website</a>
      <a href="#ads" class="bz-btn bz-btn-primary" id="adNewAd"><i class="fa-solid fa-plus"></i>New video ad</a>
    </div>
  </div>
  <nav class="ad-tabs" id="tabs">''' + ''.join(f'<a href="#{k}" data-t="{k}">{l}<span class="ad-badge" data-b="{k}" hidden></span></a>' for k, l, i in TABS) + '''</nav>
</header>
<div id="view" class="mt-6"></div>'''

script = open(__file__.replace("admin.py", "admin_script.js"), encoding="utf-8").read()

html = head("Admin panel", 1, f'<script src="/vendor/chart.umd.min.js"></script><script src="../js/kit.js?v={V}"></script><script src="../js/modules.js?v={V}"></script>') + f'''<body>
<main id="bz-main" hidden>
{body}
</main>
<script>
(async () => {{
const me = await BZ.boot({{ page: "admin", title: "Admin panel", admin: true }});
const {{ api, money, date, esc, toast, modal, busy, empty }} = BZ;
{script}
}})();
</script>
</body></html>'''
write("admin/index.html", html)
print("ok")
