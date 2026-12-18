s=open('../c01_red_thread/sfx.py').read();s=s[:s.index('for k in range(14)')].replace("np.clip(t/2,0,1)","1").replace("default_rng(1)","default_rng(SEED)");exec(s)
_add0=add
def add(q,x,g,*r):      # a sound that would start after the end of the chunk is skipped
    if 0<=q<14.97: _add0(q,x,g,*r)
def thud(q,g,lo=60,hi=420,k=16): add(q,bp(nz(.45),lo,hi)*dec(.45,k),g)
def tick(q,g=.06,k=90): add(q,bp(nz(.08),700,3800)*dec(.08,k),g)
def whoosh(q,d=.5,g=.05,a=300,b=1800): add(q,bp(nz(d),a,b)*np.hanning(int(d*R)),g)
def pop(q,g=.05): whoosh(q,.35,g);add(q+.36,bp(nz(.12),120,700)*dec(.12,50),g*1.8)
def paper(q,g=.035): add(q,bp(nz(.16),1800,6500)*np.hanning(int(.16*R)),g)
def tone(q,d,f,g): n=int(d*R);tt=np.arange(n)/R;add(q,sum(np.sin(2*np.pi*x*tt) for x in (f if isinstance(f,(list,tuple)) else [f]))*np.clip(tt/.01,0,1)*np.clip((d-tt)/.02,0,1),g)
def hum(q,d,g,f=120): n=int(d*R);tt=np.arange(n)/R;add(q,(np.sin(2*np.pi*f*tt)+.4*np.sin(2*np.pi*2*f*tt))*np.clip(tt/.2,0,1)*np.clip((d-tt)/.3,0,1),g)
def roll(q,d,g,a=60,b=260): n=int(d*R);tt=np.arange(n)/R;add(q,bp(rng.normal(size=n),a,b)*np.clip(tt/.4,0,1)*np.clip((d-tt)/.4,0,1),g)
def ring(q,g=.05,d=1.0): n=int(d*R);tt=np.arange(n)/R;add(q,(np.sin(2*np.pi*440*tt)+np.sin(2*np.pi*480*tt))*(.6+.4*np.sign(np.sin(2*np.pi*20*tt)))*np.clip((d-tt)/.05,0,1),g)
def bell(q,f=1400,g=.05,d=1.2): n=int(d*R);tt=np.arange(n)/R;add(q,sum(a*np.sin(2*np.pi*f*m*tt)*np.exp(-tt*k) for m,a,k in((1,1,3),(2.76,.5,5),(5.4,.25,8))),g)
def save():
    w=wave.open('sfx.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes());w.close()
