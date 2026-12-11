# 27 — Silk Road documentary: real-footage TV breaks, the "alive 3D" rule, and the three.js dossier pipeline

Lessons from building the motion-graphics (MG) for a 17-minute true-crime documentary about Ross Ulbricht / the Silk Road (three parts, 48 MG chunks, 4 real-footage breaks). Code: `projects/silkroad-threejs-documentary/`.

## 1. Owner notes from this video (apply to every future video)
1. **Real footage is welcome — make room for it.** If real, worthwhile footage of the actual event exists (news report, interview, speech), put it in the video for roughly 30–60 s or less. You are free to **split the voiceover and move it later** to open a gap for the footage. Clients always want the video longer than the VO, so worthwhile footage is a plus, not padding.
2. **Show footage inside a 3D scene**, never as a flat cut: it plays on a TV in the set, the camera pushes in until the screen fills the frame, then pulls back out.
3. **"Don't make it boring."** The camera moving over photos and text is not enough. Every chunk needs a **3D build that does something**: drawers open, dominoes fall, a shredder eats the file, bars drop, a dial swings, coins pour, a candle goes out and relights. Pictures and text are the garnish, not the dish.
4. Parts the owner liked are frozen: once a part is approved, don't change it unless asked.

## 2. Pipeline (per 15 s chunk)
- The VO is cut into whole 15.0 s chunks. Each chunk is either MG (a full 15.0 s render, 450 frames) or an empty AI gap that the director fills later. See doc 25 / `TIMELINE_15S_WHOLE_CHUNKS_MAP` in the project.
- `python words.py N` prints the chunk's word timings, and the scene header keeps them. Every key word gets a visible event within about 0.3 s.
- Scenes are deterministic three.js pages (`__seek(t)`). `sheet.sh scene "t1,t2,…" port` makes a still sheet. Check it, fix, and re-check before any render.
- `queue.sh port scenes…` renders with GPU and 6-subframe motion blur, checks the frame count is exactly 450 (3 tries), then copies to `chunk_NN_MMmSSs-MMmSSs_name.mp4`. `qa.sh NN` gives the frame count, duration and a tiled contact sheet of the encoded file.
- Look: a warm tungsten dossier desk, paper strips in serif and mono type, b/w prints, brass and steel. No slam words, stamps or subtitles on MG. No invented quotes. Use a silhouette when no verified photo exists.

## 3. Real-footage TV (`web/lib/tv.js`)
- Cut the clip with ffmpeg to 1280×720 at 30 fps, as a `.mp4` with audio **plus** a JPEG frame folder (`assets/footage/<name>/f%04d.jpg`). Select windows with `-ss/-to` and concat. Transcribe with faster-whisper (small.en, CUDA) to choose the windows on clean sentence boundaries.
- `footageTV({name, frames, source, lead=1.0, tail=0.8, side, staticUntil})` builds:
  - a wood-cased CRT with knobs, an antenna and a curved screen (CanvasTexture with scanlines and vignette)
  - a dark glass overlay, plus a power-on line expand and power-off collapse
  - a spill light tinted by the frame's average colour
  - a source label strip, a remote and a cable
  - dust **behind** the TV, never over the screen
- `render.mjs` gained an async `window.__prep(t)` hook, so each frame's JPEG is loaded before `__seek(t)`. Backward compatible.
- `staticUntil` covers unusable opening frames (an unrelated lower third, a white fade) with TV static.
- The render is **video-only**: the original clip's audio goes on its own audio track, starting `lead` (1.0 s) after the TV render starts. Scene length = lead + frames/30 + tail.
- Where to break: after a full sentence that the footage answers ("…there is no parole." → the CBS sentencing report; "The crowd erupted." → the convention crowd). For a break inside a chunk, split both the MG render and the VO at the same frame-aligned time.
- Record every break (VO cut time, timeline-in time, length) in an edit-plan JSON. The Premiere script reads it.
- Fair use: news and stream footage is third-party. Keep each clip short, keep it inside the commentary, and flag it to the owner.

## 4. Alive-3D kit (`web/lib/kit3.js`)
- `cabinet({cols,rows})`: drawers open and relabel (`open(k)`, `setLabel(text,{color})`, `fill(n)`). Used for the 7 counts; the empty 8th drawer stands for the charge that was never filed.
- `splitFlap(n)`: an airport-board counter; `set(str, t)` flips only the cells that changed. Use it for money, months and dates. Mount it on a wall or beside the prop, never in front of name plates.
- `domino(text)`: a tile that falls sideways around its bottom corner. With a gap `g` between tiles of height `h`, they touch at `asin(g/h)`, so cap the lean there or the tiles pass through each other.
- `shredder({text})`: a sheet clipped by a plane. It needs `renderer.localClippingEnabled = true`.
- `crowd(n,{signs})`: silhouettes holding signs.
  - Sign text auto-fits the canvas.
  - `wave(t,k)` pumps the arms around the raised pose, and the signs counter-rotate to stay upright.
  - When the crowd faces away from the camera, add a back-facing copy of each sign (FrontSide), or the text reads mirrored.
- `cell()`: concrete walls, a barred window and a bunk. Light it with a moving SpotLight through the window and draw chalk tally marks on the back wall.
- `signature(points)`: ink tube with a draw range. The pen is placed in world space with `localToWorld` of the curve point; don't parent it to a sheet lying flat.
- `courthouse({name})`: `doors(k)`, where 1 = open with a lit doorway and 0 = closed. Fit the name sign to the text length.

## 5. Gotchas found this time
- `tungsten({power: 0})` can **never** turn on: `setPower(k)` multiplies the creation power. Create the light with its real power and drive `setPower(0…1)`.
- An InstancedMesh whose instances all start at the origin gets frustum-culled once they move. Set `frustumCulled = false`.
- A white document under a 300 W lamp blows out. Drop the lamp to about 150, or darken the paper base.
- A glow plane that meets the desk shows a hard edge. Use a radial-gradient CanvasTexture with additive blending, kept above the desk.
- Labels attached to standees vanish behind split-flap boards. Hang name plates above cages and frames, upright.
- Photo crops: check the crop on a quick composite before building. A centred crop of a wide stage shot can cut the face in half.
- A photo that lies face-down and flips up ("the dead man is alive") needs the back label rotated by `(0, π, π)`, or it reads upside down.

## 6. Premiere placement
- **The owner wants ONE main sequence for the whole film**, never one sequence per part. (The earlier one-per-part setup was rejected.) MG clips go at `(N − first) × 15 s`; AI gaps stay truly empty; the VO is trimmed to the part's range.
- With footage breaks, place everything from the edit-plan JSON:
  - VO segments on A1
  - TV renders on V1
  - footage audio on A2
  - split MG halves using in/out points
- The MCP Bridge panel must be open in Premiere (Window > Extensions > MCP Bridge). The bridge only connects while that panel is open.

## 7. Correction round: what the owner rejected and the fix
- **Footage "in front of" the TV.** The fix: the screen is recessed behind a 4-piece bezel with a dark inner tunnel. The camera eases in until the screen fills the frame exactly (`dFill = (SH·1.04/2)/tan(fov/2) + screenZ`), holds with tiny drift, then pulls back at the end. The viewer must see the footage *inside* the set, then be inside it.
- **VO cut mid-word.** Every break now has a video cut `c_v` and a VO cut `c_vo` (with `c_vo ≥ c_v`), and `c_vo` must fall inside a silent gap of the word-level SRT. A script checks this; never place a cut by eye. When the gap straddles a chunk boundary, cut the video exactly on the boundary and let the VO tail (silence) run into the TV render's 1 s lead-in. `gen_main_plan.py` builds the whole film from that list (VO segments on A1, MG pieces and TV renders on V1, footage audio on A2, AI gaps listed with their exact MAIN positions). `scripts/rebuild_main.jsx` backs up the sequence, wipes it and places everything, setting `inPoint`/`end` with Time objects for frame accuracy and calling `refreshMedia` on re-rendered files.
- **"The box sucks / so basic."** Plain cubes, glass boxes and flat cards are out. `web/lib/kit4.js` adds detailed props:
  - an escrow machine with a hinged lid, slot, sliding bolt and lamp
  - a parcel with hinged flaps, tape and a label, plus a vacuum pouch
  - a curbside mailbox with a flag
  - extruded star rows and a mail chute
  - a desk spike file
  - jigsaw pieces that lock together
  - a server rack with blinking 1U units, plus an external drive with a live progress ring
  - a leather case book with riffling pages and a hidden cut-out (badge inside)
  - jointed paper puppets on a marionette bar
  - a cut-out-letter ransom note
  - a bank-teller window with a sliding tray
  - a wall safe behind a hinged picture
  - a numbered locker wall, a duffel and a card reader
  - a theatre stage (curtains, chasing-bulb marquee, trapdoor), plaster busts, a curved domino mask, and an auction lectern with a gavel
- **Agencies that "never circled together"** (`web/lib/agency_rooms.js`): cut-away miniature offices in an arc around the Silk Road laptop. Walls rise, a pendant lamp turns on per room, and each room runs its own red thread (drawRange). Clocks spin and windows cycle day and night. Shutters roll down and padlock for "rarely shared". Two consecutive chunks share the module and a camera key (`CAM.chiEnd`), so the cut matches.
- **Objects must never vanish or pop.** When a beat says "few took him seriously", the card goes somewhere visible (skewered on a spike file) instead of sliding under a folder.
- **Chain-reaction finale.** A coin runs down the "theft" ramp, tips a seesaw, knocks the "hitman" standee onto a camera's shutter, the flash fires, a polaroid ejects and develops, lands on a pressure plate, and a string lifts the cage door so the mask flies out. Physical cause and effect reads far better than a row of domino cards.
- Process: fix only what is flagged inside a scene, but always re-render the whole 15 s chunk. Rebuild from scratch the chunks the owner calls bad.
