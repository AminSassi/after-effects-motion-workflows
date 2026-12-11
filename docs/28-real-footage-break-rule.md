# 28 · Real-footage breaks: the standing rule (every documentary)

The owner's standing instruction (2026-12-11): **every documentary gets real footage**. Real news, interview and event clips play inside a 3D TV in the motion-graphics set. This doc is the rule. Doc 27 covers how the TV scene is built.

## The rules (the owner's words, summed up)

1. **We always use real footage.** Every video gets real-footage breaks in every part, not only the last part. Footage that is worth it comes from the project's `04_videos_broll` folder. Ask before downloading anything new.
2. **Never cut the narrator mid-sentence.** A break begins only after the narrator finishes a sentence. It must be the sentence that sets up what the footage shows ("…guilty on all seven counts." → the verdict coverage). Check this with the word-level SRT and a script, never by ear or by eye.
3. **Never end (or start) the footage while someone in it is still talking.** Every footage window starts on the first word of a sentence and ends after the last word of a sentence. That includes the joins inside a multi-part clip. Transcribe the source with faster-whisper (word timestamps), cut, then transcribe the result again and read its first and last lines.
4. **Never split a chunk.** Never cut an MG scene or an AI cinematic shot in the middle, play the footage, and then continue the same shot. A break goes **only between two whole 15 s chunks**. If the sentence ends a little after the boundary (up to about 1.2 s), the narrator finishes over the TV's dark lead-in. The next chunk then starts whole, with the narrator still in sync.
5. **No dead air around the TV.** The power-on and power-off must never sit in silence:
   - Each clip's audio bed gets a pre-roll and a post-roll from the original source. The pre-roll fades in under the power-on. The post-roll fades out under the power-off and pull-back, and lasts until the narrator is back.
   - TV sounds: a knob click, a CRT power-on static burst, and a power-off zip and click (synthesized, so no licence issue). Keep them quiet, peaking at about -12 to -18 dBFS: the owner found them too loud at full level.
   - Footage loudness is matched to just under the narrator (-21 LUFS against a narrator at about -20).
   - Measure the mixed audio. No quiet run over about 0.5 s is allowed around any break.
6. **Background music steps aside for the footage.** Music follows the narrator's timeline. At each break it stops, under the footage's own sound, and after the footage it continues from where it stopped (it is moved forward, never restarted). Put the music file at `00_project_files/music.*`. The plan generator mirrors every narrator segment onto A4.
7. **One main sequence.** Back up the old sequence as "OLD … (do not use)" and open the new one, so the owner never reviews the wrong cut by mistake.

## How to choose break points (script, not taste)
1. List every chunk boundary (a multiple of 15 s) that has a sentence end within -1.2 to +1.2 s, together with the sentence text before and after it.
2. For each footage clip, pick the boundary whose sentence the footage pays off. Good examples:
   - "…The Dread Pirate Roberts." → the Princess Bride news clip
   - "…The post from Altoid." → the BBC piece on Gary Alford
   - "…there is no parole." → CBS on the life sentence
3. Set `v_cut` to the boundary and `vo_cut` to the sentence end (or to the boundary itself, if the boundary already sits in the silence after the sentence). The generator asserts both rules: `v_cut` must be a multiple of 15, and `vo_cut − v_cut` must be between 0 and 1.2 s.

## Tracks
| Track | Content |
|---|---|
| V1 | Whole MG chunks, whole AI gaps (left empty for the AI shots) and the TV renders |
| A1 | Narrator segments |
| A2 | Footage audio beds (pre-roll + clip + post-roll) |
| A3 | TV sounds |
| A4 | Music segments, mirroring A1 |
| V2 | Must stay empty |

Placing a video file on an audio track with `overwriteClip` also drops its picture on V2, which shows as a second image on top of the TV. The rebuild script clears V2.

## Files (projects/silkroad-threejs-documentary)
- `cut_footage.sh`: the footage windows, cut on sentence boundaries, plus the JPEG frame folders
- `make_footage_beds.py`: pre-roll and post-roll audio beds, loudness matched
- `gen_main_plan.py`: the whole film. Breaks sit on chunk boundaries; it writes the narrator, music, footage and TV-sound tracks and the AI-gap positions
- `scripts/rebuild_main.jsx`: backs up and wipes the sequence, places everything frame-exact and clears V2

## Premiere cache gotcha
Never overwrite a render that the project already uses. Premiere caches frame indexes by path, so a re-render with a different length gives "Frame substitution recursion attempt aborting". Give every re-render a new name (`_v2`, `_v3`); `gen_main_plan.py` prefers the newest `_vN` file.

## Never wipe the owner's tracks
The rebuild script once cleared EVERY track and deleted the owner's background music (a nested sequence they placed on MAIN). `rebuild_main.jsx` now clears only the tracks the plan fills (plus V2). Music the owner arranges (for example a nested sequence of loops) is used as the source with `SEQ:<sequence name>`. It is cut into the narrator's segments on A4 at a bed level (a -15 LUFS master gets -14.5 dB, to about -30 LUFS), with 0.5 s Constant Power fades at every pause. A nested source also drops an empty video layer on a new track; remove it, or the sequence end jumps out.

## Measure cuts in the real audio, with margin
Three narrator cuts and eight footage joins were clipped by a few frames because they sat in pauses only 0.01–0.13 s wide, chosen from word timings. The method now:
- **Narrator:** an RMS silence map of the VO plus faster-whisper on the VO around each break. `vo_cut` goes in the middle of the measured silence after the full stop. `speech_end` is recorded, and the TV's lead-in is lengthened per break (`lead = speech_end - v_cut + 0.55`), so the TV powers on only after the narrator has finished.
- **Footage:** faster-whisper **medium.en** word boundaries plus a 10 ms RMS minimum, to choose the exact frame at each window edge. Then the cut clip is transcribed again and every join is read word by word.
- Every edited media file (TV renders, MG chunks, audio beds) gets a versioned name, because of the Premiere cache.
