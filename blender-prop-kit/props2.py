# props2.py : objects built from real reference photos (Rule M-047). exec after kit.py
# nlbus  : GM "New Look" (fishbowl) transit bus, 1970s Los Angeles RTD livery
#          refs: SCRTD 5375 TDH-5301 side photo; ex-Spruce Meadows New Look front 3/4 photo
# padlock2: solid brass pin-tumbler padlock with a locksmith cutaway window
#          refs: "cutaway locksmith padlock, hardened practice brass" photos

def _bool(o,cut,op='DIFFERENCE'):
    cut.hide_render=True;cut.hide_viewport=True;b=o.modifiers.new('c','BOOLEAN');b.operation=op;b.object=cut;b.solver='EXACT'
    try: b.material_mode='TRANSFER'
    except Exception: pass
    return b

def _cutbox(c,s):
    o=box(c,s,blk,0);return o

def nlbus(loc,rz=0,s=1,sign='LOS ANGELES',par=None,lit=4.0):
    """drives toward local +x, entrance door on local -y side, ahead of the front wheels.
    returns (e, doorA, doorB, interior light). 1 unit = 2.5 m (40 ft bus = 4.9 long)."""
    e=E(loc,rz,par);e.scale=(s,)*3
    bw=mat('nl_white',(.80,.78,.72),.32);og=mat('nl_or',(.82,.30,.03),.38);gd=mat('nl_gold',(.80,.55,.12),.38)
    al=mat('nl_al',(.62,.62,.63),.28,metal=1,bump=.05);chr_=mat('nl_chr',(.8,.8,.82),.12,metal=1);rub=mat('nl_rub',(.025,.025,.027),.55)
    gl=mat('nl_gl',(.02,.024,.03),.06);inner=mat('nl_in',(.55,.52,.46),.7);seat=mat('nl_seat',(.55,.22,.05),.55);fl=mat('nl_fl',(.10,.09,.08),.8,bump=.2)
    P=[(-.53,.16),(-.53,.98),(-.51,1.16),(-.45,1.27),(-.33,1.32),(.33,1.32),(.45,1.27),(.51,1.16),(.53,.98),(.53,.16)]
    body=_ext('nl_body',P,-2.45,2.45,bw,e,bw=.045,seg=4)
    Pi=[(y*.92,(z-.16)*.945+.215) for y,z in reversed(P)];cin=_ext('nl_in',Pi,-2.405,2.405,inner,e,bw=.0,seg=1);_bool(body,cin)
    cuts=[((-.25,-.55,.91),(4.0,.2,.42)),((0.0,.55,.91),(4.5,.2,.42)),((2.47,0,.91),(.3,.94,.50)),((2.12,-.55,.66),(.44,.2,.92))]
    for c,d in cuts:
        k=box(c,d,rub,0,e);_bool(body,k)
    for x in(1.59,-1.31):        # wheel wells
        k=cyl(rub,(x,0,.235),.29,1.4,e,'y',48);_bool(body,k)
        cyl(rub,(x,0,.254),.25,.92,e,'y',48)               # wheel housing (the hump inside), stays above the road
        for q in(-1,1):
            cyl(rub,(x,q*.42,.235),.235,.17,e,'y',48);cyl(al,(x,q*.508,.235),.145,.02,e,'y',48);cyl(chr_,(x,q*.519,.235),.055,.02,e,'y',24)
            for k_ in range(8): a=k_/8*math.tau;cyl(chr_,(x+.10*math.cos(a),q*.52,.235+.10*math.sin(a)),.011,.012,e,'y',8)
    # pillars between the side windows
    for q,x0,x1 in((-1,-2.25,1.75),(1,-2.25,2.25)):
        n=int((x1-x0)/.5)
        for k_ in range(n+1): box((x0+k_*(x1-x0)/n,q*.515,.91),(.07,.05,.44),bw,.008,e)
        box(((x0+x1)/2,q*.525,.70),(x1-x0,.02,.025),rub,0,e);box(((x0+x1)/2,q*.525,1.12),(x1-x0,.02,.025),rub,0,e)
    # livery: orange band under the windows, thin gold line, gold front cap
    for q,x0,x1 in((-1,-2.44,1.89),(1,-2.44,2.44)):
        box(((x0+x1)/2,q*.533,.635),(x1-x0,.012,.075),og,.002,e);box(((x0+x1)/2,q*.533,.545),(x1-x0,.012,.028),gd,.002,e)
        for z in(.22,.27,.32,.37,.42):          # fluted aluminium skirt, broken by the wheel wells
            for a,b_ in((-2.42,-1.62),(-1.0,1.28)) + (((1.90,2.42),) if q>0 else ()): cyl(al,((a+b_)/2,q*.536,z),.008,b_-a,e,'x',10)
    box((2.457,0,.635),(.012,1.0,.075),og,.002,e);box((2.457,0,.545),(.012,1.0,.028),gd,.002,e)
    box((2.36,0,1.245),(.2,1.0,.15),gd,.03,e)    # front roof cap
    # destination sign
    box((2.462,0,1.235),(.02,.70,.11),rub,.005,e);t=txt(sign,.075,glow('nl_sg',(1,.78,.30),5),ex=.003,font='arialbd',bev=0);t.parent=e;t.location=(2.474,0,1.21);t.rotation_euler=(math.pi/2,0,math.pi/2)
    # windshield frame (fishbowl: two tall panes, centre post), wipers
    for c,d in(((2.452,0,1.16),(.02,.98,.03)),((2.452,0,.66),(.02,.98,.03)),((2.452,-.485,.91),(.02,.03,.52)),((2.452,.485,.91),(.02,.03,.52)),((2.452,0,.91),(.02,.03,.52))): box(c,d,rub,.006,e)
    for q in(-1,1): o=box((2.462,q*.2,.76),(.008,.3,.012),rub,0,e);o.rotation_euler=(.45*q,0,0)
    # face: twin round headlights in chrome bezels, grille, turn signals, chrome bumper
    hl=glow('nl_hl',(1,.88,.62),9);ts_=glow('nl_ts',(1,.45,.05),2)
    for q in(-1,1):
        for y in(.30,.41):
            torus(chr_,(2.458,q*y,.43),.05,.011,e,'x');cyl(hl,(2.455,q*y,.43),.045,.02,e,'x')
        cyl(ts_,(2.455,q*.485,.43),.025,.02,e,'x')
    box((2.458,0,.43),(.012,.38,.07),chr_,.01,e)
    for z in(.405,.43,.455): box((2.466,0,z),(.006,.34,.006),rub,0,e)
    box((2.49,0,.22),(.07,1.12,.09),chr_,.03,e);box((-2.49,0,.22),(.07,1.12,.09),chr_,.03,e)
    # rear: engine louvres, tail lights
    for z in(.30,.36,.42,.48): box((-2.456,0,z),(.012,.7,.02),rub,0,e)
    for q in(-1,1): cyl(glow('nl_tl',(1,.05,.03),1.5),(-2.456,q*.44,.42),.035,.02,e,'x')
    # rear door (closed, glass) on the -y side
    box((.13,-.531,.42),(.46,.010,.42),gl,.01,e)            # lower door panels
    for x in(-.10,.13,.36): box((x,-.54,.67),(.03,.014,.92),rub,0,e)
    for z in(.21,.64,1.12): box((.13,-.54,z),(.48,.014,.03),rub,0,e)
    # mirror
    w_=wire([(2.42,-.50,1.02),(2.52,-.62,1.06),(2.58,-.70,1.0)],.008,chr_);w_.parent=e;box((2.58,-.71,.96),(.02,.09,.15),rub,.01,e)
    # interior: floor, seats, poles, ceiling lights, driver, fare box
    box((0,0,.30),(4.80,.97,.08),fl,0,e)
    for x in [-2.15+k_*.40 for k_ in range(9)]:
        for q in(-1,1):
            box((x,q*.28,.50),(.28,.36,.05),seat,.015,e);box((x-.13,q*.28,.65),(.04,.36,.28),seat,.015,e)
            if q<0 and x>1.3: continue
    for x in(-1.6,-.6,.4): cyl(chr_,(x,-.10,.80),.010,.98,e)
    il=glow('nl_il',(1,.86,.62),lit)
    for q in(-1,1): box((0,q*.33,1.255),(4.5,.05,.015),il,0,e)
    box((2.05,.28,.52),(.24,.28,.06),seat,.02,e);box((1.93,.28,.70),(.04,.28,.32),seat,.02,e)
    sw=torus(rub,(2.28,.28,.80),.15,.012,e);sw.rotation_euler=(0,-.30,0);cyl(rub,(2.33,.28,.65),.015,.32,e)
    fb=E((2.26,-.06,.34),0,e);cyl(al,(0,0,.18),.035,.36,fb);box((0,0,.44),(.13,.12,.17),al,.012,fb);box((0,-.061,.46),(.09,.004,.07),glow('nl_fb',(.7,.85,1),.6),.0,fb);cone(chr_,(0,0,.545),.06,.035,.05,fb)
    for k_ in range(4): o=box((.0,-.065,.38-.012*k_),(.06,.004,.03),mat('nl_tr',(.92,.88,.74),.9),0,fb)   # transfer pad on the fare box
    box((2.12,-.40,.25),(.40,.20,.04),fl,.005,e)   # entrance step
    # entrance door: two glass leaves hinged at the outer edges, they fold inward
    dA=E((1.91,-.535,0),0,e);dB=E((2.33,-.535,0),0,e)
    for d_,sg in((dA,1),(dB,-1)):
        for c,dd in(((sg*.105,0,.21),(.21,.02,.025)),((sg*.105,0,1.12),(.21,.02,.025)),((sg*.012,0,.665),(.025,.02,.93)),((sg*.198,0,.665),(.025,.02,.93)),((sg*.105,0,.62),(.21,.02,.02))): box(c,dd,rub,.004,d_)
        box((sg*.105,0,.665),(.17,.006,.88),gl,0,d_)
    l=bpy.data.lights.new('nl_il','POINT');l.energy=70;l.color=(1,.8,.55);l.shadow_soft_size=.3;lo=link(bpy.data.objects.new('nl_il',l));lo.parent=e;lo.location=(.6,0,1.05)
    for x in(-1.6,1.7):
        q=bpy.data.lights.new('nl_il2','POINT');q.energy=55;q.color=(1,.8,.55);q.shadow_soft_size=.3;qo=link(bpy.data.objects.new('nl_il2',q));qo.parent=e;qo.location=(x,0,1.05)
    return e,dA,dB,l

def padlock2(loc,rz=0,s=1,par=None):
    """brass pin-tumbler padlock, front (local -y) cut open to show plug and 5 pin stacks.
    returns dict: e, shackle pivot, plug, stacks [(group, lift_to_unlock)], springs [(obj, len0, lift)]"""
    e=E(loc,rz,par);e.scale=(s,)*3
    br=mat('pl_brass',(.78,.52,.16),.32,metal=.45,bump=.05);br2=mat('pl_brass2',(.86,.62,.24),.26,metal=.5);st=mat('pl_steel',(.55,.55,.57),.25,metal=.6);dk=mat('pl_dark',(.04,.03,.02),.6)
    sv=mat('pl_silver',(.70,.70,.72),.25,metal=.6)
    b=box((0,0,0),(.9,.36,.75),br,.07,e)
    k=box((-.03,-.13,.0),(.62,.26,.44),blk,0,e);k.parent=e;_bool(b,k)
    box((-.03,.0,.0),(.62,.002,.44),mat('pl_back',(.30,.19,.06),.5,metal=.3),0,e)          # back of the cut
    cyl(dk,(-.06,0,-.12),.092,.70,e,'x',40)            # plug bore
    pg=E((-.06,-.02,-.12),0,e);cyl(br2,(0,0,0),.084,.72,pg,'x',40);box((-.01,0,-.0),(.72,.172,.016),dk,0,pg)   # plug + keyway slot (shows the turn)
    box((-.455,-.02,-.12),(.01,.03,.11),dk,0,e)        # keyway mouth on the left face
    XS=[-.27,-.15,-.03,.09,.21];LK=[.09,.05,.11,.07,.08];stacks=[];springs=[]
    for x,L in zip(XS,LK):
        cyl(dk,(x,0,.03),.030,.42,e)                    # pin chamber groove
        g=E((x,-.02,0),0,e);z0=-.15
        cyl(br2,(0,0,z0+L/2),.022,L,g);cyl(sv,(0,0,z0+L+.05),.022,.10,g)
        top=z0+L+.10;lift=.115-L
        sp=E((x,-.02,.22),0,e);n=40;P=[(.017*math.cos(i/n*7*math.tau),.017*math.sin(i/n*7*math.tau),-(.22-top)*i/n) for i in range(n+1)];o=wire(P,.004,sv);o.parent=sp
        stacks.append((g,lift));springs.append((sp,.22-top,lift))
    sh=E((.26,0,0),0,e)
    P=[(-.52,0,.30),(-.52,0,.62)]+[(-.26-.26*math.cos(a/16*math.pi),0,.62+.26*math.sin(a/16*math.pi)) for a in range(1,16)]+[(0,0,.62),(0,0,.05)]
    w_=wire(P,.058,st);w_.parent=sh
    return dict(e=e,sh=sh,plug=pg,stacks=stacks,springs=springs)

def boltcutter(loc,rz=0,s=1,par=None):
    """bolt cutters lying flat (refs: 24in bolt cutter product photos): long tubular handles, rubber grips,
    cast compound head, two linkage plates, short jaws. head toward local +x."""
    e=E(loc,rz,par);e.scale=(s,)*3
    hm=mat('bc_handle',(.10,.12,.15),.35,metal=.5);gr=mat('bc_grip',(.02,.02,.02),.8,bump=.3);hd=mat('bc_head',(.035,.035,.04),.45,metal=.6);bl=mat('bc_blade',(.62,.62,.64),.2,metal=1)
    for q in(-1,1):
        w_=wire([(.36,q*.055,0),(.0,q*.085,0),(-1.02,q*.17,0)],.030,hm);w_.parent=e
        g=cyl(gr,(0,0,0),.038,.32,e,'x');g.location=(-.86,q*.157,0);g.rotation_euler=(0,math.pi/2,math.atan2(-.085,1.0)*q)
        box((.47,q*.045,0),(.26,.06,.05),hd,.012,e)                                   # cast arm
        box((.66,q*.020,0),(.16,.035,.045),hd,.01,e)                                  # jaw holder
        o=box((.79,q*.010,0),(.12,.018,.03),bl,.004,e)                                # blade
    for x,y in((.36,.055),(.36,-.055),(.57,0),(.66,.02),(.66,-.02)): cyl(bl,(x,y,0),.018,.07,e);cyl(hd,(x,y,.036),.011,.008,e)
    box((.50,0,.029),(.20,.12,.012),hd,.006,e);box((.50,0,-.029),(.20,.12,.012),hd,.006,e)   # linkage plates
    return e

def brasskey(loc,rz=0,s=1,par=None,m=None):
    """house key standing on its tip, bow up (refs: brass pin-tumbler key photos). faces local -y. ~0.95 tall"""
    e=E(loc,rz,par);e.scale=(s,)*3;m=m or mat('key_brass',(.80,.56,.18),.25,metal=.55);dk=mat('key_dk',(.25,.16,.05),.5,metal=.3)
    bow=cyl(m,(0,0,.78),.17,.035,e,'y',48);h=cyl(m,(0,0,.86),.045,.2,e,'y',24);_bool(bow,h)
    box((0,0,.60),(.24,.035,.05),m,.01,e)                      # shoulder
    bl=box((0,0,.31),(.11,.030,.54),m,.006,e)
    for z,d in((.52,.035),(.44,.020),(.36,.040),(.28,.015),(.20,.030)):     # V-cuts on the right edge
        k=box((.055,0,z),(.06,.08,.06),blk,0,e);k.rotation_euler=(0,math.pi/4,0);k.location.x=.055+.03-d;_bool(bl,k)
    k=box((-.06,0,.02),(.10,.08,.12),blk,0,e);k.rotation_euler=(0,.6,0);_bool(bl,k)              # tip bevel
    for x in(-.022,.018): box((x,-.016,.30),(.014,.004,.50),dk,0,e)        # milled grooves
    return e

def _lathe(name,prof,m,par,seg=32,loc=(0,0,0)):     # prof [(r,z)] bottom->top, revolved around local z
    V=[];Fc=[];n=len(prof)
    for j in range(seg):
        a=j/seg*math.tau
        for r,z in prof: V.append((loc[0]+r*math.cos(a),loc[1]+r*math.sin(a),loc[2]+z))
    for j in range(seg):
        for i in range(n-1):
            a=j*n+i;b=((j+1)%seg)*n+i;Fc.append((a,b,b+1,a+1))
    o=mesh(name,V,Fc,m);o.parent=par
    for p in o.data.polygons: p.use_smooth=True
    return o

def swivelchair(loc,rz=0,s=1,par=None,fab=None):
    # mid-century office swivel chair (photos: chrome 5-star base on casters, gas column, upholstered seat and
    # separate back on a chrome spine, chrome loop arms with dark pads). Real size, seat top ~.47. Faces local -y.
    # returns (e, top): rotate top.rotation_euler z to swivel
    e=E(loc,rz,par);e.scale=(s,)*3;chr_=mat('ch_chrome',(.80,.80,.82),.16,metal=1);pad=mat('ch_pad',(.03,.03,.03),.55)
    fab=fab or mat('ch_fab',(.55,.22,.07),.95,bump=.10,bs=140);cst=mat('ch_cast',(.04,.04,.04),.5)
    for k in range(5):
        a=k/5*math.tau+math.pi/2;c,s_=math.cos(a),math.sin(a)
        wire([(0,0,.115),(.16*c,.16*s_,.10),(.30*c,.30*s_,.085)],.016,chr_).parent=e
        w=E((.30*c,.30*s_,.03),a+math.pi/2,e);cyl(cst,(0,0,0),.028,.022,w,'x');cyl(cst,(0,0,.058),.009,.03,w)
    cyl(chr_,(0,0,.12),.045,.05,e);cyl(chr_,(0,0,.24),.024,.22,e)
    top=E((0,0,.35),0,e);cyl(pad,(0,0,0),.03,.06,top);box((0,0,.04),(.30,.26,.02),chr_,.005,top)
    box((0,-.01,.085),(.50,.47,.075),fab,.035,top)
    wire([(0,.17,.05),(0,.235,.10),(0,.25,.30)],.018,chr_).parent=top
    b=E((0,.255,.46),0,top);b.rotation_euler=(math.radians(-8),0,0);box((0,.0,.0),(.46,.07,.40),fab,.03,b)
    for sx in(-1,1):
        wire([(sx*.20,.10,.06),(sx*.27,.12,.12),(sx*.27,.10,.28),(sx*.27,-.10,.28),(sx*.25,-.17,.20),(sx*.22,-.15,.06)],.011,chr_).parent=top
        box((sx*.27,-.0,.295),(.05,.24,.025),pad,.01,top)
    return e,top

def rubberstamp(loc,rz=0,s=1,par=None):
    # traditional office rubber stamp (photos): turned mahogany bulb handle on a bevelled wooden block, rubber die below.
    # origin = bottom of the die. Real size ~11 cm tall.
    e=E(loc,rz,par);e.scale=(s,)*3;wd=mat('st_wood',(.30,.08,.04),.35,bump=.1,bs=80);rb=mat('st_rub',(.06,.05,.05),.8)
    box((0,0,.004),(.075,.028,.008),rb,.002,e);box((0,0,.016),(.08,.032,.016),wd,.004,e)
    _lathe('st_handle',[(.0,.024),(.013,.024),(.012,.030),(.008,.040),(.0072,.055),(.0085,.064),(.013,.072),(.0175,.084),(.017,.096),(.012,.104),(.005,.108),(.0,.109)],wd,e)
    return e

def daypack(loc,rz=0,s=1,par=None,w=.40,d=.34,h=.29):
    # 1980s school daypack (photos: navy Cordura body, tan suede bottom panel, zip front pocket, domed top that folds
    # back when the main zip is open, padded straps on the back). Soft rounded HOLLOW shell, open at the top. Front = local -y.
    e=E(loc,rz,par);e.scale=(s,)*3;nv=mat('dp_cord',(.012,.022,.075),.9,bump=.2,bs=220);sd=mat('dp_suede',(.40,.24,.12),.95,bump=.25,bs=120)
    zp=mat('dp_zip',(.02,.02,.02),.5);N=40
    def ring(z,sx,sy,r):
        P=[]
        for i in range(N):
            a=i/N*math.tau;c,s_=math.cos(a),math.sin(a);ex=4.0     # superellipse = soft rounded rectangle
            P.append((sx/2*math.copysign(abs(c)**(2/ex),c),sy/2*math.copysign(abs(s_)**(2/ex),s_),z))
        return P
    L=[(z*h/.50,fx,fy) for z,fx,fy in((0,.88,.80),(.03,.97,.94),(.08,1,1),(.30,1,1.02),(.40,.99,1),(.46,.95,.93),(.50,.90,.86))]   # taper to the zip mouth
    V=[];Fc=[]
    for z,fx,fy in L: V+=ring(z,w*fx,d*fy,0)
    for j in range(len(L)-1):
        for i in range(N): a=j*N+i;b=j*N+(i+1)%N;Fc.append((a,b,b+N,a+N))
    Fc.append(tuple(reversed(range(N))))
    o=mesh('dp_body',V,Fc,nv);o.parent=e;sf=o.modifiers.new('s','SOLIDIFY');sf.thickness=.014;sf.offset=-1
    for p_ in o.data.polygons: p_.use_smooth=True
    sb=E(par=e);V2=[];F2=[]
    for z,fx,fy in L[:3]: V2+=ring(z,w*fx+.006,d*fy+.006,0)
    for j in range(2):
        for i in range(N): a=j*N+i;b=j*N+(i+1)%N;F2.append((a,b,b+N,a+N))
    F2.append(tuple(reversed(range(N))));q=mesh('dp_suede',V2,F2,sd);q.parent=e;q.scale=(1,1,1.4)
    for p_ in q.data.polygons: p_.use_smooth=True
    pk=E((0,-d/2-.035,.15),0,e);box((0,0,0),(w*.74,.08,.18),nv,.035,pk);box((0,-.041,.065),(w*.62,.006,.01),zp,.002,pk);box((0,-.08,.10),(.045,.016,.06),sd,.004,pk)
    fl=E((0,d*.43,h),0,e);fl.rotation_euler=(math.radians(-118),0,0)
    box((0,-d*.43,.0),(w*.90,d*.86,.035),nv,.016,fl)
    for sx in(-1,1):
        wire([(sx*.10,d/2+.006,h-.05),(sx*.12,d/2+.07,h*.55),(sx*.14,d/2+.02,.07)],.018,mat('dp_strap',(.01,.015,.05),.8)).parent=e
    return e
