import cv2,numpy as np,math,os,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
Image.MAX_IMAGE_PIXELS=None
K=os.path.dirname(os.path.abspath(__file__))+'/';F='C:/Windows/Fonts/'
def ft(n,z): return ImageFont.truetype(F+n+'.ttf',z)
def noise(w,h,sc,seed):
    r=np.random.default_rng(seed);o=np.zeros((h,w),np.float32)
    for s,a in sc:o+=a*cv2.resize(r.random((max(2,h//s),max(2,w//s)),np.float32),(w,h),interpolation=2)
    return o-o.mean()
def halftone(g,c=9.,clahe=2.2):
    g=cv2.createCLAHE(clahe,(4,4)).apply(g).astype(np.float32)/255;g=np.clip((g-.1)*1.2,0,1);h,w=g.shape;y,x=np.mgrid[:h,:w];u=(x+y)/1.414/c*math.pi;v=(y-x)/1.414/c*math.pi
    return .55/(1+np.exp(-((g+.35*np.cos(u)*np.cos(v))-.5)*11))+.45*g
def aged(im,o,seed=1,s=1,warm=True):   # any PIL image -> printed on old paper
    im=im.convert('RGB');a=np.asarray(im,np.float32)/255;h,w=a.shape[:2]
    if warm: a=a*np.array([.94,.88,.76])+(1-a)*np.array([.07,.055,.045])
    a=a*(1+s*noise(w,h,[(2,.05),(30,.06),(max(60,w//5),.13)],seed)[...,None]);Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(o,quality=93)
def photo(src,o,w,h,seed=1,bw=True,border=.045,box=None,cy=.5):   # old print with white border
    i=Image.open(src).convert('RGB')
    if box: i=i.crop([int(q) for q in box])
    b=int(w*border);i=ImageOps.fit(i,(w-2*b,h-2*b),3,centering=(.5,cy))
    if bw: i=ImageOps.autocontrast(i.convert('L'),cutoff=1).convert('RGB')
    c=Image.new('RGB',(w,h),(240,236,225));c.paste(i,(b,b));aged(c,o,seed,.8)
def cut(src,poly,o,scale=1,c=9.,seed=5,edge=17,gamma=.85):  # halftone cutout with torn white edge; poly in source px
    s=cv2.imread(src);s=cv2.resize(s,None,fx=scale,fy=scale,interpolation=2);s=np.clip((s/255.)**gamma*255,0,255).astype(np.uint8);M=np.zeros(s.shape[:2],np.uint8);cv2.fillPoly(M,[(np.array(poly,np.float32)*scale).astype(np.int32)],255);M=(cv2.GaussianBlur(M,(0,0),8)>128).astype(np.uint8)*255;p=60
    I=np.pad(halftone(cv2.cvtColor(s,6),c),((p,0),(p,p)),constant_values=.95);M=np.pad(M,((p,0),(p,p)));e=cv2.GaussianBlur(noise(M.shape[1],M.shape[0],[(14,1),(50,1.2)],seed),(0,0),3);al=cv2.distanceTransform(255-M,2,5)<(edge+16*e);i=cv2.GaussianBlur(M,(0,0),2)/255.;v=np.clip((I*i+.95*(1-i))*(1+.5*noise(M.shape[1],M.shape[0],[(2,.08),(30,.06)],9)),0,1)
    q=np.dstack([v*232,v*244,v*250,cv2.GaussianBlur(al.astype(np.float32),(0,0),1.2)*255]);xs=np.where(al.any(0))[0];ys=np.where(al.any(1))[0];cv2.imwrite(o,q[ys[0]:,xs[0]:xs[-1]].astype(np.uint8))
def page(o,w,h,lines,bg=(236,226,202),seed=1,margin=70):   # lines: (text,font,size,color,align) or ('#',width,height) bars or ('-',)
    i=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(i);y=margin
    for L in lines:
        if L[0]=='-': d.line([(margin,y+10),(w-margin,y+10)],fill=(60,45,35),width=4);y+=30;continue
        if L[0]=='_': y+=L[1];continue
        if L[0]=='#': d.rectangle([margin,y,margin+L[1],y+L[2]],fill=(22,18,16));y+=L[2]+18;continue
        t,f,z,c,al=L;f=ft(f,z);tw=d.textlength(t,font=f);x={'l':margin,'c':(w-tw)/2,'r':w-margin-tw}[al];d.text((x,y),t,font=f,fill=c);y+=int(z*1.25)
    aged(i,o,seed,.9,False)
def contact(fs,o,h=360):
    L=[Image.open(f).convert('RGBA') for f in fs];L=[q.resize((int(q.width*h/q.height),h)) for q in L];W=Image.new('RGB',(sum(q.width+8 for q in L),h),'#456');x=0
    for q in L: W.paste(q,(x,0),q);x+=q.width+8
    W.thumbnail((1900,1900));W.save(o)
