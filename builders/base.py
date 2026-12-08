import os, time, re
V = "9." + str(int(time.time()))[-6:]  # cache-busting version for local files
OUT = "/home/claude/bizsuite"

# Free Unsplash photos (hotlinked from Unsplash's CDN). Swap the IDs for your own photos any time.
PHOTOS = {
    "market_phone": "1687422809654-579d81c29d32",   # woman at fruit stand holding phone
    "apron_phone": "1687422808248-f807f4ea2a2e",    # man in apron checking phone
    "tailor": "1687422809069-0fa3546b8471",         # tailor smiling at sewing machine
    "trader_thumbs": "1687422808565-929533931584",  # trader giving thumbs up
    "laptop_woman": "1604933762021-54a5858c9832",   # woman with braids on laptop
    "yellow_door": "1617723843526-5acdabe4cb5a",    # man sitting by yellow door
    "kitchen_phone": "1687422808278-d17b09489ed1",  # man in kitchen with phone
    "team_laptop": "1655720357872-ce227e4164ba",    # team on couch with laptop
    "smiling_woman": "1769636930016-5d9f0ca653aa",  # smiling woman portrait
}
PHOTOS.update({
    "tailor_m1": "1687422808289-e721259c9eb4", "tailor_scissors": "1631628559428-f79ca90b9ef8", "tailor_station": "1744808336885-c6b2425c3f1e", "tailor_table": "1675015016518-7d5f2dca7595",
    "fabric_paint": "1775669954911-fc68d9deae84", "textiles": "1578509566163-068acd11b8e7",
    "barber1": "1567894340315-735d7c361db0", "barber2": "1686671805337-7d8aa64b965f", "barber3": "1653758265969-b048bb0b328a", "barber4": "1530550424927-9e80a195af9d",
    "market_tomato": "1734255026082-82fdc81991f0", "market_head": "1641422162969-3a3d177124d5", "market_orange": "1773858440885-361caff45fa3", "market_green": "1773858438654-08abe8814620", "market_sun": "1773858439885-c636ef9ec204",
    "woman_blue": "1761168026167-2309a979e1c8", "colorful_dress": "1655720357761-f18ea9e5e7e6", "woman_table": "1573496528388-2c5e0088d40f", "smiling_woman2": "1573496527892-904f897eb744",
    "orange_blazer": "1563132337-f159f484226c", "painter_woman": "1789028152738-a76448e4466d", "laptop_bench": "1765650114546-83a73ec9d461", "arms_crossed": "1764169689207-e23fb66e1fcf",
    "suit_table": "1637684666587-91e51b10a555", "woodwork": "1688240817677-d28b8e232dd4", "grill_man": "1636447155412-d57350005073",
    "chef_w1": "1709837167684-47d7ccf0ed89", "chef_w2": "1709837167686-a2e33aad1bf0", "chef_w3": "1709837167676-63c0750c6a4e", "bread": "1610896016252-69180ae2d486", "grill_apron": "1687422808277-2334638f09fb",
    "doc_phone": "1576091160399-112ba8d25d1d", "doc_w": "1643297654416-05795d62e39c", "doc_coat": "1678695972687-033fa0bdbac9", "lab": "1579165466949-3180a3d056d5", "scrubs": "1666887360921-85952a86894f",
    "mech_engine": "1767339736147-676bd47eddb6", "mech_moto": "1534789266363-adfa086f3f63", "bike_fix": "1756128024939-e380006e06bf", "shop_man": "1752630167966-d8be313f1d1e",
    "photog1": "1516283182395-4b90237bff2e", "photog2": "1567531708788-4c44105d00ff", "photog3": "1531384698654-7f6e477ca221",
    "farmer1": "1741874299706-2b8e16839aaa", "farmer_rice": "1530507629858-e4977d30e9e0", "farmer_plant": "1509099381441-ea3c0cf98b94",
    "laptop_w2": "1642929456654-f4540e3e2a85", "phone_macbook": "1573164574230-db1d5e960238", "mac_smile": "1615891081220-9116de3e1afd", "desk_w": "1610473068514-276d33c606dd", "couch_laptop": "1631377894816-1f95828c2fcf",
    "yellow_wall": "1696962678565-bee84e6b9cb6", "yellow_fan": "1708170236215-b6edcad7f49a", "red_wall": "1531123414780-f74242c2b052", "colorful_bench": "1709809081557-78f803ce93a0",
    "drummer": "1751708692623-44fe44b6bcff", "guitar": "1647208976651-d328633e9628", "sax": "1774298711024-934b78dbf2fa",
    "teacher": "1744809482817-9a9d4fc280af", "teacher2": "1698827623362-f10eadf55a18", "crossed_w": "1573496799515-eebbb63814f2",
    "makeup": "1596704017254-9b121068fb31", "hair_done": "1657563920440-0ac6d8932f20", "manicure": "1637851362556-46d07c374023", "braids": "1760341682509-17de8599c68c",
    "phone_man": "1622556498246-755f44ca76f3", "phone_floral": "1605896163420-830698e44fb1", "phone_tie": "1758519291531-e96279895745", "phone_laptop_m": "1634313946050-3fefb86a710b",
    "lagos_aerial": "1618828665011-0abd973f7bb8", "lagos_traffic": "1649502913092-fb7f0e8fc632", "lagos_bus": "1549383433-0d8ef3f38afa", "lagos_street": "1572816225927-d08fb138f2b2",
    "gym1": "1597347316205-36f6c451902a", "gym_kettle": "1635863804177-7b3276e5f57a",
})
def av(key, size=160):
    """Square, face-centred crop for avatars and tiles."""
    return f"https://images.unsplash.com/photo-{PHOTOS[key]}?auto=format&fit=crop&crop=faces&w={size}&h={size}&q=70"

def img(key, w=1200, h=None):
    return f"https://images.unsplash.com/photo-{PHOTOS[key]}?auto=format&fit=crop&w={w}{'&h='+str(h) if h else ''}&q=75"

LOGO_SVG = '<svg width="{s}" height="{s}" viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="18" fill="#121214"/><circle cx="32" cy="32" r="19" fill="none" stroke="#2A2A30" stroke-width="7"/><path d="M32 13a19 19 0 1 1 -19 19" fill="none" stroke="#C8F25A" stroke-width="7" stroke-linecap="round"/><path d="M30 23v12c0 3 1.6 4.5 4.5 4.5H36M25 28h11" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/></svg>'
def logo(size=22, dark=False, word=True):
    svg = LOGO_SVG.format(s=round(size*1.25))
    wm = f'<span class="ty-word {"text-white" if dark else "text-ink"}" style="font-size:{round(size*1.1)}px">tallyo</span>' if word else ""
    return f'<span class="ty-logo" aria-label="tallyo">{svg}{wm}</span>'

FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='2' y='2' width='60' height='60' rx='18' fill='%23121214'/%3E%3Ccircle cx='32' cy='32' r='19' fill='none' stroke='%232A2A30' stroke-width='7'/%3E%3Cpath d='M32 13a19 19 0 1 1 -19 19' fill='none' stroke='%23C8F25A' stroke-width='7' stroke-linecap='round'/%3E%3Cpath d='M30 23v12c0 3 1.6 4.5 4.5 4.5H36M25 28h11' fill='none' stroke='%23fff' stroke-width='4.2' stroke-linecap='round'/%3E%3C/svg%3E"

def head(title, depth, extra=""):
    r = "../" * depth
    t = title if "tallyo" in title.lower() else f"{title} · tallyo"
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{t}</title>
<meta name="description" content="Tallyo is one app for all your work: tasks, invoices, expenses, receipts, clients, files and your money, set up for your job.">
<meta name="theme-color" content="#F7F7F5">
<script>(function(){{try{{var p=localStorage.getItem("tl_theme")||"light",t=p==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;if(/[/](app|admin)[/]/.test(location.pathname)&&t==="dark")document.documentElement.dataset.theme="dark";}}catch(e){{}}}})()</script>
<link rel="icon" href="{FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Inter+Tight:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/vendor/fontawesome/css/all.min.css">
<link rel="stylesheet" href="{r}css/app.css?v={V}">
<link rel="stylesheet" href="{r}css/motion.css?v={V}">
<link rel="stylesheet" href="{r}css/site.css?v={V}">
<link rel="stylesheet" href="{r}css/dark.css?v={V}">
<script src="/vendor/convex/browser.bundle.js"></script>
<script src="{r}js/config.js?v={V}"></script>
<script src="{r}js/core.js?v={V}"></script>
<script src="{r}js/motion.js?v={V}"></script>
{extra}
<link rel="stylesheet" href="{r}css/tw.css?v={V}">
</head>
'''

NAV_LINKS = [("index.html#product", "Product", ""), ("index.html#jobs", "For your job", "dot"), ("index.html#games", "Games", ""), ("pricing.html", "Pricing", ""), ("contact.html", "Contact", "")]

def pub_header(depth=0, dark=False):
    r = "../" * depth
    links = "".join(f'<a href="{r}{h}" class="{c}">{t}</a>' for h, t, c in NAV_LINKS)
    mlinks = "".join(f'<a href="{r}{h}" class="m">{t}</a>' for h, t, c in NAV_LINKS)
    return f'''<header class="ty-nav" id="tyNav">
  <div class="ty-wrap ty-nav-in">
    <a href="{r}index.html" aria-label="Tallyo home">{logo(20)}</a>
    <nav class="ty-nav-links" aria-label="Main">{links}</nav>
    <div class="ty-nav-r">
      <a data-guest-only href="{r}login.html" class="ty-nav-ic" title="Log in" aria-label="Log in"><i class="fa-regular fa-user"></i></a>
      <a data-guest-only href="{r}signup.html" class="ty-btn ty-btn-ink ty-btn-sm hidden sm:inline-flex">Start free</a>
      <a data-auth-only hidden href="{r}app/dashboard.html" class="ty-btn ty-btn-ink ty-btn-sm">Open Tallyo</a>
      <button class="ty-burger" id="tyBurger" aria-label="Menu" aria-expanded="false"><i class="fa-solid fa-bars"></i></button>
    </div>
  </div>
  <div class="ty-menu" id="tyMenu">{mlinks}<div class="flex gap-2 mt-4"><a data-guest-only href="{r}login.html" class="ty-btn ty-btn-line flex-1">Log in</a><a data-guest-only href="{r}signup.html" class="ty-btn ty-btn-ink flex-1">Start free</a><a data-auth-only hidden href="{r}app/dashboard.html" class="ty-btn ty-btn-ink flex-1">Open Tallyo</a></div></div>
</header>
<script>(function(){{var n=document.getElementById("tyNav"),b=document.getElementById("tyBurger"),m=document.getElementById("tyMenu");
addEventListener("scroll",function(){{n.classList.toggle("scrolled",scrollY>8)}},{{passive:true}});
b.onclick=function(){{var o=m.classList.toggle("open");b.setAttribute("aria-expanded",o);b.innerHTML=o?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>'}};}})();</script>'''

def pub_footer(depth=0):
    r = "../" * depth
    col = lambda t, items: f'<div><h4>{t}</h4><ul>' + "".join(f'<li><a href="{r}{h}">{l}</a></li>' for l, h in items) + '</ul></div>'
    return f'''<footer class="ty-foot">
  <div class="ty-wrap">
    <div class="ty-foot-grid">
      <div class="col-span-2 md:col-span-1"><p class="ty-h3 max-w-[16ch]">One app for your work, <span class="ty-fade">your money and your clients.</span></p>
        <a href="{r}signup.html" class="ty-btn ty-btn-ink mt-6">Start free <i class="fa-solid fa-arrow-right"></i></a></div>
      {col("Product", [("Features", "index.html#product"), ("For your job", "index.html#jobs"), ("Games", "index.html#games"), ("Pricing", "pricing.html")])}
      {col("Company", [("Contact", "contact.html"), ("Terms & privacy", "legal.html")])}
      {col("Account", [("Log in", "login.html"), ("Create account", "signup.html"), ("Reset password", "forgot.html")])}
    </div>
    <div class="ty-mega" aria-hidden="true">{LOGO_SVG.format(s=100)}tallyo</div>
    <div class="ty-foot-bot"><span>© <span data-year></span> Tallyo</span><span>Built in Lagos for every kind of work</span></div>
  </div>
</footer>'''

def write(path, html):
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w").write(html)

def app_page(path, title, page, body, script, extra=""):
    extra = extra.replace('<script src="../js/kit.js"></script>', '')
    extra = re.sub(r'(src="\.\./js/[\w.-]+\.js)"', r'\1?v=' + V + '"', '<script src="../js/kit.js"></script><script src="../js/modules.js"></script>' + extra)
    html = head(f"{title}", 1, extra) + f'''<body>
<main id="bz-main" hidden>
{body}
</main>
<script>
(async () => {{
const me = await BZ.boot({{ page: "{page}", title: "{title}" }});
const {{ api, money, moneyShort, date, esc, toast, modal, busy, formData, param, empty }} = BZ;
{script}
}})();
</script>
</body></html>'''
    write(path, html)
