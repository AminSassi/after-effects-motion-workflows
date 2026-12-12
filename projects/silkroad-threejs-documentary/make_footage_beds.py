# Extends each footage clip's audio so there is no dead air around a TV break:
# pre-roll = the broadcast audio just before the first window, fading in under the TV power-on;
# post-roll = the broadcast audio just after the last window, fading out under the power-off + pull-back
# and ending right after the narrator's first word comes back. Writes assets/footage/<name>_bed.wav
import json, subprocess, glob, os
R = "C:/Users/ma267/Desktop/SilkRoad"; FF = "C:/Users/ma267/tools/ffmpeg/bin/ffmpeg"; B = R + "/04_videos_broll"
W = json.load(open("C:/Users/ma267/AppData/Local/Temp/claude/s/987187034510/scratchpad/vo_words.json"))
SRC = {"N1": ("01_*/01_Silk*", 24.45, 43.75), "N2": ("01_*/04_BBC*", 11.95, 34.45), "N3": ("01_*/04_BBC*", 109.2, 151.9),
       "N4": ("01_*/02_Ross*", 2.6, 39.3), "F1": ("01_*/03_CBS*", 0.0, 74.4), "F2": ("02_*/02_Curtis*", 45.80, 84.36),
       "F3": ("03_*/01_Trump*", 16.5, 53.6), "F4": ("03_*/03_Ross*", 33.8, 76.7)}  # first window start, last window end (cut_footage.sh)
POST_FROM = {"F4": 14.0}   # source pauses after the last line: use the crowd applause from earlier in the same video
BED_VERSION = 4   # bump on every re-run
LEAD, TAIL, START = 1.0, 0.8, 0.15   # bed starts 0.15 s after the VO cut (narrator already silent)
import numpy as np
_x = np.frombuffer(subprocess.run([FF, "-v", "error", "-i", R + "/00_project_files/SilkroadVO.mp3", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
_db = 20 * np.log10(np.sqrt(np.mean(_x[:len(_x) // 320 * 320].reshape(-1, 320) ** 2, 1)) + 1e-9); _thr = np.percentile(_db, 10) + 12
def resume_after(t):
    i = int(t / 0.02)
    while _db[i] < _thr: i += 1
    return i * 0.02
plan = json.load(open(R + "/00_project_files/main_edit_plan.json")); out = {}
for b in plan["breaks"]:
    n = b["name"]; pat, w0, w1 = SRC[n]; src = glob.glob(B + "/" + pat + ".mp4")[0]
    clip = [c for c in glob.glob(R + "/06_motion_graphics/assets/footage/" + n + "_*.mp4")][0]
    nxt = resume_after(b["vo_cut"])                              # narrator's next sound, measured in the REAL VO audio
    L = b.get("lead", LEAD); late = b.get("speech_end", b["vo_cut"]) - b.get("v_cut", b["vo_cut"]) + 0.15   # narrator still talking over the lead-in
    pre = max(0.0, min(L - max(START, late), w0))                                   # how much audio exists before the window
    post = TAIL + (nxt - b.get("v_cut", b["vo_cut"])) + 0.35     # until 0.35 s after the narrator is back (next chunk starts at v_cut)
    dst = clip.replace(".mp4", "_bed.wav")
    fc = (f"[0:a]atrim={w0-pre}:{w0},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d={max(pre,0.01)}[p];"
          f"[1:a]aresample=48000,aformat=channel_layouts=stereo[m];"
          f"[0:a]atrim={POST_FROM.get(n, w1)}:{POST_FROM.get(n, w1)+post},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={post*0.25}:d={post*0.75}[q];"
          f"[p][m][q]concat=n=3:v=0:a=1[a]")
    subprocess.run([FF, "-v", "error", "-y", "-i", src, "-i", clip, "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s16le", dst], check=True)
    # match loudness: every bed sits at -21 LUFS, just under the narrator (-20.2), with a limiter against clipping
    m = subprocess.run([FF, "-hide_banner", "-i", dst, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(m.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0]); g = -21.0 - I
    tmp = dst.replace(".wav", "_tmp.wav")
    subprocess.run([FF, "-v", "error", "-y", "-i", dst, "-af", f"volume={g:.2f}dB,alimiter=limit=0.89:level=false", "-c:a", "pcm_s16le", tmp], check=True)
    os.replace(tmp, dst); print(n, "loudness %.1f -> -21 (gain %+.1f dB)" % (I, g))
    out[n] = dict(file=dst.replace("\\", "/"), pre=round(pre, 4), post=round(post, 4))
    print(n, "pre %.2f post %.2f narrator back after %.2f s" % (pre, post, nxt - b["vo_cut"]))
for k in out:   # versioned copy: Premiere caches media by path
    import shutil; nf = out[k]["file"].replace("_bed.wav", "_bed_v%d.wav" % BED_VERSION); shutil.copy(out[k]["file"], nf); out[k]["file"] = nf
json.dump(out, open(R + "/00_project_files/footage_beds.json", "w"), indent=1)
