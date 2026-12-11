# Builds main_edit_plan.json: the whole film on one sequence with 8 TV footage breaks.
# Each break: c_v = video cut (source/VO time), c_vo = VO cut (>= c_v, always inside a silent word gap checked against the word-level SRT).
import json, glob, os, re
R = "C:/Users/ma267/Desktop/SilkRoad"; MGR = R + "/06_motion_graphics_renders"; FT = R + "/06_motion_graphics/assets/footage"
VO = R + "/00_project_files/SilkroadVO.mp3"; VO_END = 1038.17
BRK = [  # name, scene, clip, frames, c_v, c_vo
 ("N1", "n1_tv_dpr_princess_bride", "N1_dpr_princess_bride", 600, 210.0, 210.0),
 ("N2", "n2_tv_bbc_senators", "N2_bbc_senators", 1132, 240.0, 240.3),
 ("N3", "n3_tv_bbc_alford", "N3_bbc_alford", 1276, 487.5, 487.5),
 ("N4", "n4_tv_extradition", "N4_extradition_news", 1138, 610.48, 610.48),
 ("F1", "f1_tv_cbs_sentence", "F1_cbs_sentence", 594, 836.3, 836.3),
 ("F2", "f2_tv_curtis_green", "F2_curtis_green", 904, 864.55, 864.55),
 ("F3", "f3_tv_trump_lnc", "F3_trump_lnc", 621, 927.28, 927.28),
 ("F4", "f4_tv_ross_bitcoin2025", "F4_ross_bitcoin2025", 1325, 954.05, 954.05)]
chunks = {}
for f in glob.glob(MGR + "/chunk_*.mp4"):
    n = int(os.path.basename(f).split("_")[1]); chunks[n] = f.replace("\\", "/")
clips, gaps = [], []
def video(s, e, base):
    for n in range(1, 70):
        cs, ce = (n - 1) * 15.0, n * 15.0; a, b = max(s, cs), min(e, ce)
        if b - a < 1e-6: continue
        at = base + (a - s)
        if n in chunks: clips.append(dict(track="V1", file=chunks[n], src_in=round(a - cs, 4), src_out=round(b - cs, 4), at_main=round(at, 4), chunk=n))
        else: gaps.append(dict(chunk=n, at=round(at, 4), dur=round(b - a, 4), src_from=round(a - cs, 3)))
base, s = 0.0, 0.0; breaks = []
for name, scene, clip, fr, cv, cvo in BRK:
    D = round(1.0 + fr / 30 + 0.8, 4); D = round(round(D * 30) / 30, 4)
    video(s, cv, base); Tb = base + (cv - s)
    clips.append(dict(track="A1", file=VO, src_in=s, src_out=cvo, at_main=round(base, 4)))
    clips.append(dict(track="V1", file=MGR + "/footage_" + scene + ".mp4", src_in=0.0, src_out=D, at_main=round(Tb, 4), footage=name))
    clips.append(dict(track="A2", file=FT + "/" + clip + ".mp4", src_in=0.0, src_out=round(fr / 30, 4), at_main=round(Tb + 1.0, 4), audio_only=True, footage=name))
    breaks.append(dict(name=name, vo_cut=cvo, at=round(Tb, 3), dur=D)); base, s = Tb + D, cvo
video(s, 1035.0, base); end70 = base + (1035.0 - s)
clips.append(dict(track="V1", file=chunks[70], src_in=0.0, src_out=95 / 30, at_main=round(end70, 4), chunk=70))
clips.append(dict(track="A1", file=VO, src_in=s, src_out=VO_END, at_main=round(base, 4)))
clips.sort(key=lambda c: (c["track"], c["at_main"]))
total = max(c["at_main"] + c["src_out"] - c["src_in"] for c in clips)
json.dump(dict(seq="SilkRoad - MAIN", clips=clips, ai_gaps=gaps, breaks=breaks, total=total), open(R + "/00_project_files/main_edit_plan.json", "w"), indent=1)
print("clips", len(clips), "gaps", len(gaps), "total %.2f" % total); [print(b) for b in breaks]
