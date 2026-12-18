# When run inside the intro world (c01-c03, which predates the kit), import only the kit FUNCTIONS it lacks.
if 'coilcord' not in globals():
    import ast as _ast
    _kp=KIT+'kit.py'
    _t=_ast.parse(open(_kp,encoding='utf-8').read())
    _fn=[n for n in _t.body if isinstance(n,_ast.FunctionDef) and n.name not in globals()]
    exec(compile(_ast.Module(body=_fn,type_ignores=[]),'kitdefs','exec'))
def _ktxt(s,size,m,ex=.05,font='arialbd',al='CENTER',bev=.008):
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.font=bpy.data.fonts.load(f'C:/Windows/Fonts/{font}.ttf');c.size=size;c.extrude=ex;c.bevel_depth=bev;c.align_x=al;c.resolution_u=8;c.materials.append(m);return link(bpy.data.objects.new(s,c))
# payphone(loc, rz, s) -> (root, handset, sign material); faces local -y.
# Built from reference photos: Western Electric 1C2 single-slot payphone (stainless face, black handset, armored cord,
# coin vault) inside a blue Bell "Phone" sheet-metal enclosure on a post. Real metres at s=1.
def payphone(loc,rz=0,s=1):
    R=link(bpy.data.objects.new('payphone',None));R.location=loc;R.rotation_euler=(0,0,rz);R.scale=(s,)*3
    blue=mat('pp_blue',(.010,.090,.42),.30);ss=mat('pp_ss',(.62,.62,.60),.22,metal=1);hblk=mat('pp_hblk',(.010,.010,.011),.18)
    body=mat('pp_body',(.015,.015,.016),.35);cream=mat('pp_cream',(.85,.80,.66),.5,em=(1,.93,.78),es=0)
    # post
    box((0,.10,.52),(.09,.09,1.04),mat('pp_post',(.30,.30,.30),.4,metal=.8),.01,R);box((0,.10,.01),(.28,.28,.02),mat('pp_post',(.30,.30,.30),.4,metal=.8),.005,R)
    # enclosure: back panel, rounded side panels, roof, lit sign
    box((0,.20,1.62),(.74,.025,1.20),blue,.008,R)
    for x in(-.36,.36):
        _ext('pp_side',[(.21,1.02),(-.13,1.02),(-.20,1.10),(-.23,1.30),(-.23,2.08),(-.20,2.20),(.21,2.20)],x-.012,x+.012,blue,R,.010,4)
        q=-1 if x<0 else 1
        for i in range(26):
            a=i/26*math.tau;sph(mat('pp_hole',(.003,.02,.08),.6),(x+q*.013,-.02+.09*math.cos(a)*(1.0 if math.sin(a)>0 else .8),1.70+.20*math.sin(a)),.006,R)
    box((0,0,2.21),(.76,.44,.025),blue,.006,R)
    sg=cream;P=E((0,-.215,2.10),0,R);box((0,0,0),(.70,.02,.18),cream,.006,P)
    t=_ktxt('Phone',.13,mat('pp_txt',(.01,.06,.30),.4),.004,'arialbd');t.parent=P;t.location=(0,-.012,-.045);t.rotation_euler=(math.pi/2,0,0)
    # payphone housing on the back panel
    HU=E((0,.11,0),0,R)
    box((0,0,1.62),(.20,.15,.56),body,.018,HU);box((0,-.077,1.63),(.178,.006,.52),ss,.004,HU)
    box((0,0,1.18),(.20,.15,.30),body,.018,HU);box((.012,-.077,1.17),(.15,.006,.22),ss,.004,HU);cyl(mat('pp_lock',(.75,.62,.3),.3,metal=1),(.06,-.083,1.20),.010,.012,HU,'y')
    box((-.055,-.083,1.31),(.05,.012,.035),ss,.003,HU);box((-.055,-.090,1.305),(.036,.004,.018),blk,0,HU)
    box((.045,-.082,1.865),(.06,.006,.02),ss,.002,HU);box((.045,-.086,1.865),(.035,.002,.004),blk,0,HU)
    box((-.045,-.081,1.862),(.055,.002,.04),mat('pp_or',(.75,.20,.04),.5),0,HU);box((0,-.081,1.80),(.16,.002,.05),mat('pp_bl',(.10,.30,.62),.5),0,HU)
    box((.03,-.081,1.43),(.11,.002,.07),mat('pp_wh',(.85,.85,.82),.6),0,HU)
    for r in range(4):
        for c in range(3): box((.022+c*.024,-.083,1.70-r*.026),(.017,.008,.017),ss,.002,HU)
    box((-.045,-.085,1.765),(.055,.016,.025),ss,.004,HU)
    # handset hangs on the left, cups facing the housing
    H=link(bpy.data.objects.new('handset',None));H.parent=HU;H.location=(-.045,-.115,1.62)
    hp=[(0,.012*math.sin(i/14*math.pi),-.10+i*.2/14) for i in range(15)];w=wire(hp,.016,hblk);w.parent=H;w.scale=(1.2,1,1)
    for z in(-.10,.10):
        c_=E((0,.012,z),0,H);cyl(hblk,(0,.010,0),.032,.03,c_,'y');torus(hblk,(0,.024,0),.028,.006,c_,'y')
    # armored cord: from mouthpiece bottom, a loop down, into the housing side
    coilcord([(-.045,-.10,1.50),(-.06,-.13,1.36),(-.085,-.09,1.25),(-.098,-.02,1.33),(-.101,.02,1.42)],ss,HU,1400,.0042,.0019)
    return R,H,sg
