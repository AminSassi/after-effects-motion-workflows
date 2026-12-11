# Builds main_edit_plan.json: the whole film on one sequence, with real-footage TV breaks.
# RULES (owner, 2026-12-11; repo doc 28):
#  - a break sits ONLY on a boundary between two whole 15 s chunks (MG or AI): never split a chunk and continue it after
#  - the narrator is never cut mid-sentence: v_cut = chunk boundary, vo_cut = end of the sentence (in its silence).
#    If the sentence finishes just after the boundary (<= 1.2 s), the narrator finishes over the TV's dark lead-in.
#  - footage clips start/end on sentence boundaries (cut_footage.sh), audio beds fill the TV power-on/off (make_footage_beds.py)
#  - music (if 00_project_files/music.* exists) follows the VO mapping: it stops for the footage and continues after it
import json, glob, os
R = "C:/Users/ma267/Desktop/SilkRoad"; MGR = R + "/06_motion_graphics_renders"; FT = R + "/06_motion_graphics/assets/footage"
VO = R + "/00_project_files/SilkroadVO.mp3"; VO_END = 1038.17; LEAD, TAIL = 1.0, 0.8
BRK = [  # name, scene, clip, frames, v_cut (chunk boundary), vo_cut (sentence end)
 ("N1", "n1_tv_dpr_princess_bride", "N1_dpr_princess_bride", 580, 210.0, 210.0),
 ("N2", "n2_tv_bbc_senators", "N2_bbc_senators", 1241, 240.0, 240.0),
 ("N3", "n3_tv_bbc_alford", "N3_bbc_alford", 1282, 465.0, 465.0),
 ("N4", "n4_tv_extradition", "N4_extradition_news", 1102, 690.0, 690.92),
 ("F1", "f1_tv_cbs_sentence", "F1_cbs_sentence", 591, 825.0, 825.88),
 ("F2", "f2_tv_curtis_green", "F2_curtis_green", 887, 855.0, 855.72),
 ("F3", "f3_tv_trump_lnc", "F3_trump_lnc", 588, 915.0, 915.0),
 ("F4", "f4_tv_ross_bitcoin2025", "F4_ross_bitcoin2025", 1287, 960.0, 960.88)]
BEDS = json.load(open(R + "/00_project_files/footage_beds.json")) if os.path.exists(R + "/00_project_files/footage_beds.json") else {}
# music: the owner's own arrangement (nested sequence of looped Treblo track), -15.4 LUFS -> bed at about -30 LUFS
MUSIC, MUSIC_GAIN = "SEQ:Nested Sequence 02", -14.5
SFX = R + "/06_motion_graphics/assets/sfx/"
chunks = {}
for f in sorted(glob.glob(MGR + "/chunk_*.mp4")):   # a re-rendered chunk gets a _v2 copy (Premiere caches by path): prefer it
    n = int(os.path.basename(f).split("_")[1])
    if n not in chunks or f.endswith("_v2.mp4"): chunks[n] = f.replace("\\", "/")
for b in BRK:
    assert abs(b[4] / 15 - round(b[4] / 15)) < 1e-9, f"{b[0]}: v_cut {b[4]} is not a chunk boundary"
    assert 0 <= b[5] - b[4] <= 1.2, f"{b[0]}: narrator runs {b[5]-b[4]:.2f}s past the boundary"
clips, gaps, breaks = [], [], []
def video(s, e, base):
    for n in range(1, 70):
        cs, ce = (n - 1) * 15.0, n * 15.0; a, b = max(s, cs), min(e, ce)
        if b - a < 1e-6: continue
        at = base + (a - s)
        if n in chunks: clips.append(dict(track="V1", file=chunks[n], src_in=0.0, src_out=15.0, at_main=round(at, 4), chunk=n))
        else: gaps.append(dict(chunk=n, at=round(at, 4), dur=15.0))
def vo(a, b, at):   # narrator segment + matching music segment (music pauses for footage, continues after)
    clips.append(dict(track="A1", file=VO, src_in=round(a, 4), src_out=round(b, 4), at_main=round(at, 4)))
    if MUSIC: clips.append(dict(track="A4", file=MUSIC, src_in=round(a, 4), src_out=round(b, 4), at_main=round(at, 4), music=True, gain_db=MUSIC_GAIN))
base, sv, sa, at_a = 0.0, 0.0, 0.0, 0.0     # timeline pos of video, video source pos, VO source pos, VO timeline pos
for name, scene, clip, fr, cv, cvo in BRK:
    D = round(round((LEAD + fr / 30 + TAIL) * 30) / 30, 4)
    video(sv, cv, base); Tb = base + (cv - sv)
    vo(sa, cvo, at_a)                                    # narrator runs to the sentence end (may spill into the TV lead-in)
    # TV renders get a new file name per re-render (_v2, _v3...): Premiere caches frame indexes by path
    clips.append(dict(track="V1", file=MGR + "/footage_" + scene + "_v2.mp4", src_in=0.0, src_out=D, at_main=round(Tb, 4), footage=name))
    bed = BEDS.get(name)
    if bed: clips.append(dict(track="A2", file=bed["file"], src_in=0.0, src_out=round(bed["pre"] + fr / 30 + bed["post"], 4), at_main=round(Tb + LEAD - bed["pre"], 4), audio_only=True, footage=name))
    else: clips.append(dict(track="A2", file=FT + "/" + clip + ".mp4", src_in=0.0, src_out=round(fr / 30, 4), at_main=round(Tb + LEAD, 4), audio_only=True, footage=name))
    if cvo - cv < 0.3: clips.append(dict(track="A3", file=SFX + "tv_knob_soft.wav", src_in=0.0, src_out=0.5, at_main=round(Tb + 0.2, 4), sfx=name))
    clips.append(dict(track="A3", file=SFX + "tv_on_soft.wav", src_in=0.0, src_out=1.3, at_main=round(Tb + 0.65, 4), sfx=name))
    clips.append(dict(track="A3", file=SFX + "tv_off_soft.wav", src_in=0.0, src_out=1.0, at_main=round(Tb + LEAD + fr / 30, 4), sfx=name))
    breaks.append(dict(name=name, v_cut=cv, vo_cut=cvo, at=round(Tb, 3), dur=D))
    base = Tb + D; sv = cv; sa = cvo; at_a = base + (cvo - cv)   # next chunk starts whole; narrator resumes in sync with it
video(sv, 1035.0, base); end70 = base + (1035.0 - sv)
clips.append(dict(track="V1", file=chunks[70], src_in=0.0, src_out=95 / 30, at_main=round(end70, 4), chunk=70))
vo(sa, VO_END, at_a)
clips.sort(key=lambda c: (c["track"], c["at_main"]))
total = max(c["at_main"] + c["src_out"] - c["src_in"] for c in clips)
json.dump(dict(seq="SilkRoad - MAIN", clips=clips, ai_gaps=gaps, breaks=breaks, total=total), open(R + "/00_project_files/main_edit_plan.json", "w"), indent=1)
print("clips", len(clips), "gaps", len(gaps), "total %.2f" % total, "music" if MUSIC else "no music yet"); [print(b) for b in breaks]
