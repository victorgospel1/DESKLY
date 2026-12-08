# Builders

These Python scripts generated the pages in `tallyo/`. You don't need them to run or deploy
Tallyo, because the finished HTML is already in `tallyo/`. They're here so nothing is lost.

## The ones you'll actually use
Run them from this folder with Python 3. They find `../tallyo` by themselves, or you can set
`TALLYO_ROOT` to point somewhere else.

```bash
python3 fun_inject.py   # dashboard board, new app shell (css/shell2.css, js/shell2.js) on every page
python3 site_baseline.py  # the homepage (index.html), Baseline layout, real app screenshots in img/
python3 logo_apply.py   # the Progress O logo everywhere
python3 vendor_libs.py  # use the pinned libraries in /vendor instead of CDNs
node make_icons.js      # app icons (needs: npm i playwright)
python3 pwa_build.py    # app install: manifest tags on every page, new sw.js version, _headers
```
Always run `pwa_build.py` last, and run it again after editing any page, css or js. That way
installed apps get the update.

## The page builders
The other scripts (`base.py`, `slat_*.py`, `app*.py`, `admin.py`, `spark_*.py` and the rest)
produced the original pages. They were written for the machine they were built on: open each one
and change the output path at the top before running it. They overwrite pages in `tallyo/`, so
after running any of them, run the three scripts above again.
