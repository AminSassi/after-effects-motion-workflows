# 29 · Channel finishing pass: disclaimer, logo watermark, subscribe

Do this LAST, after the edit is locked, on every long documentary. One method for every channel; only the asset files change.
The master spec came from the FTX edit (INSOLVENT_VIDEO_TEMPLATE.md in the client Assets folder).

| Step | Track | Timing | Settings |
|---|---|---|---|
| Disclaimer still (1376×768) | V1 | 0.00 → 3.20 s | Scale 140, centred |
| Shift EVERYTHING else +3.20 s | all tracks | — | captions, VO, beds, sfx, AI clip audio too |
| **Background music starts at 0.00 under the disclaimer (owner rule, always)** | music track | 0.00 → first music clip's old end | After the shift, slide ONLY the first music clip back to 0 with in-point 0 and keep its end; later music segments stay put so the sync with the VO and footage holds. Check: export 0–8 s and confirm the music is audible under 0–3.2 s. |
| Channel logo PNG | V3 | 3.20 s → end | Opacity 17, Position (0.953125, 0.085185) = top-right, scale so the visible logo is ≈178 px wide |
| Subscribe animation (green screen, ~7.7 s, has sound) | V2 + its audio on A2 | on each VO "subscribe" line; the last one must end at the sequence end | Ultra Key with **Key Color set to the sampled green** (Verion/Insolvent files: RGB 10,254,0), Position (0.50625, 0.44074) |

## Asset sets (client Assets folder)
| Channel | Disclaimer | Logo (scale) | Subscribe |
|---|---|---|---|
| INSOLVENT | enhance_this_image_for_16_9_6ec14b46.jpg | Untitled - July 07, 2026 at 17.16.28.png (24) | INSOLVENT SUB.mp4 |
| VERION STORY | Disclaimer_Verion_RedLogo.jpg | logo.png (40) | Verion NEWSUB.mp4 |

Which channel? Check the video's YOUTUBE_PUBLISH_PACK / metadata (SilkRoad = VERION).

## Gotchas (learned on SilkRoad, 2026-12-12)
- Ultra Key added through QE keeps its default key colour and does NOT key; set property "Key Color" with `setColorValue(255, r, g, b, 1)` and check with a frame export.
- Shifting 1000+ clips by ExtendScript outlasts the bridge timeout. Premiere keeps working: re-query until the counts settle. Move clips right in DESCENDING start order (left: ascending).
- `sequence.clone()` makes the clone active: re-select the original by `sequenceID`.
- Moving a VO clip between tracks can leave a source out-point on the project item, so later pieces play the wrong words. Clear the item's in/out (`clearInPoint/clearOutPoint`), then verify by exporting the narrator track and transcribing it against the script.
