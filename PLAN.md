# sortandpost.photos website — initial Jekyll build

## Context
`sortandpost.photos` (private repo) is the website for the public sortandpost app (`../sortandpost`). It's empty apart from README, .gitignore, and CLAUDE.md (branch `add-claude-md`). Goal: a Jekyll 4.4.1 site whose look matches the app exactly: same seasonal colour tokens, fonts, title bar, and light/dark behaviour. Static pages: Home, Download, Demo, About, Donate, plus a blog the user will fill. The live demo site is out of scope.

Decisions made: GitHub Pages deployed with a GitHub Actions workflow; Donate is a placeholder for now (Sponsors will live on the public app repo); theme follows the system setting and today's date, with small light/dark and season toggles in the title bar; Demo is a screenshot tour.

## Source of truth (from the app; copy, don't reinvent)
- Season tokens + palettes: `../sortandpost/src/sortandpost/themes.py` (`TOKENS`, `PALETTES`, `season_for`). Northern meteorological seasons: `(month % 12) // 3` → winter/spring/summer/fall.
- Base CSS (fallback tokens, `.sp-appbar`, `.sp-nav`, `.sp-card`, `.sp-chip`, segmented toggle, statusbar, `.sp-display` font stack): `../sortandpost/src/sortandpost/app.py` ~L387–598, header markup L729–778.
- First-paint pattern: `html:root{background-color;color-scheme}` in `<head>` (themes.py).
- Brand assets + ready-made head snippets: `../sortandpost/docs/brand/` (logo-light/dark.svg, favicon.svg/.ico, apple-touch-icon, icon-192/512).
- Screenshots: `../sortandpost/docs/{library,photo,search}.png` (1.4–1.7 MB each, so they'll need resizing).
- Download/install copy: README + `gh release view v3.0.2 -R matt-farah/sortandpost`.

## Structure
```
Gemfile                 jekyll ~> 4.4.1, jekyll-feed, jekyll-seo-tag, jekyll-sitemap
.ruby-version           3.4.1
_config.yml             title, url https://sortandpost.photos, permalink /blog/:year/:title/, plugins, excludes
CNAME                   sortandpost.photos
_data/themes.yml        TOKENS + PALETTES copied verbatim from themes.py (single source for CSS)
_data/app.yml           version 3.0.2, repo/releases URLs, asset filenames per OS, nav items
_layouts/               default, page, post, home
_includes/              head.html (meta, favicons, theme-boot script), header.html, footer.html, icon.html
_sass/                  base, appbar, components (card, chip, button, segmented), blog
assets/css/main.scss    Liquid loops over site.data.themes → token rules
assets/fonts/           Roboto (woff2, Apache-2.0) + Material Icons woff2, copied from the app's NiceGUI static dir
assets/img/             logos, favicons, resized screenshots
index.html, download.md, demo.md, about.md, donate.md, blog/index.html
_posts/                 empty (you write the posts)
.github/workflows/pages.yml
```

## Theming approach
- **Tokens:** `main.scss` front matter lets Liquid iterate `site.data.themes` and emit `html[data-season="fall"][data-theme="dark"]{--sp-bg:…}`, plus `--sp-season-stripe` gradients, matching `theme_css()`. Use the same `--sp-*` names so app CSS ports with minimal edits (`--q-primary` → `--sp-primary`, `body.body--dark` → `[data-theme=dark]`).
- **Boot script (inline in `<head>`, before CSS paints):** reads `localStorage` `sp-theme` (light|dark|system) and `sp-season` (auto|spring|…); resolves system via `matchMedia('(prefers-color-scheme: dark)')` with a change listener; resolves auto season with `season_for` logic; sets `data-theme`/`data-season` on `<html>`. Without JS, Liquid stamps a build-time season and a `prefers-color-scheme` media fallback keeps light/dark working.
- **Toggles (title bar, right side):** a light/dark/system icon button that cycles, and a season menu (Auto/Spring/Summer/Fall/Winter) using the app's swatch-strip style and season icons (`event_repeat`, `local_florist`, `wb_sunny`, `eco`, `ac_unit`).
- **Fonts:** headings/wordmark use the `.sp-display` serif stack (system fonts, as the app does); body text uses self-hosted Roboto with the app's fallback stack; monospace uses the app's stack.

## Title bar & footer
- `header.html` ports `.sp-appbar`: sticky, `color-mix(var(--sp-bg) 82%)` with backdrop blur, 1px border, 3px season stripe `::after`; logo (light/dark swap) + `sortandpost.photos` wordmark in `.sp-display` + version label; nav with Material icons, styled `.sp-nav`/`.sp-nav-active`: Home `home`, Download `download`, Demo `play_circle`, Blog `article`, About `info`, Donate `favorite`.
- Under 640px the nav collapses into a menu button (no JS framework; `<details>` or a tiny script).
- `footer.html` uses the `.sp-statusbar` colours: a text placeholder slot, GitHub and issues links, and the current season name.

## Pages — layout only, NO written copy
**Rule: I write no website text.** Every prose slot (headlines, taglines, paragraphs, feature descriptions, captions, install notes, about/donate text, footer blurb, site description, alt text) is an obvious placeholder, `[[TODO: …]]`, styled with a dashed outline so it stands out locally, and listed by `grep -rn "TODO:"`. The only words I add are structural labels: the nav names you chose (Home, Download, Demo, Blog, About, Donate), the site name, OS/file names, and the version number. No example blog post: `_posts/` stays empty, and the front-matter format goes in CLAUDE.md instead.

- **Home:** hero slot (headline + subtext placeholders), primary/secondary button slots (Download → /download, Demo → /demo), library screenshot in a `.sp-card`, a grid of empty feature-card slots, and a latest-posts list (hidden when there are no posts).
- **Download:** an OS-detected recommended button, then cards for macOS (dmg), Windows (setup.exe / zip), Linux (x86_64/aarch64 AppImage), each with a requirements/notes placeholder. Links built from `_data/app.yml` as `releases/download/v{{version}}/<file>`, plus slots for all releases, SHA256SUMS, from source, Docker, and a beta notice. Updating `version` in one file updates every link.
- **Demo:** screenshot tour (library → photo → search) with caption placeholders + an empty "coming soon" card slot.
- **About:** heading + placeholder sections, plus link buttons (repo, issues, security advisories).
- **Donate:** placeholder card(s) with the button structure ready for a GitHub Sponsors link later.
- **Blog:** index lists posts as cards; `post` layout with date, reading time, and prev/next links; jekyll-feed provides `/feed.xml`.

## Deploy
- `.github/workflows/pages.yml`: on push to `main` → `ruby/setup-ruby` (bundler-cache) → `bundle exec jekyll build` (JEKYLL_ENV=production) → `actions/upload-pages-artifact` → `actions/deploy-pages`.
- Manual steps for the user: set Settings → Pages → Source to "GitHub Actions"; DNS for the apex domain (GitHub A/AAAA records) + `www` CNAME; enforce HTTPS. **Note:** Pages from a *private* repo needs GitHub Pro/Team. If the account is on Free, the repo has to be public or hosting has to move to Cloudflare Pages.
- Update CLAUDE.md with the real commands, the "themes.yml mirrors themes.py" sync rule, the post front-matter format, and the rule "never write website copy; the user writes all text".

## Verification
1. `bundle install && bundle exec jekyll serve --livereload` → visit every page at localhost:4000.
2. Toggle light/dark/system and each season; confirm colours match the app side by side (run the app with the same season) and that there's no flash on reload.
3. Check the mobile width (≤640px) nav menu.
4. `bundle exec jekyll build` with no warnings; check that the download links resolve (`curl -I` each release URL).
5. After merging: Actions run is green and https://sortandpost.photos serves the site.

## Time estimate
Initial build ≈ 1–1.5 hours of working time in this session (scaffold + theming ≈ 30 min, title bar/components ≈ 20 min, five pages + blog ≈ 30 min, deploy workflow + local verification ≈ 15 min), plus your review/tweak rounds. All page copy and blog posts are yours to write into the `[[TODO: …]]` slots.

## Status
- Plan approved in principle (2026-12-02). Initial build done 2026-12-02 on branch `add-claude-md` (uncommitted at time of writing); all copy slots are `[[TODO: …]]`.
- Local env: Ruby 3.4.1 (chruby, `~/.rubies/ruby-3.4.1`), Jekyll 4.4.1 already installed. 4.4.1 is the latest release.
- Open item for the user: private repo + GitHub Pages requires GitHub Pro/Team.

---

# Appendix: reference values extracted from the app
Re-verify against the source files listed above before copying (the app may have changed).

## Fallback tokens (app.py ~L387–414)
```css
:root {
  --sp-bg:#faf8f4; --sp-surface:#ffffff; --sp-surface-2:#f2ede3; --sp-border:#ddd0ba;
  --sp-text:#2c2823; --sp-text-dim:#6b6357; --sp-text-faint:#9c9284;
  --sp-shadow:0 1px 2px rgba(44,40,35,.06), 0 10px 28px -14px rgba(44,40,35,.22);
  --sp-shadow-lg:0 2px 6px rgba(44,40,35,.09), 0 22px 48px -20px rgba(44,40,35,.34);
  --sp-primary:#4f46e5; --sp-on-primary:#ffffff; --sp-focus:#fbbf24;
  --sp-statusbar-bg:#201b15; --sp-statusbar-fg:#c9beac; --sp-statusbar-border:#3c332a;
}
/* dark */
--sp-bg:#1b1815; --sp-surface:#262019; --sp-surface-2:#2f2820; --sp-border:#3c332a;
--sp-text:#f0e9dd; --sp-text-dim:#b8ad9c; --sp-text-faint:#877c6b;
--sp-shadow:0 1px 2px rgba(0,0,0,.32), 0 12px 30px -16px rgba(0,0,0,.62);
--sp-shadow-lg:0 2px 6px rgba(0,0,0,.4), 0 26px 56px -22px rgba(0,0,0,.72);
```
Other fixed colours: positive #3f9d6d, negative #c0392b; warnings use Tailwind amber (light: border-amber-300/bg-amber-50/text-amber-800; dark: amber-700/950/200). Selection: `color-mix(in srgb, var(--primary) 26%, transparent)`.

## Season palettes (stripe gradient, keep verbatim)
```
spring: #fec5bb #fcd5ce #fae1dd #f8edeb #e8e8e4 #d8e2dc #ece4db #ffe5d9 #ffd7ba #fec89a
summer: #f7b267 #f79d65 #f4845f #f27059 #f25c54
fall:   #003049 #d62828 #f77f00 #fcbf49 #eae2b7
winter: #10002b #240046 #3c096c #5a189a #7b2cbf #9d4edd #c77dff #e0aaff
```
`--sp-season-stripe: linear-gradient(90deg, <palette>)`. Season icons: auto `event_repeat`, spring `local_florist`, summer `wb_sunny`, fall `eco`, winter `ac_unit`.

## Season tokens (themes.py TOKENS → `--sp-<name>` with `_` → `-`)
| token | spring L | spring D | summer L | summer D | fall L | fall D | winter L | winter D |
|---|---|---|---|---|---|---|---|---|
| bg | #f8edeb | #1f1b1a | #fff6ec | #1e1410 | #f7f3e1 | #001d2e | #f8f1ff | #10002b |
| surface | #fffaf8 | #29231f | #ffffff | #2a1b15 | #fffdf4 | #002a40 | #ffffff | #1a0038 |
| surface_2 | #fae1dd | #342c28 | #fde6cf | #36231b | #eae2b7 | #003049 | #efe0ff | #240046 |
| border | #fcd5ce | #4a3d38 | #f7c99a | #57331f | #d9cf9d | #1d4a63 | #e0aaff | #3c096c |
| text | #3b2a26 | #f8edeb | #3a1d12 | #fdebdc | #003049 | #eae2b7 | #10002b | #f3e6ff |
| text_dim | #6e554e | #d8c8c2 | #6f4232 | #e0bca6 | #2e5468 | #c9c29c | #3c096c | #e0aaff |
| text_faint | #8f766f | #a8958e | #94604c | #ad8b77 | #5d7684 | #8f9a92 | #6c4d8c | #a585c4 |
| primary | #b4533f | #fec5bb | #c93a33 | #f79d65 | #d62828 | #f77f00 | #5a189a | #c77dff |
| on_primary | #ffffff | #3b2a26 | #ffffff | #2a120b | #ffffff | #001d2e | #ffffff | #10002b |
| secondary | #fec89a | #ffd7ba | #f4845f | #f4845f | #f77f00 | #fcbf49 | #7b2cbf | #9d4edd |
| accent | #d8e2dc | #d8e2dc | #f7b267 | #f7b267 | #fcbf49 | #d62828 | #9d4edd | #e0aaff |
| focus | #fec89a | #fec89a | #f79d65 | #f7b267 | #fcbf49 | #fcbf49 | #c77dff | #e0aaff |
| statusbar_bg | #fec89a | #161312 | #f27059 | #140c09 | #003049 | #00131f | #240046 | #0a001c |
| statusbar_fg | #3b2a26 | #fcd5ce | #2a120b | #f7b267 | #eae2b7 | #fcbf49 | #e0aaff | #e0aaff |
| statusbar_border | #ffd7ba | #4a3d38 | #f25c54 | #f25c54 | #003049 | #003049 | #3c096c | #3c096c |

The app's tests enforce WCAG contrast on these (text ≥7, dim ≥4.5, faint ≥3, primary ≥3, on-primary ≥4.5, statusbar ≥4.5), so don't alter values.

## Fonts
- Display (`.sp-display`, wordmark + headings): `"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua","Hoefler Text",Cambria,Georgia,serif; letter-spacing:.005em; font-feature-settings:"liga" 1,"kern" 1;`
- Body: `"Roboto","-apple-system","Helvetica Neue",Helvetica,Arial,sans-serif`. Roboto + Material Icons woff2 come from NiceGUI's static dir in `../sortandpost/.venv/lib/python3.13/site-packages/nicegui/static/` (see `fonts.css` there), Apache-2.0.
- Mono: `ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono","Courier New",monospace`
- Weights 500/600/700. Wordmark 1.25rem/600; page headings 1.5–1.875rem/600.

## Title bar (app.py `_header()` ~L729–778)
Left: logo (26px tall, light/dark swap) → `sortandpost.photos` wordmark (`.sp-display` 1.25rem 600) → version label (11px, text-faint). Middle: nav links (icon + label). Right: controls. Padding ≈1rem, height ≈60px, gap 1rem.
```css
.sp-appbar { background-color:color-mix(in srgb,var(--sp-bg) 82%,transparent); color:var(--sp-text);
  border-bottom:1px solid var(--sp-border); -webkit-backdrop-filter:saturate(1.6) blur(10px); backdrop-filter:saturate(1.6) blur(10px); }
.sp-appbar::after { content:""; position:absolute; left:0; right:0; bottom:-1px; height:3px;
  background:var(--sp-season-stripe,transparent); pointer-events:none; }
.sp-logo { height:26px; width:auto; display:block; }
.sp-nav { color:var(--sp-text-dim); text-decoration:none; font-size:.875rem; padding:.2rem .55rem;
  border-radius:.4rem; transition:color .12s, background-color .12s; }
.sp-nav:hover { color:var(--sp-text); background-color:var(--sp-surface-2); }
.sp-nav-active { color:var(--sp-primary); font-weight:600; }
.sp-nav .icon { font-size:1.05rem; }
.sp-chip { font-size:.68rem; font-weight:700; letter-spacing:.04em; text-transform:uppercase;
  padding:.16rem .5rem; border-radius:999px; border:1px solid currentColor; white-space:nowrap; }
.sp-statusbar { background-color:var(--sp-statusbar-bg); color:var(--sp-statusbar-fg);
  border-top:1px solid var(--sp-statusbar-border); font-size:.72rem; padding:.25rem 1rem; }
```

## Components (app.py ~L431–598)
- `.sp-card`: bg surface; 1px border; radius .6rem; shadow `--sp-shadow`; transition box-shadow/transform .15s; hover → `--sp-shadow-lg` + translateY(-1px).
- Radii: cards .6rem, segmented .5rem, nav .4rem, swatch strip .3rem, chips 999px, buttons/inputs 8px.
- Button (login page): `padding:10px; font-weight:600; border:0; border-radius:8px; background:var(--sp-primary); color:var(--sp-on-primary)`; focus `outline:2px solid var(--sp-primary); outline-offset:1px`.
- Segmented toggle: 1px border, surface bg, radius .5rem; unselected text-dim; selected bg primary/text on-primary.
- Tint: `color-mix(in srgb, var(--sp-primary) 12%, transparent)`.
- Swatch: `padding:.5rem; border-radius:.6rem; border:2px solid var(--sp-border); background:var(--sp-surface); min-width:8.5rem`; selected border primary; strip `display:flex; height:1.1rem; border-radius:.3rem; overflow:hidden`, spans `flex:1`.
- Sticky sub-header: `top:var(--sp-appbar-h,60px)`, bg `color-mix(var(--sp-bg) 86%)`, blur(7px), bottom border.
- Breakpoints 640px, 900px. Grid: `repeat(auto-fit, minmax(min(100%,26rem),1fr))`, gap 1rem.

## Brand assets
`../sortandpost/docs/brand/`: logo-light.svg, logo-dark.svg, favicon.svg (adapts to dark), favicon.ico, favicon-32.png, apple-touch-icon.png (180), icon-192.png, icon-512.png, app-icon-1024.png, README.md (has ready-made `<head>`/`<picture>` snippets). Mascots: `../sortandpost/src/sortandpost/resources/achievements/{Tugs,Percival}.png`.

## Downloads (v3.0.2, 2026-11-16, beta)
Base: `https://github.com/matt-farah/sortandpost/releases/download/v3.0.2/`
- macOS Apple Silicon, 13+: `sortandpost-3.0.2-arm64.dmg`
- Windows x64: `sortandpost-3.0.2-setup.exe` (per-user, no admin), `sortandpost-3.0.2-win-x64.zip` (portable, no auto-update)
- Linux (glibc 2.35+): `sortandpost-3.0.2-x86_64.AppImage`, `sortandpost-3.0.2-aarch64.AppImage`
- `SHA256SUMS.txt`
Facts only, for the user to write notes around: not notarized/signed (Gatekeeper right-click→Open; SmartScreen More info→Run anyway); AppImage needs FUSE; macOS menu-bar / Windows tray app. From source: `brew install exiftool && uv sync && uv run python -m sortandpost`. Docker: `cp .env.example .env && docker compose up --build`.

## Links
Repo https://github.com/matt-farah/sortandpost · Releases …/releases · Issues …/issues · Security …/security/advisories/new · License MIT © 2026 Matt Farah.
