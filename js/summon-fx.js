// SEVEN STARS SUMMONS: cinematic openers + series moments. Each scene is one small shader (fast to compile) plus a 2D layer.
// Scenes are pure functions of time, so any frame can be drawn alone: (await engine()).draw('namek', 3.2)
// What a moment promises is decided by planSummon() from the cards ALREADY rolled. Nothing here touches the odds.
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t
const eo = t => 1 - Math.pow(1 - t, 4), io = t => t * t * (3 - 2 * t), ei = t => t * t * t, hit = (t, at, d = .4) => t < at ? 0 : Math.pow(1 - cl((t - at) / d), 2)
const rs = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }

const HEAD = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 R,S;uniform float T,P,F,D;uniform vec3 Z;uniform vec4 X,K;uniform vec3 FC;uniform sampler2D A;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 vor(vec2 p){vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=vec2(i,j),r=q+h2(n+q)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=q;}}float e=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 q=mg+vec2(i,j),r=q+h2(n+q)-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(n+mg,e);}
vec3 clouds(vec2 p,vec3 lo,vec3 hi,vec2 l){vec2 q=p*vec2(1.1,1.7);float w=fbm(q*1.7+T*.06)*1.3;float n=fbm(q+vec2(T*.05,0.)+w),n2=fbm(q+vec2(.12,.16)+w);float e=clamp((n-n2)*4.+.35,0.,1.);float li=exp(-dot(p-l,p-l)*1.1);return mix(lo,hi,pow(n,1.6)*e*(.35+1.5*li))+hi*li*.16;}
vec4 art(vec2 p,float z,vec2 of){vec2 u=K.xy+vec2((p.x-of.x)*S.y/S.x,-(p.y-of.y))/(2.*z);float m=smoothstep(0.,.14,u.x)*smoothstep(1.,.76,u.x)*smoothstep(0.,.06,u.y)*smoothstep(1.,.82,u.y);return vec4(textureLod(A,clamp(u,0.,1.),0.).rgb,m);}
`
const FOOT = `
void main(){float as=R.x/R.y;vec2 p=v*vec2(as,1.);p=p/Z.z+Z.xy;vec3 c=scene(p,as);c*=1.-.5*pow(length(v*vec2(.8,.88)),3.);c=c*(1.+c*.15)/(1.+c*.3);float f=clamp(F,0.,1.);c=c*(1.+f*2.4)+FC*f*f*.55;c=mix(c,FC*1.15,smoothstep(.45,1.,f));c*=1.-D;c+=(h1(gl_FragCoord.xy+fract(T)*9.)-.5)*.03;o=vec4(c,1);}`
// glass: the front picture cracks (X.y), then the pieces fly off (X.z) and show the back picture
const GLASS = `
vec2 fw(vec2 p,vec2 m){vec2 d=p-m;float l=length(d)+1e-4;return d/l*pow(l,.62)*3.3+7.3;}
vec2 iw(vec2 w,vec2 m){vec2 d=(w-7.3)/3.3;float l=length(d)+1e-4;return m+d/l*pow(l,1./.62);}
vec3 glass(vec2 p,vec2 im,vec3 gc){vec3 k=vor(fw(p,im));vec2 ce=iw(k.xy+h2(k.xy),im);float di=length(ce-im),cr=X.y,q=clamp(X.z*1.7-di*.3-h1(k.xy)*.2,0.,1.);
 float reach=smoothstep(cr*2.4+.02,cr*2.4-.3,length(p-im))*step(.001,cr);float line=smoothstep(.016,.002,k.z)*(.4+.6*h1(k.xy+5.))*reach;vec3 a;float keep=1.;
 if(q<=0.){a=front(p+(h2(k.xy)-.5)*.05*reach)*(1.+.35*(h1(k.xy)-.4)*reach);a+=gc*line*1.7+gc*exp(-k.z*26.)*.35*reach*cr;}
 else{float sc=1.-q*q*.97;vec2 r=ro((h1(k.xy+2.)-.5)*3.6*q*q)*(p-ce)/max(sc,.03);vec3 k2=vor(fw(ce+r,im));keep=step(length(k2.xy-k.xy),.1)*step(q,.98);a=front(ce+r)*(1.+q)+gc*smoothstep(.12,.0,k2.z)*(1.-q)+gc*.35*q*h1(k.xy+3.);}
 return mix(X.z>0.?back(p):vec3(0),a,keep);}`
const SCENES = {
  // ---------- openers: no promise ----------
  radar: { dur: 2.7, fc: [.75, 1, .8], fs: `
vec3 scene(vec2 p,float as){float z=mix(1.,.05,pow(smoothstep(.70,1.,P),2.));p/=min(1.,as)*.84;vec2 tg=vec2(.24,.17);p=mix(tg,vec2(0),pow(z,.35))+p*z;float l=length(p),a=atan(p.y,p.x);
 vec3 c=vec3(.004,.02,.012);vec2 g=abs(fract(p*4.5)-.5);float gr=smoothstep(.47,.5,max(g.x,g.y));float sw=mod(a+T*3.1,6.2832);float tail=pow(sw/6.2832,5.);
 vec3 s=vec3(.01,.17,.075)*(1.15-l*.55)+vec3(.12,.75,.32)*gr*.42+vec3(.18,1.,.42)*tail*.38+vec3(.4,1.,.6)*smoothstep(6.2832-.03,6.2832,sw)*.6;s*=.88+.12*sin(gl_FragCoord.y*1.6);s+=vec3(.2,.8,.4)*smoothstep(.012,.0,min(abs(l-.33),abs(l-.66)))*.5;
 for(int i=0;i<7;i++){float f=float(i);float an=f*2.4+.6;vec2 b=i==0?tg:vec2(cos(an),sin(an))*(.30+.55*fract(f*.618));float on=smoothstep(.05+f*.075,.09+f*.075,P);float d=length(p-b);float pu=fract(T*1.4+f*.31);s+=on*(vec3(1.,.78,.2)*smoothstep(.030,.018,d)*1.6+vec3(1.,.6,.1)*exp(-d*24.)*.7+vec3(1.,.8,.3)*smoothstep(.014,.0,abs(d-pu*.15))*(1.-pu)*.8);}
 float m=smoothstep(1.,.985,l);vec3 rim=vec3(.55,.62,.6)*(.35+.75*pow(.5+.5*sin(a*2.+.8),2.))*smoothstep(1.13,1.12,l);c=mix(c+vec3(.05,.3,.15)*exp(-max(l-1.12,0.)*4.)*.5,rim,smoothstep(.985,1.,l)*smoothstep(1.13,1.12,l));c=mix(c,s,m);c+=vec3(.6,1.,.8)*pow(max(0.,1.-length(p-vec2(-.45,.5))*1.3),3.)*.16*m;return c;}`,
    cues: [[.1, 'ping'], [.5, 'ping'], [.9, 'ping'], [1.3, 'ping'], [1.75, 'riser']],
    st: t => ({ F: ei(seg(t, 2.35, 2.7)) }) },
  nimbus: { dur: 2.8, fc: [1, .96, .82], fs: `
vec3 scene(vec2 p,float as){p=ro(.10*sin(T*1.3))*p;vec2 su=vec2(.0,-.06);float l=length(p-su);vec3 c=mix(vec3(1.,.60,.22),vec3(.10,.24,.62),smoothstep(-.35,.9,p.y+.06*fbm(p*2.)));c=mix(c,vec3(.55,.22,.35),smoothstep(-.1,-1.,p.y)*.7);c+=vec3(1.,.85,.5)*exp(-l*2.6)*1.1+vec3(1.,.95,.8)*exp(-l*l*60.);
 float a=atan(p.y-su.y,p.x-su.x);c+=vec3(1.,.8,.45)*pow(fbm(vec2(cos(a),sin(a))*4.+T*.1),4.)*exp(-l*.9)*3.;
 for(int i=0;i<5;i++){float f=float(i),d=fract(f/5.+T*.42+P*P*.5);float sc=mix(4.6,.32,pow(d,.7));vec2 q=(p-su)*sc+f*13.7;float n=fbm(q),n2=fbm(q+vec2(.05,.09)*sc);float al=smoothstep(.52,.70,n+.12*smoothstep(.0,.9,l)-.09)*smoothstep(0.,.25,d)*smoothstep(1.,.72,d)*smoothstep(.02,.4,l);float li=clamp((n-n2)*5.+.55,0.,1.);c=mix(c,mix(mix(vec3(.86,.46,.30),vec3(.40,.42,.66),smoothstep(-.2,.8,p.y)),vec3(1.,.95,.84),li),al*.9);}
 float sp=pow(fbm(vec2(a*14.,l*.7-T*3.)),5.)*smoothstep(.25,1.1,l);c+=vec3(1.,.95,.8)*sp*2.2;
 return c*.92;}`, cues: [[0, 'wind'], [1.6, 'riser']], st: t => ({ F: Math.max(hit(t, 0, .35) * .8, ei(seg(t, 2.4, 2.8))) }),
    o2: (g, W, H, t) => { const U = Math.min(W * 1.25, H), P = seg(t, .15, 2.7), at = q => { const k = Math.pow(cl(q), 1.7), e = 1 - k; return [W / 2 + Math.sin(q * 5.2 - .6) * W * .30 * e, H * .53 + (H * .30 * e) - Math.sin(q * 6.3) * H * .10 * e, U * .115 * (e + .06)] }
      g.globalCompositeOperation = 'source-over'; for (let i = 26; i >= 0; i--) { const [x, y, r] = at(P - i * .012), k = 1 - i / 27; for (let j = 0; j < 2; j++) puff(g, x + (rs(i * 3 + j) - .5) * r * .8, y + (rs(i * 5 + j) - .3) * r * .3, r * (.25 + .5 * k), .16 * k) }
      const [x, y, r] = at(P); for (const [a, b, k] of [[-1.25, .12, .5], [1.2, .14, .5], [-.7, -.12, .72], [.72, -.10, .70], [0, -.28, .85], [-.35, .18, .7], [.4, .2, .68], [0, .1, .8]]) puff(g, x + a * r, y + b * r, r * k * 1.25, 1)
      g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 3, 'rgba(255,190,60,.35)'); for (let i = 0; i < 40; i++) { const q = (t * (.8 + rs(i)) + rs(i + 9)) % 1, a = rs(i + 20) * 6.283, d = Math.pow(q, 2) * W * .7, l = d * .14; g.strokeStyle = `rgba(255,245,215,${.5 * q})`; g.lineWidth = 1 + q * 1.5; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * d, H * .53 + Math.sin(a) * d); g.lineTo(W / 2 + Math.cos(a) * (d + l), H * .53 + Math.sin(a) * (d + l)); g.stroke() } } },
  capsule: { dur: 2.8, fc: [1, .86, .6], fs: `
vec3 scene(vec2 p,float as){vec3 c=vec3(.004,.006,.018)+vec3(.10,.06,.22)*pow(fbm(p*1.4+3.),2.6)*1.6;vec2 g=floor(p*60.);c+=step(.985,h1(g))*h1(g+3.)*smoothstep(.42,.08,length(fract(p*60.)-.5))*1.1;
 float gz=pow(P,2.2);vec2 ce=vec2(-.35*(1.-gz),-1.55+.35*gz);float r=1.12+gz*1.1;vec2 q=(p-ce)/r;float l=length(q);vec3 L=normalize(vec3(.55,.65,.5));
 if(l<1.){float z=sqrt(1.-l*l);vec3 n=vec3(q,z);vec2 u=q/(.45+z)*1.8+vec2(T*.02,0.);float ld=smoothstep(.50,.56,fbm(u*1.5+4.));vec3 s=mix(vec3(.02,.13,.38),mix(vec3(.08,.28,.10),vec3(.42,.34,.18),fbm(u*4.)),ld);float cw=smoothstep(.5,.72,fbm(u*2.6+fbm(u*3.)*.9+T*.03));s=mix(s,vec3(.95),cw*.85);float df=max(dot(n,L),0.);s*=.05+1.15*df;s+=vec3(.35,.65,1.)*pow(1.-z,2.5)*(.2+df)*1.3;c=s;}
 c+=vec3(.25,.55,1.)*exp(-max(l-1.,0.)*r*9.)*smoothstep(-.4,.9,dot(normalize(q),L.xy))*step(1.,l)*.9;
 vec2 st=vec2(.85*min(as,1.3),1.05),en=vec2(.02,-.30);float k=pow(P,1.5);vec2 h=mix(st,en,k),dr=normalize(en-st),d=p-h;float al=dot(d,-dr),ac=dot(d,vec2(-dr.y,dr.x));float hot=smoothstep(.15,.6,P);
 float w=.035+.10*max(al,0.)+.05*hot;float fl=fbm(vec2(al*4.+T*9.,ac*16.));float tr=exp(-pow(ac/w,2.)*(1.+1.4*fl))*smoothstep(-.05,.03,al)*exp(-al*(2.2-1.1*hot))*(.35+1.2*fl);c+=mix(vec3(.5,.7,1.),vec3(1.,.42,.08),hot)*tr*2.2+vec3(1.,.9,.6)*pow(tr,2.5)*1.6;
 float b=length(d);c=mix(c,vec3(.80,.84,.88)*(.35+.8*smoothstep(-.05,.05,d.x+d.y)),smoothstep(.040,.034,b));c+=vec3(.7,.2,.3)*smoothstep(.016,.010,length(d-vec2(-.008,.004)));c+=vec3(1.,.6,.2)*exp(-b*13.)*hot*1.3;
 c+=vec3(1.,.75,.35)*exp(-length(p-en)*3.5)*smoothstep(.86,1.,P)*3.;return c;}`, cues: [[0, 'wind'], [1.2, 'riser'], [2.6, 'boom']], st: t => { const s = seg(t, 1.2, 2.7) * .012; return { Z: [Math.sin(t * 71) * s, Math.cos(t * 83) * s, 1], F: ei(seg(t, 2.45, 2.8)) } } },
  // ---------- moments ----------
  clash: { dur: 4.6, fc: [.8, .93, 1], fs: `
float bm(vec2 p,float w,float s){return abs(p.y+(fbm(vec2(p.x*2.2-T*6.*s,p.y*5.))-.5)*.16)/w;}
vec3 scene(vec2 p,float as){p=ro(as<1.?1.18:-.16)*p;float cx=X.x*max(as,1.1);vec2 d=p-vec2(cx,0.);float l=length(d),a=atan(d.y,d.x),pw=X.y;
 vec3 Lc=vec3(.10,.48,1.),Rc=vec3(.85,.10,.80);vec3 c=clouds(p*1.1,vec3(.010,.006,.026),vec3(.30,.20,.46),vec2(cx,0.));float ry=pow(fbm(vec2(cos(a),sin(a))*3.6+T*.25),3.5)*exp(-l*.75)*8.*pw;c+=mix(Lc*1.4,Rc,smoothstep(-.4,.4,d.x))*ry;
 float sd=smoothstep(-.03,.03,d.x),sg=1.-2.*sd;float w=(.15+.06*smoothstep(.9,.0,abs(d.x))+.02*sin(p.x*22.-T*30.*sg))*(.35+.65*pw)*(1.+X.z*sg*.9);float b=bm(p,max(w,.01),sg);vec3 col=mix(Lc,Rc,sd);float str=fbm(vec2(p.x*1.6-T*5.*sg,p.y*26.));float shw=smoothstep(0.,.12,X.w-abs(d.x)*-0.+0.);
 c+=col*exp(-b*1.1)*.9*shw;c=mix(c,col*(.55+1.4*str),smoothstep(1.25,.5,b)*.92*shw);c+=mix(col,vec3(1),.75)*smoothstep(.75,.15,b)*(.7+.9*str)*shw;
 vec3 bl=mix(vec3(.55,.8,1.),vec3(1.,.65,.95),smoothstep(-.3,.3,d.x));float rr=.25*pw+.05*sin(T*23.)*pw;float sp=smoothstep(rr+.05,rr-.03,l+.03*fbm(vec2(a*4.,T*2.)));c=mix(c,bl*(.55+.9*fbm(d*9.+T*2.)),sp*.85);c+=(vec3(1.)*exp(-l*l*42.)*1.4+bl*exp(-abs(l-rr)*30.)*1.2+bl*exp(-l*2.6)*.7)*pw;
 for(int i=0;i<3;i++){float f=fract(T*.8+float(i)/3.);float e=abs(length(d*vec2(1.6,.8))-f*1.9);c+=bl*exp(-e*60.)*(1.-f)*.6*pw;}return c;}`,
    cues: [[.1, 'charge'], [.75, 'boom'], [.8, 'beam'], [2.1, 'zap'], [2.8, 'zap'], [3.75, 'boom']],
    st: (t, o) => { const on = eo(seg(t, .7, 1)), win = o.lose ? 1 : -1, sway = .16 * Math.sin(t * 2.3) + .05 * Math.sin(t * 7), danger = io(seg(t, 1.5, 2.6)) * (1 - io(seg(t, 2.9, 3.25))) * .52, push = ei(seg(t, 3.15, 3.95)) * 1.6
      const s = on * (.008 + .012 * seg(t, 2, 3.8)); return { X: [sway * (1 - seg(t, 3, 3.3)) + win * danger - win * push, on, -win * io(seg(t, 3, 3.9)), on], Z: [Math.sin(t * 73) * s, Math.cos(t * 91) * s, 1 + .06 * seg(t, 1, 4)], F: Math.max(hit(t, .72, .3), ei(seg(t, 3.85, 4.2)) * (o.lose ? .55 : 1)), FC: o.lose ? [.5, .08, .45] : [.8, .93, 1], D: o.lose ? io(seg(t, 4.05, 4.5)) : 0, sh: on } },
    o2: (g, W, H, t, o) => { const as = W / H, s = SCENES.clash.st(t, o); if (s.X[1] < .3) { const r = as < 1 ? 1.18 : -.16; for (const [k, c] of [[-1, '90,180,255'], [1, '255,80,220']]) { const x = W / 2 + Math.cos(r) * k * W * .42 * (as < 1 ? .3 : 1), y = H / 2 + (as < 1 ? -k * H * .36 : k * H * .06), q = seg(t, 0, .7); glow(g, x, y, H * .22 * q, `rgba(${c},.9)`); glow(g, x, y, H * .06 * q, 'rgba(255,255,255,1)') } return }
      const a = as < 1 ? 1.18 : -.16, X0 = s.X[0] * Math.max(as, 1.1), cx = W / 2 + Math.cos(a) * X0 * H / 2, cy = H / 2 + (as < 1 ? -1 : 1) * Math.abs(Math.sin(a)) * X0 * H / 2; for (let i = 0; i < 6; i++) arc(g, cx, cy, H * (.25 + .3 * rs(i + Math.floor(t * 16))), rs(i * 3 + Math.floor(t * 16)) * 6.283, i % 2 ? '255,190,250' : '180,225,255', H * .004); sparks(g, cx, cy, W, H, t, 70, '220,225,255') } },
  scouter: { dur: 4.1, fc: [.8, 1, .85], fs: `
float sg(vec2 p,vec2 a,vec2 b,float r){vec2 g=p-a,k=b-a;return length(g-k*clamp(dot(g,k)/dot(k,k),0.,1.))-r;}
vec3 scene(vec2 p,float as){vec2 e=p-vec2(as<1.?0.:.15,as<1.?-.05:-.10);float pw=X.x;vec3 c=clouds(p,vec3(0.,.045,.02),vec3(.12,.75,.32),e*0.+vec2(.15,-.1))*.8;float gd=smoothstep(-.35,-.8,p.y+.12*fbm(p*3.));c=mix(c,vec3(0.,.03,.015),gd);float a=atan(e.y,e.x),l=length(e);
 c+=vec3(.7,1.,.75)*exp(-dot(e*vec2(2.7,.95),e*vec2(2.7,.95))*mix(11.,3.6,pw))*(.4+1.3*pw);c+=vec3(.4,1.,.55)*pow(fbm(vec2(cos(a),sin(a))*3.4+T*.35),4.)*exp(-l*1.3)*9.*pw;float fl=fbm(vec2(e.x*7.,e.y*2.2-T*3.4));c+=vec3(.5,1.,.6)*pow(fl,2.4)*smoothstep(.55,.05,abs(e.x)+.25*e.y)*1.8*pw;
 vec2 h=vec2(abs(e.x),e.y+.03);float bd=length((h-vec2(0.,.175))*vec2(1.2,1.))-.040;
 for(int i=0;i<5;i++){float f=float(i)-2.;vec2 b=vec2(f*.022,.20),t=vec2(f*.050+.012,.285-abs(f)*.022);vec2 g=vec2(e.x,e.y+.03)-b,k=t-b;float u=clamp(dot(g,k)/dot(k,k),0.,1.);bd=min(bd,length(g-k*u)-.020*(1.-u));}
 bd=min(bd,sg(h,vec2(0.,.10),vec2(.055,.10),.036));bd=min(bd,sg(h,vec2(0.,.09),vec2(0.,-.06),.052));bd=min(bd,sg(h,vec2(.082,.09),vec2(.112,-.005),.030));bd=min(bd,sg(h,vec2(.112,-.005),vec2(.100,-.085),.024));bd=min(bd,sg(h,vec2(.028,-.06),vec2(.058,-.19),.040));bd=min(bd,sg(h,vec2(.058,-.19),vec2(.070,-.31),.031));
 c*=mix(1.,.05,smoothstep(.006,-.004,bd));c+=vec3(.6,1.,.7)*smoothstep(.012,.0,abs(bd))*.7*pw;
 c*=.82+.18*step(.5,fract(gl_FragCoord.y/4.));vec2 im=vec2(as<1.?.22:.75,.42);float q=X.y;vec3 k=vor((p-im)/pow(length(p-im)+.02,.45)*3.1);float re=smoothstep(q*2.6,q*2.6-.35,length(p-im));c+=vec3(.85,1.,.9)*smoothstep(.024,.0,k.z)*re*1.4;c*=1.+.5*(h1(k.xy)-.5)*re;return c;}`,
    cues: [[0, 'ping'], [.3, 'count'], [2.3, 'crack'], [2.75, 'crack'], [3.2, 'crack'], [3.65, 'shatter']],
    st: t => { const s = .004 + .014 * seg(t, 1.8, 3.6); return { X: [io(seg(t, .3, 3)), hit(t, 9) + .22 * +(t > 2.3) + .3 * +(t > 2.75) + .55 * +(t > 3.2), 0, 0], Z: [Math.sin(t * 77) * s, Math.cos(t * 89) * s, 1 + .10 * seg(t, 0, 3.6)], F: Math.max(hit(t, 0, .3), hit(t, 3.2, .2) * .4, t > 3.6 ? eo(seg(t, 3.6, 3.75)) : 0) } },
    o2: (g, W, H, t) => { if (t > 3.68) return; const as = W / H, m = as < 1, x = W / 2 + (m ? 0 : .15 * H / 2), y = H / 2 + (m ? .05 : .10) * H / 2, U = m ? W * 1.15 : H, q = seg(t, .3, 2.6), over = t > 2.3
      const val = over ? 9001 + Math.floor(ei(seg(t, 2.3, 3.6)) * 990000 / 1) : Math.floor(5 + 8900 * ei(q)), col = over ? '255,120,90' : '180,255,205'
      g.save(); g.shadowColor = `rgb(${over ? '255,60,40' : '60,255,130'})`; g.shadowBlur = 0; g.strokeStyle = `rgba(${col},.95)`; g.fillStyle = `rgba(${col},1)`; g.lineWidth = Math.max(1.5, U * .004)
      const R = U * .23 * (1 + .35 * (1 - eo(seg(t, 0, .5)))), ro = t * 1.4; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, y, R, ro + i * 1.57, ro + i * 1.57 + 1.15); g.stroke() } g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, R * 1.17, 0, 7); g.stroke(); for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283 - t * .5, l = i % 5 ? .05 : .12; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 1.17, y + Math.sin(a) * R * 1.17); g.lineTo(x + Math.cos(a) * R * (1.17 + l), y + Math.sin(a) * R * (1.17 + l)); g.stroke() }
      const lx = m ? W * .08 : W * .07, ty = m ? H * .13 : H * .2; g.textAlign = 'left'; font(g, U * .036, 700); g.fillText(over ? 'POWER LEVEL · OFF THE SCALE' : 'POWER LEVEL · READING', lx, ty); font(g, U * .165, 900); g.shadowBlur = 12; g.fillText(val.toLocaleString('en-GB'), lx, ty + U * .165); g.shadowBlur = 0; font(g, U * .036, 700); if (t > 1.5 && (t * 5 % 1 > .3 || over)) g.fillText('SIGNATURE NOT IN YOUR COLLECTION', lx, ty + U * .235)
      for (let i = 0; i < 26; i++) { const h = U * (.02 + .17 * (i / 26) ** 2 * (.5 + .8 * rs(i + Math.floor(t * 12)))) * (.2 + q); g.fillRect(lx + i * U * .0185, H * .9 - h, U * .012, h) } g.restore() } },
  namek: { dur: 6.4, fc: [1, .93, .6], art: ['atg/S7_goku_ssj_namek_my.webp', .5, .36], fs: `
vec3 scene(vec2 p,float as){float hz=-.42,G=X.x,B=X.y;vec3 c=clouds(p,mix(vec3(.012,.022,.020),vec3(.035,.030,.010),G),mix(vec3(.16,.26,.24),vec3(.66,.40,.10),G),vec2(0,.1))*(.75+.5*X.z);
 float n1=fbm(vec2(p.x*7.,p.y*2.2-T*3.4));float hw=.44+.10*n1+.10*p.y;float au=smoothstep(hw,hw-.42,abs(p.x))*smoothstep(-1.1,-.3,p.y)*B;c+=vec3(1.,.70,.12)*au*(.25+1.7*pow(n1,1.7))+vec3(1.,.93,.6)*exp(-p.x*p.x*14.)*B*.22;
 if(p.y<hz+.05*fbm(p*4.)){float z=.3/(hz-p.y+.1);vec3 k=vor(vec2(p.x*z*2.2,z*3.));vec3 rk=mix(vec3(.015,.04,.035),vec3(.09,.17,.11),fbm(vec2(p.x*z*4.,z*6.)));float op=smoothstep(X.w*3.4,X.w*3.4-.6,length(vec2(p.x*z,z-1.)));c=rk*(.35+1.3*exp(-abs(p.x)*1.3)*(.3+B)+.8*X.z)+(vec3(1.,.38,.05)*smoothstep(.10,.0,k.z)*1.4+vec3(1.,.8,.3)*smoothstep(.035,.0,k.z))*op*(.75+.25*sin(T*7.+k.x*4.));}
 vec4 t=art(p,mix(1.12,1.26,B),vec2(0.,.2));float lm=dot(t.rgb,vec3(.4,.45,.15));float hub=smoothstep(.62,.30,length((p-vec2(.02,0.))*vec2(1.05,.9)));float mk=t.a*smoothstep(1.05,.6,length(p*vec2(.95,.75)-vec2(0,.02)))*max(smoothstep(.30,.55,lm),hub);
 vec3 dk=vec3(.010,.016,.020)+vec3(.45,.62,.70)*pow(max(lm-.45,0.),2.)*(.25+2.2*X.z)+vec3(1.,.75,.2)*pow(lm,3.)*G*(1.-B)*.9;c=mix(c,mix(dk,t.rgb*1.12,B),mk*.97);c+=max(t.rgb-.72,0.)*t.a*.6*B+vec3(1.,.75,.2)*pow(n1,3.)*au*.9;return c;}`,
    cues: [[0, 'rumble'], [.9, 'thunder'], [1.7, 'thunder'], [2.3, 'thunder'], [2.7, 'thunder'], [2.4, 'riser'], [3.55, 'boom'], [3.6, 'aura']],
    st: t => { const st = [.9, 1.7, 2.3, 2.7, 3.0], li = Math.max(...st.map(a => hit(t, a, .28))), fl = t < 3.5 ? Math.max(...st.slice(1).map(a => hit(t, a, .22))) : 1, B = t < 3.55 ? 0 : eo(seg(t, 3.55, 3.75)), s = .004 + .016 * seg(t, 2.2, 3.5) * (t < 3.6 ? 1 : 0) + .03 * hit(t, 3.55, .8) + .004 * B
      return { X: [Math.max(fl, B), B, li, .15 + .85 * io(seg(t, 1.2, 3.6))], Z: [Math.sin(t * 69) * s, Math.cos(t * 87) * s, mix(1.18, 1, io(seg(t, 0, 3.5))) + .30 * hit(t, 3.55, .7) + .05 * seg(t, 3.8, 6.4)], F: Math.max(li * .22, hit(t, 3.55, .55), ei(seg(t, 5.95, 6.4))) , D: 1 - eo(seg(t, 0, .5)) } },
    o2: (g, W, H, t) => { const st = [.9, 1.7, 2.3, 2.7, 3.0]; st.forEach((a, i) => { const q = hit(t, a, .3); if (q > .05) bolt2(g, W * (.12 + .76 * rs(i * 7 + 2)), -10, W * (.15 + .7 * rs(i * 3 + 1)), H * .72, q, i * 9 + Math.floor(t * 20), i > 0 ? '255,232,140' : '210,240,255', H) }); const B = t > 3.55; if (B) for (let i = 0; i < 4; i++) arc(g, W / 2 + (rs(i + Math.floor(t * 13)) - .5) * H * .7, H * (.3 + .5 * rs(i * 5 + Math.floor(t * 13))), H * .16, rs(i * 9 + Math.floor(t * 13)) * 6.28, '255,240,160', H * .003)
      for (let i = 0; i < 34; i++) { const s = rs(i + 5), a = Math.max(0, t - .8 - s), y = H * (1.05 - a * (.10 + .25 * rs(i + 60)) * (B ? 1.8 : 1)) , x = W / 2 + (rs(i + 40) - .5) * W * 1.1, r = H * (.006 + .022 * rs(i + 9)); if (!a || Math.abs(x - W / 2) < H * .32 && i % 3) continue; rock(g, x, y, r, i, t, x < W / 2, B || hit(t, 2.3, .4) ? '#d99a34' : '#5f7a78') } if (B) sparks(g, W / 2, H * .55, W, H, t, 90, '255,215,110') } },
  ui: { dur: 6.6, fc: [.92, .95, 1], art: ['atg/S7_goku_mui_anni.webp', .5, .3], fs: `
vec3 front(vec2 p){float l=length(p);vec3 c=vec3(.004,.005,.012);for(int i=0;i<3;i++){float f=T*.62-float(i)*.72;if(f<0.)continue;c+=vec3(.55,.66,1.)*exp(-abs(length(p*vec2(1.,2.4)-vec2(0.,-1.2))-f*1.1)*42.)*exp(-f*1.1)*.7*(1.-X.x);}
 float h=.115*X.x;vec4 t=art(p*vec2(.40,.40),1.75,vec2(0.,-.078));float b=smoothstep(h,h-.012,abs(p.y+.03*p.x));float L=dot(t.rgb,vec3(.3,.6,.1));c=mix(c,mix(vec3(L),t.rgb,.45)*vec3(.72,.80,1.)*1.05,b);c+=vec3(.75,.85,1.)*exp(-abs(abs(p.y+.03*p.x)-h)*130.)*step(.002,h)*.9;return c;}
vec3 back(vec2 p){float l=length(p),a=atan(p.y,p.x);vec3 c=clouds(p,vec3(.02,.02,.07),vec3(.34,.30,.75),vec2(0,.05));c+=vec3(.75,.85,1.)*pow(fbm(vec2(cos(a),sin(a))*4.+T*.25),4.)*exp(-l*.8)*9.;vec4 t=art(p,1.62,vec2(0.,.30));float m=smoothstep(1.02,.45,length(p*vec2(1.15,.72)));c=mix(c,t.rgb*1.06,t.a*m);float n=fbm(vec2(p.x*6.,p.y*2.-T*2.6));c+=mix(vec3(.75,.85,1.),vec3(.65,.40,1.),fbm(p*3.))*pow(n,2.6)*smoothstep(.18,.62,abs(p.x))*smoothstep(1.1,.5,abs(p.x))*1.7;c+=max(t.rgb-.75,0.)*t.a*m*.5;return c;}
${GLASS}
vec3 scene(vec2 p,float as){return glass(p,vec2(.10,.05),vec3(.80,.90,1.));}`,
    cues: [[.2, 'heart'], [1.1, 'heart'], [2.0, 'heart'], [2.75, 'crack'], [3.1, 'crack'], [3.45, 'shatter'], [3.5, 'choir']],
    st: t => { const s = .010 * hit(t, 2.75, .3) + .014 * hit(t, 3.1, .3) + .035 * hit(t, 3.45, .7); return { X: [eo(seg(t, 1.5, 1.9)), .28 * +(t > 2.75) + .75 * +(t > 3.1), Math.pow(seg(t, 3.45, 5), .8), 0], Z: [Math.sin(t * 75) * s, Math.cos(t * 93) * s, (t < 3.45 ? 1 + .05 * t / 3 : 1.16 - .16 * eo(seg(t, 3.45, 4.6)) + .04 * seg(t, 4.6, 6.6))], F: Math.max(hit(t, 2.75, .15) * .25, hit(t, 3.45, .5) * .8, ei(seg(t, 6.15, 6.6))), D: 1 - seg(t, 0, .3) } },
    o2: (g, W, H, t) => { if (t < 3.45) return; for (let i = 0; i < 110; i++) { const a = (t * (.10 + .2 * rs(i)) + rs(i + 50)) % 1, x = W / 2 + (rs(i + 90) - .5) * W * (.9 + .2 * a), y = H * (1.05 - 1.15 * a), r = H * (.0015 + .004 * rs(i + 7)); glow(g, x, y, r * 4, `rgba(${i % 3 ? '215,228,255' : '190,140,255'},${.8 * Math.sin(a * 3.14)})`) } } },
  // ---------- unit intros (played by battle.js before the leader reveal) ----------
  // Blue Evolved Vegeta: the promise to Cabba, Toppo threw his pride away, then Vegeta evolves
  promise: { dur: 7.4, fc: [.75, .9, 1], arts: ['atg/R_nx_cabba.webp', 'atg/M_nx_toppo_god.webp', 'atg/S7_vegeta_ssbe_my_alt.webp'], fs: `
float f3(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.28+ns(p*4.3+9.1)*.17;}
vec3 scene(vec2 p,float as){float m0=1.-step(.5,X.w),m1=step(.5,X.w)*(1.-step(1.5,X.w)),m2=step(1.5,X.w),B=X.x,li=X.y;
 vec3 lo=m0*vec3(.03,.05,.09)+m1*vec3(.05,.005,.07)+m2*mix(vec3(.004,.008,.022),vec3(.005,.02,.10),B),hi=m0*vec3(.30,.40,.55)+m1*vec3(.62,.12,.70)+m2*mix(vec3(.10,.16,.34),vec3(.10,.42,1.),B);
 vec2 cq=p*vec2(1.2,1.8)+vec2(T*.05,0.);float cw=ns(cq*1.6+T*.08)*1.2,c1=f3(cq*1.7+cw);float hz=pow(c1,1.7)*(.45+1.5*exp(-dot(p,p)*.9));vec3 c=(mix(lo,hi,clamp(hz*1.2,0.,1.))+hi*exp(-dot(p,p)*1.1)*.14)*(.7+.6*li+.5*B);float a=atan(p.y-.05,p.x),l=length(p-vec2(0.,.05));
 c+=vec3(.25,.6,1.)*pow(f3(vec2(cos(a),sin(a))*4.+T*.5),3.5)*exp(-l*.55)*9.*B;
 float n=f3(vec2(p.x*5.,p.y*1.8-T*4.2)),n2=ns(vec2(p.x*13.,p.y*4.-T*7.))*.6+n*.4;
 float fl=smoothstep(.25,1.35,abs(p.x)+.18*p.y)*smoothstep(1.35,.2,p.y+.35*n);c+=(vec3(.05,.22,1.)*pow(n,1.6)*2.+vec3(.45,.9,1.)*pow(n2,3.)*3.2)*fl*B;
 vec4 t=art(p,K.z,vec2(K.w,0.));float hw=K.z*S.x/S.y;float vg=smoothstep(1.9,.7,length(p*vec2(.9,.62)))*mix(smoothstep(hw*1.02,hw*.42,abs(p.x)+.10*(c1-.5)),1.,m2*.75);float L=dot(t.rgb,vec3(.3,.55,.15));
 t.a*=1.-m0*smoothstep(.16,.075,K.y-p.y/(2.*K.z));vec3 mem=(vec3(L)*.75+t.rgb*.35)*vec3(.72,.88,1.12)*(.85+.3*c1)+vec3(.5,.65,.85)*pow(L,3.)*.35;
 vec3 foe=t.rgb*vec3(1.02,.86,1.06)*(.72+.5*li)+vec3(.7,.1,.9)*pow(n2,3.)*1.3;
 vec3 dk=vec3(.004,.008,.02)+vec3(.45,.65,1.)*pow(max(L-.38,0.),1.7)*(.05+2.6*li);vec3 hot=t.rgb*(1.06+.12*li)+max(t.rgb-.62,0.)*.55;
 c=mix(c,m0*mem+m1*foe+m2*mix(dk,hot,B),t.a*vg*.98);
 c+=m2*B*(vec3(.1,.35,1.)*pow(n,3.)+vec3(.5,.95,1.)*pow(n2,5.)*2.)*.8*smoothstep(.15,.8,l);
 c+=m0*vec3(.55,.7,.9)*pow(c1,3.)*1.1;c*=1.-m0*.35*smoothstep(.6,1.6,l);return c;}`,
    cues: [[0, 'wind'], [1.95, 'boom'], [3.62, 'heart'], [4.0, 'thunder'], [4.42, 'heart'], [4.6, 'thunder'], [4.85, 'thunder'], [4.45, 'riser'], [5.25, 'boom'], [5.28, 'aura']],
    st: t => { const S1 = 1.95, S2 = 3.6, I = 5.25, V = innerHeight > innerWidth, st = [4.0, 4.6, 4.85, 5.05], q0 = seg(t, 0, S1), q1 = seg(t, S1, S2), e1 = eo(seg(t, S1, S1 + .5)), B = t < I ? 0 : 1, li = t < S2 ? hit(t, S1, .4) + hit(t, 2.9, .3) * .7 : Math.max(...st.map(a => hit(t, a, .26)), hit(t, I, .6))
      const s = t < S1 ? 0 : t < S2 ? .02 * hit(t, S1, .6) + .003 : t < I ? .003 + .014 * seg(t, 4.4, I) : .034 * hit(t, I, .8) + .004, sh = [Math.sin(t * 73) * s, Math.cos(t * 91) * s]
      if (t < S1) return { pic: 0, k: [.47, .33, mix(1.55, 1.75, q0), 0], X: [0, 0, 0, 0], Z: [0, mix(.05, -.02, q0), 1], D: Math.max(1 - eo(seg(t, 0, .7)), ei(seg(t, 1.75, S1)) * .9) }
      if (t < S2) return { pic: 1, k: [.5, mix(.22, .17, q1), mix(2.5, V ? 1.55 : 1.85, e1) + q1 * .12, 0], X: [0, li, 0, 1], Z: [sh[0], sh[1], 1], F: hit(t, S1, .3) * .75, FC: [.85, .35, 1], D: ei(seg(t, 3.4, S2)) }
      const z = t < I ? mix(1.32, 1.5, seg(t, S2, I)) : mix(2.1, 1.36, eo(seg(t, I, I + .7))) + .07 * seg(t, I, 7.4)
      return { pic: 2, k: [V ? .27 : .44, V ? .66 : .675, V ? z * 1.05 : z, 0], X: [B, li, 0, 2], Z: [sh[0], sh[1], 1], F: Math.max(li * (B ? 0 : .18), hit(t, I, .5), ei(seg(t, 6.95, 7.4))) } },
    o2: (g, W, H, t) => { const I = 5.25, U = Math.min(H, W * 1.5)
      const say = (txt, a, b, big, col) => { if (t < a || t > b) return; const k = eo(seg(t, a, a + (big ? .22 : .5))), al = k * (1 - seg(t, b - .2, b)); let z = U * (big ? .16 : .06); font(g, z, big ? 900 : 700); const mw = W * .9, w = g.measureText(txt).width; if (w > mw) { z *= mw / w; font(g, z, big ? 900 : 700) } g.save(); g.globalCompositeOperation = 'source-over'; g.textAlign = 'center'; g.translate(W / 2, H * (big ? .93 : .88)); if (big) g.scale(1.7 - .7 * k, 1.7 - .7 * k); g.globalAlpha *= al; g.lineJoin = 'round'; if (big) for (const [m, al2] of [[.42, .10], [.30, .16], [.20, .28]]) { g.strokeStyle = 'rgba(40,130,255,' + al2 + ')'; g.lineWidth = z * m; g.strokeText(txt, 0, 0) } g.lineWidth = z * (big ? .10 : .14); g.strokeStyle = big ? '#02103c' : 'rgba(0,0,0,.7)'; g.strokeText(txt, 0, 0); g.fillStyle = '#fff'; if (big) { const G = g.createLinearGradient(0, -z * .7, 0, z * .1); G.addColorStop(0, '#fff'); G.addColorStop(.5, '#d8f4ff'); G.addColorStop(1, '#38b4ff'); g.fillStyle = G } g.fillText(txt, 0, 0); g.restore() }
      if (t < 1.95) { for (let i = 0; i < 46; i++) { const a = (t * (.05 + .1 * rs(i)) + rs(i + 50)) % 1; glow(g, W * ((rs(i + 90) + t * .02) % 1), H * (1.05 - 1.1 * a), H * (.004 + .012 * rs(i + 7)), `rgba(200,225,255,${.5 * Math.sin(a * 3.14)})`) } }
      else if (t < 3.6) { for (let i = 0; i < 4; i++) arc(g, W * (.2 + .6 * rs(i + Math.floor(t * 12))), H * (.15 + .6 * rs(i * 5 + Math.floor(t * 12))), H * .3, rs(i * 9 + Math.floor(t * 12)) * 6.28, '235,120,255', H * .003); sparks(g, W / 2, H * .6, W, H, t, 40, '240,150,255') }
      else { [4.0, 4.6, 4.85, 5.05].forEach((a, i) => { const q = hit(t, a, .28); if (q > .05) bolt2(g, W * (i % 2 ? .82 : .16) + (rs(i) - .5) * W * .1, -10, W * (i % 2 ? .70 : .27), H * .8, q, i * 7 + Math.floor(t * 20), '140,205,255', H) })
        if (t > I) { const q = seg(t, I, I + .7); for (const [d, w] of [[0, .02], [.12, .012], [.26, .008]]) { const e = eo(seg(t, I + d, I + d + .7)); if (e > 0 && e < 1) { g.strokeStyle = `rgba(150,220,255,${(1 - e) * .9})`; g.lineWidth = H * w * (1 - e) + 1; g.beginPath(); g.ellipse(W / 2, H * .52, W * .75 * e, H * .75 * e, 0, 0, 7); g.stroke() } }
          for (let i = 0; i < 6; i++) { const k = Math.floor(t * 15), sd = i % 2 ? 1 : -1; arc(g, W / 2 + sd * W * (.24 + .22 * rs(i + k)), H * (.1 + .75 * rs(i * 5 + k)), H * .28, rs(i * 9 + k) * 6.28, '150,220,255', H * .0035) }
          for (let i = 0; i < 46; i++) { const k = Math.floor(t * 24), a = rs(i + k * 1.7) * 6.283, r0 = .52 + .3 * rs(i * 2 + k), M = Math.max(W, H) * .62; g.strokeStyle = `rgba(190,230,255,${.16 + .4 * hit(t, I, 1.2)})`; g.lineWidth = 1 + 2 * rs(i * 9 + k); g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r0 * M, H / 2 + Math.sin(a) * r0 * M); g.lineTo(W / 2 + Math.cos(a) * M * 1.5, H / 2 + Math.sin(a) * M * 1.5); g.stroke() } sparks(g, W / 2, H * .55, W, H, t, 90, '150,220,255') }
        for (let i = 0; i < 40; i++) { const a = Math.max(0, t - 4.2 - rs(i + 5) * .8); if (!a) continue; const y = H * (1.06 - a * (.10 + .3 * rs(i + 60)) * (t > I ? 2 : 1)), x = W / 2 + (rs(i + 40) - .5) * W * 1.1; if (Math.abs(x - W / 2) < H * .3 && i % 3) continue; rock(g, x, y, H * (.006 + .024 * rs(i + 9)), i, t, x < W / 2, t > I ? '#4aa8ff' : '#41516e') } }
      say('I MADE A PROMISE.', .45, 1.9); say('YOU THREW AWAY YOUR PRIDE...', 2.15, 3.5); say('I NEVER WILL!!!', I + .12, 7.1, 1, '#1e6bff') } },
  // looks like a plain pull (cards face down, cold and still), then it breaks open
  fake: { dur: 4.2, fc: [1, .95, .8], fs: `
vec3 front(vec2 p){float as=R.x/R.y;vec3 c=vec3(.008,.014,.034)+vec3(.02,.06,.13)*exp(-length(p*vec2(.6,1.))*1.5);vec2 n=as<1.?vec2(2.,3.):vec2(5.,2.);vec2 cs=as<1.?vec2(.40,.56):vec2(.42,.60);vec2 q=p/cs+.5*mod(n,2.);vec2 id=floor(q+.5*0.);q=(fract(q)-.5)*cs;vec2 ci=floor(p/cs+.5*mod(n,2.));if(ci.x>=-floor(n.x*.5)&&ci.x<ceil(n.x*.5)&&ci.y>=-floor(n.y*.5)&&ci.y<ceil(n.y*.5)){vec2 b=abs(q)-vec2(.165,.245);float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.012;float sl=X.w;c+=vec3(.12,.45,.85)*exp(-max(d,0.)*30.)*.25;vec3 f=mix(vec3(.03,.06,.12),vec3(.06,.12,.22),.5+.5*sin((q.x+q.y)*40.));f+=vec3(.25,.6,.95)*smoothstep(.008,.0,abs(d+.012));float o=length(q);f=mix(f,mix(vec3(.55,.24,.03),vec3(.95,.55,.12),smoothstep(.06,-.04,length(q-vec2(-.02,.025))-.02)),smoothstep(.062,.058,o));c=mix(c,f*(.8+.25*p.y),smoothstep(.004,-.004,d));}return c;}
vec3 back(vec2 p){float l=length(p),a=atan(p.y,p.x);return clouds(p,vec3(.10,.05,.01),vec3(1.,.70,.25),vec2(0))+vec3(1.,.85,.5)*exp(-l*1.6)*1.5+vec3(1.,.8,.4)*pow(fbm(vec2(cos(a),sin(a))*4.+T*.4),4.)*14.*exp(-l*.6);}
${GLASS}
vec3 scene(vec2 p,float as){return glass(p,vec2(0.,.02),vec3(1.,.82,.42));}`,
    cues: [[.1, 'thud'], [1.5, 'heart'], [2.1, 'crack'], [2.7, 'crack'], [3.2, 'shatter']],
    st: t => { const s = .008 * hit(t, 2.1, .3) + .014 * hit(t, 2.7, .3) + .03 * hit(t, 3.2, .6) + .004 * seg(t, 2.2, 3.2); return { X: [0, .22 * +(t > 2.1) + .8 * +(t > 2.7), Math.pow(seg(t, 3.2, 4.5), .8), 0], Z: [Math.sin(t * 75) * s, Math.cos(t * 93) * s, 1 + .05 * seg(t, 0, 3.2)], F: Math.max(hit(t, 0, .4) * .5, hit(t, 2.1, .15) * .2, hit(t, 3.2, .4) * .7, ei(seg(t, 3.75, 4.2))), FC: t < 1 ? [.5, .7, .9] : [1, .95, .8] } } },
}
// ---------- 2D helpers ----------
const font = (g, s, w) => { g.font = w > 800 ? `italic 900 ${s}px "Sofia Sans Extra Condensed", Impact, sans-serif` : `700 ${s}px "Barlow Condensed", Bahnschrift, sans-serif` }
const glow = (g, x, y, r, c) => { if (!(r > 0)) return; const L = g.createRadialGradient(x, y, 0, x, y, r); L.addColorStop(0, c); L.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = L; g.fillRect(x - r, y - r, r * 2, r * 2) }
const puff = (g, x, y, r, a) => { if (!(r > .3)) return; const L = g.createRadialGradient(x - r * .25, y - r * .4, r * .1, x, y, r); L.addColorStop(0, `rgba(255,250,205,${a})`); L.addColorStop(.4, `rgba(255,220,98,${a})`); L.addColorStop(.72, `rgba(247,178,52,${a * .92})`); L.addColorStop(1, 'rgba(236,146,34,0)'); g.fillStyle = L; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
function line2(g, pts, c, w, a) { g.lineCap = g.lineJoin = 'round'; for (const [m, k, cc] of [[5, .16, c], [2.2, .4, c], [.8, 1, '255,255,255']]) { g.strokeStyle = `rgba(${cc},${a * k})`; g.lineWidth = w * m; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke() } }
function arc(g, x, y, l, an, c, w) { const pts = [[x, y]]; let a = an, n = 7; for (let i = 1; i <= n; i++) { a += (Math.random() - .5) * 1.3; x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; pts.push([x, y]) } line2(g, pts, c, w, .75) }
function bolt2(g, x0, y0, x1, y1, a, seed, c, H) { const n = 18, pts = []; for (let i = 0; i <= n; i++) { const k = i / n, e = Math.sin(k * 3.14); pts.push([mix(x0, x1, k) + (rs(seed + i * 3) - .5) * H * .16 * e + (rs(seed * 2 + i) - .5) * H * .03, mix(y0, y1, k)]) } line2(g, pts, c, H * .005, a); for (const b of [5, 9, 13]) { const [x, y] = pts[b], q = [[x, y]]; for (let i = 1; i < 6; i++) q.push([x + (rs(seed + b) > .5 ? 1 : -1) * i * H * .025 + (rs(seed + b + i) - .5) * H * .03, y + i * H * .028]); line2(g, q, c, H * .0025, a * .7) } glow(g, x1, y1, H * .2, `rgba(${c},${a * .6})`) }
function rock(g, x, y, r, i, t, left, lit) { g.globalCompositeOperation = 'source-over'; const d = left ? 1 : -1, L = g.createLinearGradient(x + r * d, y, x - r * d, y); L.addColorStop(0, lit); L.addColorStop(.35, '#2a2a22'); L.addColorStop(1, '#07090a'); g.fillStyle = L; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + t * (rs(i) - .5) * 2, q = r * (.65 + .5 * rs(i * 9 + k)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.fill(); g.globalCompositeOperation = 'lighter' }
function sparks(g, x, y, W, H, t, n, c) { g.lineCap = 'round'; for (let i = 0; i < n; i++) { const q = (t * (.7 + rs(i)) + rs(i + 30)) % 1, a = rs(i + 70) * 6.283, d = eo(q) * H * (.25 + .6 * rs(i + 11)), x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d - q * H * .05, l = H * .03 * (1 - q); g.strokeStyle = `rgba(${c},${(1 - q) * .9})`; g.lineWidth = H * .003 * (1 - q) + .5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a) * l, y1 - Math.sin(a) * l); g.stroke() } }
// ---------- renderer (one shared GL context, scenes compile once) ----------
let ENG = null
export function engine() {
  if (ENG) return ENG
  const cv = document.createElement('canvas'), ov = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__SUMTEST }); if (!gl) return null
  const g = ov.getContext('2d'), PR = {}, TX = {}, ext = gl.getExtension('KHR_parallel_shader_compile')
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }
  const start = n => { if (PR[n]) return PR[n]; const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, HEAD + SCENES[n].fs + FOOT); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q,0.,1.);}')); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); const sy = ext ? null : gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (sy) gl.flush(); return PR[n] = { p, f, sy, u: {}, ok: null } } // Firefox has no parallel compile: a fence after the link says when it is done, so the page never has to block on it
  const done = r => r.ok != null ? true : ext ? gl.getProgramParameter(r.p, ext.COMPLETION_STATUS_KHR) : !r.sy || gl.getSyncParameter(r.sy, gl.SYNC_STATUS) === gl.SIGNALED
  const tex = async n => { const c = SCENES[n]; if (c.arts) await Promise.all(c.arts.map(u => tex1(u, u))); else if (c.art) await tex1(n, c.art[0]) }
  const tex1 = async (n, url) => { if (TX[n]) return; const i = new Image(); i.src = (window.__SUMTEST ? '/' : '') + url; await i.decode(); if (TX[n]) return; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); TX[n] = { t, w: i.width, h: i.height } }
  const E = { cv, ov, gl, lost: false,
    // resolves true once the scene can be drawn without a stall, false if it took too long or failed
    async ready(n, max = 4000) { const r = await E.load(n, max); if (r && !PR[n].hot && !E.busy) { if (cv.width < 640) E.size(960, 540, 1); for (const k of [.12, .45, .62, .75, .85]) { E.draw(n, SCENES[n].dur * k); if (SCENES[n].o2) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ov); gl.deleteTexture(x) } await new Promise(q => setTimeout(q, 30)); if (E.busy) break } gl.flush(); PR[n].hot = 1; const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); gl.flush(); while (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t0 < 2500) await new Promise(q => setTimeout(q, 30)); gl.deleteSync(f) } return r }, // one hidden draw, so the driver finishes its work before the scene is on screen
    async load(n, max = 4000) { const r = start(n), t0 = performance.now(); const tx = tex(n).then(() => true, () => false); while (!done(r)) { if (performance.now() - t0 > max) return false; await new Promise(q => setTimeout(q, 30)) } if (r.ok == null) { r.ok = gl.getProgramParameter(r.p, gl.LINK_STATUS); if (!r.ok) console.warn('summon scene', n, gl.getShaderInfoLog(r.f)) } if (!r.ok || E.lost) return false; return await Promise.race([tx, new Promise(q => setTimeout(() => q(false), Math.max(200, max - (performance.now() - t0))))]) },
    async warm(names) { for (const n of names) { while (E.busy || document.hidden || document.querySelector('.sc4, .vsi, .sx, .ar-side, .s7-pull2, .sc-unit, .an1')) await new Promise(q => setTimeout(q, 400)); if (E.lost) return; await E.ready(n, 20000); await new Promise(q => setTimeout(q, 60)) } },
    size(w, h, q) { cv.width = Math.max(2, Math.round(w * q)); cv.height = Math.max(2, Math.round(h * q)); ov.width = Math.round(w * Math.min(1, q + .25)); ov.height = Math.round(h * Math.min(1, q + .25)) },
    draw(n, t, opt = {}) { const c = SCENES[n], r = PR[n], s = c.st(t, opt), u = k => r.u[k] ??= gl.getUniformLocation(r.p, k), Z = s.Z || [0, 0, 1], X = s.X || [0, 0, 0, 0], FC = s.FC || c.fc, k = opt.still ? .25 : 1
      gl.useProgram(r.p); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u('R'), cv.width, cv.height); gl.uniform1f(u('T'), t); gl.uniform1f(u('P'), cl(t / c.dur)); gl.uniform1f(u('F'), s.F || 0); gl.uniform1f(u('D'), s.D || 0); gl.uniform3f(u('Z'), Z[0] * k, Z[1] * k, Z[2]); gl.uniform4f(u('X'), ...X); gl.uniform3f(u('FC'), ...FC)
      const tx = TX[c.arts ? c.arts[s.pic || 0] : n]; if (tx) { gl.bindTexture(gl.TEXTURE_2D, tx.t); gl.uniform2f(u('S'), tx.w, tx.h); gl.uniform4f(u('K'), ...(s.k || [c.art[1], c.art[2], 0, 0])) } gl.drawArrays(gl.TRIANGLES, 0, 3)
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ov.width, ov.height); if (c.o2) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - (s.D || 0)) * (1 - cl(((s.F || 0) - .5) * 2)); c.o2(g, ov.width, ov.height, t, opt); g.globalAlpha = 1 } } }
  cv.addEventListener('webglcontextlost', () => { E.lost = true; ENG = null })
  return ENG = E
}
// ---------- sound: small synth, follows the player's effects volume ----------
function synth(vol) {
  if (!(vol > 0)) return null; let A; try { A = new (window.AudioContext || window.webkitAudioContext)(); A.resume().catch(() => { }) } catch { return null }
  const out = A.createDynamicsCompressor(), m = A.createGain(); m.gain.value = vol * .75; out.connect(m); m.connect(A.destination)
  const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const env = (v, a, l, at = 0) => { const g = A.createGain(), t = A.currentTime + at; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + l); g.connect(out); return g }
  const osc = (ty, f0, f1, v, a, l, at = 0) => { const o = A.createOscillator(), t = A.currentTime + at; o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + a + l); o.connect(env(v, a, l, at)); o.start(t); o.stop(t + a + l + .05) }
  const noi = (ty, f0, f1, q, v, a, l, at = 0) => { const s = A.createBufferSource(), f = A.createBiquadFilter(), t = A.currentTime + at; s.buffer = nb; s.loop = true; f.type = ty; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + l); s.connect(f); f.connect(env(v, a, l, at)); s.start(t, Math.random()); s.stop(t + a + l + .05) }
  const FX = { ping: () => { osc('sine', 1560, 1540, .22, .005, .45); osc('sine', 3120, 3100, .06, .005, .25) }, wind: () => noi('bandpass', 300, 1400, .7, .35, 1.3, 1.2), riser: () => { noi('bandpass', 250, 5200, 1.2, .35, .85, .1); osc('sawtooth', 70, 420, .07, .8, .12) }, boom: () => { osc('sine', 130, 28, .95, .004, 1.1); noi('lowpass', 2600, 70, .7, .75, .004, .9) }, thud: () => { osc('sine', 90, 38, .5, .004, .35) },
    beam: () => { noi('bandpass', 700, 1900, .8, .42, .15, 2.9); osc('sawtooth', 82, 130, .13, .1, 3) }, charge: () => { osc('sawtooth', 90, 520, .10, .5, .15); osc('sine', 300, 1400, .10, .5, .15) }, zap: () => { for (let i = 0; i < 5; i++) noi('highpass', 3500, 5500, 1, .22, .002, .05, i * .06) }, count: () => { for (let i = 0; i < 26; i++) osc('square', 700 + i * 45, 700 + i * 45, .035, .002, .03, i * .078) }, crack: () => { noi('highpass', 2600, 4200, 1, .6, .001, .11); noi('highpass', 5200, 6500, 1, .3, .001, .16, .04); osc('triangle', 1900, 500, .18, .001, .08) },
    shatter: () => { osc('sine', 110, 30, .7, .004, .8); noi('highpass', 3000, 7000, .8, .7, .001, .6); for (let i = 0; i < 16; i++) osc('sine', 2400 + Math.random() * 4200, 2200, .05, .001, .22, .03 + Math.random() * .6) }, thunder: () => { noi('highpass', 1800, 900, .7, .5, .002, .14); noi('lowpass', 900, 60, .8, .8, .01, 1.1, .03) }, rumble: () => { noi('lowpass', 90, 200, .8, .75, 1.2, 2.4); osc('sine', 38, 46, .35, 1, 2.6) }, heart: () => { osc('sine', 66, 40, .8, .008, .2); osc('sine', 60, 36, .55, .008, .24, .22) }, aura: () => { noi('bandpass', 420, 900, .6, .4, .1, 2.6); for (const f of [110, 164.8, 220, 277.2]) osc('sawtooth', f, f * 1.005, .05, .08, 2.5) }, choir: () => { for (const f of [220, 277.2, 329.6, 440, 554.4, 659.3]) { osc('triangle', f, f * 1.003, .075, .5, 2.4); osc('sine', f * 2.004, f * 2, .025, .7, 2.2) } } }
  return { play: n => { try { FX[n]() } catch (e) { console.warn('summon sound', n, e) } }, stop() { m.gain.linearRampToValueAtTime(0, A.currentTime + .15); setTimeout(() => A.close().catch(() => { }), 900) } }
}
// ---------- what plays: read from the finished pull ----------
// cards: [{ r: 'R'|'L'|'M'|'X', myth, isNew }]
export function planSummon(cards, rnd = Math.random) {
  const X = cards.some(c => c.r === 'X'), Y = cards.some(c => c.myth), M = cards.some(c => c.r === 'M' && !c.myth), nw = cards.filter(c => c.isNew), top = Math.max(0, ...nw.map(c => c.r === 'X' || c.myth ? .7 : c.r === 'M' ? .45 : c.r === 'L' ? .3 : .12))
  const mo = []; let show = false
  if (nw.length && rnd() < top) mo.push({ n: 'scouter' })
  if (X || Y) { const k = rnd(), n = X ? (k < .7 ? 'ui' : k < .82 ? 'namek' : '') : k < .78 ? 'namek' : ''; if (n) { if (rnd() < .15) { mo.length = 0; mo.push({ n: 'fake' }) } mo.push({ n }); show = true } }
  else if (M) { if (rnd() < .6) { mo.push({ n: 'clash' }); show = true } }
  else if (!mo.length && rnd() < .16) mo.push({ n: 'clash', lose: 1 }) // your side loses: no Legendary, and it says so
  return { opener: ['radar', 'nimbus', 'capsule'][Math.floor(rnd() * 3)], moments: mo, show } // show: the pull was given away, so the card backs may show their real rarity
}
// plays the plan inside host. Returns { done: Promise<bool>, skip() }; false = could not play (caller uses the simple version)
export function playSummon(host, plan, opts = {}) {
  let dead = false, res; const end = v => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); if (E) E.busy = false; snd?.stop(); res(v) }; let raf = 0
  const done = new Promise(r => res = r), E = engine(), weak = opts.weak, snd = E && synth(opts.vol ?? 1); let q = weak ? .55 : Math.min(1, 1500 / innerWidth), slow = 0
  const fit = () => E?.size(host.clientWidth || innerWidth, host.clientHeight || innerHeight, q)
  if (!E) { setTimeout(() => end(false)); return { done, skip: () => end(false) } }
  ;(async () => {
    const list = [{ n: plan.opener }, ...plan.moments]; const ok = await Promise.all(list.map((s, i) => E.ready(s.n, i ? 5000 : 3500))) // the caller keeps its own animation up meanwhile
    if (!ok[0]) return end(false); if (dead) return
    try { await Promise.race([Promise.all(['italic 900 80px "Sofia Sans Extra Condensed"', '700 40px "Barlow Condensed"'].map(f => document.fonts.load(f, '9 A'))), new Promise(r => setTimeout(r, 250))]) } catch { }
    if (dead) return; host.append(E.cv, E.ov); E.busy = true; fit(); addEventListener('resize', fit)
    for (const s of list) {
      if (s.n !== plan.opener && !await E.ready(s.n, 3000)) continue; if (dead) return
      opts.onScene?.(s.n); const c = SCENES[s.n]; let t = 0, last = performance.now(), cue = 0; const cues = c.cues.slice().sort((a, b) => a[0] - b[0])
      await new Promise(ok => { const tick = now => { if (dead) return; if (E.lost) { end(false); return } const dt = now - last; last = now; t += Math.min(dt, 80) / 1000
        if (dt > 28 && dt < 300) { if (++slow > 7 && q > .4) { q -= .15; slow = 0; fit() } } else slow = Math.max(0, slow - .4) // weak GPU: soften the picture, keep the speed
        while (cue < cues.length && cues[cue][0] <= t) { const k = cues[cue++][1]; snd?.play(k) } E.draw(s.n, Math.min(t, c.dur), { lose: s.lose, still: opts.still }); if (t >= c.dur) return ok(); raf = requestAnimationFrame(tick) }; raf = requestAnimationFrame(tick) })
    }
    end(true)
  })().catch(e => { console.warn('summon', e); end(false) })
  return { done, skip: () => end(true) }
}
export const playScene = (host, name, opts) => playSummon(host, { opener: name, moments: [] }, opts)
export const SCENE_NAMES = Object.keys(SCENES), DUR = Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [k, v.dur]))
