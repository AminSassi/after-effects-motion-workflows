# Shared set. Scene file: KD=<own folder>; exec(open(kit).read()); build; finish()
import os
KD=globals().get('KD');KIT=(globals().get('KITDIR') or os.environ.get('PROPKIT') or '').replace('\\','/').rstrip('/')+'/';C1=KIT+'base/';PRJ=KIT
if not os.path.exists(KIT+'kit.py'): raise SystemExit('set KITDIR (or env PROPKIT) to the blender-prop-kit folder before exec(kit.py)')
S=open(C1+'c01_scene.py',encoding='utf-8').read();_c2=open(KIT+'base/c02_scene.py',encoding='utf-8').read()
def cutsrc(a,b,s=None): s=s or S;i=s.index(a);return s[i:s.index(b,i)]
exec(cutsrc('import bpy','# ---- table').replace('os.path.abspath(__file__)','C1+"x"'))
exec(cutsrc('BC=[','def wire('));exec(cutsrc('def wire(','def lights('));exec(cutsrc('def numerals(','def outline('));exec(cutsrc('def resamp(','Rp=resamp('));exec(cutsrc('def bez(','path=[WIN]'));exec(cutsrc('def lights(','# ---- paper houses'))
exec(cutsrc("red=mat('red'","yarn([") .split("# ====")[0] if False else cutsrc("red=mat('red'","# ================= building",_c2))
import bmesh
leaf=mat('leaf',(.05,.11,.04),.9);asp=mat('asp',(.055,.050,.048),.95,bump=.4);gun=mat('gun',(.10,.105,.11),.38,metal=1,bump=.12);blk=mat('blk',(.012,.012,.013),.35);white=mat('white',(.8,.77,.70),.6);wdk=mat('wdk',(.20,.065,.025),.28,bump=.12,bs=9);glass=mat('glass',(.015,.017,.02),.12);conc=mat('conc',(.30,.29,.27),.95,bump=.6,bs=12);yel=mat('yel',(.80,.48,.03),.7);crt=mat('crt',(.55,.50,.40),.55)
def E(loc=(0,0,0),rz=0,par=None): o=link(bpy.data.objects.new('e',None));o.location=loc;o.rotation_euler=(0,0,rz);o.parent=par;return o
def glow(n,c,es,base=None): return mat(n,base or c,.4,em=c,es=es)
def T(n,**k): return mat(os.path.basename(n),img=bpy.data.images.load(n if ':' in n else KD+'tex/'+n),**k)
def flash(m,ts):
    s_=m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    for t,v in ts: s_.default_value=v;s_.keyframe_insert('default_value',frame=F(t))
def emcol(m,ts):
    s_=m.node_tree.nodes['Principled BSDF'].inputs['Emission Color']
    for t,v in ts: s_.default_value=(*v,1);s_.keyframe_insert('default_value',frame=F(t))
def selfimg(m,es):    # image also glows (screens, dark paper)
    n=m.node_tree;i=[q for q in n.nodes if q.type=='TEX_IMAGE'][0];n.links.new(i.outputs[0],n.nodes['Principled BSDF'].inputs['Emission Color']);n.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=es;return m
def cyl(m,loc,r,d,par=None,ax='z',v=32):
    o_=prim(bpy.ops.mesh.primitive_cylinder_add,m,loc,par,radius=r,depth=d,vertices=v,rotation={'z':(0,0,0),'x':(0,math.pi/2,0),'y':(math.pi/2,0,0)}[ax])
    for p_ in o_.data.polygons: p_.use_smooth=len(p_.vertices)<5      # flat ends, round sides
    return o_
def sph(m,loc,r,par=None): return prim(bpy.ops.mesh.primitive_uv_sphere_add,m,loc,par,radius=r)
def torus(m,loc,R_,r,par=None,ax='z'): return prim(bpy.ops.mesh.primitive_torus_add,m,loc,par,major_radius=R_,minor_radius=r,major_segments=64,rotation={'z':(0,0,0),'x':(0,math.pi/2,0),'y':(math.pi/2,0,0)}[ax])
def cone(m,loc,r1,r2,d,par=None,v=32): return prim(bpy.ops.mesh.primitive_cone_add,m,loc,par,radius1=r1,radius2=r2,depth=d,vertices=v)
def spot(loc,to,e,col=(1,.66,.36),ang=60,soft=.2,blend=.8,ts=None):
    l=bpy.data.lights.new('s','SPOT');l.energy=e;l.color=col;l.spot_size=math.radians(ang);l.spot_blend=blend;l.shadow_soft_size=soft;o=link(bpy.data.objects.new('s',l));o.location=loc;o.rotation_mode='QUATERNION';o.rotation_quaternion=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y')
    if ts: key(l,'energy',ts)
    return o
def table(x0=-30,x1=30,y0=-20,y1=20): return box(((x0+x1)/2,(y0+y1)/2,-.2),(x1-x0,y1-y0,.3),wood,0)
wood=mat('wood',(.07,.035,.018),.45,bump=.4)
def corkwall(y=9,x0=-25,x1=25,z1=14,ax='y',u=(0,.75)):
    if 'wallm' not in globals(): globals()['wallm']=mat('wall',img='tex/wall.jpg',rough=.95)
    v=[(x0,y,-1),(x1,y,-1),(x1,y,z1),(x0,y,z1)] if ax=='y' else [(y,x0,-1),(y,x1,-1),(y,x1,z1),(y,x0,z1)]
    return mesh('wall',v,[(0,1,2,3)],wallm,[(u[0],0),(u[1],0),(u[1],1),(u[0],1)])
def sheet(tex,w,h,loc,rot=(0,0,0),curl=.05,par=None,rough=.9,n=10,**k):   # paper, faces +z when flat
    v=[];uv=[];fa=[]
    for j in range(n+1):
        for i in range(n+1): a,b=i/n,j/n;v.append((w*(a-.5),h*(b-.5),curl*w*(max(0,a+b-1.6)**1.6+max(0,1.4-a-b-1+.0)**1.6*.6)))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i;fa.append((a,a+1,a+n+2,a+n+1));uv+=[(i/n,j/n),((i+1)/n,j/n),((i+1)/n,(j+1)/n),(i/n,(j+1)/n)]
    m=tex if not isinstance(tex,str) else T(tex,rough=rough,**k);o=mesh('sheet',v,fa,m,uv,True);o.location=loc;o.rotation_euler=rot;s_=o.modifiers.new('s','SOLIDIFY');s_.thickness=.008;s_.offset=-1
    if par: o.parent=par
    return o
def cutout(png,h,loc,rz=0,par=None,stand=True):   # standing paper cutout facing local -y ; returns pivot for popup
    im=bpy.data.images.load(png if ':' in png else KD+'tex/'+png);w=h*im.size[0]/im.size[1];e=E(loc,rz,par);pv=E(par=e);p=mesh('cut',[(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[(0,1,2,3)],mat('cut',img=im,rough=.9,alpha=True),[(0,0),(1,0),(1,1),(0,1)]);p.parent=pv
    if stand: q=mesh('st',[(-.08*h,.01,0),(.08*h,.01,0),(.04*h,.01,h*.55),(-.04*h,.01,h*.55),(0,.28*h,0)],[(0,1,2,3),(0,4,3),(1,4,2)],kraft);q.parent=pv
    return pv
def popup(o,t0,dur=.62,ang=-88):
    for c in o.children_recursive: c.hide_render=True;c.keyframe_insert('hide_render',frame=0);c.hide_render=False;c.keyframe_insert('hide_render',frame=max(1,int(F(t0))))
    for k in range(20): u=k/19;o.rotation_euler=(math.radians(ang*(1-back(u))),0,0);o.keyframe_insert('rotation_euler',frame=F(t0)+k*dur*FPS/19)
def grow(o,t0,dur=.5,ax=(1,1,1)):     # springs up from nothing
    if any(abs(v-1)>1e-4 for v in o.scale): print('GROW-SCALE WARNING (M-052): grow() resets scale of',o.name,tuple(round(v,3) for v in o.scale),'-> parent it under an unscaled empty and grow that')
    o.scale=(.0001,)*3;o.keyframe_insert('scale',frame=0);o.keyframe_insert('scale',frame=max(0,F(t0)-1))
    for f in range(13): u=max(.001,back(f/12));o.scale=tuple(u if a else 1 for a in ax);o.keyframe_insert('scale',frame=F(t0)+f*dur*FPS/12)
def hide(o,ts):
    for c in [o]+list(o.children_recursive):
        for t,v in ts: c.hide_render=v;c.keyframe_insert('hide_render',frame=int(F(t)))
def txt(s,size,m,ex=.05,font='georgiab',al='CENTER',bev=.008):
    if font=='georgiab' and any(q.isdigit() for q in s): font='timesbd'
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.font=bpy.data.fonts.load(f'C:/Windows/Fonts/{font}.ttf');c.size=size;c.extrude=ex;c.bevel_depth=bev;c.align_x=al;c.resolution_u=8;c.materials.append(m);return link(bpy.data.objects.new(s,c))
def stand_txt(s,size,m,loc,rz=0,**k):   # upright text facing local -y, returns popup pivot
    e=E(loc,rz);p=E(par=e);o=txt(s,size,m,**k);o.parent=p;o.rotation_euler=(math.pi/2,0,0);return p
_ch={}
def char(nm,h=1.1,loc=(0,0,0),rz=0,m=None,par=None,cut=None):   # baked GLB person, faces local -y
    if nm not in _ch:
        before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=A+f'characters/{nm}.glb');new=[o for o in bpy.data.objects if o not in before];bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();P=[]
        for o in new:
            if o.type=='MESH' and 'Icosphere' not in o.name: me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);me.transform(o.matrix_world);P.append(me)
        zs=[v.co.z for q in P for v in q.vertices];s_=1/(max(zs)-min(zs))
        for q in P: q.transform(Matrix.Scale(s_,4)@Matrix.Translation((0,0,-min(zs))))
        for o in new: bpy.data.objects.remove(o)
        _ch[nm]=P
    e=E(loc,rz,par);b=E(par=e);b.scale=(h,)*3
    for q in _ch[nm]:
        if m: q=q.copy();q.materials.clear();q.materials.append(m)
        o=link(bpy.data.objects.new(nm,q));o.parent=b
    return e
_CHP=KIT+'characters/'   # not shipped: add your own .glb characters here
def actor(nm,clip,h=1.75,loc=(0,0,0),rz=0,par=None,clips=None,speed=1.0):   # rigged GLB person, animated; faces local -y. clips: [(t0,clipname)] switches over time; returns root empty
    before=set(bpy.data.objects);acts=set(bpy.data.actions);bpy.ops.import_scene.gltf(filepath=_CHP+nm+'.glb');new=[o for o in bpy.data.objects if o not in before];newa=[a for a in bpy.data.actions if a not in acts]
    bpy.context.view_layer.update();arm=[o for o in new if o.type=='ARMATURE'][0];top=[o for o in new if o.parent is None]
    P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' and 'Icosphere' not in o.name for c in o.bound_box];zs=[p.z for p in P];s_=h/(max(zs)-min(zs))
    e=E(loc,rz,par);b=E(par=e);b.scale=(s_,)*3;e['arm']=arm.name;e['actor']=nm;e['h']=h;b.location=(0,0,-min(zs)*s_)
    for o in top: o.parent=b
    for o in new:
        if 'Icosphere' in o.name: o.hide_render=True
    def A_(n): return next(a for a in newa if a.name.split('|')[-1].lower().startswith(n.lower()))
    ad=arm.animation_data or arm.animation_data_create();ad.action=None
    for tr in list(ad.nla_tracks): ad.nla_tracks.remove(tr)
    seq=clips or [(0,clip)]
    for i,(t0,cn) in enumerate(seq):
        a=A_(cn);f0=int(t0*FPS)+(0 if i else -40);f1=int(seq[i+1][0]*FPS) if i+1<len(seq) else N+30;L=(a.frame_range[1]-a.frame_range[0])/speed
        tr=ad.nla_tracks.new();st=tr.strips.new(cn+str(i),f0,a);st.scale=1/speed;st.repeat=max(1,(f1-f0)/max(L,1));st.extrapolation='HOLD' if i==0 else 'NOTHING';st.blend_in=0 if i==0 else 4;st.blend_out=0
    for a in newa:
        if a.users==0: a.use_fake_user=False
    return e
def glb(path,w,loc,rz=0,m=None,par=None,dim=0):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=A+path);new=[o for o in bpy.data.objects if o not in before];e=E(loc,rz,par);i=E(par=e);bpy.context.view_layer.update();P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];ext=[max(p[k] for p in P)-min(p[k] for p in P) for k in range(3)];s_=w/ext[dim];mz=min(p.z for p in P);cx=[(max(p[k] for p in P)+min(p[k] for p in P))/2 for k in range(2)]
    for o in new:
        if o.parent is None: o.parent=i
        if m and o.type=='MESH':
            for q in o.material_slots: q.material=m
    i.scale=(s_,)*3;i.location=(-cx[0]*s_,-cx[1]*s_,-mz*s_);return e
def thread(path,ts=None,r=.0135,step=.02):   # ts: [(t,fraction)]
    c=yarn(path,r)
    if ts:
        for q in c: key(q,'bevel_factor_end',[(t,max(.0005,v)) for t,v in ts])
    return c
_th0=thread
def thread(path,ts=None,r=.0135,step=.02):
    o0=set(sc.objects);y=_th0(path,ts,r,step)
    if ts and ts[0][1]==0:
        t0=[t for t,u in ts if u==0][-1]
        if t0>.05:
            for o in set(sc.objects)-o0: o.hide_render=True;o.keyframe_insert('hide_render',frame=0);o.hide_render=False;o.keyframe_insert('hide_render',frame=int(F(t0))+1)
    return y
def samples(K,t,i,k):
    if t<=K[0][0]: return K[0][i][k]
    for a,b in zip(K,K[1:]):
        if t<=b[0]: return a[i][k]+(b[i][k]-a[i][k])*(t-a[0])/(b[0]-a[0])
    return K[-1][i][k]
CUTS_=[]
def smooth(K,i,k,f,sg=8.5):     # never averages across a hard cut
    s_=w_=0;t0=f/FPS;lo_=max([c for c in CUTS_ if c<=t0+1e-6],default=-1e9);hi_=min([c for c in CUTS_ if c>t0+1e-6],default=1e9)
    for d in range(-26,27): g_=math.exp(-d*d/(2*sg*sg));s_+=g_*samples(K,min(max((f+d)/FPS,lo_+.011),hi_-.011),i,k);w_+=g_
    return s_/w_
def camera(K,lens=30,fstop=.9,lamp=None,sg=8.5,lampoff=(-2.4,-2.6,6),cuts=(),fill=0):
    """K=[(t,pos,target)], lamp=[(t,energy)] follows the target. cuts: times of hard cuts."""
    CUTS_[:]=list(cuts)
    if cuts:      # no motion blur across a hard cut
        sh=sc.render.motion_blur_shutter
        for c in cuts:
            f=int(round(c*FPS))
            for a,v in((0,sh),(f-1,.001),(f+2,sh)): sc.render.motion_blur_shutter=v;sc.render.keyframe_insert('motion_blur_shutter',frame=a)
        ad=sc.animation_data.action
        try: fc=ad.fcurves
        except Exception: fc=[c for l in ad.layers for s in l.strips for b in s.channelbags for c in b.fcurves]
        for c in fc:
            if 'shutter' in c.data_path:
                for k in c.keyframe_points: k.interpolation='CONSTANT'
    cd=bpy.data.cameras.new('cam');cam=link(bpy.data.objects.new('cam',cd));sc.camera=cam;cd.lens=lens;cd.clip_start=.02;cd.dof.use_dof=True;cam.rotation_mode='QUATERNION'
    l=bpy.data.lights.new('lamp','SPOT');l.color=(1,.66,.36);l.spot_blend=.85;l.shadow_soft_size=.28;l.spot_size=math.radians(66);lo=link(bpy.data.objects.new('lamp',l));lo.rotation_mode='QUATERNION'
    if fill: q=bpy.data.lights.new('fill','AREA');q.size=1.2;q.color=(1,.76,.52);q.energy=fill;q.use_shadow=False;fo=link(bpy.data.objects.new('fill',q));fo.parent=cam;fo.location=(-.5,.6,.1)
    for f in range(N):
        P_=Vector([smooth(K,1,k,f,sg) for k in range(3)]);T_=Vector([smooth(K,2,k,f,sg) for k in range(3)]);cam.location=P_;cam.rotation_quaternion=(T_-P_).to_track_quat('-Z','Y');cd.dof.focus_distance=(T_-P_).length;lo.location=T_+Vector(lampoff);lo.rotation_quaternion=(T_-lo.location).to_track_quat('-Z','Y')
        for o,q in((cam,'location'),(cam,'rotation_quaternion'),(lo,'location'),(lo,'rotation_quaternion'),(cd.dof,'focus_distance')): o.keyframe_insert(q,frame=f)
    key(cd.dof,'aperture_fstop',fstop if isinstance(fstop,list) else [(0,fstop)]);key(l,'energy',lamp or [(0,900)]);return cam,l,lo
def finish(world=(.020,.013,.010),rimE=.10,expo=.75):
    g_=globals();exec(cutsrc('rim=bpy.data.lights.new','# ---- render'),g_);rim.energy=rimE;bg.inputs[0].default_value=(*world,1)
    if os.environ.get('FR'): a_=list(map(int,os.environ['FR'].split('-')));sc.frame_start,sc.frame_end=a_
    exec(open(KIT+'dark.py',encoding='utf-8').read(),g_)
    try: skip_dark_lights()
    except Exception as ex: print('dark lights:',ex)
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.data.shadow_maximum_resolution=.01
    exec(S[S.index('# ---- render'):].replace('ev.taa_render_samples=64;',"ev.taa_render_samples=40;ev.shadow_pool_size='1024';").replace('.exposure=.75',f'.exposure={expo}').replace("D+'frames","KD+'frames").replace("D+f'{os.environ","KD+f'{os.environ").replace("D+'stills'","KD+'stills'"),g_)
# ---------- reusable props
exec(open(KIT+'base/payphone.py',encoding='utf-8').read())
def monitor(loc,rz=0,s=1,m=None,par=None):   # beige CRT, screen faces local -y, 1 wide
    e=E(loc,rz,par);e.scale=(s,)*3;box((0,0,.06),(.5,.4,.08),crt,.02,e);box((0,.02,.52),(1,.16,.82),crt,.05,e);box((0,.30,.52),(.80,.45,.64),crt,.08,e);sm_=m or glow('scr',(.1,.8,.35),1.2);o=mesh('scr',[(-.38,-.066,.25),(.38,-.066,.25),(.38,-.066,.84),(-.38,-.066,.84)],[(0,1,2,3)],sm_,[(0,0),(1,0),(1,1),(0,1)]);o.parent=e
    for a in((0,-.065,.215,.84,.05),(0,-.065,.875,.84,.05)): box((a[0],-.07,a[2]),(a[3],.03,a[4]),crt,.01,e)
    for q in(-.41,.41): box((q,-.07,.545),(.05,.03,.70),crt,.01,e)
    return e
def keyboard(loc,rz=0,s=1,par=None):
    e=E(loc,rz,par);e.scale=(s,)*3;box((0,0,.03),(.95,.34,.05),crt,.015,e)
    for r in range(4):
        for c in range(13): box((-.42+c*.07,.11-r*.075,.065),(.055,.058,.025),white if c not in(0,12) else kraft,.006,e)
    return e
def deskphone_old(loc,rz=0,s=1,m=None,par=None):  # returns (base, handset)
    m=m or blk;e=E(loc,rz,par);e.scale=(s,)*3;b=mesh('ph',[(-.45,-.4,0),(.45,-.4,0),(.45,.35,0),(-.45,.35,0),(-.36,-.30,.16),(.36,-.30,.16),(.36,.25,.36),(-.36,.25,.36)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m);b.parent=e;bv=b.modifiers.new('b','BEVEL');bv.width=.04;bv.segments=3
    for r in range(4):
        for c in range(3): box((-.10+c*.10,-.20+r*.085,.205+r*.030),(.07,.06,.03),white,.008,e)
    H=E((0,.20,.43),0,e);cyl(m,(0,0,.05),.045,.66,H,'x');
    for q in(-.30,.30): cyl(m,(q,0,0),.095,.12,H);box((q,.20,.315),(.19,.19,.13),m,.03,e)
    box((0,.20,.30),(.50,.14,.08),m,.02,e)
    cp=[];a0=Vector((-.47,.05,.10));a1=Vector((-.36,.22,.38))
    for i in range(161): t=i/160;c=a0.lerp(a1,t)+Vector((-.06*math.sin(t*math.pi),0,-.10*math.sin(t*math.pi)));cp.append(tuple(c+Vector((0,.022*math.cos(t*90),.022*math.sin(t*90)))))
    w=wire(cp,.006,m);w.parent=e
    return e,H
def tv(loc,rz,s,m): return monitor(loc,rz,s,m)
PPL=KIT+'people/'   # not shipped: put your own reference photos here
def dyncurve(fn,m,r,f0,f1,step=1):     # fn(frame)->points, animated curve
    P=fn(f0);o=wire(P,r,m);pts=o.data.splines[0].points
    for f in range(int(f0),int(f1)+1,step):
        for p,q in zip(pts,fn(f)): p.co=(*q,1);p.keyframe_insert('co',frame=f)
    return o
def doll(h,loc,rz=0,m=None,skirt=False,par=None,arms=1):  # paper-chain person, faces local -y; returns pivot
    S_=[(.0,1.0),(.07,.985),(.105,.93),(.09,.86),(.045,.82),(.05,.79),(.16,.76),(.36,.70),(.37,.655),(.17,.66),(.13,.62)]+([(.12,.52),(.22,.24),(.09,.24),(.08,0),(.02,0),(.02,.24)] if skirt else [(.12,.45),(.14,0),(.05,0),(.015,.40)])
    if not arms: S_=[p for p in S_ if p not in((.36,.70),(.37,.655),(.17,.66))]
    L=[(x*h,z*h) for x,z in S_];P=L+[(-x,z) for x,z in reversed(L[1:])];e=E(loc,rz,par);pv=E(par=e);v=[(x,0,z) for x,z in P]
    o=mesh('doll',v,[tuple(range(len(v)))],m or paper);s_=o.modifiers.new('s','SOLIDIFY');s_.thickness=.03*h;s_.offset=0;b=o.modifiers.new('b','BEVEL');b.width=.006*h;o.parent=pv;return pv
def gear(r,th,teeth,m,loc=(0,0,0),par=None,hole=.35,spokes=5):   # axis = local y
    v=[];n=teeth*4
    for i in range(n): a=i/n*math.tau;q=r*(1.0 if i%4 in(0,1) else .86);v.append((q*math.cos(a),0,q*math.sin(a)))
    ri=.70*r;w=[(ri*math.cos(i/n*math.tau),0,ri*math.sin(i/n*math.tau)) for i in range(n)];e=E(loc,0,par)
    o=mesh('gear',v+w,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m);s_=o.modifiers.new('s','SOLIDIFY');s_.thickness=th;s_.offset=0;b=o.modifiers.new('b','BEVEL');b.width=.015;o.parent=e
    for k in range(spokes): q=E(par=e);q.rotation_euler=(0,k*math.tau/spokes,0);box((r*.42,0,0),(r*.62,th*.7,r*.13),m,.01,q)
    cyl(m,(0,0,0),r*.17,th*1.5,e,'y');cyl(brass,(0,0,0),r*.07,th*1.9,e,'y');return e
def spin(o,ts,ax=1):
    for t,a in ts: r=[0,0,0];r[ax]=a;o.rotation_euler=r;o.keyframe_insert('rotation_euler',frame=F(t))
    lin(o)
def lin(o,attr=None):
    try:
        for c in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            if attr is None or c.data_path==attr:
                for k in c.keyframe_points: k.interpolation='LINEAR'
    except Exception as ex: print('LIN',ex)
def palmtree(x,y,h,par=None):
    e=E((x,y,0),0,par);P=[(.10*h*math.sin(i/8*1.2),0,h*i/8) for i in range(9)];o=wire(P,.035*h**.5,kraft);o.parent=e;tp=P[-1]
    for k in range(9):
        a=k/9*math.tau+x;Q=[(tp[0]+math.cos(a)*.42*h*u,tp[1]+math.sin(a)*.42*h*u,tp[2]+.18*h*u-.42*h*u*u) for u in [i/6 for i in range(7)]];n=(-math.sin(a),math.cos(a));v=[];fc=[]
        for i,q in enumerate(Q): w=.055*h*math.sin(math.pi*(.12+.83*i/6));v+=[(q[0]+n[0]*w,q[1]+n[1]*w,q[2]-.3*w),q,(q[0]-n[0]*w,q[1]-n[1]*w,q[2]-.3*w)]
        for i in range(6): b=i*3;fc+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        q=mesh('fr',v,fc,leaf);q.parent=e
    return e
def bus(loc,rz=0,s=1,sign='LOS ANGELES',par=None):  # drives toward local +x, door on local -y side
    e=E(loc,rz,par);e.scale=(s,)*3;w=mat('busw',(.72,.70,.64),.35);og=mat('buso',(.75,.22,.02),.4);lt=glow('busl',(1,.62,.25),.8);b=box((0,0,1.02),(5.2,1.35,1.5),w,.14,e);box((0,0,.62),(5.24,1.38,.22),og,.02,e);box((0,0,.82),(5.23,1.37,.05),redp,.005,e);box((0,0,.28),(4.9,1.2,.2),blk,.02,e);box((0,0,1.79),(4.4,1.1,.08),w,.04,e)
    for k in range(7):
        for q in(-1,1):
            if q<0 and k==6: continue
            box((-2.15+k*.66,q*.685,1.32),(.56,.02,.5),blk,.03,e);box((-2.15+k*.66,q*.69,1.32),(.50,.02,.44),lt,.03,e)
    box((2.61,0,1.25),(.03,1.16,.62),blk,.03,e);box((2.62,0,1.25),(.02,1.08,.55),lt,.03,e);box((2.62,0,1.68),(.03,.9,.17),blk,.01,e);t=txt(sign,.13,glow('bsg',(1,.75,.25),5),ex=.004,font='arialbd',bev=0);t.parent=e;t.location=(2.645,0,1.635);t.rotation_euler=(math.pi/2,0,math.pi/2)
    box((2.14,-.672,1.02),(.56,.02,1.15),glow('busd',(1,.70,.35),1.3),0,e);dr=E((2.14,-.69,.42),0,e);box((.0,0,.60),(.62,.03,1.2),blk,.02,dr);box((-.14,-.012,.62),(.22,.02,1.0),lt,.01,dr);box((.14,-.012,.62),(.22,.02,1.0),lt,.01,dr)
    hl=glow('bhl',(1,.85,.6),8)
    for q in(-.45,.45): cyl(hl,(2.62,q,.62),.085,.04,e,'x')
    for x in(-1.6,1.05):
        for q in(-.62,.62): cyl(blk,(x,q,.26),.27,.2,e,'y',48);cyl(steel,(x,q*1.165,.26),.15,.03,e,'y',48);cyl(blk,(x,q*1.185,.26),.05,.03,e,'y',24)
    return e,dr
def padlock(loc,rz=0,s=1,par=None):   # faces local -y; returns (e, shackle)
    e=E(loc,rz,par);e.scale=(s,)*3;box((0,0,0),(.9,.34,.75),brass,.06,e);sh=E((0,0,.36),0,e);P=[(-.27,0,0),(-.27,0,.22)]+[(-.27*math.cos(a/12*math.pi),0,.22+.27*math.sin(a/12*math.pi)) for a in range(1,12)]+[(.27,0,.22),(.27,0,0)];o=wire(P,.062,steel);o.parent=sh;cyl(blk,(0,-.175,.04),.08,.02,e,'y');box((0,-.18,-.1),(.06,.02,.2),blk,0,e)
    for x in(-.38,.38):
        for z in(-.3,.3): sph(steel,(x,-.17,z),.03,e)
    return e,sh
def walkdoll(o,pts,t0,t1,step=.17,hop=.05):   # o: doll pivot's parent hops along pts
    e=o.parent;L_,at_=arc([tuple(p) for p in pts]);n=max(2,int((t1-t0)/step))
    e.location=pts[0];e.keyframe_insert('location',frame=0);e.keyframe_insert('location',frame=F(t0))
    for i in range(1,n+1):
        p,d=at_(L_*i/n);e.location=p+Vector((0,0,hop if i%2 and i<n else 0));e.keyframe_insert('location',frame=F(t0)+i*(t1-t0)*FPS/n);o.rotation_euler=(0,.09*(-1)**i if i<n else 0,0);o.keyframe_insert('rotation_euler',frame=F(t0)+i*(t1-t0)*FPS/n)
def rack(loc,rz=0,h=2.2,w=.95,tex=0,par=None):   # real PDP-11 cabinet front, faces local -y
    e=E(loc,rz,par);box((0,.4,h/2),(w,.78,h),gun,.02,e);k='rk%d'%tex
    tp=KIT+'tex/'+('d2l.jpg','d2r.jpg')[tex]
    if os.path.exists(tp):   # optional photo front (not shipped): drop your own d2l.jpg / d2r.jpg in tex/
        if k not in globals(): globals()[k]=T(tp,rough=.6)
        o=mesh('rf',[(-w/2+.03,0,.04),(w/2-.03,0,.04),(w/2-.03,0,h-.04),(-w/2+.03,0,h-.04)],[(0,1,2,3)],globals()[k],[(0,0),(1,0),(1,1),(0,1)]);o.parent=e;return e
    pm=globals().get('rkpanel') or mat('rkpanel',(.55,.52,.46),.6);globals()['rkpanel']=pm;lm=globals().get('rkled') or glow('rkled',(1,.45,.15),2);globals()['rkled']=lm
    for i in range(int(h/.36)):   # procedural front: stacked panels, switch rows and lamps
        z=.25+i*.36;box((0,-.01,z),(w-.08,.02,.32),pm,.01,e)
        for c in range(8): box((-w/2+.14+c*(w-.28)/7,-.03,z-.06),(.035,.03,.08),white if c%3 else kraft,.004,e)
        for c in range(6): sph(lm,(-w/2+.18+c*(w-.36)/5,-.025,z+.08),.012,e)
    return e
def desk(loc,rz=0,w=1.8,d=.8,h=.75,par=None,m=None):
    e=E(loc,rz,par);m=m or wdk;box((0,0,h),(w,d,.06),m,.015,e)
    for x in(-w/2+.08,w/2-.08):
        for y in(-d/2+.08,d/2-.08): box((x,y,h/2),(.07,.07,h),m,.01,e)
    box((w/2-.3,0,h*.66),(.42,d-.14,h*.55),m,.01,e);return e
def lampdesk(loc,e_=30,par=None,ts=None):
    e=E(loc,0,par);cyl(brass,(0,0,.02),.1,.04,e);cyl(brass,(0,0,.22),.014,.4,e);cone(kraft,(0,0,.46),.16,.08,.17,e);q=pt((0,0,.40),e_,(1,.6,.28),.04,ts);q.parent=e;return e
def winwall(y,x0,x1,z1,wins,m,th=.12):   # wall along x with openings [(xc,zc,w,h)]
    xs=sorted({x0,x1}|{q for c in wins for q in(c[0]-c[2]/2,c[0]+c[2]/2)})
    for a,b in zip(xs,xs[1:]):
        w_=[c for c in wins if c[0]-c[2]/2<=a+1e-6 and b<=c[0]+c[2]/2+1e-6]
        if not w_: box(((a+b)/2,y,z1/2),(b-a,th,z1),m,0)
        else:
            lo,hi=w_[0][1]-w_[0][3]/2,w_[0][1]+w_[0][3]/2
            if lo>0: box(((a+b)/2,y,lo/2),(b-a,th,lo),m,0)
            if hi<z1: box(((a+b)/2,y,(hi+z1)/2),(b-a,th,z1-hi),m,0)
MAPS=KIT+'maps/'
def albers(lon,lat,l0=-96,p0=38,p1=29.5,p2=45.5):
    r=math.radians;n=(math.sin(r(p1))+math.sin(r(p2)))/2;C=math.cos(r(p1))**2+2*n*math.sin(r(p1));q=lambda p:math.sqrt(C-2*n*math.sin(r(p)))/n;t=n*r(lon-l0);return q(lat)*math.sin(t),q(p0)-q(lat)*math.cos(t)
def usmap(w=12,loc=(0,0,0),par=None,cols=None,th=.07,seed=3):   # paper states lying flat; returns (empty, at(lon,lat)->local xyz, {name:obj})
    import json;d=json.load(open(MAPS+'ne_110m_admin_1_states_provinces.geojson',encoding='utf-8'));s=w/.80;e=E(loc,0,par);r_=random.Random(seed);cols=cols or ((.50,.36,.20),(.42,.29,.16),(.56,.43,.27),(.36,.25,.14));ms=[mat(f'us{k}',c,.95,bump=.3) for k,c in enumerate(cols)];O={}
    for f in d['features']:
        nm=f['properties']['name']
        if nm in('Alaska','Hawaii'): continue
        g=f['geometry'];PL=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];cu=bpy.data.curves.new(nm,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=th/2
        for P in PL:
            R=P[0][:-1];sp=cu.splines.new('POLY');sp.points.add(len(R)-1);sp.use_cyclic_u=True
            for q,(x,y) in zip(sp.points,R): a,b=albers(x,y);q.co=(a*s,b*s,0,1)
        cu.materials.append(r_.choice(ms));o=link(bpy.data.objects.new(nm,cu));o.parent=e;o.location=(0,0,th/2+r_.random()*.02);O[nm]=o
    return e,(lambda lon,lat,z=0:(albers(lon,lat)[0]*s,albers(lon,lat)[1]*s,th+.03+z)),O

def curtain(x0,x1,y,h,m=None,folds=9,z=0):   # hangs along x, gathered by animating the returned object's scale x (origin at x0)
    W=x1-x0;n=folds*14;V=[];Fc=[]
    for i in range(n+1): u=i/n;d=.10*math.sin(u*folds*math.tau)+.03*math.sin(u*folds*2.3*math.tau+1);V+=[(u*W,d*1.15,0),(u*W,d*.75,h)]
    for i in range(n): Fc.append((2*i,2*i+2,2*i+3,2*i+1))
    o=mesh('curt',V,Fc,m or mat('velv',(.30,.012,.010),.75,bump=.15));o.location=(x0,y,z);[setattr(f,'use_smooth',True) for f in o.data.polygons];return o
def gavel(loc,rz=0,s=1,par=None):   # pivot at handle end, head toward local -x; returns pivot (rotate y to swing)
    e=E(loc,rz,par);p=E(par=e);p.scale=(s,)*3;w=mat('gav',(.16,.055,.02),.28,bump=.1);cyl(w,(-.9,0,0),.055,1.6,p,'x');cyl(w,(-1.75,0,0),.26,.72,p);[cyl(brass,(-1.75,0,z),.275,.05,p) for z in(-.26,.26)];return p
def agent(h,loc,rz=0,par=None,m=None):   # paper man with a hat
    d=doll(h,loc,rz,m or blk,False,par);cyl(m or blk,(0,0,h*.985),h*.17,h*.02,d);cyl(m or blk,(0,0,h*1.04),h*.095,h*.12,d);return d
def flashbulb(loc,ts,e=700,col=(1,.95,.85)):
    K_=[(0,0)]
    for t in ts: K_+=[(t-.04,0),(t,e),(t+.12,0)]
    return pt(loc,0,col,.08,ts=K_)
def capitol(loc,rz=0,s=1,par=None,m=None,lit=0):   # columned government building, front faces local -y, 4 wide
    e=E(loc,rz,par);e.scale=(s,)*3;m=m or mat('stone',(.56,.52,.44),.9,bump=.25)
    for k in range(4): box((0,-.15-.18*(3-k)*.5,.06+k*.12),(4.5-.0*k,2.6+.18*(3-k),.12),m,.005,e)
    box((0,.55,1.35),(4.0,1.3,1.8),m,.01,e);dk=mat('door',(.04,.03,.025),.8);w=glow('govw',(1,.66,.3),lit) if lit else dk
    box((0,-.12,1.1),(.6,.04,1.2),dk,0,e);[box((x,-.12,1.35),(.38,.04,.7),w,0,e) for x in(-1.4,-.8,.8,1.4)]
    for k in range(6): x=-1.75+k*.7;cyl(m,(x,-.75,1.32),.135,1.65,e);box((x,-.75,2.18),(.36,.36,.09),m,.005,e);box((x,-.75,.52),(.34,.34,.08),m,.005,e)
    box((0,-.15,2.36),(4.3,1.75,.28),m,.01,e);o=mesh('ped',[(-2.2,-1.05,2.5),(2.2,-1.05,2.5),(0,-1.05,3.25),(-2.2,.7,2.5),(2.2,.7,2.5),(0,.7,3.25)],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)],m);o.parent=e;cyl(steel,(0,-.2,3.9),.02,1.4,e);return e
def suitcase(par,loc=(0,0,0),s=1):
    e=E(loc,0,par);e.scale=(s,)*3;lm=mat('leath',(.28,.12,.045),.5,bump=.3);box((0,0,.16),(.42,.13,.30),lm,.03,e);[box((x,0,.16),(.035,.14,.31),brass,.005,e) for x in(-.13,.13)];torus(lm,(0,0,.33),.06,.014,e,'y');return e
def scroller(tex,ts,rough=.9,es=0,axis=1):   # image material whose picture slides; ts [(t,offset)]
    m=T(tex,rough=rough);nt=m.node_tree;n=nt.nodes;im=[q for q in n if q.type=='TEX_IMAGE'][0];im.extension='REPEAT';tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');nt.links.new(tc.outputs['UV'],mp.inputs[0]);nt.links.new(mp.outputs[0],im.inputs[0])
    for t,v in ts: mp.inputs['Location'].default_value[axis]=v;mp.inputs['Location'].keyframe_insert('default_value',frame=F(t),index=axis)
    if es: b=[q for q in n if q.type=='BSDF_PRINCIPLED'][0];nt.links.new(im.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=es
    return m
def microtac(loc,rz=0,s=1,par=None,flip=None,led=None):   # grey flip cell phone standing upright, faces local -y, 1.5 tall; flip ts [(t,angle 0 closed..2.3 open)]
    e=E(loc,rz,par);e.scale=(s,)*3;pl=mat('mtac',(.055,.055,.06),.38,bump=.05);k2=mat('mkey',(.30,.30,.29),.5);led=led or glow('mled',(1,.10,.03),5)
    box((0,0,.75),(.56,.22,1.5),pl,.05,e);box((0,.16,.62),(.50,.14,1.05),pl,.04,e);cyl(pl,(.20,.03,1.66),.032,.42,e);box((0,-.115,1.28),(.42,.02,.20),mat('mwin',(.05,.008,.005),.12),.01,e)
    q=txt('0  0  0',.11,led,.002,'arialbd',bev=.0005);q.parent=e;q.location=(0,-.130,1.24);q.rotation_euler=(math.pi/2,0,0)
    for r in range(5):
        for c in range(3): box((-.14+c*.14,-.12,.98-r*.115),(.095,.03,.07),k2,.012,e)
    f=E((0,-.125,.40),0,e);box((0,-.03,.28),(.52,.05,.58),pl,.02,f);[box((x,-.06,.10),(.05,.01,.012),blk,0,f) for x in(-.08,0,.08)]
    if flip: key(f,'rotation_euler',[(t,(a,0,0)) for t,a in flip])
    else: f.rotation_euler=(2.2,0,0)
    return e,f
_GL='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
def flapboard(loc,rows,cols,ts,rz=0,par=None,seed=1,start=0,cell=(.42,.62)):   # split-flap departures board; rows resolve at ts[i]; blank chars are dark flaps
    R=random.Random(seed);e=E(loc,rz,par);w,h=cell;cw,chh=w+.035,h+.07;W=cols*cw;H=len(rows)*chh;box((0,.10,H/2),(W+.4,.16,H+.4),gun,.04,e);fl=mat('flap',(.035,.033,.03),.4);ink=mat('fink',(.92,.86,.72),.6,em=(1,.9,.7),es=.35);F_=bpy.data.fonts.load('C:/Windows/Fonts/arialbd.ttf');me={}
    def glyph(ch):
        if ch not in me:
            c=bpy.data.curves.new('g'+ch,'FONT');c.body=ch;c.font=F_;c.size=.56*h/.62;c.extrude=.003;c.align_x='CENTER';c.align_y='CENTER';c.materials.append(ink);me[ch]=c
        return me[ch]
    for i,(row,t1) in enumerate(zip(rows,ts)):
        pad=(cols-len(row))//2;s=' '*pad+row+' '*(cols-len(row)-pad)
        for j,ch in enumerate(s):
            x=-W/2+cw*(j+.5);z=H-chh*(i+.5);q=E((x,0,z),0,e);box((0,.02,h*.255),(w,.03,h*.485),fl,.01,q);box((0,.02,-h*.255),(w,.03,h*.485),fl,.01,q);tf=t1+j*.035 if t1>start else start-1
            seq=[R.choice(_GL) for _ in range(7)];ob=[link(bpy.data.objects.new('gl',glyph(c))) for c in seq]+([link(bpy.data.objects.new('gl',glyph(ch)))] if ch!=' ' else [])
            for o in ob: o.parent=q;o.location=(0,-.002,0);o.rotation_euler=(math.pi/2,0,0)
            # show windows
            f0,f1=F(start),F(tf);step=4;n=0;f=f0+R.random()*3;vis={k:[(0,True)] for k in range(len(ob))};cur=None
            while f<f1 and tf>start:
                k=n%7
                if cur is not None: vis[cur].append((f,True))
                vis[k].append((f,False));cur=k;n+=1;f+=step
            if cur is not None: vis[cur].append((f1,True))
            if ch!=' ': vis[7].append((max(0,f1),False))
            for k,o in enumerate(ob):
                for ff,v in vis[k]: o.hide_render=v;o.keyframe_insert('hide_render',frame=int(ff))
            if tf>start:
                for g in range(int(f0),int(f1)+1,step): q.scale=(1,1,1);q.keyframe_insert('scale',frame=g+2);q.scale=(1,1,.35);q.keyframe_insert('scale',frame=g)
                q.scale=(1,1,1);q.keyframe_insert('scale',frame=int(f1)+3)
    return e,(lambda i:(loc[0],loc[1],loc[2]+H-chh*(i+.5)))
NAMES=['MOTOROLA','NOKIA','SUN MICROSYSTEMS','FUJITSU','NOVELL','NEC']
def hunter(h,loc,rz=0,par=None):     # Shimomura: blue paper man with long black hair
    d=doll(h,loc,rz,mat('hunt',(.012,.065,.19),.8,bump=.2),False,par);hr=mat('hair',(.012,.010,.010),.5);o=mesh('hair',[(x*h,-.022*h,z*h) for x,z in((-.105,.93),(-.07,1.0),(0,1.02),(.07,1.0),(.105,.93),(.125,.80),(.10,.72),(.085,.84),(.06,.93),(-.06,.93),(-.085,.84),(-.10,.72),(-.125,.80))],[tuple(range(13))],hr);o.modifiers.new('s','SOLIDIFY').thickness=.012*h;o.parent=d
    for p in d.children_recursive: p.pass_index=2
    return d
def plane(s=1,loc=(0,0,0),par=None):     # small airliner, nose toward local +x
    e=E(loc,0,par);e.scale=(s,)*3;w=mat('pln',(.72,.68,.60),.45,bump=.04);f=sph(w,(0,0,0),.5,e);f.scale=(4.2,.62,.62);t=sph(w,(-1.0,0,.06),.44,e);t.scale=(3.2,.6,.6)
    def wing(pts,m,z=.05):
        v=[(x,y,z_) for x,y,z_ in pts];o=mesh('wg',v,[tuple(range(len(v)))],m);o.modifiers.new('s','SOLIDIFY').thickness=.07;o.parent=e;return o
    for q in(-1,1):
        wing([(.45,q*.2,-.08),(-.55,q*.2,-.08),(-1.15,q*2.3,.12),(-.85,q*2.3,.12)],w);wing([(-1.85,q*.1,.12),(-2.35,q*.1,.12),(-2.6,q*.85,.2),(-2.4,q*.85,.2)],w);cyl(gun,(-.15,q*.85,-.24),.14,.62,e,'x')
        sph(glow('navl' if q<0 else 'navr',(1,.05,.03) if q<0 else (.1,1,.3),12),(-1.0,q*2.3,.14),.05,e)
    wing([(-1.75,0,.25),(-2.35,0,.25),(-2.75,0,1.05),(-2.4,0,1.05)],red);[box((1.35-i*.24,q*.295,.09),(.10,.02,.09),glow('wdw',(1,.8,.5),5),.01,e) for i in range(13) for q in(-1,1)]
    sph(glow('strobe',(1,1,1),0),(-.2,0,-.33),.05,e);return e
def celltower(loc,h=5,par=None,m=None):     # lattice mast, returns (empty, top z)
    e=E(loc,0,par);m=m or mat('mast',(.45,.43,.40),.5,metal=.6);n=int(h/.6);w=lambda z:.55*(1-z/h)+.10
    def bar(a,b,r=.018): a,b=Vector(a),Vector(b);o=cyl(m,tuple((a+b)/2),r,(b-a).length,e,'z',8);o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y')
    C=[(-1,-1),(1,-1),(1,1),(-1,1)]
    for x,y in C: bar((x*w(0),y*w(0),0),(x*w(h),y*w(h),h),.028)
    for i in range(n):
        z0,z1=h*i/n,h*(i+1)/n
        for k in range(4): (x0,y0),(x1,y1)=C[k],C[(k+1)%4];bar((x0*w(z0),y0*w(z0),z0),(x1*w(z1),y1*w(z1),z1));bar((x0*w(z1),y0*w(z1),z1),(x1*w(z1),y1*w(z1),z1))
    for k in range(3): a=k*math.tau/3+.5;[box((.34*math.cos(a+q*.35),.34*math.sin(a+q*.35),h+.1),(.10,.10,.62),white,.01,e) for q in(-1,0,1)]
    torus(m,(0,0,h+.1),.34,.02,e);cyl(m,(0,0,h+.5),.02,.9,e);return e,h
def rings(loc,ts,r1=2.2,m=None,dur=1.1,ax='z',par=None,thick=.018):     # signal rings expanding from a point at each time
    m=m or glow('rng',(1,.06,.03),6)
    for t in ts:
        o=torus(m,loc,1,thick,par,ax);key(o,'scale',[(0,(.001,)*3),(t,(.02,)*3)]+[(t+dur*u,(.05+r1*u,)*2+(max(.05,1-u)*1.0,)) if ax=='z' else (t+dur*u,(.05+r1*u,)*3) for u in(.25,.5,.75,1)]);hide(o,[(0,True),(t,False),(t+dur,True)])
def rocket(h,loc,rz=0,par=None,stick=0,m=None):     # flat paper rocket on a stick (shadow puppet)
    e=E(loc,rz,par);m=m or paper;pts=[(0,h),(.10*h,.84*h),(.12*h,.6*h),(.12*h,.28*h),(.24*h,.08*h),(.24*h,0),(.09*h,.07*h),(-.09*h,.07*h),(-.24*h,0),(-.24*h,.08*h),(-.12*h,.28*h),(-.12*h,.6*h),(-.10*h,.84*h)]
    n=len(pts);V=[(x,-.02,z) for x,z in pts]+[(x,.02,z) for x,z in pts];o=mesh('rk',V,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],m);o.parent=e
    box((0,-.03,.62*h),(.10*h,.01,.10*h),red,0,e)
    if stick: cyl(wdk,(0,0,-stick/2+.1*h),.018,stick+.2*h,e)
    return e
def unlit(light,roots):     # these objects block the light but are not lit by it (puppets near a lamp)
    c=bpy.data.collections.new('ex');[c.objects.link(q) for r in roots for q in [r]+list(r.children_recursive) if q.type=='MESH' and q.name not in c.objects]
    light.light_linking.receiver_collection=c
    for q in c.collection_objects: q.light_linking.link_state='EXCLUDE'
def cage(R0=1.35,stl=None,loc=(0,0,0)):     # 14 bars, 8 hoops (the charges); returns (bars, hoops)
    stl=stl or mat('cag',(.34,.35,.37),.32,metal=1,bump=.1);B=[];H=[];P=E(loc)
    for i in range(14):
        a=-math.pi/2+(i+.5)*math.tau/14;e=E((R0*math.cos(a),R0*math.sin(a),.14),0,P);cyl(stl,(0,0,1.45),.045,2.9,e);cyl(stl,(0,0,.03),.09,.06,e);B.append(e)
    for i in range(8): o=E((0,0,.45+i*.355),0,P);torus(stl,(0,0,0),R0,.035,o);H.append(o)
    return B,H
def tophat(d,h,m=None,z=None):     # brimmed hat as its own empty, sits on a doll of height h (parent = doll pivot)
    e=E((0,0,h*.95 if z is None else z),0,d);m=m or mat('wht',(.88,.86,.80),.6,bump=.08);cyl(m,(0,-.02,.01),.20*h,.028*h,e);cyl(m,(0,-.02,.08*h),.125*h,.15*h,e);cyl(mat('bnd',(.30,.28,.25),.7),(0,-.02,.035*h),.128*h,.035*h,e);return e
def belljar(loc,r,h,par=None):     # glass dome on a wooden base
    e=E(loc,0,par);g=mat('jar',(.8,.9,.95),.04);b=g.node_tree.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=.13
    try: g.surface_render_method='BLENDED'
    except Exception: pass
    cyl(wdk,(0,0,.05),r*1.12,.10,e,v=64);cyl(brass,(0,0,.105),r*1.02,.02,e,v=64);n=48;V=[];Fa=[];pr=[(r,.11),(r,h-r)]+[(r*math.cos(a*math.pi/20),h-r+r*math.sin(a*math.pi/20)) for a in range(1,10)]+[(.001,h)]
    for (q,z) in pr: V+=[(q*math.cos(i*math.tau/n),q*math.sin(i*math.tau/n),z) for i in range(n)]
    for j in range(len(pr)-1): Fa+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    o=mesh('jar',V,Fa,g);o.parent=e;[setattr(p,'use_smooth',True) for p in o.data.polygons];o.visible_shadow=False;sph(brass,(0,0,h+.04),.05,e);return e
def filmreel(r,loc,par=None):     # axis along local y
    e=E(loc,0,par)
    for s in(-1,1):
        o=gear(r,.03,48,steel,(0,s*.09,0),e,.12,5) if False else cyl(steel,(0,s*.09,0),r,.025,e,'y',48)
        for i in range(5): a=i*math.tau/5;cyl(blk,(.58*r*math.cos(a),s*.106,.58*r*math.sin(a)),.22*r,.012,e,'y',24)
    cyl(blk,(0,0,0),r*.86,.16,e,'y',48);cyl(red,(0,0,0),.14*r,.24,e,'y',24);[setattr(p,'use_smooth',False) for c in e.children for p in c.data.polygons];return e
def waves(y,x0,x1,z,m,amp=.16,wl=1.1,depth=1.2,ph=0,ts=None,par=None):     # paper-theatre wave strip, slides and bobs; ts=(slide, bob, period)
    n=int((x1-x0)/wl*16);V=[]
    for i in range(n+1): x=x0+(x1-x0)*i/n;V+=[(x,0,-depth),(x,0,amp*(abs(math.sin(math.pi*x/wl+ph))*1.6-.8))]
    o=mesh('wav',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],m);s_=o.modifiers.new('s','SOLIDIFY');s_.thickness=.05;e=E((0,y,z),0,par);o.parent=e
    sl,bo,pe=ts or (.35,.05,4.0);key(e,'location',[(i*.25,(sl*math.sin(2*math.pi*i*.25/pe+ph),y,z+bo*math.cos(2*math.pi*i*.25/pe+ph))) for i in range(61)]);return e
AUS=[(142.5,-10.7),(143.6,-14.4),(145.4,-15.0),(146.3,-18.9),(148.8,-20.4),(150.8,-23.5),(153.2,-25.9),(153.5,-28.9),(152.5,-32.4),(150.2,-36.2),(149.9,-37.5),(147.0,-38.3),(144.7,-38.3),(143.5,-38.8),(140.6,-38.0),(139.4,-36.0),(138.1,-35.6),(138.1,-34.2),(137.5,-35.1),(136.9,-35.2),(137.8,-32.8),(136.0,-34.8),(134.2,-32.6),(131.3,-31.5),(128.0,-32.1),(124.2,-33.0),(123.6,-33.9),(120.0,-33.9),(117.9,-35.1),(115.1,-34.3),(115.7,-31.8),(114.2,-27.5),(113.5,-25.9),(113.8,-22.6),(116.7,-20.7),(120.9,-19.6),(122.3,-18.1),(123.6,-17.2),(124.4,-15.6),(126.1,-14.1),(128.2,-14.8),(129.6,-14.9),(130.6,-12.5),(132.6,-11.5),(135.2,-12.2),(136.9,-12.3),(135.5,-14.9),(139.3,-17.4),(140.9,-17.3),(141.6,-12.9)]
TAS=[(144.7,-40.8),(148.2,-40.9),(148.0,-43.2),(146.0,-43.5)]
def slab(pts,m,th=.1,par=None):     # extruded flat polygon lying on the table
    import mathutils
    n=len(pts);tri=mathutils.geometry.tessellate_polygon([[Vector((x,y,0)) for x,y in pts]]);V=[(x,y,th) for x,y in pts]+[(x,y,0) for x,y in pts];o=mesh('slab',V,[tuple(t) for t in tri]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
    if par: o.parent=par
    return o
def australia(w,loc,m,m2=None):
    f=lambda lo,la:((lo-133.5)*w/42,(la+26)*w/42/.88)
    e=E(loc);slab([f(*p) for p in AUS],m,.10,e);slab([f(*p) for p in TAS],m2 or m,.10,e);return e,lambda lo,la:(loc[0]+f(lo,la)[0],loc[1]+f(lo,la)[1],loc[2]+.10)

def out(o,t,d=.35):     # a standing word/number leaves cleanly before the camera crops it (o: popup pivot)
    key(o,'scale',[(0,(1,1,1)),(t,(1,1,1)),(t+.08,(1.05,)*3),(t+d,(.001,)*3)]);hide_=[c for c in o.children_recursive]
    for c in hide_: c.hide_render=True;c.keyframe_insert('hide_render',frame=int(F(t+d))+1)
def ropes(p,pts,m=None,h=14):     # hangs a moving object from the ceiling: one rope per local point
    for q in pts:
        a=E(q,0,p);r=E((0,0,0));c=r.constraints.new('COPY_LOCATION');c.target=a;cyl(m or red,(0,0,h/2),.035,h,r)

def handset(e,blkm=None):
    # Ivan: remove the modern cell phone and put a 1980s payphone handset in his hand, riding the bone his hand is weighted to
    import bmesh
    ob=[o for o in e.children_recursive if o.type=='MESH' and 'Ivan' in o.name][0];me=ob.data;arm=[m.object for m in ob.modifiers if m.type=='ARMATURE'][0]
    pi_=[i for i,m in enumerate(me.materials) if 'Prop' in m.name];vs=set(v for p in me.polygons if p.material_index in pi_ for v in p.vertices)
    W={}
    for v in vs:
        for g in me.vertices[v].groups: W[ob.vertex_groups[g.group].name]=W.get(ob.vertex_groups[g.group].name,0)+g.weight
    bn=max(W,key=W.get);bpy.context.view_layer.update();M=ob.matrix_world
    c=sum((M@me.vertices[v].co for v in vs),Vector())/len(vs)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in pi_],context='FACES');bm.to_mesh(me);bm.free()
    arm.data.pose_position='REST';bpy.context.view_layer.update()
    hb=arm.matrix_world@arm.data.bones['head'].head_local;fw=(arm.matrix_world.to_3x3()@Vector((0,-1,0))).normalized();up=Vector((0,0,1));rt=fw.cross(up).normalized()
    if (c-hb).dot(rt)<0: rt=-rt
    s=(arm.matrix_world.to_scale()[0]);ear=c+rt*.012*s/s;mo=hb+fw*.10+rt*.035-up*.02
    m=blkm or mat('hsblk',(.012,.012,.013),.3)
    H=E();ax=(ear-mo);L=ax.length;ax.normalize()
    cyl(m,(0,0,0),.017,L+.02,H,'z');sph(m,(0,0,L/2+.02),.034,H);sph(m,(0,0,-L/2-.015),.032,H)
    H.parent=arm;H.parent_type='BONE';H.parent_bone=bn;bpy.context.view_layer.update()
    H.matrix_world=Matrix.Translation((ear+mo)/2)@ax.to_track_quat('Z','Y').to_matrix().to_4x4()
    bpy.context.view_layer.update();arm.data.pose_position='POSE';e['bot']=L/2+.03;return H

CONTACTS=[]
def contact(a,b,t0,t1,tol=.03):
    # declare a touch that MUST hold from t0 to t1 s: a = object or (armature, bone); b = object (its meshes)
    CONTACTS.append((a,b,t0,t1,tol))

def _ext(name,prof,x0,x1,m,par,bw=.006,seg=5):
    # extrude a (y,z) profile along x, rounded edges
    n=len(prof);V=[(x0,y,z) for y,z in prof]+[(x1,y,z) for y,z in prof]
    F=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=mesh(name,V,F,m);o.parent=par
    for p in o.data.polygons: p.use_smooth=True
    b=o.modifiers.new('b','BEVEL');b.width=bw;b.segments=seg;b.limit_method='ANGLE';b.harden_normals=True;return o
def _spl(P,n):
    P=[Vector(p) for p in P];Q=[]
    for a,b,c,d in zip([P[0]]+P,P,P[1:],P[2:]+[P[-1]]):
        for k in range(n): t=k/n;Q.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return Q+[P[-1]]
def coilcord(P,m,par,turns_per_m=260,R=.0060,r=.0016):
    S=_spl(P,40);L=sum((S[i+1]-S[i]).length for i in range(len(S)-1));n=int(L*turns_per_m*12);out=[];acc=0;k=0
    D=[0]+[0]*len(S)
    for i in range(1,len(S)): D[i]=D[i-1]+(S[i]-S[i-1]).length
    for q in range(n+1):
        d=q/n*L
        while k<len(S)-2 and D[k+1]<d: k+=1
        t=(d-D[k])/max(D[k+1]-D[k],1e-9);p=S[k].lerp(S[k+1],t);T=(S[k+1]-S[k]).normalized()
        N=T.cross(Vector((0,0,1)));N=N.normalized() if N.length>1e-4 else Vector((1,0,0));B=T.cross(N)
        a=d*turns_per_m*math.tau;out.append(tuple(p+N*R*math.cos(a)+B*R*math.sin(a)))
    w=wire(out,r,m);w.parent=par;return w
def deskphone(loc,rz=0,s=1,m=None,par=None):
    # Western Electric 2500 touch-tone desk phone, built from reference photos (real size x K so old scenes keep their scale)
    m=m or blk
    if m is blk: m=mat('we_blk',(.012,.012,.013),.12)
    K=4.2;e=E(loc,rz,par);e.scale=(s,)*3;G=E(par=e);G.scale=(K,)*3
    plate=mat('we_plate',(.045,.047,.05),.75);key_=mat('we_key',(.78,.79,.80),.25,metal=.4);rub=mat('we_rub',(.02,.02,.02),.8)
    _ext('we_body',[(-.108,.006),(-.108,.050),(-.100,.058),(-.02,.096),(-.006,.102),(.108,.102),(.114,.096),(.114,.006)],-.100,.100,m,G,.020,8)
    for x in(-.080,.080):
        for y in(-.085,.085): cyl(mat('we_foot',(.25,.12,.06),.6),(x,y,.003),.011,.006,G)
    a=math.atan2(.096-.058,-.02+.100);P=E((0,-.058,.078),0,G);P.rotation_euler=(a,0,0)
    box((0,-.004,.001),(.150,.090,.004),plate,.003,P)
    for r in range(4):
        for c in range(3): box((-.024+c*.024,.028-r*.0165,.0055),(.0165,.0125,.007),key_,.0018,P)
    box((0,-.040,.004),(.045,.010,.002),mat('we_lbl',(.05,.05,.05),.5),.001,P)
    for x in(-.056,.056):
        _ext('we_fork',[(.032,.098),(.034,.136),(.024,.140),(.016,.123),(-.016,.123),(-.024,.140),(-.034,.136),(-.032,.098)],x-.017,x+.017,m,G,.005,4)
    H=E((0,0,0),0,e);HG=E(par=H);HG.scale=(K,)*3
    hp=[(-.104+i*.0104,0,.140+.012*math.sin(i/20*math.pi)) for i in range(21)]
    w=wire(hp,.017,m);w.parent=HG;w.data.bevel_resolution=4;w.scale=(1,1.25,1)
    for sx in(-1,1):
        c_=E((sx*.104,0,.124),0,HG);c_.rotation_euler=(0,sx*.18,0)
        sph(m,(0,0,.006),.036,c_).scale=(1,1,.62);cyl(m,(0,0,-.006),.036,.020,c_);torus(m,(0,0,-.016),.031,.006,c_)
    coilcord([(-.112,0,.106),(-.150,-.04,.05),(-.175,-.10,.004),(-.24,-.06,.004),(-.25,.06,.004),(-.17,.12,.004),(-.12,.10,.012),(-.100,.085,.030)],m,G)
    hk=E((0,0,0),0,H);return e,H
