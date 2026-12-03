# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Source for the sortandpost.photos website.

## Current state

The repository is a fresh scaffold: it contains only `README.md` and a `.gitignore`. There is no site code, build configuration, or tests yet.

The `.gitignore` is GitHub's Jekyll template (`_site/`, `.sass-cache/`, `.jekyll-cache/`, `.jekyll-metadata`, `.bundle/`, `vendor/`), matching the decided stack: Jekyll 4.4.1 deployed to GitHub Pages via Actions. Update this file with real build/serve commands once they exist.

## Build plan

The initial site build is specified in `PLAN.md` (stack, theming approach, page structure, deploy, and an appendix of colour/font/title-bar values copied from the app). Read it before building.

**Never write website copy.** The user writes all text. Leave `[[TODO: …]]` placeholders in every prose slot; only structural labels (nav names, site name, OS/file names, version) are allowed.
