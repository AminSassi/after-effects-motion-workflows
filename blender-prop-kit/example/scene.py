import os
KD=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')+'/';KITDIR=os.environ['PROPKIT']
exec(open(KITDIR+'/kit.py',encoding='utf-8').read());exec(open(KITDIR+'/props2.py',encoding='utf-8').read())
table(-12,12,-8,8)
desk((-3.2,0,0),0,1.6,.8,.75);monitor((-3.2,.1,.78),0,.55);keyboard((-3.2,-.2,.78),0,.5);lampdesk((-3.8,.15,.78),30)
deskphone((-1.6,0,0),0,.6);microtac((-1.0,0,0),0,.25);gavel((-.4,0,0),0,.6)
suitcase(None,(.4,0,0),.8);padlock2((1.1,0,0),0,.5);brasskey((1.6,0,0.02),0,.6);swivelchair((2.4,0,0),3.14,.9)
nlbus((1.0,2.6,0),0,.28);payphone((-2.0,2.4,0),0,.8)
rack((3.6,2.6,0),0,1.6,.6)
camera([(0,(0,-7.5,3.2),(0,.9,.6))],30,4,[(0,600)],fill=18)
finish()
