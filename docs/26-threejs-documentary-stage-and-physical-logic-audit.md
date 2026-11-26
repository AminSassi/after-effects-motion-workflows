# 26 — three.js documentary stage, physical-logic audit & owner taste rules (Brink's-Mat)

Lessons from building ~30 motion-graphics fills (5 s – 150 s each) for a 24-minute true-crime documentary in a white-studio, **monochrome + gold** look. Code: `projects/brinksmat-threejs-documentary/`.

## 1. Pipeline (per gap)
1. **Beat sheet** from the word-level SRT in the scene header: one visible event per phrase (ideally per word). Text is secondary to action.
2. **Old-cut review** (when rebuilding): contact sheets of the placed encode → 3 parallel reviewer subagents (sonnet) "like a demanding film owner", output `t=A-B: problem -> fix` and, for long gaps, a new beat sheet split into 5–7 sets.
3. **Build** with per-set camera spline arrays + hard `S.cut`s (never one spline across sets: the camera flies between sets).
4. **Audit to 0 errors**: `node web/render.mjs cNN audit` (text in frame / not overlapped, pops & vanishes, bones in solids, people overlap, every `S.contact`, `S.check`, `S.restOn`). Gate renders: `audit | grep -q PASS && render`.
5. **Graded stills** at every beat (post `finish()`), then a **fast preview** (every 12–25 frames) → reviewer subagent → fix → repeat.
6. **One** full render in foreground chunks (≤10 min each; a memory reaper kills long background jobs), **one** encode, tile-check the encoded file.
7. **Place**: import to the "Motion Graphics" bin, `overwriteClip`, then trim to the slot (renders are NF+1 frames) and restore the next clip's start/inPoint; walk V1 for gaps; save.

## 2. Physical logic (the owner checks this first)
- **Hands touch what they act on**: `reachIK` + `S.contact(name, hand, target, tin, tout, tol)`. If out of reach, move the actor closer or lean the spine (`Spine1.rotateX`) — never fake it.
- **Real grips**: never glue a prop to the wrist. `orientHand` so the grip axis runs through the fist, prop at `fistCentre`, fingers curled 0.95. Pistols: straight arm, knuckle line up; shotguns shouldered, left hand on the fore-end; torches lens out of the index side. Line-of-fire check reads the barrel from the gun object; nobody stands on the line.
- **Fists fold the thumb** (fingerCurl skips it) or the fist reads as a thumbs-up.
- **Fingers never twitch**: Walker freezes finger bones at t=0; no sin() trembles on IK targets.
- **No bodies in solids**: doors swing only after the actor steps out of the arc; the camera path must stay out of door arcs and heads. Coarse AABB hits on rotated doors are still real enough to fix.
- **Landings** use `land()` (bounces up only) + `S.restOn`; never `outBack` on a drop.
- **Seated pose**: `UpLeg.rotateX(+1.5)`, `Leg.rotateX(-1.5)`, root y −0.42, chair parts `noSolid`.
- **Hoods** are big loose cloth sacks (canvas weave, drawstring): nose/lips/hair must not poke through — check a close still.
- **Something visibly causes every motion** (a hand on the gavel, a crucible stand that tilts, officers who push doors).

## 3. Framing & text
- Labels: pinned 1 m in front of the camera (`camera.localToWorld`), top y≈0.58 / bottom y≈−0.74 NDC. `dynLabel` keeps a fixed width and shrinks long text: scale `k` with length (`clamp(0.07*len/20, 0.07, 0.098)`), compensate when the fov zooms.
- Text never covers faces or names; a card's printed name replaces a duplicate caption.
- The acting hand must face the camera: an actor whose back is to the camera hides the action — move the actor, not just the camera.
- No empty frames between beats; hold the camera on the subject until the next event starts.
- `roundedBox` bevel adds `0.3·r` beyond `h/2` — decals on top must sit above it. Props on tables: camera near ≥ 0.03–0.1, polygonOffset on papers (z-fight flicker).
- `makeGoldBar` is long: rows need `rotation.y = π/2` or wider spacing, or 11 bars read as one long bar.

## 4. Taste rules (owner)
- Alive camera that follows events; no static holds > 2 s; no pops; match cuts in/out of AI shots.
- Monochrome except gold. No slam words, stamps, flat infographics or slab chapter cards.
- Every photo/print gets a push-in → hover → pull-back.
- **Real photos where they exist** — search the owner's asset folder first. Never present TV-drama or interview frames as the real people/places (use silhouettes + name plates instead).
- Variety: long gaps are split into distinct sets (room, wall, workshop, court, road, map…) with props acting out the VO: cuffs close, a key presses into wax, a crate opens empty, a stamped bar melts, a roof lifts off a house on a real aerial photo, a magnifier slides over a serial.
- Tasteful for violent beats: a car brakes + hazard lights + light dims; a window goes dark.

## 5. Ops
- Renderer skips existing frames — delete `f_NNNNN.png` before re-rendering a range.
- Python fix scripts with exact-string asserts beat bash quoting; never an inline `//` comment before code on the same line.
- Encodes of 80–105 s exceed the 10-min foreground limit; background jobs can be reaped under memory pressure — run one heavy job at a time, Premiere closed.
- Secrets (API tokens) live outside the served `web/` folder and are never committed.
