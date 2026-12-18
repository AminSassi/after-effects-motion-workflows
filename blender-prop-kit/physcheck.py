# Physical audit, runs WITHOUT rendering:  blender -b --factory-startup -P kit/physcheck.py -- <chunk_dir> [scene.py] [step]
# Finds: objects passing through each other, people floating or sinking, hands hovering near things they should hold,
# declared contacts that break, shrunk adults / wrong cast. Writes <dir>/physcheck.txt and physcheck_frames.txt.
import bpy,sys,math,os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
A=sys.argv[sys.argv.index('--')+1:];D=A[0].rstrip('/');SF=A[1] if len(A)>1 else 'scene.py';STEP=int(A[2]) if len(A)>2 else 3
sys.argv=['x','--','none']
_PD,_SF,_ST=D,SF,STEP
_src=open(D+'/'+SF,encoding='utf-8').read().split('\nfinish(')[0];_k=_src.rfind("exec(S[S.index('# ---- render')");_src=_src[:_k] if _k>0 else _src
__file__=os.path.abspath(D+'/'+SF)
exec(_src)
D,SF,STEP=_PD,_SF,_ST
sc=bpy.context.scene;NF=globals().get('N',450);FB=sc.frame_start if sc.frame_start>1 else 0;FR=list(range(FB,FB+NF,STEP))
CAST={'Jake':'adult man, beard','Frank':'young adult Black man','Grace':'adult woman','Ivan':'young adult white man, NO arm bones, holds phone in mesh','Marina':'adult woman, NO arm bones','Military_Survivalist':'adult soldier'}
def vis(o):
    if o.hide_render: return False
    return abs(o.matrix_world.to_3x3().determinant())>1e-9
def armof(o):
    for m in getattr(o,'modifiers',[]):
        if m.type=='ARMATURE' and m.object: return m.object
def root(o):
    while o.parent: o=o.parent
    return o
def chain(o):
    s=set()
    while o: s.add(o);o=o.parent
    return s
C=[o for o in sc.objects if o.type in('MESH','CURVE','FONT') and 'Icosphere' not in o.name]
def wb(o,dg):
    e=o.evaluated_get(dg);M=o.matrix_world;P=[M@Vector(c) for c in e.bound_box]
    return Vector([min(p[k] for p in P) for k in range(3)]),Vector([max(p[k] for p in P) for k in range(3)])
def ov(a,b,m=0.0): return all(a[0][k]-m<=b[1][k] and b[0][k]-m<=a[1][k] for k in range(3))
BB={};VI={}
for f in FR:
    sc.frame_set(f);dg=bpy.context.evaluated_depsgraph_get()
    for o in C:
        v=vis(o);VI[o.name,f]=v
        if v: BB[o.name,f]=wb(o,dg)
def moves(o):
    bs=[BB[o.name,f] for f in FR if (o.name,f) in BB]
    return len(bs)>1 and any((b[0]-bs[0][0]).length>.002 or (b[1]-bs[0][1]).length>.002 for b in bs)
MV=[o for o in C if moves(o) or armof(o)];MVn=set(o.name for o in MV)
def bvh(o,dg):
    e=o.evaluated_get(dg)
    try: m=e.to_mesh()
    except Exception: return None
    if m is None or not len(m.polygons): e.to_mesh_clear();return None
    M=o.matrix_world;V=[M@v.co for v in m.vertices];P=[tuple(p.vertices) for p in m.polygons];e.to_mesh_clear()
    return BVHTree.FromPolygons(V,P)
SB={}
def sbvh(o,dg):
    if o.name not in SB: SB[o.name]=bvh(o,dg)
    return SB[o.name]
def attached(a,b):
    aa,ab=armof(a),armof(b)
    if aa and aa==ab: return True
    if aa and aa in chain(b): return True
    if ab and ab in chain(a): return True
    if not aa and not ab and root(a)==root(b): return True
    return False
OVL={};GAP=[];HOV=[];EV=set();ARMS={}
for o in MV:
    a=armof(o)
    if a: ARMS.setdefault(a.name,[]).append(o)
HB=['CC_Base_R_Hand','CC_Base_L_Hand','hand_r','hand_l','RightHand','LeftHand','mixamorig:RightHand','mixamorig:LeftHand']
for f in FR:
    sc.frame_set(f);dg=bpy.context.evaluated_depsgraph_get();T={}
    for o in MV:
        if VI[o.name,f]: T[o.name]=bvh(o,dg)
    # 1. pass-through: every visible mover against everything it touches by box
    for o in MV:
        if not VI[o.name,f] or T.get(o.name) is None: continue
        for p in C:
            if p is o or not VI[p.name,f] or (p.name in MVn and p.name<o.name) or attached(o,p): continue
            if not ov(BB[o.name,f],BB[p.name,f]): continue
            tb=T.get(p.name) if p.name in MVn else sbvh(p,dg)
            if tb is None: continue
            n=len(T[o.name].overlap(tb));k=(o.name,p.name);OVL.setdefault(k,{})[f]=n
    # 2. people: feet on the floor, hands near things
    for an,ms in ARMS.items():
        ms=[m for m in ms if VI[m.name,f] and T.get(m.name)]
        if not ms: continue
        own=set(m.name for m in ms);lo=None
        for m in ms:
            e=m.evaluated_get(dg);me=e.to_mesh();M=m.matrix_world
            for v in me.vertices:
                w=M@v.co
                if lo is None or w.z<lo.z: lo=w
            e.to_mesh_clear()
        org=Vector((lo.x,lo.y,lo.z+.4));hit=None
        for _ in range(8):
            r=sc.ray_cast(dg,org,Vector((0,0,-1)))
            if not r[0]: break
            if r[4].name in own or not vis(r[4]): org=r[1]-Vector((0,0,.001));continue
            hit=r[1];break
        if hit is not None:
            g=lo.z-hit.z
            if g>.03: GAP.append((f,an,'FLOATING %.0f cm'%(g*100)));EV.add(f)
            elif g<-.04: GAP.append((f,an,'SINKING %.0f cm'%(-g*100)));EV.add(f)
        else: GAP.append((f,an,'NO GROUND under feet'));EV.add(f)
        AR=bpy.data.objects[an]
        for b in HB:
            pb=AR.pose.bones.get(b)
            if not pb: continue
            hp=AR.matrix_world@pb.tail;best=(9,None)
            for p in MV:
                if p.name in own or not VI[p.name,f] or T.get(p.name) is None or attached(ms[0],p): continue
                r=T[p.name].find_nearest(hp)
                if r[0] is not None and r[3]<best[0]: best=(r[3],p.name)
            if .03<best[0]<.18: HOV.append((f,an,b,best[1],best[0]))
# declared contacts
CF=[]
for a,b,t0,t1,tol in globals().get('CONTACTS',[]):
    tgt=[m for m in ([b]+list(b.children_recursive)) if m.type in('MESH','CURVE','FONT')]
    for f in FR:
        if not(FB+t0*30<=f<=FB+t1*30): continue
        sc.frame_set(f);dg=bpy.context.evaluated_depsgraph_get()
        if isinstance(a,tuple): AR,bn=a;pt_=AR.matrix_world@AR.pose.bones[bn].tail;nm=bn
        else: pt_=a.matrix_world.translation;nm=a.name
        d=min((t_.find_nearest(pt_)[3] for t_ in (bvh(m,dg) for m in tgt if vis(m)) if t_ and t_.find_nearest(pt_)[0] is not None),default=9)
        if d>tol: CF.append((f,nm,b.name,d));EV.add(f)
# camera clearance: the lens must never graze, enter or fly through anything (owner screenshots: rocks, banner, rooftops)
CAMC=float(os.environ.get('CAMC','.06'));CAMBAD=[]
def _cast(dg,o,d,dist):
    for _ in range(8):
        hit,loc,nor,idx,ob,mx=sc.ray_cast(dg,o,d,distance=dist)
        if not hit: return None
        if ob.hide_render or ob.name.startswith(('rim','lamp')): o=loc+d*1e-4;dist-=(loc-o).length;continue
        return loc,nor,ob
    return None
DIRS=[Vector(v).normalized() for v in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1),(1,1,1),(1,1,-1),(1,-1,1),(1,-1,-1),(-1,1,1),(-1,1,-1),(-1,-1,1),(-1,-1,-1))]
if sc.camera:
    for f in range(FB,FB+NF):
        sc.frame_set(f);dg=bpy.context.evaluated_depsgraph_get();M=sc.camera.matrix_world;o=M.translation.copy();fw=(M.to_3x3()@Vector((0,0,-1))).normalized()
        near=9;who=None
        for d in DIRS+[fw]:
            r=_cast(dg,o,d,.6)
            if r and (r[0]-o).length<near: near=(r[0]-o).length;who=r[2].name
        ins=None;a_=_cast(dg,o,fw,50);b_=_cast(dg,o,-fw,50)
        if a_ and b_ and a_[2]==b_[2] and a_[1].dot(fw)>0 and b_[1].dot(-fw)>0 and a_[2].type=='MESH' and len(a_[2].data.polygons)>6: ins=a_[2].name
        if near<CAMC or ins: CAMBAD.append((f,near,who,ins));EV.add(f)
out=['PHYSCHECK '+D+' / '+SF+'  (frames 0-%d step %d)'%(NF-1,STEP),'']
out.append('== CAST (confirm each against the narration: age, race, era, props) ==')
for o in sc.objects:
    if 'actor' in o:
        h=o['h'];fl=' <<< SHRUNK ADULT: never use an adult as a child' if h<1.55 else ''
        out.append('  %-22s h=%.2f m  %s%s'%(o['actor'],h,CAST.get(o['actor'],'?'),fl))
out+=['','== PASS-THROUGH (contact appears or disappears while moving) ==']
for (a,b),d in sorted(OVL.items()):
    fs=[f for f in FR if (a,f) in BB and (b,f) in BB and VI[a,f] and VI[b,f] and ov(BB[a,f],BB[b,f])]
    st=[d.get(f,0)>0 for f in fs]
    if len(set(st))>1:
        ch=[fs[i] for i in range(1,len(fs)) if st[i]!=st[i-1]];EV.update(ch)
        out.append('  %s  x  %s   changes at frames %s'%(a,b,ch[:12]))
    elif st and st[0] and (armof(bpy.data.objects[a]) or armof(bpy.data.objects[b])):
        out.append('  %s  x  %s   body INSIDE object for whole shot (%d tris)'%(a,b,max(d.values())))
out+=['','== FEET ==']+['  f%d %s %s'%x for x in GAP[:40]]+(['  ok'] if not GAP else [])
out+=['','== HANDS HOVERING 3-18 cm from a moving object (should they hold it?) ==']
runs={}
for f,an,b,p,d in HOV: runs.setdefault((an,b,p),[]).append((f,d))
for (an,b,p),L in runs.items():
    if len(L)>=4: out.append('  %s %s near %s  %d frames, e.g. f%d %.0f cm'%(an,b,p,len(L),L[len(L)//2][0],L[len(L)//2][1]*100));EV.add(L[len(L)//2][0])
out+=['','== DECLARED CONTACTS BROKEN ==']+['  f%d %s -> %s gap %.0f cm'%(f,a,b,d*100) for f,a,b,d in CF]+(['  ok'] if not CF else [])
out+=['','== CAMERA CLEARANCE (lens closer than %.0f cm to a surface, or inside an object) =='%(CAMC*100)]
_r=[];prev=None
for f,n_,w_,i_ in CAMBAD:
    if prev is not None and f==prev+1: _r[-1][1]=f;_r[-1][2]=min(_r[-1][2],n_)
    else: _r.append([f,f,n_,w_,i_])
    prev=f
out+=['  f%d-%d (%.1f-%.1fs) nearest %.1f cm to %s%s'%(a,b,(a-FB)/30,(b-FB)/30,n*100,w,('  INSIDE '+i) if i else '') for a,b,n,w,i in _r]+(['  ok'] if not _r else [])
open(D+'/physcheck.txt','w').write('\n'.join(out));open(D+'/physcheck_frames.txt','w').write(' '.join(str(f) for f in sorted(EV)))
print('\n'.join(out))
