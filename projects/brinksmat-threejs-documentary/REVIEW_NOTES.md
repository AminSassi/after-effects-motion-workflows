# Brink's-Mat — owner review notes (started 2026-11-23)

Workflow: owner gives notes one by one. GENERAL notes apply to every gap and are re-checked
when each gap is corrected. GAP notes apply to that gap only. Correct gap by gap, in timeline order;
each gap: apply its notes + all general notes -> audit (text, contacts, bodies-in-solids) -> render ->
frame-by-frame QA of the encoded file -> place on V1 -> tick it off below.

## General notes (apply to all gaps)
- G1 (2026-11-23) Physical logic: hands must really touch what they act on, no bodies inside
  walls/doors/props, carried props held with both hands. Enforced by audit (S.contact / S.check / auto solids).
- G2 (note 1) No leaf shadows (remove leaf gobos from post.py grade for every gap).
- G3 (note 1) No animation errors / nothing disappearing: elements never pop out or vanish without an exit
  animation, no flicker. Add an audit for visibility pops.
- G4 (note 1) Use the owner's repo (after-effects-motion-workflows, docs 13 + 25): real FLAGS next to every
  country/place (Wikimedia, with licence), Iconify icons/objects, portraits — "more items appear".
- G5 (note 1) Better camera moves (repo doc 11 + doc 25 rule 1): stop-to-stop moves, one motivated move
  per shot, squeezed ease (slow settle, fast middle), no wobble / random swoops.
- G6 (note 1) Nothing may cover text: icons/sprites/planes are no longer exempt from the overlap audit.
- G7 (note 1) Maps must be clear and detailed (readable places, proper geography detail, not vague).

- G8 (note: Gap 04) The camera must stay ALIVE and FOLLOW the event: track the pointer, the text being typed/written, threads drawing,
  pop-ins — slow orbit/drift on every shot, blended stop-to-stop moves, no static frames. An event on EVERY word/phrase.
- G9 Props that point/touch (pointers, guns, hands) must never pass through other objects; flipping/moving objects need clearance
  (audit: rod-vs-object check, line-of-fire check).

## Gap-specific notes
- Gap 01 (note 1): map + details + leaves disliked (animation errors, things disappearing, map unclear);
  needs flags, more items, better camera. Plane landing at Heathrow overlaps the "BRINK'S-MAT / UNIT 7"
  label — fix. (Logo intro over the map shares the same map/leaves issue.)

## Tooling added for the general notes (apply when each gap is redone)
- post.py: leaves removed for all future encodes (G2); KEEP_FLAGS=1 keeps flag red/blue (G4).
- audit: pop-in / vanish check (G3), S.keepClear(name,obj) so labels never cover planes/pins/props (G6), S.cut(t) for deliberate cuts.
- Stage.label / screenLabel accept icon (flag chip). Flags in web/assets/flags (Commons, licence json). OSM Heathrow in web/assets/geo/osm (1983 filter: no T4/T5, no M25).
- Camera: stop-to-stop pose moves with squeezed ease + log-distance zoom (see c02.js poseAt) — reuse for G5.

## Pending from the physics pass
- C06v7 placed. G12v2 encoded (with leaves — re-encode via new post.py when Gap 12 comes up), not placed. G14v2 frames rendered, encode killed by memory reaper —
  re-encode in foreground with Premiere closed, then place all three.

## Progress
| Gap | Time | Notes applied | Placed |
|---|---|---|---|
| Gap 01 | 0:15 | note 1 + G1-G7 (rebuilt v3) | placed 2026-11-23 (G01v3) |
| Chunk 06 | 1:15 | G1, G2 + note 2 (door insert, grey door) | placed 2026-11-23 (C06v7) |
| Gap 03 | 1:45 | owner: fine | — |
| Hole A (owner cut) | 3:01.72-3:15.68 | new scene gA (Tony greets, jacket, stairs, rota, Scouse to radio room) | placed 2026-11-24 (GA2) |
| Hole B | 3:32.44-3:37.52 | gB: masked men storm guard room, shotguns, hands up; 'how they got in — no one knows' | placed (GB3: real shotgun grips, fist on stock wrist, left hand on fore-end) |
| Hole C | 8:28.28-8:30.00 | gC: Robin at the dial, revolver at his head | placed (GC) |
| Hole D | 9:50.92-9:56.08 | gD: locked handle wrenched, empty holdall dropped, torches search | placed (GD2: re-rendered with real torch grips + frozen fingers) |
| Hole E | 10:00.00-10:06.92 | gE: locked safes, beams settle on boxes on the pallet (no invented count) | placed (GE3: real torch grips + frozen fingers) |
| Hole F | 12:50.64-12:57.52 | gF: overhead name discs, Scouse calls each, ticks, ALL SAFE | placed (GF2: frozen fingers) |
| Gap 04 | 4:00 | G1-G9 + note (pointer through cards, camera alive, follow typing) — rebuilt v2 | placed 2026-11-24 (G04v2) |
| Gap 05 | 5:30 | full rebuild (case file + inside the hood), 2 rounds of parallel subagent QA | placed 2026-11-24 (G05v2) |
| Gap 06 | 6:45 | c28 rebuilt: Scouse/Robin walk in, real Scouse photo card, hands on dials, keys carried in hand + inserted, door swing clear of camera, Scouse turns gate key, hollow safes open to gold + cash | placed (G06v2) |
| Gap 07 | 7:45 | c32 reworked: camera per phrase, real Scouse photo, keys hang on a hook beside the card (not over text), screen-pinned labels | placed (G07v2) |
| Gap 08 + hole C | 8:28.28-8:45 | full rebuild g8b (corridor match cut, X-ray safes, gun beat, darkness, code never locks) + 2 rounds subagent QA | placed 2026-11-24 (G08v3) |
| Gap 09 | 9:15 | c38 rebuilt: Robin tied to chair, revolver real grip aimed at head (audited), collar/shoulder contacts, fist stops short, cloth-sack hoods, guards hands tied, crane through slab, MURDER card crossed + falls | placed (G09v2) |
| Gap 10 | 10:15 | rebuild: real stamped JM ingots in grey boxes, stamp macro, papers grid, lock-on brackets, X-ray cash, £3M counter; 2 rounds subagent QA, audit 0 errors | placed 2026-11-24 (G10v2) |
| Gap 11 | 10:45 | full rebuild: one bar -> 3 tonnes -> £26M (scale macro, 6,800-bar field, value counters, 2026->1983, reconstruction size note, pallet truck); 2 rounds subagent QA, audit 0 errors | placed 2026-11-25 (G11v3: plural fix, low bar drop, counter synced to bars) |
| Gap 12 | 12:30 | van kept (owner: fine); men rebuilt: hooded guards seated + tied, robber turns back, salute, tinsel on "merry Christmas", engine rings, heads turn; subagent QA, audit 0 errors | placed 2026-11-25 (G12v3) |
| Gap 13 | 13:15-17:30 | alive pass on all 5 parts (5 parallel reviewers + per-part re-review), audit 0 errors | placed 2026-11-25 (G13v2p1, v3p2, v2p3-p5) |
| Gap 14 | 17:30-20:00 | alive pass: tracked walk-in, tripod lands, key in hand, seated guard bag/cuffs/tape, Tony's button press/corner/reach; audit 0 errors | placed 2026-11-25 (G14v2p1, G14v2p2) |
| Gap 15 | c81 rebuilt: 6 sets — interrogation (pad/face/?), suspect cork wall + gold thread, arrest cuffs + confession, wax key imprint + Unit 7 plan, gang plinths + cages, Old Bailey judge holds gavel + Black card flips to NEW IDENTITY, gold trail (empty crate), stamped JM bar melts | placed (G15v2) |
| Gap 16 | c89 rebuilt: foundry pour into sliding mould + £13M stack, FULL CIRCLE ring JM->Unit 7->furnace, Bath raid (officer opens shed, furnace glows), real Palmer holiday photo, Kent night + Fordham dossier + binocular POV | placed (G16v2) |
| Gap 17 | c92 rebuilt: court (real 1985 mugshot, VAT scale, 14 tally), house on real Kent aerial with 11 bars, AE24 note macro, raids, release road 1994/1996/2019, Palmer acquitted / Tenerife / Essex window, money map + Relton, 11 bars vs 3-ton grid, outro | placed (G17v2) |

## Lessons (Gaps 06/07/09 round)
- Renders are NF+1 frames: after overwriteClip, trim the new clip to the exact slot end and restore the next clip's start/inPoint (the AI clip lost 1 frame at 7:15 before this was caught and restored).
- fingerCurl does not fold the thumb: a fist needs Thumb1-3 rotateZ(+1.25)/rotateX(0.5) (right hand) or it reads as a thumbs-up.
- Gate render commands on the audit: `audit | grep -q PASS && render`, never `audit | head && render`.
- A person facing their target with the camera behind them hides every action: place actors so the camera sees their acting hand.
- Sack hoods must be large enough that nose/lips/hair never poke through; check a close still.
- Door swing arcs must stay clear of the camera path and of the actors (step aside before the hinge moves).

- dynLabel keeps fixed sprite width and shrinks the font: auto-scale k with text length (k = clamp(0.07*len/20, 0.07, 0.098)), keep y <= 0.58 so tall pills are not cut; compensate size when the camera fov zooms.
- roundedBox adds bevel (r*0.3) beyond h/2: decals on top must sit at h/2 + 0.3r + epsilon.
- One camera spline per set: a key in another set inside the same array makes the camera fly across sets between cuts.
- makeGoldBar is longer than ~0.15 m: rows need rotation.y = PI/2 or wider spacing, else 11 bars read as one long bar.
- Asset folder: TONY_WHITE / BRIAN_READER / MICHAEL_RELTON / OLD_BAILEY images look like interview or drama frames — never present them as the real men/place; silhouettes + name plates instead.
