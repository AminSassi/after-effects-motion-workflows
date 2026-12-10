# Silk Road — three.js documentary motion graphics

Motion-graphics for a 17:18 true-crime documentary (Verion channel), split into three parts. Full write-up and lessons: `docs/27-silkroad-real-footage-tv-and-alive-3d-rule.md`.

**Media is not included** (footage, photos, fonts, VO, renders). The scenes load them from the project folder (`P("01_characters/…")`, `/assets/footage/…`, `/fonts/…`).

## Layout
- `web/lib/`
  - `mg.js`: stage, easing, rig, post-processing
  - `paper.js`: paper and print helpers
  - `kit2.js`: desk set, laptop, folders, standees
  - `kit3.js`: alive-3D kit (cabinet, split-flap, domino, shredder, crowd, cell, signature, courthouse)
  - `tv.js`: real-footage TV
  - `agency_map.js`, `net.js`
- `web/scenes/cNN_*`: one page per 15 s chunk (offset = (N−1)×15 s into the VO).
- `web/scenes/f1…f4_tv_*`: real-footage TV breaks.
- `web/render.mjs`: headless Chrome frame capture → ffmpeg. Use `--gpu --mb N --port P`; it supports the async `__prep` hook.
- `web/words.py N`: word timings for chunk N.
- `scripts/`
  - `sheet.sh`: still sheets
  - `queue.sh`: batch render with the 450-frame check
  - `qa.sh`: contact sheet of the encoded file
  - `render_footage.sh`: renders the TV scenes
  - `assemble_part1.sh`: flat preview
- `part3_edit_plan.json`: exact Premiere placements for Part 3. Each entry has track, file, source in/out and timeline time. It covers the VO split around the 4 footage breaks.

## Status (2026-12-11)
- **Part 1:** 17 MG chunks, on Premiere "SilkRoad Part 1 - MG".
- **Part 2:** 14 MG chunks.
- **Part 3:** 17 MG chunks + 4 real-footage TV breaks. It runs 7:50 against 5:48 of VO.
