# Brink's-Mat — three.js documentary motion pipeline

Motion-graphics fills for a 24:08 true-crime documentary (Verion Story), rendered headless with three.js + puppeteer and placed on V1 of a Premiere sequence (1920x1080 @ 25 fps) between AI clips.
Rules, lessons and owner notes: **[docs/26](../../docs/26-threejs-documentary-stage-and-physical-logic-audit.md)** and `REVIEW_NOTES.md` (gap-by-gap fix log).

## Layout
- `web/lib/stage.js` — Stage (VSM shadows, RoomEnvironment, GTAO, 2x supersample, overlay scene for labels), `kf`/monotone `spline`/`popScale`/`land`, `Walker` (Mixamo GLB, root motion stripped, finger bones frozen), audit hooks `S.contact`, `S.check`, `S.restOn`, `S.cut`.
- `web/lib/kit.js` — printPlane (torn photo prints), screenLabel/dynLabel, safe/gold bar/banknotes/key, buildMap, `armChain`/`reachIK`/`fingerCurl`, real grips `handFrame`/`orientHand`/`fistCentre`, `loadPortraits`/`drawPortrait`.
- `web/lib/vaultset.js` — shared vault set + `holdTorch` with a real grip.
- `web/scenes/cNN.js`, `gX.js` — one file per gap; header comment = VO beat sheet (seconds from gap start).
- `web/render.mjs` — `node web/render.mjs <scene> audit | preview N | still a,b | full s e` (skips existing frames: delete them before a partial re-render).
- `scripts/post.py` — mono grade keeping gold, VO slice (`T0=<sec>` env), outputs `<name>.mp4` + `<name>_V.mp4`; `scripts/sheets.py` contact sheets; `scripts/qa_frames.py`; `scripts/torn_print.py`.
- `web/tools/sketchfab.py` (CC-BY/CC0 only, token read from `../../.secrets/`, never committed), `web/tools/fbx_merge.py` (Mixamo FBX → GLB via headless Blender), `web/fetch_assets.py` (Poly Haven CC0).

## Not included
`web/assets/` (characters, Sketchfab models, press photos, fonts), `node_modules/`, renders, encodes and `.secrets/`. Press photos are third-party; keep credits and never present drama/interview frames as the real people.
