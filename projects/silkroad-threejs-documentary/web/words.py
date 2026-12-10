import sys,re
# words.py N -> words of chunk N with times relative to chunk start
n=int(sys.argv[1]); a=(n-1)*15; b=a+15
src=open('../00_project_files/SilkroadVO_word_level.srt',encoding='utf8').read()
def ts(s):h,m,r=s.split(':');s_,ms=r.split(',');return int(h)*3600+int(m)*60+int(s_)+int(ms)/1000
out=[]
for blk in src.strip().split('\n\n'):
    L=blk.strip().split('\n')
    if len(L)<3:continue
    t0,t1=[ts(x.strip()) for x in L[1].split('-->')]
    if a-0.01<=t0<b: out.append(f"{t0-a:.2f} {' '.join(L[2:])}")
print(' · '.join(out))
