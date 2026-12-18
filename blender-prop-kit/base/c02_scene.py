import re,os,sys,math
O=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')+'/';C1=O.replace('c02_wanted','c01_red_thread');S=open(C1+'scene.py',encoding='utf-8').read()
def cutsrc(a,b): i=S.index(a);return S[i:S.index(b,i)]
exec(cutsrc('import bpy','# ---- bulbs').replace('os.path.abspath(__file__)','C1+"x"'))
exec(cutsrc('def wire(','def lights('));exec(cutsrc('def numerals(','def outline('));exec(cutsrc('def resamp(','Rp=resamp('));exec(cutsrc("wm=mat('wall'","for k,(y,cc)").replace('15,-1)','20.5,-1)').replace('15,17.5)','20.5,17.5)').replace(',10,10,',',15.5,10,').replace('(x+1,15,5)','(x+1,20.5,5)'))
exec(cutsrc("leaf=mat('leaf'",'def palm('));exec(cutsrc('def bez(','path=[WIN]'))
def tx(n,**k): return mat(n,img=bpy.data.images.load(O+'tex/'+n),**k)
red=mat('red',(.55,.008,.008),.75,em=(.6,.01,.005),es=.10)
def yarn(path,r=.0135):
    Rp=resamp(path,.02);out=[];n=len(Rp)
    for k in range(3):
        Z=[]
        for i,p in enumerate(Rp):
            t=(Rp[min(i+3,n-1)]-Rp[max(i-3,0)]).normalized();u=t.cross(Vector((0,0,1)));u=u.normalized() if u.length>1e-4 else Vector((1,0,0));w=u.cross(t);a=i*.02/.17*math.tau+k*math.tau/3;Z.append(tuple(p+(u*math.cos(a)+w*math.sin(a))*r))
        o=wire(Z,r*1.07,red);o.data.bevel_factor_mapping_end='SPLINE';out.append(o.data)
    return out
def arc(P):
    L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+(Vector(b)-Vector(a)).length)
    def at(s):
        for i in range(1,len(L)):
            if L[i]>=s: u=(s-L[i-1])/max(1e-6,L[i]-L[i-1]);a,b=Vector(P[i-1]),Vector(P[i]);return a.lerp(b,u),(b-a).normalized()
        return Vector(P[-1]),(Vector(P[-1])-Vector(P[-2])).normalized()
    return L[-1],at
def key(o,attr,ts):
    for t,v in ts: setattr(o,attr,v);o.keyframe_insert(attr,frame=F(t))
def pt(loc,e,col=(1,.5,.2),r=.05,ts=None,typ='POINT'):
    l=bpy.data.lights.new('p',typ);l.energy=e;l.color=col;l.shadow_soft_size=r;o=link(bpy.data.objects.new('p',l));o.location=loc
    if ts: key(l,'energy',ts)
    return o
# ================= building with a real room behind the window
BX=34.7;W_,Hh=7.4,3.15;OC=Vector((BX+1,RY,Hh/2));ZF,ZC=1.03,2.08
def slab(x0,x1,y0,y1,z0,z1,m=cream):
    v=[(x-OC.x,y-OC.y,z-OC.z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];o=mesh('slab',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m);o.location=OC
wy,z0,z1=.31,1.39,1.95;ry=.95
slab(BX,BX+2,RY-W_/2,RY-ry,0,Hh);slab(BX,BX+2,RY+ry,RY+W_/2,0,Hh);slab(BX,BX+2,RY-ry,RY+ry,0,ZF);slab(BX,BX+2,RY-ry,RY+ry,ZC,Hh)
slab(BX,BX+.08,RY-ry,RY-wy,ZF,ZC);slab(BX,BX+.08,RY+wy,RY+ry,ZF,ZC);slab(BX,BX+.08,RY-wy,RY+wy,ZF,z0);slab(BX,BX+.08,RY-wy,RY+wy,z1,ZC)
slab(BX+1.92,BX+2,RY-ry,RY-.36,ZF,ZC);slab(BX+1.92,BX+2,RY+.36,RY+ry,ZF,ZC);slab(BX+1.92,BX+2,RY-.36,RY+.36,1.98,ZC)
v=[(BX-.2,RY-W_/2-.2,Hh),(BX+2.2,RY-W_/2-.2,Hh),(BX+1,RY-W_/2-.2,Hh+.85),(BX-.2,RY+W_/2+.2,Hh),(BX+2.2,RY+W_/2+.2,Hh),(BX+1,RY+W_/2+.2,Hh+.85)]
mesh('roof',v,[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)],kraft)
glass=mat('glass',(.015,.017,.02),.12)
for r in range(3):
    for k in range(5):
        y=RY+(k-2)*1.42;z=.55+r*1.02;on=r==1 and k==2
        if on:
            for dy in(-.335,.335): box((BX-.015,y+dy,z+.1),(.05,.05,.66),paper,.006)
            for dz in(-.305,.305): box((BX-.015,y,z+.1+dz),(.05,.72,.05),paper,.006)
        else:
            box((BX-.015,y,z+.1),(.05,.72,.66),paper,.006);box((BX-.035,y,z+.1),(.03,.62,.56),glass,0);box((BX-.055,y,z+.1),(.02,.025,.56),paper,0);box((BX-.055,y,z+.1),(.02,.62,.022),paper,0)
        box((BX-.07,y,z-.25),(.12,.8,.035),kraft,.004)
    if r: box((BX-.03,RY,r*1.02+.02),(.07,W_,.04),paper,.004)
lit=mat('lit',(1,.6,.25),.6,em=(1,.33,.05),es=.85);sh=box((BX+.03,RY,1.67),(.01,.62,.56),lit,0)
for k in range(12):
    f=F(.25)+k*2;u=ease(k/11);sh.scale=(1,1,1-.97*u);sh.location.z=1.67+.28*.97*u;sh.keyframe_insert('scale',frame=f);sh.keyframe_insert('location',frame=f)
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=A+'characters/Ivan.glb');new=[o for o in bpy.data.objects if o not in before];blk=mat('black',(.004,.003,.003),1);hm=link(bpy.data.objects.new('man',None))
for o in new:
    if o.parent is None: o.parent=hm
hm.rotation_euler=(0,0,math.radians(-58));fl=link(bpy.data.objects.new('flat',None));hm.parent=fl;fl.scale=(.02,.60,.60);fl.location=(BX+.015,RY+.08,.765);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();import bmesh
for o in new:
    if o.type=='MESH' and 'Icosphere' not in o.name:
        b=bmesh.new();b.from_mesh(o.evaluated_get(dg).to_mesh());b.transform(o.matrix_world);bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,1.392),plane_no=(0,0,1),clear_inner=True);me=bpy.data.meshes.new('m');b.to_mesh(me);me.materials.clear();me.materials.append(blk);q=link(bpy.data.objects.new('manc',me));key(q,'location',[(0,(0,0,0)),(.15,(0,.01,0)),(.75,(0,.75,0))])
    o.hide_render=True
prim(bpy.ops.mesh.primitive_uv_sphere_add,redp,(BX-.17,RY-.05,1.37),radius=.07)
WIN=(BX-.16,RY-.05,1.36);yarn([WIN]+bez(WIN,(33.4,RY-.45,.75),(32.2,RY-1.0,.10),(29,yc(29)-.55,.09),40)+[(22,yc(22)-.3,.09)])
wl=bpy.data.lights.new('wl','AREA');wl.color=(1,.5,.18);wl.size=.6;o=link(bpy.data.objects.new('wl',wl));o.location=(BX-.15,RY,1.68);o.rotation_euler=(0,math.pi/2,0);key(wl,'energy',[(0,24),(.8,3)])
for k,(y,cc) in enumerate(((RY-4.6,(1,.03,.02)),(RY+4.6,(.04,.14,1)))):
    l=bpy.data.lights.new('pol','SPOT');l.color=cc;l.spot_size=1.9;l.spot_blend=1;l.shadow_soft_size=.08;o=link(bpy.data.objects.new('pol',l));o.location=(30.4,y,.45);o.rotation_mode='QUATERNION';o.rotation_quaternion=(Vector((BX,RY,1.7))-o.location).to_track_quat('-Z','Y')
    for f in range(0,40): u=((f+N)/FPS-13.1)*1.9+k*.5;l.energy=1100*max(0,math.sin(u*math.tau))**1.5*max(0,1-f/34);l.keyframe_insert('energy',frame=f)
for x,y,h in((33.6,RY-4.2,1.9),(34,RY+4.3,2.2),(33.3,RY+3.2,1.4)):
    prim(bpy.ops.mesh.primitive_cylinder_add,kraft,(x,y,.2),radius=.05,depth=.4)
    for k in range(3): prim(bpy.ops.mesh.primitive_cone_add,leaf,(x,y,.4+h*.25*(k+.6)),radius1=.55-.14*k,radius2=.02,depth=h*.42,vertices=9)
# room furniture
wallp=mat('wallp',(.42,.33,.22),.95,bump=.3);floor=mat('floor',(.20,.11,.055),.7,bump=.3);cloth=mat('cloth',(.17,.20,.21),.95,bump=.5);bk=mat('bk',(.03,.03,.032),.4)
slab(BX+.08,BX+1.92,RY-ry,RY+ry,ZF,ZF+.012,floor);slab(BX+.08,BX+1.92,RY-ry+.0,RY-ry+.01,ZF,ZC,wallp);slab(BX+.08,BX+1.92,RY+ry-.01,RY+ry,ZF,ZC,wallp);slab(BX+1.91,BX+1.92,RY-ry,RY-.36,ZF,ZC,wallp);slab(BX+1.91,BX+1.92,RY+.36,RY+ry,ZF,ZC,wallp)
dx,dy=BX+1.35,RY-.66
box((dx,dy,1.36),(.95,.42,.03),kraft,.005)
for a in(-.43,.43):
    for b_ in(-.17,.17): box((dx+a,dy+b_,1.195),(.03,.03,.31),kraft,.003)
box((dx-.05,dy,1.385),(.30,.22,.018),bk,.004);o=box((dx-.05,dy-.12,1.49),(.30,.012,.2),bk,.004);scg=mat('scg',(0,0,0),.4,em=(.25,.9,.55),es=1.3);box((dx-.05,dy-.111,1.49),(.26,.004,.165),scg,0)
for r in range(5): box((dx-.07+(r%2)*.02,dy-.107,1.55-r*.027),(.16-.02*(r*7%4),.003,.008),bk,0)
box((dx+.26,dy+.02,1.395),(.05,.12,.035),bk,.006);wire([(dx+.28,dy-.03,1.40),(dx+.28,dy-.03,1.56)],.004,bk)
for k in range(4): o=box((dx-.34+.03*k,dy+.06-.02*k,1.378+.004*k),(.15,.2,.003),paper,0);o.rotation_euler[2]=.3*k
prim(bpy.ops.mesh.primitive_cylinder_add,brass,(dx+.40,dy-.1,1.47),radius=.008,depth=.2);prim(bpy.ops.mesh.primitive_cone_add,kraft,(dx+.40,dy-.1,1.60),radius1=.09,radius2=.045,depth=.10);pt((dx+.40,dy-.1,1.53),9,r=.03);pt((BX+1.0,RY+.2,1.98),11,r=.1);pt((dx-.05,dy+.1,1.5),.35,(.3,1,.6),.08)
box((BX+1.2,RY+.66,1.12),(1.2,.5,.12),cloth,.03);box((BX+1.65,RY+.66,1.20),(.22,.4,.07),paper,.03);box((BX+.55,RY+.60,1.22),(.36,.26,.07),mat('case',(.25,.10,.05),.6,bump=.2),.02)
# ================= rolodex
RX0,RY0,RZ=41.2,2.7,1.85;hub=link(bpy.data.objects.new('hub',None));hub.location=(RX0,RY0,RZ);NC=44
cm=[tx(f'card{i}.jpg',rough=.85) for i in range(6)]
for i in range(NC):
    if i>=NC-11: continue
    a=i*math.tau/NC;w,h=2.25,1.39;m=cm[0 if i==0 else 1+(i*3)%5];r0=.42
    o=mesh('card',[(-.012,w/2,r0),(-.012,-w/2,r0),(-.012,-w/2,r0+h),(-.012,w/2,r0+h)],[(0,1,2,3)],m,[(0,0),(1,0),(1,1),(0,1)]);o.rotation_euler=(0,a,0);o.parent=hub;s_=o.modifiers.new('s','SOLIDIFY');s_.thickness=.018
for s_ in(-1,1):
    prim(bpy.ops.mesh.primitive_cylinder_add,bk,(0,s_*1.22,0),hub,radius=.55,depth=.08,rotation=(math.pi/2,0,0),vertices=64);prim(bpy.ops.mesh.primitive_torus_add,steel,(0,s_*1.27,0),hub,major_radius=.47,minor_radius=.03,rotation=(math.pi/2,0,0))
    prim(bpy.ops.mesh.primitive_cylinder_add,steel,(RX0,RY0+s_*1.5,RZ),radius=.26,depth=.26,rotation=(math.pi/2,0,0),vertices=48);o=box((RX0,RY0+s_*1.42,.95),(.5,.08,1.9),bk,.03)
prim(bpy.ops.mesh.primitive_cylinder_add,steel,(0,0,0),hub,radius=.40,depth=2.4,rotation=(math.pi/2,0,0),vertices=48);box((RX0,RY0,.07),(2.3,3.1,.12),bk,.04)
T_A,T_B=1.2,5.05;turn=3.5*math.tau
for f in range(N):
    t=f/FPS;u=max(0,min(1,(t-T_A)/(T_B-T_A)));a=-turn*(1-u)**2.4
    if t>T_B: a=.045*math.exp(-(t-T_B)*7)*math.sin((t-T_B)*26)
    hub.rotation_euler=(0,a,0);hub.keyframe_insert('rotation_euler',frame=f)
pt((RX0-3.2,RY0-.4,5.6),0,(1,.66,.36),.25,ts=[(1.5,60),(2.5,420),(7.5,420),(8.6,160)])
# ================= hunting needle: card -> poster
PX,PY=42.6,-5.2;PW,PH=3.05,4.26;Z0=.55
top=(RX0-.03,RY0-.95,RZ+1.62);hit_=(PX-.06,PY-.18,Z0+PH*.635)
np_=[top]+bez(top,(RX0-1.6,RY0-.6,RZ+2.1),(RX0-2.6,RY0-3.4,3.5),(RX0-1.6,PY+3.4,3.75),40)+bez((RX0-1.6,PY+3.4,3.75),(RX0-1.0,PY+2.0,3.85),(PX-1.2,PY+.75,hit_[2]+.35),hit_,30)
LN,at=arc(np_);ys=yarn(np_);ne=link(bpy.data.objects.new('needle',None));prim(bpy.ops.mesh.primitive_cone_add,steel,(0,0,.40),ne,radius1=.036,radius2=.004,depth=1.0,vertices=20);prim(bpy.ops.mesh.primitive_torus_add,steel,(0,0,-.09),ne,major_radius=.045,minor_radius=.014,rotation=(math.pi/2,0,0));ne.rotation_mode='QUATERNION';ne.scale=(.8,)*3
T0,T1=6.15,8.95
for f in range(int(F(5.2)),int(F(9.2))):
    u=max(0,min(1,(f/FPS-T0)/(T1-T0)));u=.35*u+.65*u**2.6;s=.02+(LN-.66-.02)*u;p,d=at(s);ne.location=p;ne.rotation_quaternion=d.to_track_quat('Z','Y');ne.keyframe_insert('location',frame=f);ne.keyframe_insert('rotation_quaternion',frame=f);v_=f/FPS>=T0-.2;ne.hide_render=not v_;ne.keyframe_insert('hide_render',frame=f)
    for c in ne.children: c.hide_render=not v_;c.keyframe_insert('hide_render',frame=f)
    for c in ys: c.bevel_factor_end=max(.0005,s/LN);c.keyframe_insert('bevel_factor_end',frame=f)
prim(bpy.ops.mesh.primitive_uv_sphere_add,redp,(RX0-.05,RY0-.95,RZ+1.62),radius=.07)
# ================= poster, cutout, name
box((PX+.06,PY,Z0+PH/2),(.08,PW+.35,PH+.35),mat('board',(.13,.07,.035),.7,bump=.4),.02)
for s_ in(-1,1): o=box((PX+.45,PY+s_*1.2,Z0+PH/2-.3),(.12,.14,PH+1.0),kraft,.01);o.rotation_euler[1]=-.14
n=14;v=[];uv=[];fa=[]
for j in range(n+1):
    for i in range(n+1): a=i/n;b=j/n;cr=.22*max(0,a+b-1.72)**1.4+.16*max(0,(1-a)+(1-b)-1.75)**1.3;v.append((PX-.004-cr,PY+PW/2-PW*a,Z0+PH*b))
for j in range(n):
    for i in range(n): a=j*(n+1)+i;fa.append((a,a+1,a+n+2,a+n+1));uv+=[(i/n,j/n),((i+1)/n,j/n),((i+1)/n,(j+1)/n),(i/n,(j+1)/n)]
mesh('poster',v,fa,tx('poster.jpg',rough=.9,bump=.1),uv,True)
for y in(-PW/2+.12,PW/2-.12): prim(bpy.ops.mesh.primitive_uv_sphere_add,redp,(PX-.05,PY+y,Z0+PH-.12),radius=.07)
im=bpy.data.images.load(O+'tex/kevin.png');ar=im.size[0]/im.size[1];h=3.0;w=h*ar;e=link(bpy.data.objects.new('kev',None));e.location=(PX-1.2,PY+2.75,.03);e.rotation_euler=(0,0,-math.pi/2+.12)
pv=link(bpy.data.objects.new('kp',None));pv.parent=e;p=mesh('kevin',[(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[(0,1,2,3)],mat('kevin',img=im,rough=.9,alpha=True),[(0,0),(1,0),(1,1),(0,1)]);p.parent=pv;q=mesh('st',[(-.2,.02,0),(.2,.02,0),(.1,.02,1.3),(-.1,.02,1.3),(0,.7,0)],[(0,1,2,3),(0,4,3),(1,4,2)],kraft);q.parent=pv
def popup(o,t0,dur=.62):
    for k in range(20): u=k/19;o.rotation_euler=(math.radians(-88*(1-back(u))),0,0);o.keyframe_insert('rotation_euler',frame=F(t0)+k*dur*FPS/19)
popup(pv,9.0)
bx=0;txt=[('KEVIN',9.50,2.2),('MITNICK',9.90,-1.3)]
for wd_,t0,yy in txt:
    e=link(bpy.data.objects.new('nm',None));e.location=(PX-2.35,PY+yy,.03);e.rotation_euler=(0,0,-math.pi/2);o=numerals(wd_,.92,.07);hd_=link(bpy.data.objects.new('nh',None));hd_.parent=e;o.parent=hd_;o.rotation_euler=(math.pi/2,0,0);popup(hd_,t0,.5)
ps=bpy.data.lights.new('ps','SPOT');ps.color=(1,.74,.46);ps.spot_size=1.15;ps.spot_blend=.6;ps.shadow_soft_size=.15;o=link(bpy.data.objects.new('ps',ps));o.location=(PX-5.2,PY+2.0,6.4);o.rotation_mode='QUATERNION';o.rotation_quaternion=(Vector((PX-.4,PY+.2,1.9))-o.location).to_track_quat('-Z','Y');key(ps,'energy',[(0,0),(8.92,0),(8.97,1900),(9.03,200),(9.1,1500),(9.25,1250),(15,1250)])
# ================= the run, city to city
n_=[math.radians(v) for v in(29.5,45.5,37.5,-96)];nn=(math.sin(n_[0])+math.sin(n_[1]))/2;CC=math.cos(n_[0])**2+2*nn*math.sin(n_[0]);rr0=math.sqrt(CC-2*nn*math.sin(n_[2]))/nn
def alb(lo,la): t=nn*(math.radians(lo)-n_[3]);r=math.sqrt(CC-2*nn*math.sin(math.radians(la)))/nn;return r*math.sin(t),rr0-r*math.cos(t)
sd=alb(-117.2,32.8);kk=34/(alb(-78.64,35.78)[0]-sd[0]);P=lambda lo,la:((alb(lo,la)[0]-sd[0])*kk,(alb(lo,la)[1]-sd[1])*kk)
ct=[P(-118.24,34.05),P(-115.14,36.17),P(-104.99,39.74),P(-122.33,47.61),P(-78.64+.9,35.78-.5)]
rp=[(*ct[0],.07)];ends=[0]
for a,b in zip(ct,ct[1:]):
    a,b=Vector(a),Vector(b);nr=Vector((-(b-a).y,(b-a).x))*.11;m1=a.lerp(b,.33)+nr;m2=a.lerp(b,.66)+nr;rp+=bez((*a,.07),(*m1,.07),(*m2,.07),(*b,.07),40);ends.append(arc(rp)[0])
LR,ar_=arc(rp);ry_=yarn(rp,.026)
def drop(o,t,z): key(o,'location',[(0,(o.location.x,o.location.y,z+30)),(t-.22,(o.location.x,o.location.y,z+3.5)),(t,(o.location.x,o.location.y,z))])
Tm=[11.3,12.1,13.2,14.95,18]
for (x,y),t in zip(ct,[11.2]+Tm[1:]):
    e=link(bpy.data.objects.new('pin',None));prim(bpy.ops.mesh.primitive_cylinder_add,steel,(0,0,.45),e,radius=.03,depth=.9);prim(bpy.ops.mesh.primitive_uv_sphere_add,redp,(0,0,1.0),e,radius=.24);e.location=(x,y,0);drop(e,t,0)
def sat(t):
    if t<=Tm[0]: return .01
    for i in range(4):
        if t<=Tm[i+1]: return ends[i]+(ends[i+1]-ends[i])*ease((t-Tm[i])/(Tm[i+1]-Tm[i]))
    return LR
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=A+'vehicles/car_b05.glb');new=[o for o in bpy.data.objects if o not in before];car=link(bpy.data.objects.new('car',None));ci=link(bpy.data.objects.new('ci',None));ci.parent=car;ci.rotation_euler=(0,0,math.pi/2);ci.scale=(.42,)*3
for o in new:
    if o.parent is None: o.parent=ci
o=pt((-.2,0,1.6),30,(1,.7,.4),.2);o.parent=car
hl=bpy.data.lights.new('hl','SPOT');hl.color=(1,.82,.5);hl.energy=160;hl.spot_size=1.0;hl.spot_blend=.7;hl.shadow_soft_size=.04;h_=link(bpy.data.objects.new('hl',hl));h_.parent=car;h_.location=(.85,0,.38);h_.rotation_euler=(0,math.radians(-78),0)
for f in range(int(F(10.8)),N):
    s=sat(f/FPS);p,d=ar_(s);car.location=p;car.rotation_euler=(0,0,math.atan2(d.y,d.x));car.keyframe_insert('location',frame=f);car.keyframe_insert('rotation_euler',frame=f)
    for c in ry_: c.bevel_factor_end=max(.0005,s/LR);c.keyframe_insert('bevel_factor_end',frame=f)
prev=None;k=0
for i in range(26):   # telephone poles rise behind him
    s=ends[0]+1.1+i*1.55
    if s>ends[3]+9: break
    p,d=ar_(s);sdv=Vector((-d.y,d.x,0))*.62;b=p+sdv;t=next((q/FPS for q in range(int(F(11.2)),N+60) if sat(q/FPS)>=s),99)+.12
    if t>15: break
    e=link(bpy.data.objects.new('pole',None));prim(bpy.ops.mesh.primitive_cylinder_add,kraft,(0,0,.62),e,radius=.035,depth=1.25);box((0,0,1.12),(.04,.62,.05),kraft,.004,e);box((0,0,.95),(.04,.46,.04),kraft,.004,e);e.location=(b.x,b.y,0);e.rotation_euler[2]=math.atan2(d.y,d.x)
    for q in range(12): e.scale=(1,1,max(.01,back(q/11)));e.keyframe_insert('scale',frame=F(t)+q)
    tops=[b+Vector((-d.y,d.x,0))*w_+Vector((0,0,1.16)) for w_ in(-.27,.27)]
    if prev:
        for a,c in zip(prev,tops):
            W=[a.lerp(c,j/12)-Vector((0,0,.55*(j/12)*(1-j/12))) for j in range(13)];o=wire([tuple(x) for x in W],.011,bk);c_=o.data;c_.bevel_factor_mapping_end='SPLINE';key(c_,'bevel_factor_end',[(0,0.001),(t+.2,.001),(t+.5,1)])
    prev=tops
# ================= camera: keeps the exact motion of chunk 1
exec(cutsrc('K=[(0,','def samp('));K=[(a-15,b,c) for a,b,c in K]
K=K[:-1]+[(0,(33.2,2.36,1.74),(34.6,2.494,1.665)),(.7,(34.0,2.45,1.69),(35.6,2.45,1.62)),(1.5,(34.95,2.50,1.68),(36.4,2.30,1.50)),(2.4,(35.75,2.55,1.66),(38,2.55,1.72)),(3.1,(36.9,2.60,1.80),(41,2.7,2.5)),(4.6,(37.5,2.60,2.75),(41.1,2.7,2.75)),(6.1,(38.1,2.35,2.95),(41.1,2.45,2.85)),(7.3,(37.4,-.6,3.1),(41.5,-2.6,2.8)),(8.5,(36.4,-3.4,2.8),(42.4,-4.7,2.65)),(9.3,(34.2,-4.2,2.6),(42.4,-4.6,1.95)),(10.8,(33.4,-4.4,2.6),(42.4,-4.5,1.85)),(11.5,(27,-9.0,7.2),(14,0,.5)),(12.2,(13,-8.5,10.0),(5.0,4.5,0)),(13.4,(8.8,-3.2,10.2),(5.2,8.2,0)),(15.0,(6.5,.5,9.6),(2.2,12.6,0)),(16,(6,2,9.4),(1.5,14,0))]
def samp(i,k,t):
    if t<=K[0][0]: return K[0][i][k]
    for a,b in zip(K,K[1:]):
        if t<=b[0]: u=(t-a[0])/(b[0]-a[0]);return a[i][k]+(b[i][k]-a[i][k])*u
    return K[-1][i][k]
def sm(i,k,f):
    s=0;w=0
    for d in range(-24,25): g_=math.exp(-d*d/(2*8.5**2));s+=g_*samp(i,k,(f+d)/FPS);w+=g_
    return s/w
_n={'math':math,'FPS':FPS};exec(cutsrc('K=[(0,','cd=bpy.data.cameras').split('cd=bpy')[0],_n);own=sm;c1sm=_n['sm']
def sm(i,k,f,_c={}):
    if f>=45: return own(i,k,f)
    if (i,k) not in _c: v1=c1sm(i,k,449)-c1sm(i,k,448);_c[i,k]=(c1sm(i,k,449)+v1-own(i,k,0),v1-(own(i,k,1)-own(i,k,0)))
    d,m=_c[i,k];u=f/45;return own(i,k,f)+d*(2*u**3-3*u*u+1)+m*45*(u**3-2*u*u+u)
cd=bpy.data.cameras.new('cam');cam=link(bpy.data.objects.new('cam',cd));sc.camera=cam;cd.lens=30;cd.clip_start=.02;cd.dof.use_dof=True;cam.rotation_mode='QUATERNION'
sp=bpy.data.lights.new('lamp','SPOT');sp.color=(1,.66,.36);sp.spot_blend=.85;sp.shadow_soft_size=.28;lo=link(bpy.data.objects.new('lamp',sp));lo.rotation_mode='QUATERNION'
for f in range(N):
    t=f/FPS;P_=Vector([sm(1,k,f) for k in range(3)]);T=Vector([sm(2,k,f) for k in range(3)]);cam.location=P_;cam.rotation_quaternion=(T-P_).to_track_quat('-Z','Y');cd.dof.focus_distance=(T-P_).length;hi=ease((t-11.2)/1.2);cd.dof.aperture_fstop=.75+1.6*hi
    lp=Vector((T.x-2.4-2*hi,T.y-2.6-3*hi,6.6+8*hi));lo.location=lp;lo.rotation_quaternion=(Vector((T.x,T.y,.3))-lp).to_track_quat('-Z','Y');sp.spot_size=math.radians(62+26*hi)
    for o,q in((cam,'location'),(cam,'rotation_quaternion'),(lo,'location'),(lo,'rotation_quaternion'),(cd.dof,'focus_distance'),(cd.dof,'aperture_fstop'),(sp,'spot_size')): o.keyframe_insert(q,frame=f)
key(sp,'energy',[(0,420),(2.2,300),(3.2,500),(7.2,900),(8.8,750),(10.9,500),(11.5,5200),(15,6500)])
exec(cutsrc('rim=bpy.data.lights.new','# ---- render'))
exec(S[S.index('# ---- render'):].replace("D+'frames","O+'frames_v2").replace("D+f'{os.environ","O+f'{os.environ").replace("D+'stills'","O+'stills'"))
