import bpy,math,json,random,sys,os
from mathutils import Vector,Matrix
D=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')+'/';A=D
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;FPS=30;N=450;sc.render.fps=FPS;sc.frame_start=0;sc.frame_end=N-1
random.seed(4);F=lambda t:t*FPS
def yc(x): return x*2.494/34
def link(o): sc.collection.objects.link(o);return o
def mat(name,col=(.8,.8,.8),rough=.8,img=None,em=None,es=0,metal=0,bump=0,alpha=False,sat=None,tint=None,bs=40,emi=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if img:
        i=n.new('ShaderNodeTexImage');i.image=bpy.data.images.load(D+img) if isinstance(img,str) else img;l.new(i.outputs[0],b.inputs['Base Color'])
        if alpha: l.new(i.outputs[1],b.inputs['Alpha']);m.surface_render_method='DITHERED'
        i.extension='EXTEND' if not alpha else 'CLIP'
        if emi: l.new(i.outputs[0],b.inputs['Emission Color']);b.inputs['Base Color'].default_value=(0,0,0,1);nt_=m.node_tree;nt_.links.remove(b.inputs['Base Color'].links[0])
    if em: b.inputs['Emission Color'].default_value=(*em,1)
    b.inputs['Emission Strength'].default_value=es
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bs;t.inputs['Detail'].default_value=6;c=n.new('ShaderNodeTexCoord');l.new(c.outputs['Object'],t.inputs['Vector']);p=n.new('ShaderNodeBump');p.inputs['Strength'].default_value=bump;p.inputs['Distance'].default_value=.02;l.new(t.outputs[0],p.inputs['Height']);l.new(p.outputs[0],b.inputs['Normal'])
    return m
def ease(x): x=max(0,min(1,x));return x*x*(3-2*x)
def back(x): x=max(0,min(1,x))-1;return x*x*(2.4*x+1.4)+1
def mesh(name,v,f,m=None,uv=None,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
    if uv:
        u=me.uv_layers.new()
        for k,c in enumerate(uv): u.data[k].uv=c
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    return link(bpy.data.objects.new(name,me))
def box(c,s,m,bev=.01,par=None):
    x,y,z=[q/2 for q in s];v=[(a*x,b*y,e*z) for a in(-1,1) for b in(-1,1) for e in(-1,1)]
    o=mesh('box',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m);o.location=c
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    if par: o.parent=par
    return o
def prim(fn,m,loc=(0,0,0),par=None,**k):
    fn(location=loc,**k);o=bpy.context.object;o.data.materials.append(m);o.data.shade_smooth()
    if par: o.parent=par
    return o
paper=mat('paper',img='tex/paper.jpg',rough=.92,bump=.25);cream=mat('cream',(.78,.70,.55),.9,bump=.3);kraft=mat('kraft',(.36,.23,.12),.95,bump=.35)
steel=mat('steel',(.75,.75,.76),.22,metal=1);brass=mat('brass',(.75,.5,.2),.3,metal=1);redp=mat('redp',(.5,.015,.012),.28);dark=mat('dark',(.02,.018,.016),.5)
# ---- table + map
g=json.load(open(D+'tex/geo.json'));X0,X1,Y0,Y1=g['ext'];RX,RY=g['raleigh']
wood=mat('wood',(.07,.035,.018),.45,bump=.4);box((17,3,-.2),(90,60,.3),wood,0)
nx,ny=160,100;v=[];uv=[];fa=[]
for j in range(ny+1):
    for i in range(nx+1):
        x=X0+(X1-X0)*i/nx;y=Y0+(Y1-Y0)*j/ny;v.append((x,y,.012+.012*math.sin(x*1.1+y*.6)*math.sin(y*.9)))
for j in range(ny):
    for i in range(nx):
        a=j*(nx+1)+i;fa.append((a,a+1,a+nx+2,a+nx+1));uv+=[(i/nx,j/ny),((i+1)/nx,j/ny),((i+1)/nx,(j+1)/ny),(i/nx,(j+1)/ny)]
bpy.data.images.load(D+'tex/map.jpg')
mesh('map',v,fa,mat('map',img='tex/map.jpg',rough=.85,bump=.18,bs=9),uv,True)
# ---- bulbs
BC=[(1,.42,.10),(1,.10,.05),(.25,.9,.25),(1,.62,.22),(.2,.45,1)]
bm=[mat(f'b{i}',c,.3,em=c,es=14) for i,c in enumerate(BC)];wb=mat('wb',(1,.55,.2),.3,em=(1,.52,.18),es=16)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.03);b0=bpy.context.object;bme=[]
for m in bm+[wb]:
    q=b0.data.copy();q.materials.clear();q.materials.append(m);q.shade_smooth();bme.append(q)
bpy.data.objects.remove(b0)
def bulb(p,k,s=1,t=None):
    o=link(bpy.data.objects.new('bulb',bme[k]));o.location=p;o.visible_shadow=False
    if t is None: o.scale=(s,)*3
    else:
        o.scale=(.001,)*3;o.keyframe_insert('scale',frame=F(t));o.scale=(s*1.5,)*3;o.keyframe_insert('scale',frame=F(t)+3);o.scale=(s,)*3;o.keyframe_insert('scale',frame=F(t)+7)
    return o
def wire(pts,r,m,cyc=False):
    c=bpy.data.curves.new('w','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    c.materials.append(m);return link(bpy.data.objects.new('w',c))
def lights(a,b,sag=.14,n=9,off=0):
    P=[Vector(a).lerp(Vector(b),i/24)-Vector((0,0,sag*4*(i/24)*(1-i/24))) for i in range(25)];wire(P,.007,dark)
    for i in range(n): u=(i+.5)/n;p=Vector(a).lerp(Vector(b),u)-Vector((0,0,sag*4*u*(1-u)+.035));bulb(p,(i+off)%5,.95)
# ---- paper houses
def house(i,x,y,w,rz=0):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=A+f'buildings/houses/house_{i:02d}.glb');new=[o for o in bpy.data.objects if o not in before]
    e=link(bpy.data.objects.new('H',None))
    for o in new:
        if o.parent is None: o.parent=e
    bpy.context.view_layer.update();pts=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];wd=max(p.x for p in pts)-min(p.x for p in pts);s=w/wd
    e.scale=(s,)*3;e.location=(x,y,.02);e.rotation_euler[2]=rz
    for o in new:
        for ms in (o.material_slots if o.type=='MESH' else []):
            m=ms.material;nt=m.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.93;lk=b.inputs['Base Color'].links
            if lk and not any(n.name=='PAPER' for n in nt.nodes):
                h=nt.nodes.new('ShaderNodeHueSaturation');h.name='PAPER';h.inputs['Saturation'].default_value=.42;k=nt.nodes.new('ShaderNodeMix');k.data_type='RGBA';k.blend_type='MULTIPLY';k.inputs[0].default_value=1;k.inputs[7].default_value=(1,.88,.70,1);src=lk[0].from_socket;nt.links.new(src,h.inputs['Color']);nt.links.new(h.outputs[0],k.inputs[6]);nt.links.new(k.outputs[2],b.inputs['Base Color'])
    print('house',i,s*(max(p.z for p in pts)))
    return s*max(p.z for p in pts)
hs=[(3,-1.9,1.7),(9,.15,1.7),(14,2.2,1.7),(17,4.1,1.5)]
for i,x,w in hs: house(i,x,1.75,w)
posts=[-2.9,-.9,1.15,3.2,4.9]
for x in posts: prim(bpy.ops.mesh.primitive_cylinder_add,kraft,(x,.62,.55),radius=.025,depth=1.1)
for k in range(4): lights((posts[k],.62,1.08),(posts[k+1],.62,1.08),.12,10,k*2)
for x,z in((-1.9,.5),(.15,.5),(2.2,.5),(4.1,.5)):
    l=bpy.data.lights.new('porch','POINT');l.energy=9;l.color=(1,.5,.18);l.shadow_soft_size=.08;link(bpy.data.objects.new('porch',l)).location=(x,.45,z)
leaf=mat('leaf',(.13,.19,.09),.9,bump=.2)
def palm(x,y,h):
    P=[(x+.12*math.sin(i/10*1.5),y,h*i/10) for i in range(11)];wire(P,.035,kraft);tx,ty,tz=P[-1]
    for k in range(10):
        a=k*math.tau/10+random.random()*.3;L=.55+random.random()*.15;v=[];f=[]
        for j in range(7):
            u=j/6;r=L*u;z=tz+.16*math.sin(u*2.2)-.42*u*u;wd=.075*math.sin(math.pi*min(1,u*.9+.1));c=Vector((tx+r*math.cos(a),ty+r*math.sin(a),z));sd=Vector((-math.sin(a),math.cos(a),0))*wd
            v+=[c-sd-Vector((0,0,.03)),c+Vector((0,0,.012)),c+sd-Vector((0,0,.03))]
        for j in range(6): q=j*3;f+=[(q,q+1,q+4,q+3),(q+1,q+2,q+5,q+4)]
        mesh('leaf',v,f,leaf)
for x,y,h in((-3.1,1.2,2.1),(-2.4,2.6,2.6),(1.18,1.05,1.0),(5.4,2.6,2.7),(5.1,1.5,2.0),(-4.0,2.2,2.3)): palm(x,y,h)
# ---- cardstock numerals
def numerals(txt,size,ex):
    c=bpy.data.curves.new(txt,'FONT');c.body=txt;c.font=bpy.data.fonts.load('C:/Windows/Fonts/georgiab.ttf');c.size=size;c.extrude=ex;c.bevel_depth=.012;c.align_x='CENTER';c.resolution_u=10;c.materials.append(paper);return link(bpy.data.objects.new(txt,c))
def outline(o,step):
    c=o.data.copy();c.extrude=0;c.bevel_depth=0;t=bpy.data.objects.new('t',c);link(t);bpy.context.view_layer.update();me=t.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();from collections import defaultdict
    cnt=defaultdict(int)
    for p in me.polygons:
        for e in p.edge_keys: cnt[e]+=1
    adj=defaultdict(list)
    for (a,b),k in cnt.items():
        if k==1: adj[a].append(b);adj[b].append(a)
    out=[];seen=set();V=[x.co.copy() for x in me.vertices]
    for s in list(adj):
        if s in seen: continue
        loop=[s];seen.add(s);cur=s
        while True:
            nx=[q for q in adj[cur] if q not in seen]
            if not nx: break
            cur=nx[0];seen.add(cur);loop.append(cur)
        acc=0;pr=V[loop[0]];out.append(pr)
        for q in loop[1:]+[loop[0]]:
            acc+=(V[q]-pr).length;pr=V[q]
            if acc>=step: out.append(pr);acc=0
    bpy.data.objects.remove(t);return out
n94=numerals('1994',3.0,.09);n94.rotation_euler=(math.pi/2,0,0);n94.location=(1.45,3.0,1.12);bpy.context.view_layer.update()
pts=sorted(outline(n94,.15),key=lambda p:p.x);w0,w1=pts[0].x,pts[-1].x
for p in pts: q=n94.matrix_world@Vector((p.x,p.y,.12));bulb(q,5,.85,.15+1.3*(p.x-w0)/(w1-w0))
L9=bpy.data.lights.new('l94','AREA');L9.energy=0;L9.keyframe_insert('energy',frame=4);L9.energy=55;L9.keyframe_insert('energy',frame=45);L9.color=(1,.5,.2);L9.size=4;L9.size_y=.6;L9.shape='RECTANGLE';o=link(bpy.data.objects.new('l94',L9));o.location=(1.45,2.2,2.1);o.rotation_euler=(-math.pi/2,0,0)
box((1.45,3.02,1.03),(6.9,.2,.12),kraft,.01)
for x in(-1.8,.4,2.5,4.7): box((x,3.05,.5),(.1,.1,1.0),kraft,.01)
# ---- CRT workstation
beige=mat('beige',(.50,.43,.31),.55,bump=.08,bs=120);scA=mat('scA',(0,0,0),.5,img='tex/scrA.png',emi=True);scB=mat('scB',(0,0,0),.15,img='tex/scrB.png',emi=True)
def flick(m,t,v):
    s=m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    for dt,k in((0,0),(.05,1.5),(.1,.1),(.17,1.2),(.22,.4),(.35,1)): s.default_value=v*k;s.keyframe_insert('default_value',frame=F(t+dt))
def crt(x,y,rz,s,m):
    e=link(bpy.data.objects.new('crt',None));e.location=(x,y,.02);e.scale=(s,)*3;e.rotation_euler[2]=rz
    box((0,.02,.13),(1.35,1.15,.24),beige,.04,e);box((0,.1,.31),(.6,.6,.12),beige,.03,e)
    for z,y2,w,h,d in((.90,-.28,1.36,1.10,.30),(.92,.14,1.18,.96,.62),(.94,.52,.85,.72,.40)): box((0,y2,z),(w,d,h),beige,.06,e)
    box((0,-.425,.92),(1.14,.03,.86),dark,.03,e);box((.35,-.565,.16),(.38,.02,.05),dark,.004,e);box((-.5,-.565,.16),(.05,.02,.03),bm[1],.0,e)
    for k in range(5): box((-.1+.06*k,-.44,.40),(.025,.02,.03),dark,0,e)
    v=[];u=[];f=[];n=16
    for j in range(n+1):
        for i in range(n+1): a=i/n*2-1;b=j/n*2-1;v.append((a*.5,-.445-.05*(1-a*a)*(1-b*b),.92+b*.375))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1));u+=[(i/n,j/n),((i+1)/n,j/n),((i+1)/n,(j+1)/n),(i/n,(j+1)/n)]
    o=mesh('scr',v,f,m,u,True);o.parent=e
    box((0,-.95,.04),(1.25,.42,.07),beige,.02,e)
    for r in range(4):
        for c in range(14): box((-.54+c*.083,-1.09+r*.09,.085),(.07,.075,.035),cream if 0<c<12 else beige,.008,e)
CX=7.0;crt(CX,.95,.0,1.25,scA);crt(CX+1.7,1.6,-.3,.85,scB);flick(scA,3.55,2.6);flick(scB,4.35,2.2)
cl=bpy.data.lights.new('crtl','AREA');cl.color=(1,.12,.05);cl.size=1.1;o=link(bpy.data.objects.new('crtl',cl));o.location=(CX,.2,1.15);o.rotation_euler=(-math.pi/2+math.pi,0,0)
for t,e in((3.5,0),(3.6,45),(3.67,6),(3.76,40),(3.95,26),(7.5,26)): cl.energy=e;cl.keyframe_insert('energy',frame=F(t))
# ---- expert pop-up
im=bpy.data.images.load(D+'tex/expert.png');ar=im.size[0]/im.size[1];h=2.75;w=h*ar
e=link(bpy.data.objects.new('exp',None));EX=10.75;e.location=(EX,1.55,.03)
p=mesh('expert',[(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[(0,1,2,3)],mat('expert',img=im,rough=.9,alpha=True),[(0,0),(1,0),(1,1),(0,1)]);p.parent=e
q=mesh('strut',[(-.2,.02,0),(.2,.02,0),(.1,.02,1.5),(-.1,.02,1.5),(0,.8,0)],[(0,1,2,3),(0,4,3),(1,4,2)],kraft);q.parent=e
for k in range(0,24):
    u=k/23;a=math.radians(-88*(1-back(u)));e.rotation_euler=(a,0,-.12);e.keyframe_insert('rotation_euler',frame=F(5.05)+k*.8)
# ---- THREAD with needle
pins=[];PX0,PX1=12.2,21.2
for i in range(52): x=PX0+(PX1-PX0)*i/51;pins.append((x,yc(x)+(.42 if i%2 else -.42)))
BX=34.7;WIN=(BX-.16,RY-.05,1.36)
sd=Vector((CX+.05,.95-.5*1.25,1.17))
def bez(a,b,c,d,n): return [tuple((1-t)**3*Vector(a)+3*t*(1-t)**2*Vector(b)+3*t*t*(1-t)*Vector(c)+t**3*Vector(d)) for t in [i/n for i in range(1,n+1)]]
path=[WIN]+bez(WIN,(33.4,RY-.45,.75),(32.2,RY-1.0,.10),(29,yc(29)-.55,.09),40)+bez((29,yc(29)-.55,.09),(26,yc(26)-.2,.09),(24,yc(24)-.1,.12),(21.9,yc(21.9),.30),30)+[(x,y,.36) for x,y in reversed(pins)]
def bez(a,b,c,d,n): return [tuple((1-t)**3*Vector(a)+3*t*(1-t)**2*Vector(b)+3*t*t*(1-t)*Vector(c)+t**3*Vector(d)) for t in [i/n for i in range(1,n+1)]]
l=Vector(path[-1]);path+=bez(l,(10.4,-.6,.5),(8.4,-3.4,.75),sd,60)
L=[0]
for a,b in zip(path,path[1:]): L.append(L[-1]+(Vector(b)-Vector(a)).length)
red=mat('red',(.55,.008,.008),.75,em=(.6,.01,.005),es=.10)
nt=red.node_tree;wv=nt.nodes.new('ShaderNodeTexWave');wv.inputs['Scale'].default_value=1;tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(700,3,1);mp.inputs['Rotation'].default_value=(0,0,.0);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.8;bp.inputs['Distance'].default_value=.01
nt.links.new(tc.outputs['UV'],mp.inputs[0]);nt.links.new(mp.outputs[0],wv.inputs[0]);nt.links.new(wv.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
def resamp(P,st):
    P=[Vector(p) for p in P];out=[P[0]];need=st
    for a_,b_ in zip(P,P[1:]):
        Lq=(b_-a_).length;q=need
        while q<=Lq: out.append(a_.lerp(b_,q/Lq));q+=st
        need=q-Lq
    out.append(P[-1]);return out
Rp=resamp(path,.02);TG=[(Rp[min(i+3,len(Rp)-1)]-Rp[max(i-3,0)]).normalized() for i in range(len(Rp))];strands=[]
for k in range(3):
    Z=[]
    for i,(p_,t_) in enumerate(zip(Rp,TG)):
        u_=t_.cross(Vector((0,0,1)));u_=u_.normalized() if u_.length>1e-4 else Vector((1,0,0));w_=u_.cross(t_);a_=i*.02/.17*math.tau+k*math.tau/3;Z.append(tuple(p_+(u_*math.cos(a_)+w_*math.sin(a_))*.0135))
    o=wire(Z,.0145,red);o.data.bevel_factor_mapping_end='SPLINE';strands.append(o.data)
def at(s):
    for i in range(1,len(L)):
        if L[i]>=s: u=(s-L[i-1])/(L[i]-L[i-1]);a,b=Vector(path[i-1]),Vector(path[i]);return a.lerp(b,u),(b-a).normalized()
    return Vector(path[-1]),(Vector(path[-1])-Vector(path[-2])).normalized()
ne=link(bpy.data.objects.new('needle',None));prim(bpy.ops.mesh.primitive_cone_add,steel,(0,0,.40),ne,radius1=.036,radius2=.004,depth=1.0,vertices=20);prim(bpy.ops.mesh.primitive_torus_add,steel,(0,0,-.09),ne,major_radius=.045,minor_radius=.014,rotation=(math.pi/2,0,0))
ne.rotation_mode='QUATERNION';T0,T1=2.35,3.55;S0=L[-1]-9.5
for f in range(0,120):
    u=max(0,min(1,(f/FPS-T0)/(T1-T0)));u=u*u*(1.6-.6*u);s=S0+(L[-1]-.80-S0)*u;p,d=at(s);[(setattr(c,'bevel_factor_end',s/L[-1]),c.keyframe_insert('bevel_factor_end',frame=f)) for c in strands];ne.location=p;ne.rotation_quaternion=d.to_track_quat('Z','Y');ne.keyframe_insert('location',frame=f);ne.keyframe_insert('rotation_quaternion',frame=f)
# ---- 52 pins
bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,segments=24,ring_count=14);a=bpy.context.object;a.data.shade_smooth();hd=a.data;bpy.data.objects.remove(a);bpy.ops.mesh.primitive_cylinder_add(radius=.013,depth=.55);a=bpy.context.object;nd=a.data;nd.materials.append(steel);bpy.data.objects.remove(a)
h1=hd.copy();h1.materials.append(redp);h2=hd.copy();h2.materials.append(mat('ivory',(.75,.66,.48),.25))
for i,(x,y) in enumerate(pins):
    o=link(bpy.data.objects.new('pin',nd));o.location=(x,y,.27);o=link(bpy.data.objects.new('ph',h1 if i%2 else h2));o.location=(x,y,.57)
NX=17.2
for ch,s in(('5',1),('2',-1)):
    o=numerals(ch,3.3,.14);o.rotation_euler=(math.pi/2,0,-math.pi/2);o.location=(NX,yc(NX)+s*1.7,.02)
# ---- FBI dominoes
PL,PD,NP=2.75,.95,9;FX=23.2;pw=PL*1100/1423;pms=[mat(f'fbi{i}',img=f'tex/fbi{i}.jpg',rough=.9) for i in range(3)]
pages=[]
for i in range(NP):
    e=link(bpy.data.objects.new('pg',None));x=FX+i*PD;e.location=(x,yc(x)+1.35,.03)
    o=mesh('page',[(0,pw/2,0),(0,-pw/2,0),(0,-pw/2,PL),(0,pw/2,PL)],[(0,1,2,3)],pms[[0,1,2][i%3] if i else 0],[(0,0),(1,0),(1,1),(0,1)]);o.parent=e;m=o.modifiers.new('s','SOLIDIFY');m.thickness=.035;m.offset=-1;pages.append(e)
hit=math.asin(PD/PL);TD,dt=10.95,.15;end=math.radians(86)
for f in range(int(F(TD))-1,N):
    t=f/FPS-TD;ang=[0]*NP
    if t>0:
        k=min(NP-1,int(t/dt))
        ang[k]=hit*min(1,(t-k*dt)/dt)**1.6 if k<NP-1 or t<NP*dt else 0
        if k==NP-1: u=(t-k*dt)/.42;ang[k]=min(end,end*min(1,u)**2.0)
        for i in range(k-1,-1,-1): ang[i]=ang[i+1]+math.asin(PD*math.cos(ang[i+1])/PL)
    for e,a in zip(pages,ang): e.rotation_euler=(0,a,0);e.keyframe_insert('rotation_euler',frame=f)
# ---- paper apartment block, front faces -x
W_,Hh=7.4,3.15;box((BX+1.0,RY,Hh/2),(2,W_,Hh),cream,.02)
v=[(BX-.2,RY-W_/2-.2,Hh),(BX+2.2,RY-W_/2-.2,Hh),(BX+1,RY-W_/2-.2,Hh+.85),(BX-.2,RY+W_/2+.2,Hh),(BX+2.2,RY+W_/2+.2,Hh),(BX+1,RY+W_/2+.2,Hh+.85)]
mesh('roof',v,[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)],kraft)
glass=mat('glass',(.015,.017,.02),.12);lit=mat('lit',(1,.6,.25),.6,em=(1,.33,.05),es=0);s_=lit.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
for t,k in((0,.0),(12.75,.0),(12.85,1.2),(12.92,.1),(13.02,.75),(15,.85)): s_.default_value=k;s_.keyframe_insert('default_value',frame=F(t))
for r in range(3):
    for k in range(5):
        y=RY+(k-2)*1.42;z=.55+r*1.02;on=(r==1 and k==2);box((BX-.015,y,z+.1),(.05,.72,.66),paper,.006);box((BX-.035,y,z+.1),(.03,.62,.56),lit if on else glass,0)
        if not on: box((BX-.055,y,z+.1),(.02,.025,.56),paper,0);box((BX-.055,y,z+.1),(.02,.62,.022),paper,0)
        box((BX-.07,y,z-.25),(.12,.8,.035),kraft,.004)
    if r: box((BX-.03,RY,r*1.02+.02),(.07,W_,.04),paper,.004)
# man in the window
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=A+'characters/Ivan.glb');new=[o for o in bpy.data.objects if o not in before]
blk=mat('black',(.004,.003,.003),1);hm=link(bpy.data.objects.new('man',None))
for o in new:
    if o.parent is None: o.parent=hm
    if o.type=='MESH':
        for q in o.material_slots: q.material=blk
        if 'Icosphere' in o.name: o.hide_render=True
hm.rotation_euler=(0,0,math.radians(-58));fl=link(bpy.data.objects.new('flat',None));hm.parent=fl;fl.scale=(.02,.60,.60);fl.location=(BX-.066,RY+.06,.765)
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();import bmesh
for o in [o for o in new if o.type=='MESH']:
    if o.hide_render: continue
    bm_=bmesh.new();bm_.from_mesh(o.evaluated_get(dg).to_mesh());bm_.transform(o.matrix_world);bmesh.ops.bisect_plane(bm_,geom=bm_.verts[:]+bm_.edges[:]+bm_.faces[:],plane_co=(0,0,1.372),plane_no=(0,0,1),clear_inner=True)
    me=bpy.data.meshes.new('manc');bm_.to_mesh(me);me.materials.clear();me.materials.append(blk);q=link(bpy.data.objects.new('manc',me))
    for f,y in((0,0),(395,-.05),(449,.02)): q.location.y=y;q.keyframe_insert('location',frame=f)
for o in new: o.hide_render=True
for k in range(3): box((BX-.085,RY,1.915-k*.034),(.012,.60,.022),cream,.002)
wl=bpy.data.lights.new('wl','AREA');wl.color=(1,.5,.18);wl.size=.6;o=link(bpy.data.objects.new('wl',wl));o.location=(BX-.15,RY,1.68);o.rotation_euler=(0,math.pi/2,0)
for t,k in((12.75,0),(12.85,30),(12.92,5),(13.02,24)): wl.energy=k;wl.keyframe_insert('energy',frame=F(t))
prim(bpy.ops.mesh.primitive_uv_sphere_add,redp,(BX-.17,RY-.05,1.37),radius=.07)
for x,y,h in((33.6,RY-4.2,1.9),(34,RY+4.3,2.2),(33.3,RY+3.2,1.4)):
    prim(bpy.ops.mesh.primitive_cylinder_add,kraft,(x,y,.2),radius=.05,depth=.4)
    for k in range(3): prim(bpy.ops.mesh.primitive_cone_add,leaf,(x,y,.4+h*.25*(k+.6)),radius1=.55-.14*k,radius2=.02,depth=h*.42,vertices=9)
wm=mat('wall',img='tex/wall.jpg',rough=.95)
mesh('w1',[(-22,15,-1),(52,15,-1),(52,15,17.5),(-22,15,17.5)],[(0,1,2,3)],wm,[(0,0),(1,0),(1,1),(0,1)])
mesh('w2',[(50,15,-1),(50,-22,-1),(50,-22,17.5),(50,15,17.5)],[(0,1,2,3)],wm,[(0,0),(.5,0),(.5,1),(0,1)])
for x,y,z,e_ in((-9,10,10,900),(4,10,10,1300),(17,10,10,1100),(30,10,10,1000),(44,8,11,900),(44,-6,11,1000)):
    l=bpy.data.lights.new('pool','SPOT');l.color=(1,.55,.24);l.energy=e_;l.spot_size=1.5;l.spot_blend=1;l.shadow_soft_size=.5;o=link(bpy.data.objects.new('pool',l));o.location=(x,y,z);tg=Vector((x+1,15,5)) if x<40 else Vector((50,y,5));o.rotation_mode='QUATERNION';o.rotation_quaternion=(tg-o.location).to_track_quat('-Z','Y')
for k,(y,cc) in enumerate(((RY-4.6,(1,.03,.02)),(RY+4.6,(.04,.14,1)))):
    l=bpy.data.lights.new('pol','SPOT');l.color=cc;l.spot_size=1.9;l.spot_blend=1;l.shadow_soft_size=.08;o=link(bpy.data.objects.new('pol',l));o.location=(30.4,y,.45);o.rotation_mode='QUATERNION';o.rotation_quaternion=(Vector((BX,RY,1.7))-o.location).to_track_quat('-Z','Y')
    for f in range(380,N): u=(f/FPS-13.1)*1.9+k*.5;l.energy=(0 if f/FPS<13.1 else 1100*max(0,math.sin(u*math.tau))**1.5*min(1,(f/FPS-13.1)/.4));l.keyframe_insert('energy',frame=f)
# ---- camera
K=[(0,(-3.4,-5.6,.95),(1.2,2.4,1.62)),(1.5,(-2.2,-5.4,.95),(1.5,2.4,1.6)),(2.5,(1.2,-4.9,1.0),(4.2,1.6,1.05)),(3.5,(5.3,-3.9,1.2),(7.1,.5,1.1)),(4.8,(6.4,-3.0,1.3),(7.5,.8,1.18)),(5.6,(7.4,-3.5,1.35),(9.2,1.1,1.3)),(7.2,(8.9,-3.4,1.4),(10.5,1.4,1.45)),(8.0,(10.3,-2.3,1.5),(14.8,1.0,1.5)),(8.7,(12.0,.2,1.45),(17.2,1.28,1.5)),(9.6,(14.6,1.05,1.35),(20,1.5,1.4)),(10.2,(18.0,1.2,1.4),(23.2,2.2,1.5)),(10.9,(19.6,1.0,1.7),(24,2.5,1.45)),(11.8,(22.6,.5,2.5),(28.5,2.9,1.2)),(12.8,(27.6,1.0,2.35),(34,2.5,1.7)),(13.8,(31.2,2.0,1.95),(34.6,2.494,1.68)),(15.0,(33.2,2.36,1.74),(34.6,2.494,1.665))]
def samp(i,k,t):
    for a,b in zip(K,K[1:]):
        if t<=b[0]: u=(t-a[0])/(b[0]-a[0]);return a[i][k]+(b[i][k]-a[i][k])*u
    return K[-1][i][k]
def sm(i,k,f):
    s=0;w=0
    for d in range(-24,25): g_=math.exp(-d*d/(2*8.5**2));s+=g_*samp(i,k,max(0,min(15,(f+d)/FPS)));w+=g_
    return s/w
cd=bpy.data.cameras.new('cam');cam=link(bpy.data.objects.new('cam',cd));sc.camera=cam;cd.lens=30;cd.clip_start=.02;cd.dof.use_dof=True;cd.dof.aperture_fstop=.75;cam.rotation_mode='QUATERNION'
sp=bpy.data.lights.new('lamp','SPOT');sp.color=(1,.66,.36);sp.energy=1500;sp.spot_size=math.radians(62);sp.spot_blend=.85;sp.shadow_soft_size=.28;lo=link(bpy.data.objects.new('lamp',sp));lo.rotation_mode='QUATERNION'
for f in range(N):
    P_=Vector([sm(1,k,f) for k in range(3)]);T=Vector([sm(2,k,f) for k in range(3)]);cam.location=P_;cam.rotation_quaternion=(T-P_).to_track_quat('-Z','Y');cd.dof.focus_distance=(T-P_).length
    lp=Vector((T.x-2.4,T.y-2.6,6.6));lo.location=lp;lo.rotation_quaternion=(Vector((T.x,T.y,.3))-lp).to_track_quat('-Z','Y')
    for o,q in((cam,'location'),(cam,'rotation_quaternion'),(lo,'location'),(lo,'rotation_quaternion'),(cd.dof,'focus_distance')): o.keyframe_insert(q,frame=f)
for t,v_ in((0,1700),(2,1600),(8,1700),(12.4,1400),(13.4,520),(15,420)): sp.energy=v_;sp.keyframe_insert('energy',frame=F(t))
rim=bpy.data.lights.new('rim','SUN');rim.color=(.45,.55,.75);rim.energy=.10;rim.angle=.2;o=link(bpy.data.objects.new('rim',rim));o.rotation_euler=(math.radians(-58),0,math.radians(25))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.020,.013,.010,1);bg.inputs[1].default_value=1
# ---- render
r=sc.render;r.engine='BLENDER_EEVEE';r.resolution_x=1920;r.resolution_y=1080;r.use_motion_blur=True;r.motion_blur_shutter=.45
ev=sc.eevee;ev.taa_render_samples=64;ev.use_raytracing=True;ev.shadow_ray_count=2;ev.shadow_step_count=6
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.75
try:
    ng=bpy.data.node_groups.new('comp','CompositorNodeTree');sc.compositing_node_group=ng;ng.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor');rl=ng.nodes.new('CompositorNodeRLayers');gl=ng.nodes.new('CompositorNodeGlare');go=ng.nodes.new('NodeGroupOutput');gl.inputs['Type'].default_value='Bloom';gl.inputs['Threshold'].default_value=1.2;gl.inputs['Strength'].default_value=.55;gl.inputs['Size'].default_value=.55;ng.links.new(rl.outputs[0],gl.inputs[0]);ng.links.new(gl.outputs[0],go.inputs[0])
except Exception as ex: print('COMP',ex)
r.image_settings.file_format='PNG'
a=sys.argv[sys.argv.index('--')+1:]
if a[0]=='still':
    r.resolution_percentage=50;ev.taa_render_samples=24;os.makedirs(D+'stills',exist_ok=True)
    for f in a[1:]: sc.frame_set(int(f));r.filepath=D+f'{os.environ.get("ST","stills")}/s{int(f):04d}.png';bpy.ops.render.render(write_still=True)
else:
    r.use_overwrite=False;r.use_placeholder=True;r.filepath=D+'frames/f_';bpy.ops.render.render(animation=True)
