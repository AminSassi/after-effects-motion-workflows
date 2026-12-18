# Blender prop kit (from the Kevin Mitnick film)

Procedural 3D props and scene helpers for Blender 5.1 (EEVEE). Every object is built from Python, so the whole kit is about 4 MB and there are no heavy model files. Most props were modelled from real reference photos (ledger rule M-047).

![all props](previews/all_props.png)

## Use it in a scene

```python
import os
KD = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/') + '/'   # your scene folder (stills/ and frames/ go here)
KITDIR = 'C:/path/to/blender-prop-kit'                                      # or set the env var PROPKIT
exec(open(KITDIR + '/kit.py', encoding='utf-8').read())
exec(open(KITDIR + '/props2.py', encoding='utf-8').read())

table(-12, 12, -8, 8)
desk((0, 0, 0), 0, 1.6, .8, .75); monitor((0, .1, .78), 0, .55)
camera([(0, (0, -5, 2), (0, 0, .8))], 30, 4)
finish()
```

Render a draft still (frame 0) or the full 450-frame animation:

```
blender -b --factory-startup -P scene.py -- still 0
blender -b --factory-startup -P scene.py -- anim
```

Stills go to `KD/stills/` (or `KD/$ST/`), frames to `KD/frames/`. A full working example is in [example/scene.py](example/scene.py). It is the scene that rendered the preview above.

## Props

| Prop | Call | Returns |
|---|---|---|
| Beige CRT monitor | `monitor(loc, rz, s, screen_mat, par)` | root |
| Keyboard | `keyboard(loc, rz, s, par)` | root |
| Office desk | `desk(loc, rz, w, d, h, par, m)` | root |
| Desk lamp (with light) | `lampdesk(loc, energy, par, ts)` | root |
| Desk phone (push-button) | `deskphone(loc, rz, s, m, par)` | (base, handset) |
| MicroTAC flip phone | `microtac(loc, rz, s, par, flip, led)` | tuple, use `[0]` |
| Payphone (WE 1C2) | `payphone(loc, rz, s)` | (root, handset, sign mat) |
| Gavel | `gavel(loc, rz, s, par)` | pivot |
| Suitcase | `suitcase(par, loc, s)` | root |
| Brass padlock (cutaway) | `padlock2(loc, rz, s, par)` | dict, `['e']` = root |
| Brass key | `brasskey(loc, rz, s, par)` | root |
| Bolt cutter | `boltcutter(loc, rz, s, par)` | root |
| Rubber stamp | `rubberstamp(loc, rz, s, par)` | root |
| Daypack | `daypack(loc, rz, s, par)` | root |
| Swivel office chair | `swivelchair(loc, rz, s, par, fab)` | (root, top) |
| GM New Look transit bus | `nlbus(loc, rz, s, sign, par, lit)` | (root, doorA, doorB, light) |
| Computer rack (lamps and switches) | `rack(loc, rz, h, w, tex)` (uses your photo front if `tex/d2l.jpg` / `d2r.jpg` exist) | root |
| US map (paper states) | `usmap(w, loc, par, th)` | (root, at(lon, lat), {state: obj}) |
| Table / cork wall | `table(x0, x1, y0, y1)`, `corkwall(y, x0, x1, z1)` | object |

## Helpers (kit.py)

- **Shapes and materials:** `box`, `cyl`, `sph`, `torus`, `cone`, `mesh`, `wire`, `sheet`, `mat`, `glow`, `T(texture)`.
- **Text:** `txt`, `stand_txt(s, size, mat, loc, rz)`, which returns a popup pivot.
- **Animation:**
  - `key`, `hide(obj, [(t, bool)])`, which also applies to children.
  - `popup`, `grow`, `out`, `rings`, `flash`, `emcol`.
- **Lights and camera:** `spot`, `pt`, `camera([(t, pos, target)], lens, fstop, lamp, fill=)`.
- **Render:** `finish()`, which sets up the render and writes the stills or frames.
- **Other files:**
  - `sfxkit.py`: procedural sound effects (thud, tick, whoosh, ring, paper…). Use it as `SEED=N; exec(open(sfxkit).read()); ... save()`.
  - `physcheck.py`: contact and camera-clearance checker.
  - `texkit.py`: PIL texture helpers.

## Rules learned the hard way

- **`grow()` sets scale.** Never grow an object you scaled; put it under an unscaled empty and grow that (M-052). The kit prints `GROW-SCALE WARNING` when it happens.
- **Keep popup and hide keys apart.** Put `hide` keys on the popup pivot's parent, not on the pivot itself, or the two fight at frame 0.
- **Scale props to the furniture.** For example, a desk phone is about 0.4–0.8 on a 1.2 m desk.

## Not included

These belong to the Mitnick film only:
- real people's photos (`people/`),
- 3D character models (`characters/`),
- the episode's evidence-board image,
- photo textures downloaded from the internet. This repo is public, so only generated textures are shipped.

The cork wall uses a plain generated cork texture. Put your own files in `people/` or `characters/` if a scene needs them.

Map data: Natural Earth (public domain).
