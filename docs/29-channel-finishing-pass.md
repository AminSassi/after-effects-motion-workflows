# 29 · Channel finishing pass: captions, logo watermark, subscribe

> **2026-12-18 client rule: NO disclaimer, ever.** The video starts directly on chunk 1 at 0:00. Nothing is shifted. The disclaimer images were removed from the Assets folder.

Do this LAST, after the edit is locked, on every long documentary. One method for every channel; only the asset files change.
The master spec came from the FTX edit (INSOLVENT_VIDEO_TEMPLATE.md in the client Assets folder).

| Step | Track | Timing | Settings |
|---|---|---|---|
| Background music | music track | 0.00 → | Starts with the VO at 0:00. |
| Channel logo PNG | V3 | 0.00 → end | Opacity 17, Position (0.953125, 0.085185) = top-right, scale so the visible logo is ≈178 px wide |
| Subscribe animation (green screen, ~7.7 s, has sound) | V2 + its audio on A2 | on each VO "subscribe" line; the last one must end at the sequence end | Ultra Key with **Key Color set to the sampled green** (Verion/Insolvent files: RGB 10,254,0), Position (0.50625, 0.44074) |

## Asset sets (client Assets folder)
| Channel | Logo (scale) | Subscribe |
|---|---|---|
| INSOLVENT | Untitled - July 07, 2026 at 17.16.28.png (24) | INSOLVENT SUB.mp4 |
| VERION STORY | **red logo** `Verion_Subscribe_Glass/verion_logo_red.png` (40) | **red** `Verion_Subscribe_Glass/Verion_Subscribe_Glass_GreenScreen_RedLogo.mp4` (8.4 s, no audio: use `sub_audio.wav` on A3; Key Color RGB 0,178,61; Position default 0.5,0.5) |

**Verion's old white logo (`logo.png`, `Verion NEWSUB.mp4`, any white-circle badge) is retired since 2026-12-19. Never use it, including inside 3D scenes or motion graphics (textures, end badges).**

Which channel? Check the video's YOUTUBE_PUBLISH_PACK / metadata (SilkRoad = VERION).

## Gotchas (learned on SilkRoad, 2026-12-12)
- Ultra Key added through QE keeps its default key colour and does NOT key; set property "Key Color" with `setColorValue(255, r, g, b, 1)` and check with a frame export.
- Shifting 1000+ clips by ExtendScript outlasts the bridge timeout. Premiere keeps working: re-query until the counts settle. Move clips right in DESCENDING start order (left: ascending).
- `sequence.clone()` makes the clone active: re-select the original by `sequenceID`.
- Moving a VO clip between tracks can leave a source out-point on the project item, so later pieces play the wrong words. Clear the item's in/out (`clearInPoint/clearOutPoint`), then verify by exporting the narrator track and transcribing it against the script.
