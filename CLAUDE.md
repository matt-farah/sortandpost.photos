# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Source for the sortandpost.photos website: the marketing/download site for the sortandpost app (`../sortandpost`). Jekyll 4.4.1, deployed to GitHub Pages by `.github/workflows/pages.yml` on push to `main`. `PLAN.md` records the original build plan and the reference values copied from the app.

## Rules

- **Never write website copy.** The user writes all text. Leave `[[TODO: …]]` placeholders (wrapped in `<span class="todo">`, which draws a dashed outline) in every prose slot, including alt text. Only structural labels (nav names, site name, OS/file names, version, button/section labels) are allowed. `grep -rn "TODO:" --include=*.html --include=*.md --include=*.yml . | grep -v _site` lists what's left.
- **`_data/themes.yml` mirrors the app's `themes.py`; never hand-edit it.** Regenerate with `python3 tools/sync_themes.py` (reads `../sortandpost/src/sortandpost/themes.py`). The app's tests enforce WCAG contrast on those values.
- Port app CSS rather than reinventing it: the `--sp-*` token names match the app (`--q-primary` → `--sp-primary`, `body.body--dark` → `html[data-theme=dark]`).

## Commands

Ruby 3.4.1 (`.ruby-version`, via chruby).

```sh
bundle install
bundle exec jekyll serve --livereload      # http://localhost:4000
JEKYLL_ENV=production bundle exec jekyll build
python3 tools/sync_themes.py               # after the app's themes.py changes
```

## How it fits together

- **Theming:** `assets/css/main.scss` loops over `site.data.themes` to emit `html[data-season=…][data-theme=…]` token blocks. The inline boot script in `_includes/head.html` reads `localStorage` `sp-theme` (light|dark|system) and `sp-season` (auto|spring|summer|fall|winter) and sets those attributes before first paint. Without JS, `_includes/build-season.html` stamps the build-time season and a `prefers-color-scheme` media query handles dark mode. `assets/js/site.js` drives the title-bar toggles, the footer season label and the Download page's OS pick.
- **App version and downloads:** `_data/app.yml`. Bump `version`/`released` after each app release and every download link follows (`releases/download/v<version>/<file>`, with `VERSION` in file names replaced). Set `sponsors:` to enable the Donate button.
- **Nav:** `_data/app.yml` `nav`. Under 640px it folds into a `<details>` menu.
- **Screenshots:** `assets/img/screens/<name>-{800,1600}.webp`, resized from `../sortandpost/docs/*.png` with `magick … -resize 1600x` + `cwebp -q 82`.
- **Fonts:** Roboto (variable, latin + latin-ext) and Material Icons woff2 from NiceGUI's static dir (Apache-2.0). Headings use the system serif stack (`--sp-display`).

## Blog posts

`_posts/YYYY-MM-DD-slug.md` → `/blog/YYYY/slug/`. Layout `post` is applied by default.

```yaml
---
title: Post title
description: Optional summary for cards and meta tags (otherwise the excerpt is used)
tags: [release]
---
```
