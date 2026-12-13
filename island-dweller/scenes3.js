// Scenes for Fire and Darkness and Impel Down. Supremes get a longer intro and Ultimate than everyone else: time = when each part ends and when the lettering lands.
import { body } from './scenes2.js?v=6b1f123c'
export const FIRE = `
vec3 ramp(float x){x=clamp(x,0.,1.25);return vec3(min(1.,x*2.1),min(1.,pow(x,1.75)*1.12),min(1.,pow(x,4.2)*.72));}
float fir(vec2 p,float t){p.x+=.34*(fb3(vec2(p.x*1.4,p.y*1.1-t*1.3))-.5);return fbm(vec2(p.x*2.3,p.y*1.35-t*2.3));}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 shk(float t,float a){float k=floor(t*40.);return vec2(h1(vec2(k,1.))-.5,h1(vec2(k,2.))-.5)*a;}
vec3 embers(vec2 p,float t,float k){vec3 c=vec3(0.);for(int i=0;i<4;i++){float z=float(i);vec2 g=vec2(p.x*(3.+z*2.2)+.5*sin(p.y*2.+t*1.5+z),p.y*(2.6+z*2.)-t*(2.6-z*.3));vec2 id=floor(g),f=fract(g)-.5-(vec2(h1(id+z),h1(id+7.+z))-.5)*.8;float h=h1(id+3.*z);float tw=.5+.5*sin(t*14.*h+h*40.);c+=vec3(1.,.5,.12)*(S(.05+.03*h,.0,length(f*vec2(1.,.6)))*1.6+exp(-length(f)*13.)*.35)*step(1.-k,h)*tw;}return c;}
// a burning star: boiling face, bright edge, tongues of fire round it
vec3 sun(vec3 c,vec2 p,vec2 o,float r,float t){vec2 d=p-o;float l=length(d);vec2 q=d/r,e=d/max(l,.001);float z=sqrt(max(0.,1.-dot(q,q)));vec2 w=ro(t*.25)*q*(1.3-.45*z);float n=fbm(w*2.6+vec2(t*.3,-t*.55)),n2=fb3(w*7.-vec2(t*.9,t*.4));vec3 s=ramp(.42+n*.72+n2*.3-.22*(1.-z))+vec3(1.,.62,.2)*pow(1.-z,3.)*.7;
 c+=vec3(1.,.4,.07)*exp(-max(l-r,0.)*(2.1/r))*.95;float k=fbm(e*2.2+vec2(l/r*1.6-t*1.5,t*.3)),k2=fb3(e*5.+vec2(l/r*2.5-t*2.6,4.));float fl=(k*.8+k2*.4)-(l-r)/(r*.62);c=mix(c,ramp(.2+fl*1.05),S(.22,.55,fl)*step(r*.9,l));return mix(c,s,S(r*.015,-r*.02,l-r));}
`
const ACE2 = FIRE + `
float hz=-.3;
// a line of warships on a black sea. One ember falls on the water
vec3 sea(vec2 p){float T0=T;p*=1.-.1*S(0.,2.,T0);float lit=S(1.15,1.5,T0);vec3 c;vec2 em=vec2(.04*sin(T0*3.),mix(1.1,hz-.16,pow(S(.1,1.22,T0),1.4)));
 if(p.y>hz){c=mix(vec3(.02,.03,.09),vec3(.1,.07,.16),exp(-(p.y-hz)*1.8));vec2 g=p*24.;vec2 id=floor(g),f=fract(g)-.5;float h=h1(id);c+=vec3(.8,.85,1.)*step(.94,h)*S(.12*h,.0,length(f))*.8;float cl=fbm(vec2(p.x*.9+T0*.05,p.y*2.6));c=mix(c,vec3(.04,.03,.08)+vec3(1.,.36,.08)*lit*.35*exp(-(p.y-hz)*1.2),S(.45,.75,cl)*.85);}
 else{float y=hz-p.y,d=1./(y+.04);float n=fb3(vec2(p.x*d*1.1,d*1.3+T0*1.1)),n2=fb3(vec2(p.x*d*3.,d*3.4-T0*.7));c=mix(vec3(.01,.015,.045),vec3(.08,.08,.17),n*n*1.6);vec2 s=vec2(p.x,(p.y-hz+.16)*3.2);float l=length(s),g=max(0.,T0-1.2);float ring=exp(-pow((l-g*3.4)/(.1+g*.25),2.));c+=ramp(.3+n2)*ring*lit*1.3;c+=vec3(1.,.4,.08)*S(.45,.75,n2)*exp(-abs(p.x)*(1.6-lit))*(.25+lit)*.8;c=mix(c,ramp(fir(vec2(p.x*1.5,p.y*3.),T0)),S(g*3.4,g*2.2,l)*lit*.85);}
 for(int i=0;i<2;i++){float k=float(i),x=p.x*(1.5-.45*k)+k*.37,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+2.));float b=hz+.01-.05*k;vec2 q=vec2(f,p.y-b)/(.8+.35*k);float hull=step(abs(q.x),.28+.1*q.y/.07)*step(0.,q.y)*step(q.y,.09),m=0.;for(int j=0;j<3;j++){float mx=(float(j)-1.)*.17,mh=.4-.07*abs(float(j)-1.);m=max(m,step(abs(q.x-mx),.006)*step(q.y,mh)*step(0.,q.y));float sy=fract(clamp((q.y-.11)/(mh-.1),0.,.99)*2.);m=max(m,step(abs(q.x-mx),.072*(1.-.25*sy)-.02*sin(sy*3.14))*step(.11,q.y)*step(q.y,mh-.02)*step(.1,sy));}float a=max(hull,m);vec3 sc=mix(vec3(.035,.035,.07),vec3(.6,.2,.05),lit*(.35+.4*vn(p*20.+T0*4.)))*(1.-.2*k);sc+=vec3(1.,.8,.4)*step(length(vec2(fract(q.x*14.)-.5,(q.y-.045)*14.)),.17)*hull;c=mix(c,sc,a);}
 c+=vec3(1.,.55,.15)*(exp(-length((p-em)*vec2(1.6,1.))*30.)*2.+exp(-length(p-em)*5.)*.5)*(1.-lit);
 c+=embers(p,T0,.1*lit)*lit;float w=fir(p*.8,T0*1.3),lv=mix(-1.6,2.6,S(1.75,2.3,T0))-p.y+(w-.5)*1.6;return mix(c,ramp((.16+w*.95)*(.4+.6*S(0.,.5,lv))),S(0.,.2,lv));}
// he walks out of the fire, dark against it
vec3 walk(vec2 p,float t){float z=mix(1.35,1.75,S(0.,1.3,t));p+=shk(t,.02);float f=fir(p*.75,t*1.3),f2=fir(p*1.5+3.,t*1.7);vec3 c=ramp(.12+f*.85+f2*.3-.22*abs(p.y+.2));c+=vec3(1.,.5,.12)*exp(-length(p-vec2(0.,.1))*1.6)*.7;vec2 hc=vec2(0.,-.45+.02*sin(t*7.));vec2 u=uvA(p+vec2(.03*(f2-.5),0.),hc,z);float e=S(1.,.9,u.x)*S(1.,.93,u.y);vec4 m=cut(u,0.);float a=m.a*e,r=max(0.,a-cut(u+vec2(0.,-.012),2.6).a);vec3 b=m.rgb/max(m.a,.01);c=mix(c,vec3(.05,.008,.01)+b*b*vec3(.6,.2,.08)*S(.6,1.3,t)+vec3(1.,.5,.12)*r,a);float lf=fir(p+vec2(0.,2.),t*1.4),lv=-.55-p.y+(lf-.5)*1.3;c=mix(c,ramp(.2+lf*.9),S(0.,.35,lv));return c+embers(p,t+3.,.22);}
vec3 hero(vec3 c,vec2 u,float k){float e=S(1.,.93,u.x)*S(1.,.95,u.y);c*=1.-.5*cut(u+vec2(.03,-.022),4.4).a*e;vec4 m=cut(u,0.)*e;vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.12+.5;float r=max(0.,m.a-cut(u+vec2(-.011,.004),2.3).a);b+=vec3(1.,.58,.18)*r*.8;vec2 fs=(u-vec2(.16,.31))*vec2(asp,1.);b+=vec3(1.,.7,.3)*exp(-length(fs)*9.)*k;return mix(c,b,m.a);}
vec3 blaze(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);p*=1.-.03*t;vec2 hc=mix(vec2(W*.42,-.12),vec2(.06,.3),tall);float hs=mix(2.5,1.75,tall)*(1.+.014*t);vec2 so=hc+vec2(-.12,.1);vec3 c=mix(vec3(.75,.13,.03),vec3(.1,.01,.04),S(-.5,1.2,p.y));float an=atan(p.y-so.y,p.x-so.x);c+=vec3(1.,.4,.08)*S(.5,.95,vn(vec2(an*12.,t*.8))*.6+vn(vec2(an*31.,-t*1.2))*.45)*.55;
 c=sun(c,p,so,mix(.95,.78,tall)*(1.+.02*sin(t*2.)),t);
 // a cloak of fire pours off his shoulders to one side
 vec2 q=p-hc;for(int i=0;i<3;i++){float k=float(i);float f=fir(vec2(q.x*.7-t*.9+k*3.,q.y*1.5+.3*sin(q.x*2.2+t*2.+k)),t*.5+k);float bd=S(.75,.0,abs(q.y+.15+.22*k-.25*sin(q.x*1.3+t*1.4+k)))*S(1.5,-.2,q.x-.2*k);c=mix(c,ramp(.15+f*.95),S(.35,.7,f*bd*1.5));}
 c=mix(c,vec3(.12,.008,.02),mix(S(W*.16,-W*.72,p.x+p.y*.25),S(-.02,-.75,p.y),tall)*.86);
 c=hero(c,uvA(p,hc+vec2(.7*exp(-t*7.),.012*sin(t*2.)),hs*(1.+.3*exp(-t*7.))),.5+.3*sin(t*5.));
 float f=fir(p*1.1+vec2(0.,1.),t*1.2),lf=-.82-p.y+(f-.5)*1.15;c=mix(c,ramp(.1+f*.85),S(0.,.35,lf)*.9);c+=embers(p,t,.2);float w=fir(p*.8,t*1.2),k=t/.7,left=w+.25*(.5-p.y*.5)-mix(-.25,1.2,k);return mix(c,ramp(.16+w*.95),S(0.,.16,left)*step(k,1.));}
// he holds up a hand and a star grows over it
vec4 rise(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85),g=S(.15,1.35,t);p+=shk(t,.03*g);vec3 c=mix(vec3(.1,.015,.03),vec3(.015,.005,.03),S(-.6,1.,p.y));vec2 hc=vec2(mix(.28,.06,tall),-.62+.1*tall);float hs=mix(1.9,1.65,tall)*(1.-.08*g);vec2 so=mix(hc+vec2(-.34*asp*hs,.2*hs),vec2(0.,.52),g);float an=atan(p.y-so.y,p.x-so.x);c+=vec3(1.,.36,.06)*S(.45,.95,vn(vec2(an*10.,floor(t*14.))))*g*.6;
 // the world is pulled up into it
 for(int i=0;i<10;i++){float k=float(i),ph=fract(t*.9+h1(vec2(k,2.)));vec2 o=mix(vec2((h1(vec2(k,5.))-.5)*2.6*W,-1.2),so,ph*ph);vec2 d=ro(ph*8.+k)*(p-o);c=mix(c,vec3(.16,.05,.04)+vec3(1.,.4,.1)*S(.0,.05,d.y),S(.01,-.01,max(abs(d.x),abs(d.y)*.7)-.06*(1.-ph)));}
 c=sun(c,p,so,mix(.03,.72,g*g),t*1.6);float f=fir(p*.9,t*1.6),lv=-.6-p.y+(f-.5)*1.2;c=mix(c,ramp(.1+f*.8),S(0.,.4,lv)*.8);c=hero(c,uvA(p,hc+vec2(.5*exp(-t*10.),0.),hs),.9);c+=embers(p,t*1.4,.12+.2*g);c+=vec3(1.,.8,.5)*S(1.38,1.5,t)*1.5;return vec4(c,S(0.,.12,t));}
// it comes down, and there is nothing else in the world
vec3 fallSun(vec2 p,float t){float hit=.85,a=max(0.,t-hit),W=R.x/R.y;p+=shk(t,.015+.04*S(0.,hit,t)+.13*exp(-a*3.2)*step(hit,t));float g=S(0.,hit,t);vec3 c=mix(vec3(.5,.1,.03),vec3(.08,.01,.04),S(-.5,1.,p.y));float gy=-.55;
 for(int i=0;i<2;i++){float k=float(i),x=p.x*(1.8-.5*k)+k*2.7,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+2.));float top=gy+.12-.1*k+h*.32;float s=S(.006,-.006,max(abs(f)-.36,p.y-top-.12+abs(f)*.5));c=mix(c,mix(vec3(.3,.06,.03),vec3(.04,.008,.015),S(top+.1,top-.4,p.y)),s);}
 if(t<hit){c=sun(c,p,vec2(0.,mix(1.75,.25,g*g)),mix(.7,1.25,g),t*2.);float y=gy-p.y;if(y>0.){float d=1./(y+.1);c=mix(c,ramp(.2+.8*g*fb3(vec2(p.x*d,d*2.-t*2.))),S(0.,.1,y)*.85);}}
 else{float r=length((p-vec2(0.,gy))*vec2(1.,1.5)),e=ez(a*1.4);float w=fir(p*.8,t*2.);
  // pillars of fire, then a ring that takes the whole screen
  for(int i=0;i<7;i++){float k=float(i),x=(k-3.)*W*.3+.1*sin(k*7.),s=max(0.,a-.05*abs(k-3.));float f=fir(vec2((p.x-x)*1.8,p.y*.6)+k*3.,t*2.6);float wd=(.2+.07*h1(vec2(k,3.)))*S(0.,.12,s)*S(.95,.4,s);float b=wd*(1.+.5*S(.2,-.8,p.y))-abs(p.x-x-.06*sin(p.y*5.-t*9.+k))+(f-.5)*.35;c=mix(c,ramp(.3+f*.95),S(-.02,.14,b)*step(.001,wd));}
  c+=ramp(.5+w)*exp(-abs(r-e*3.)*3.)*(1.-e)*1.6;float lv=mix(1.5,-.35,S(.2,1.,a))-p.y*.9+(w-.5)*1.5-.35;c=mix(c,ramp(.2+w*.95),S(0.,.4,lv)*.92);c=mix(c,c*vec3(.5,.22,.16),S(.75,1.25,a)*.7);}
 c+=embers(p,t*2.,.4);return c+vec3(1.,.92,.75)*exp(-a*7.)*step(hit,t)*1.8;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<2.3?sea(p)*S(-.02,.3,T):walk(p,T-2.3)+vec3(1.,.8,.5)*S(1.15,1.3,T-2.3)*1.6;
#elif ACT==1
 c.rgb=blaze(p,T-3.6)+vec3(1.,.85,.6)*exp(-(T-3.6)*6.);
#elif ACT==2
 c=rise(p,T);
#else
 c.rgb=fallSun(p,T-1.5)+vec3(1.,.8,.5)*exp(-(T-1.5)*9.);c.rgb+=S(3.45,3.7,T)*1.6;
#endif
 c.rgb*=1.-.17*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`

// the bottom floor of the jail: a corridor of bars, lamps and wet stone
const CELL = `
vec3 cell(vec2 p,float t,float red){vec2 q=p-vec2(0.,.06);float ax=abs(q.x)/1.15,ay=abs(q.y)/.78,m=max(ax,ay),z=1./max(m,.03);vec3 c;vec3 st=mix(vec3(.2,.2,.26),vec3(.34,.2,.2),red);if(ax>ay){vec2 u=vec2(z*1.1+t*.0,q.y/ax/1.15);vec2 b=vec2(u.x*3.+.5*mod(floor(u.y*6.),2.),u.y*6.);float br=S(.0,.08,fract(b.x))*S(.0,.12,fract(b.y));c=st*(.45+.5*br)*(.8+.4*vn(floor(b)));float f=fract(u.x);float in_=step(.16,f)*step(f,.84)*step(abs(u.y+.1),.5);c=mix(c,vec3(.02,.012,.02),in_);float bar=S(.2,.1,abs(fract(u.x*11.)-.5))+S(.03,.01,abs(abs(u.y+.1)-.28));c=mix(c,vec3(.32,.3,.34)*(1.2-fract(u.x*11.)),clamp(bar,0.,1.)*in_);vec2 l=vec2((f<.5?f:f-1.)*1.4,u.y-.34);c+=mix(vec3(1.,.6,.22),vec3(1.,.18,.1),red)*(exp(-length(l)*7.)*1.5+S(.06,.03,length(l))*1.5);}
 else{vec2 u=vec2(q.x/ay/.78,z*1.1);float n=fb3(u*vec2(3.,2.));vec2 b=vec2(u.x*3.,u.y*3.);float br=S(0.,.07,fract(b.x))*S(0.,.07,fract(b.y));c=st*(.35+.35*br)*(.7+.6*n)*(q.y>0.?.45:1.);if(q.y<0.)c+=mix(vec3(1.,.55,.2),vec3(1.,.15,.1),red)*S(.5,.8,n)*S(.25,.6,abs(u.x))*.45;}
 return c*exp(-max(z-1.,0.)*.2)+mix(vec3(.3,.12,.04),vec3(.35,.02,.03),red)*S(2.,9.,z)*.8;}
`
// Luffy: down, out, and then not
const LUFFY3 = body(CELL + `
vec3 ramp(float x){x=clamp(x,0.,1.2);return vec3(min(1.,x*1.9),min(1.,pow(x,1.35)*1.05),pow(x,3.6)*.7);}
float knuck(vec2 q,out float sh){float d=9.;sh=0.;for(int i=0;i<4;i++){float k=float(i);vec2 o=vec2((k-1.5)*.43,.12-.05*abs(k-1.4));vec2 e=abs(q-o)-vec2(.2,.34);float b=length(max(e,0.))+min(max(e.x,e.y),0.)-.07;if(b<d){d=b;sh=(q.x-o.x)*1.1+(q.y-o.y)*.7;}}vec2 e=abs(rot(-.25)*(q-vec2(-.1,-.5)))-vec2(.56,.12);float th=length(max(e,0.))+min(max(e.x,e.y),0.)-.13;if(th<d-.02){d=th;sh=(q.y+.5)*2.6;}return d;}
vec3 fist(vec3 c,vec2 p,vec2 o,float s,vec3 rim){vec2 q=(p-o)/s;float sh;float d=knuck(q,sh);float pa=length(max(abs(q-vec2(0.,-.12))-vec2(.72,.5),0.))-.14;float al=min(d,pa);c*=1.-.6*S(.5,.0,al);vec3 b=mix(vec3(.74,.36,.2),vec3(1.,.8,.58),S(-.5,.45,d<.0?sh:-.2));b=mix(b,vec3(.12,.03,.02),S(.035,.0,abs(d)));b=mix(b,vec3(.55,.22,.12),step(0.,d));b+=rim*S(-.12,.0,al)*.5;return mix(c,mix(b,vec3(.08,.02,.02),S(-.045,-.015,al)),S(.012,-.012,al));}
float ray(vec2 d,float t){float a=atan(d.y,d.x);return vn(vec2(a*11.,t*1.5))*.6+vn(vec2(a*29.,-t*2.2))*.45;}
vec3 env(vec2 p,float t,vec2 h,float k){vec2 d=p-h*vec2(.8,1.);float r=length(d);vec3 c=mix(vec3(1.,.62,.12),vec3(.55,.07,.03),S(.1,1.9,r));c+=vec3(1.,.85,.4)*S(.5,.95,ray(d,t))*k*.6;float n=fbm(vec2(p.x*1.4-t*.8,p.y*1.6+t*.3));c=mix(c,vec3(.75,.16,.04),S(.5,.8,n)*.5);c+=vec3(1.,.95,.7)*exp(-r*2.4)*.8;
 for(int i=0;i<9;i++){float q=float(i),ph=fract(t*.35+h1(vec2(q,2.))),a=q*2.4;vec2 o=d-vec2(cos(a),sin(a))*(.4+ph*2.);vec2 e=rot(t*(1.+h1(vec2(q,4.)))+q)*o;float b=max(abs(e.x),abs(e.y)*(.7+.5*h1(vec2(q,6.))))-.09*(1.-.5*ph);c=mix(c,mix(vec3(.2,.1,.1),vec3(.55,.35,.28),S(-.05,.05,e.y)),S(.008,-.008,b)*(1.-ph));}return c;}
vec3 fg(vec3 c,vec2 p,float t){return c+vec3(1.,.8,.35)*motes(p,t,6.,vec2(.8,2.6));}
vec3 before(vec2 p){float b=pow(.5+.5*sin(T*7.5),6.)*S(.35,.6,T);p*=1.-.05*b;p+=shk(T,.05*S(1.1,1.5,T));vec3 c=cell(p,T,1.)*(.55-.3*S(0.,.6,T)+.5*b);float n=fbm(vec2(p.x*1.4+T*.2,p.y*1.5-T*.25));c=mix(c,vec3(.3,.04,.4)*(.4+n),S(.4,.75,n-.35*(p.y+.2))*.75);vec2 u=uvA(rot(mix(1.1,.0,S(.75,1.35,T)))*(p-vec2(0.,-.55)),vec2(0.,mix(-.1,.25,S(.75,1.35,T))),1.5);vec4 m=cut(u,0.);float e=max(0.,m.a-cut(u+vec2(0.,-.012),2.5).a);vec3 q=m.rgb/max(m.a,.01);c=mix(c,vec3(.02,.005,.01)+q*q*vec3(.9,.45,.2)*S(1.,1.5,T)+vec3(1.,.5,.15)*e*(.3+b+S(1.,1.4,T)),m.a);c+=vec3(1.,.5,.12)*exp(-length(p-vec2(0.,-.3))*2.2)*(b*.35+S(.9,1.5,T)*1.2);
 float cr=ray(p-vec2(0.,-.3),T);return c+vec3(1.,.8,.4)*S(.62,.9,cr)*S(1.05,1.5,T)*1.3;}
vec3 big(vec2 p,float t){float hit=.5,a=max(0.,t-hit);p+=shk(t,.02+.12*exp(-a*4.)*step(hit,t));vec3 c=env(p,t*4.,vec2(0.),1.4);float s=t<hit?mix(.12,1.25,pow(t/hit,2.6)):1.25+.5*ez(a*3.);float r=length(p),an=atan(p.y,p.x);float sp=S(.55,.95,vn(vec2(an*20.,floor(t*20.))));c=mix(c,vec3(1.,.97,.85),sp*S(.3,1.2,r)*.6);if(t>hit){float g=ez(a*2.2),st=.4+.5*vn(vec2(an*9.,3.));c=mix(c,vec3(1.,.95,.75),S(st*g*3.2,st*g*2.2,r)*.95);c+=vec3(1.,.5,.1)*exp(-abs(r-g*2.6)*5.)*(1.-g)*2.2;}c=fist(c,p,vec2(0.,.06),s,vec3(1.,.6,.2));if(t>hit){float cr=S(.035,.0,abs(fract(an*1.4+.4*vn(vec2(r*5.,7.)))-.5)*r)*step(r,ez(a*3.)*2.6)*step(.9,r);c=mix(c,vec3(.15,.03,.02),cr*.8);}return c+vec3(1.,.95,.8)*exp(-a*13.)*step(hit,t)*1.5;}`, [.36, -.1, 2.2], [.0, .2, 1.9], '1.,.66,.22', '.14,.02,.01')

// Magellan: the poison gets to you before he does
const HYDRA = `
float goo(vec2 p,float t){return fbm(p*2.+vec2(.3*sin(p.y*2.+t),t*.5));}
// one neck and head: from o, reaching to h
float neck(vec2 p,vec2 o,vec2 h,float w,float t,float s){vec2 d=h-o;float k=clamp(dot(p-o,d)/dot(d,d),0.,1.);vec2 n=vec2(-d.y,d.x)/length(d);vec2 c=o+d*k+n*sin(k*5.+t*2.+s)*.16*k*(1.2-k);return length(p-c)-w*(1.15-.45*k)-.02*sin(k*40.-t*5.);}
vec3 drag(vec3 c,vec2 p,vec2 o,vec2 h,float s,float t,float sd,float op){float d=neck(p,o,h,.17*s,t,sd);vec2 dir=normalize(h-o);vec2 q=p-h;q=vec2(dot(q,dir),dot(q,vec2(-dir.y,dir.x)))/s;q.y*=sign(dir.x+.001);float up=length((rot(op*.55)*q-vec2(.2,.06))*vec2(.62,1.35))-.2,lo=length((rot(-op*.7)*q-vec2(.16,-.08))*vec2(.62,2.))-.16;float th=abs(fract(q.x*11.)-.5)*.22;up=max(up,-(q.y-.0-th*.55+op*.02));float hd=min(up,lo);float g=goo(p*1.6+sd,t);float al=min(d,hd*s)+(g-.5)*.05;vec3 b=mix(vec3(.2,.0,.3),vec3(.85,.16,.95),S(.35,.8,g));b+=vec3(1.,.6,1.)*S(.62,.8,g)*.7;b=mix(b,vec3(1.,.55,1.),S(-.05,.0,al)*.75);c+=vec3(.7,.1,.9)*exp(-max(al,0.)*6.)*.4;c=mix(c,b,S(.012,-.012,al));vec2 e=q-vec2(.17,.15+op*.06);c+=vec3(1.,.95,1.)*S(.05,.02,length(e*vec2(.7,1.3)))*1.4+vec3(1.,.4,1.)*exp(-length(e)*14.)*.8;return c;}
vec3 drip(vec3 c,vec2 p,float t,float lv){for(int i=0;i<3;i++){float k=float(i),x=p.x*(5.-k)+k*3.,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k));float len=lv*(.2+.9*h)*(1.+.15*sin(t*2.+h*9.));float w=.3*(1.-.3*S(0.,1.,(1.-p.y)/max(len,.01)));float d=max(abs(f)-w,(1.-len)-p.y);d=min(d,length(vec2(f,(p.y-1.+len)*(5.-k)))-w*1.15);float g=vn(p*9.+k);c=mix(c,mix(vec3(.22,.0,.3),vec3(.8,.15,.92),S(-.3,.1,d)+.3*g)+vec3(1.,.8,1.)*S(.07,.0,length(vec2(f+.1,(p.y-1.+len)*(5.-k)))),S(.04,-.04,d));}return c;}
`
const MAGELLAN = body(CELL + HYDRA + `
vec3 env(vec2 p,float t,vec2 h,float k){float n=goo(p*.9,t*.6);vec3 c=mix(vec3(.05,.0,.09),vec3(.42,.05,.55),S(.35,.85,n))*(.7+.3*k);c+=vec3(.9,.3,1.)*exp(-length(p-h)*1.5)*.4;c=drag(c,p,vec2(h.x+.1,-1.2),vec2(h.x-1.05,.52+.05*sin(t*1.6)),1.15,t,0.,.35+.2*sin(t*2.1));c=drag(c,p,vec2(h.x+.1,-1.2),vec2(h.x+.62,.66+.05*sin(t*1.4+2.)),1.05,t,3.,.35+.2*sin(t*1.8+1.));return c;}
vec3 fg(vec3 c,vec2 p,float t){float n=goo(vec2(p.x,p.y*1.4),t),l=-.66-p.y+(n-.5)*.7;c=mix(c,mix(vec3(.25,.0,.35),vec3(.95,.3,1.),S(.4,.8,n)),S(0.,.12,l)*.95);return c+vec3(1.,.5,1.)*motes(p,t,5.,vec2(.2,1.6));}
vec3 before(vec2 p){p*=1.-.14*S(0.,1.6,T);p+=shk(T,.04*S(1.,1.5,T));vec3 c=cell(p,T,.15)*.8;float lv=S(.1,1.2,T);c=mix(c,c*vec3(.7,.2,.9),lv*.8);c=drip(c,p,T,lv*1.15);float n=goo(p,T),l=mix(-1.2,-.35,lv)-p.y+(n-.5)*.4;c=mix(c,mix(vec3(.2,.0,.3),vec3(.85,.2,.95),S(.4,.8,n)),S(0.,.1,l));
 // eyes open in the dark, two at a time
 float m=S(.75,.95,T);c=mix(c,vec3(.03,.0,.05),S(1.1,.2,length(p*vec2(.8,1.)))*m*.8);for(int i=0;i<6;i++){float k=float(i),s=S(.75+.1*floor(k/2.),.95+.1*floor(k/2.),T);vec2 o=vec2((floor(k/2.)-1.)*.85+(mod(k,2.)-.5)*.28,.1+.22*abs(floor(k/2.)-1.)-.1);vec2 e=p-o;e=rot((mod(k,2.)-.5)*.6)*e;c+=vec3(1.,.8,1.)*S(.02,-.01,abs(e.y)+e.x*e.x*2.-.045*s)*s*1.5+vec3(.9,.2,1.)*exp(-length(e)*7.)*s*.5;}return c;}
vec3 big(vec2 p,float t){float hit=.56,a=max(0.,t-hit),g=pow(S(0.,hit,t),1.5);p+=shk(t,.02+.1*exp(-a*4.)*step(hit,t));vec3 c=env(p*.8,t*3.,vec2(0.,-3.),1.);float r=length(p),an=atan(p.y,p.x);if(t<hit+.1){c=drag(c,p,vec2(-2.2,-.9),mix(vec2(-1.6,.2),vec2(-.28,-.05),g),1.+g,t*3.,0.,.3+.7*g);c=drag(c,p,vec2(2.2,-.9),mix(vec2(1.6,.3),vec2(.3,.02),g),1.+g,t*3.,3.,.3+.7*g);c=drag(c,p,vec2(.3,1.9),mix(vec2(.1,1.1),vec2(.0,.28),g),1.1+g*1.1,t*3.,6.,.3+.7*g);}
 if(t>hit){float e=ez(a*2.4),sp=.45+.55*vn(vec2(an*5.,3.))+.25*vn(vec2(an*17.,9.));float d=r-sp*e*2.3;float n=goo(p*1.3,t*2.);c=mix(c,mix(vec3(.3,.0,.42),vec3(.95,.3,1.),S(.35,.8,n))+vec3(1.)*S(.7,.85,n)*.5,S(.03,-.03,d));c+=vec3(1.,.5,1.)*S(.1,.0,abs(d))*.8;c=drip(c,p,t,S(.05,.6,a)*1.6);c+=vec3(.9,.3,1.)*exp(-abs(r-e*2.5)*6.)*(1.-e)*2.;}return c+vec3(1.,.85,1.)*exp(-a*14.)*step(hit,t)*1.4;}`, [.3, -.2, 2.5], [.0, .18, 1.8], '.95,.42,1.', '.06,.0,.09')

export const SCENES3 = { ace2: ACE2, luffy3: LUFFY3, magellan1: MAGELLAN }
export const WHO3 = {
  ace2: { first: 'Fire Fist', name: 'ACE', line: 'I don\'t run. Not from him', tag: 'Commander of the Second Division', ult: ['Great Flame Commandment', 'Flame Emperor'], tone: ['#ffe2a0', '#e8480a', '#3a0602', '#ffc21c'], time: { intro: [3.6, 7.6], cue: [4, 4.35, 4.15], ult: [1.5, 3.7], out: 1.35 } },
  luffy3: { first: 'Monkey D.', name: 'LUFFY', line: 'Not yet. I\'m not done yet', tag: 'The man who broke into hell', ult: ['Gum-Gum', 'Gigant Pistol'], tone: ['#ffe7a0', '#e8740a', '#4a1002', '#ffc83a'] },
  magellan1: { first: 'Chief Warden', name: 'MAGELLAN', line: 'Nobody leaves. Excuse me one moment', tag: 'Venom-Venom Fruit', ult: ['Three heads, one poison', 'Hydra'], tone: ['#f3c8ff', '#a31fd0', '#2a0440', '#e07bff'] } }

// places: behind fights (baked by peek in show.js) and in the story films
export const PLACES = {
  // where the Pirate King died
  stand: `
vec3 sc(vec2 p,float t,float W,float tall){p*=1.-.02*t;vec3 c=mix(vec3(.86,.72,.55),vec3(.22,.26,.36),S(-.4,1.,p.y));float a=fbm(vec2(p.x*.9-t*.05,p.y*2.)),b=fb3(vec2(p.x*.9-t*.05+.1,p.y*2.+.17));c=mix(c,mix(vec3(.2,.22,.3),vec3(.8,.72,.66),S(-.07,.16,a-b+.03)),S(.4,.7,a)*.9);c+=vec3(1.,.8,.5)*exp(-length(p-vec2(0.,.15))*1.8)*.35;
 for(int i=0;i<3;i++){float k=float(i),x=p.x*(2.2-.5*k)+k*3.7,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k));float top=-.18-.1*k+h*.36-abs(f)*.28*step(.4,h);vec3 m=mix(vec3(.5,.42,.4),vec3(.14,.12,.18),S(.2,-.7,p.y-top)+.1*k);vec2 w=abs(vec2(fract(f*5.)-.5,fract((p.y-top)*7.)-.5))-vec2(.16,.22);m=mix(m,vec3(.1,.09,.14),step(max(w.x,w.y),0.)*.6);c=mix(c,m,S(.005,-.005,p.y-top));}
 // the platform
 vec3 wd=vec3(.13,.08,.07);float s=0.;for(int i=0;i<2;i++){float x=(float(i)-.5)*.72;s=max(s,S(.004,-.004,abs(p.x-x*(1.+.12*(.3-p.y)))-.02)*step(p.y,.28));}s=max(s,S(.004,-.004,max(abs(p.x)-.46,abs(p.y-.28)-.022)));for(int i=0;i<3;i++){float y0=.2-float(i)*.36;vec2 q=vec2(abs(p.x),p.y-y0);s=max(s,S(.004,-.004,abs(q.y+.0-(.36-q.x)*.5*(mod(float(i),2.)>.5?-1.:1.)+.1)-.011)*step(q.x,.38)*step(p.y,.28));}
 // he sits with his head up, two blades crossed over him
 vec2 m=p-vec2(0.,.3);float bd=S(.006,-.006,length((m-vec2(0.,.07))*vec2(1.,.8))-.062),hd=S(.006,-.006,length(m-vec2(0.,.17))-.032),hat=S(.004,-.004,max(abs(m.x)-.0-.075*(1.-abs(m.y-.197)*22.),abs(m.y-.197)-.022));s=max(s,max(bd,max(hd,hat)));for(int i=0;i<2;i++){float q=float(i)*2.-1.;vec2 g=p-vec2(q*.27,.3);s=max(s,max(S(.005,-.005,length((g-vec2(0.,.11))*vec2(1.5,.55))-.07),S(.005,-.005,length(g-vec2(0.,.27))-.03)));vec2 e=p-vec2(q*.25,.48);e=mat2(cos(q*.6),-sin(q*.6),sin(q*.6),cos(q*.6))*e;float bl=S(.003,-.002,abs(e.y)-.006)*step(abs(e.x+q*.13),.16);c=mix(c,vec3(1.,.95,.85),bl*(1.-s));}
 c=mix(c,wd,s);
 // thousands of heads
 for(int i=0;i<4;i++){float k=float(i),x=p.x*(9.-1.6*k)+k*2.3,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+4.));float y=-.55-.12*k+h*.06+.008*sin(t*3.+h*20.);float d=min(length(vec2(f,(p.y-y)*(9.-1.6*k)))-.26,max(abs(f)-.46,p.y-y+.02));c=mix(c,vec3(.1,.07,.1)*(1.6-.35*k)+vec3(.5,.35,.2)*S(.0,-.12,abs(d+.04))*.0,S(.04,-.04,d));}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  camp: `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(.3,.17,.32),vec3(.015,.025,.1),S(-.35,.75,p.y));for(int i=0;i<2;i++){vec2 g=p*(16.+float(i)*13.);vec2 id=floor(g),f=fract(g)-.5;float h=h1(id+float(i)*5.);c+=vec3(.85,.9,1.)*step(.9,h)*S(.13*h,.0,length(f-(vec2(h1(id+2.),h1(id+5.))-.5)*.6))*(.55+.45*sin(t*3.*h+h*50.))*S(-.25,.2,p.y);}float mw=fbm(vec2(p.x*1.1+p.y*.8,p.y*2.-p.x*.5));c+=vec3(.35,.3,.6)*S(.45,.85,mw)*S(-.2,.5,p.y)*.5;
 vec2 fp=vec2(mix(0.,0.,tall),-.42);float fk=.85+.15*vn(vec2(t*7.,2.));
 for(int i=0;i<3;i++){float k=float(i),x=p.x*(.8+.25*k)+k*4.1+.4,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+1.));float w=.2+.2*h,top=-.12-.1*k+.5*h*step(.35,h);float e=w*(1.+.3*S(top,top-.6,p.y))+.02*(vn(vec2(p.y*14.,id))-.5);float s=S(.008,-.008,max(abs(f)-e,p.y-top-.03*vn(vec2(f*9.,id))));vec3 m=mix(vec3(.1,.07,.16),vec3(.2,.1,.15),k*.5)+vec3(1.,.42,.12)*exp(-length(p-fp)*2.)*.4*fk;c=mix(c,m,s);}
 float gy=-.36+.03*fb3(vec2(p.x*2.,1.));float n=fb3(p*vec2(5.,16.));vec3 g=mix(vec3(.1,.06,.1),vec3(.22,.13,.14),n)+vec3(1.,.46,.14)*exp(-length((p-fp)*vec2(.8,1.8))*2.1)*(.7+.5*n)*fk;c=mix(c,g,S(.01,-.01,p.y-gy));
 for(int i=0;i<3;i++){float a=(float(i)-1.)*.5;vec2 q=p-fp+vec2(0.,.07);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;c=mix(c,vec3(.16,.07,.04)+vec3(1.,.3,.05)*S(.5,.9,vn(q*30.+t))*.6,S(.006,-.006,max(abs(q.x)-.17,abs(q.y)-.026)));}
 vec2 q=(p-fp)/.36;q.x+=.25*(fb3(vec2(q.x*1.5,q.y*1.2-t*1.6))-.5)*S(-.2,1.,q.y);float f=fbm(vec2(q.x*2.2,q.y*1.3-t*2.2));float sh=S(.75,.05,length(vec2(q.x*(1.2+max(0.,q.y)*1.),q.y*.62-.3)))+(f-.5)*.75;vec3 fc=vec3(min(1.,sh*2.),min(1.,pow(max(sh,0.),1.7)),pow(max(sh,0.),4.)*.7);c=mix(c,fc,S(.06,.45,sh)*S(1.5,1.,length(q-vec2(0.,.4))));c+=vec3(1.,.5,.15)*exp(-length(p-fp)*2.6)*.4*fk;
 for(int i=0;i<3;i++){float z=float(i);vec2 gg=vec2((p.x-fp.x)*(5.+z*3.)+.5*sin(p.y*3.+t+z),p.y*(4.+z*3.)-t*(1.6+z*.4));vec2 id=floor(gg),e=fract(gg)-.5;c+=vec3(1.,.55,.18)*S(.07,.0,length(e))*step(.75,h1(id+z*7.))*S(.9,.1,abs(p.x-fp.x))*S(1.,-.3,p.y);}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  banaro: `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(1.,.66,.3),vec3(.36,.2,.36),S(-.35,1.05,p.y));vec2 so=vec2(mix(-W*.3,-.2,tall),.12);c+=vec3(1.,.75,.4)*exp(-length(p-so)*1.6)*.5;c=mix(c,vec3(1.,.93,.72),S(.165,.155,length(p-so)));float a=fbm(vec2(p.x*.7-t*.04,p.y*2.6+1.)),b=fb3(vec2(p.x*.7-t*.04+.1,p.y*2.6+1.2));c=mix(c,mix(vec3(.62,.28,.3),vec3(1.,.85,.6),S(-.06,.16,a-b+.03)),S(.48,.72,a)*.85);
 for(int i=0;i<2;i++){float k=float(i),x=p.x*(.75+.2*k)+k*1.7+.2,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+9.));float top=.02+.4*h-.12*k,w=.2+.14*h;float e=w+.05*S(top,top-.6,p.y)+.02*vn(vec2(p.y*13.,id));float s=S(.008,-.008,max(abs(f)-e,p.y-top));vec3 m=mix(vec3(.78,.36,.22),vec3(.5,.2,.2),.5*S(-.2,.2,f)+.25*sin(p.y*26.+id)*.3+.2);c=mix(c,mix(m,vec3(1.,.66,.34),.35-.15*k),s);}
 // a wooden street, some of it already gone
 for(int i=0;i<2;i++){float k=float(i),x=p.x*(1.55-.45*k)+k*2.3+.3,id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+2.));float gy=-.34-.1*k,bt=gy+.26+.2*h;float br=step(.62,h1(vec2(id,k+6.)));float tp=bt+.12*step(abs(f),.28)-br*(.1+.26*S(-.4,.45,f+.2*(vn(vec2(f*22.,id))-.5)));float s=S(.005,-.005,max(abs(f)-.43,p.y-tp));vec3 wd=h<.35?vec3(.62,.34,.2):h<.7?vec3(.5,.38,.3):vec3(.42,.26,.22);wd*=.78+.3*step(.12,fract(f*18.))-.25*S(-.2,.5,f);vec2 w=abs(vec2(abs(f)-.24,p.y-gy-.26))-vec2(.07,.06),d=abs(vec2(f,p.y-gy-.08))-vec2(.06,.11);float hole=step(max(w.x,w.y),0.)+step(max(d.x,d.y),0.);wd=mix(wd,vec3(.1,.05,.07),clamp(hole,0.,1.));wd=mix(wd,wd*.45,step(abs(p.y-bt+.11),.018));float po=step(abs(abs(f)-.38),.016)*step(p.y,gy+.17);wd=mix(wd,vec3(.28,.14,.1),po);c=mix(c,wd*(1.02-.12*k),s);c=mix(c,vec3(.3,.15,.11),step(abs(p.y-gy-.185),.016)*step(abs(f),.46)*(1.-br));}
 float gy=-.42;float n=fb3(p*vec2(3.,13.)+t*.02);vec3 g=mix(vec3(.6,.32,.2),vec3(.95,.62,.36),n)*(1.05-.5*S(gy,-1.1,p.y));float cr=S(.03,.0,abs(fbm(p*vec2(2.,5.)+7.)-.47));g=mix(g,vec3(.24,.1,.1),cr*S(gy-.05,gy-.3,p.y)*.75);c=mix(c,g,S(.01,-.01,p.y-gy-.015*sin(p.x*6.)));
 for(int i=0;i<3;i++){float k=float(i),q=fbm(vec2(p.x*(.9+k*.3)-t*(.25+.12*k)+k*5.,p.y*3.+k));c=mix(c,vec3(1.,.74,.45),S(.5,.85,q-.35*abs(p.y+.45))*.45);}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  // one half of the sky is fire, the other half is nothing
  dark: `
vec3 sc(vec2 p,float t,float W,float tall){float sd=p.x/max(W*.55,.5)+.35*(fbm(p*1.6+vec2(0.,-t*.5))-.5)*2.;float f=fbm(vec2(p.x*1.5+.3*fb3(p*2.-t),p.y*1.1-t*.8)),f2=fb3(vec2(p.x*3.6,p.y*2.-t*1.5));float x=.1+f*.75+f2*.3-.35*S(-.3,1.1,p.y);vec3 fi=vec3(min(1.,x*1.8),min(1.,pow(max(x,0.),1.9)),pow(max(x,0.),4.5)*.6);vec2 q=p-vec2(W*.5,.25);float r=length(q),a=atan(q.y,q.x)+1.7/(r+.25)-t*.25;float v=fbm(vec2(cos(a),sin(a))*(1.3+r)+vec2(0.,r*1.4));vec3 dk=mix(vec3(.012,.0,.03),vec3(.3,.08,.6),S(.42,.78,v)*S(.1,1.3,r));dk+=vec3(.8,.5,1.)*S(.64,.84,v)*S(.25,1.4,r)*.4;vec3 c=mix(fi,dk,S(-.22,.22,sd));c+=mix(vec3(1.,.8,.5),vec3(.8,.4,1.),.5)*exp(-abs(sd)*9.)*.55;
 for(int i=0;i<2;i++){float k=float(i),x2=p.x*(1.6-.45*k)+k*2.1,id=floor(x2),g=fract(x2)-.5,h=h1(vec2(id,k+2.));float tl=(h-.5)*.5;vec2 e=vec2(g+tl*(p.y+.4),p.y);float tp=-.3-.12*k+.35*h-.5*abs(e.x)*step(.5,h)-.15*vn(vec2(g*20.,id))*step(h,.5);float s=S(.006,-.006,max(abs(e.x)-.33,p.y-tp));vec3 m=mix(vec3(.16,.04,.02),vec3(.03,.012,.06),S(-.2,.2,sd));m+=mix(vec3(1.,.45,.1),vec3(.6,.3,1.),S(-.2,.2,sd))*S(.03,.0,abs(p.y-tp))*.5;c=mix(c,m,s);}
 float gy=-.5+.03*sin(p.x*3.);float y=gy-p.y;if(y>-.02){float d=1./(max(y,0.)+.12);float n=fb3(vec2(p.x*d,d*2.));float n2=fbm(vec2(p.x*d*.7+t*.1,d*1.4-t*.3));vec3 g=mix(vec3(.2,.06,.04)+vec3(1.,.4,.08)*S(.5,.75,n)*.8,vec3(.015,.0,.03)+vec3(.45,.15,.8)*S(.55,.8,n2)*.7,S(-.25,.2,sd));c=mix(c,g,S(-.01,.02,y));}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  jail: CELL.replace(/cell\(/g, 'cel(') + `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=cel(p*.92,t,.45)*1.5;float n=fbm(vec2(p.x*1.1+t*.1,p.y*2.-t*.04));c=mix(c,vec3(.42,.2,.22),S(.45,.85,n-.2*(p.y+.3))*.4);for(int i=0;i<4;i++){float k=float(i),x=(k<2.?-1.:1.)*(.5+.42*mod(k,2.))*min(W,1.4);float y=p.y-1.;float l=step(abs(p.x-x-.02*sin(y*3.+t)),.012+.006*step(.5,fract(y*13.)))*step(.25+.2*h1(vec2(k,1.)),p.y);c=mix(c,vec3(.1,.08,.1),l*step(1.1,W));}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  // the way out: two doors as tall as a mountain, and the sea
  gate: `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(.5,.62,.72),vec3(.06,.1,.2),S(-.2,1.1,p.y));float a=fbm(vec2(p.x*.8+t*.06,p.y*1.7)),b=fb3(vec2(p.x*.8+t*.06+.1,p.y*1.7+.17));c=mix(c,mix(vec3(.12,.16,.26),vec3(.72,.8,.86),S(-.07,.16,a-b+.02)),S(.38,.68,a));
 float op=.17;float gx=abs(p.x)-op;c+=vec3(1.,.93,.75)*exp(-abs(p.x)*5.)*S(-.6,.5,p.y)*.6;float s=S(.004,-.004,-gx)*step(p.y,.95)*step(abs(p.x),.98);vec2 u=vec2(gx,p.y);vec3 m=mix(vec3(.3,.34,.4),vec3(.1,.12,.18),S(0.,.8,gx));vec2 pl=abs(fract(u*vec2(3.9,3.1))-.5);m*=.78+.4*S(.5,.44,max(pl.x,pl.y));m+=vec3(.5)*S(.06,.03,length(pl-.4))*.35;m=mix(m,m*vec3(1.,.72,.5),S(.5,.8,fbm(p*vec2(6.,2.)))*.6);m+=vec3(1.,.9,.7)*S(.06,.0,gx)*.6;float em=abs(length(vec2(abs(p.x)-.58,p.y-.28))-.22);m=mix(m,vec3(.62,.66,.7),S(.02,.012,em)+S(.018,.01,abs(p.y-.28))*step(abs(abs(p.x)-.58),.3)+S(.018,.01,abs(abs(p.x)-.58))*step(abs(p.y-.28),.3));c=mix(c,m,s);
 float tw=S(.005,-.005,.95-abs(p.x))*S(.005,-.005,p.y-1.2);vec3 st=vec3(.3,.31,.36)*(.6+.45*S(0.,.1,fract(p.y*7.))*S(0.,.1,fract(p.x*5.+.5*mod(floor(p.y*7.),2.))))*(1.15-.5*S(.95,2.,abs(p.x)));c=mix(c,st,tw);
 float y=-.46-p.y;if(y>0.){float d=1./(y+.1);float n=fbm(vec2(p.x*d*1.2,d*2.2+t*.8)),n2=fb3(vec2(p.x*d*3.,d*4.-t));vec3 w=mix(vec3(.03,.12,.2),vec3(.2,.45,.55),n);w+=vec3(.9,1.,1.)*S(.6,.78,n2)*.7+vec3(1.,.93,.75)*exp(-abs(p.x)*(5.-3.*y))*.45;c=mix(c,w,S(0.,.03,y));}float ms=fbm(vec2(p.x*1.2-t*.2,p.y*3.));return mix(c,vec3(.75,.84,.9),S(.5,.85,ms-.8*abs(p.y+.45))*.6);}
vec3 fr(vec3 c,vec2 p,float t){return c;}` }
export const PLACE = { stand: ['0.,-.2', 1.8, '.0,.1', 1.5, 1, '.0,.0,.0,.06'], camp: ['-W*.36,-.14', 2.3, '.0,.14', 1.6, -1, '.04,.16,.0,.08'], banaro: ['W*.34,-.12', 2.35, '.0,.14', 1.7, 1, '.0,.06,.0,.06'], dark: ['W*.34,-.04', 2.2, '.0,.14', 1.6, 1, '.0,.0,.0,.0'], jail: ['W*.34,-.1', 2.3, '.0,.14', 1.6, 1, '.04,.04,.0,.06'], gate: ['W*.34,-.1', 2.3, '.0,.14', 1.6, 1, '.04,.04,.0,.06'] }
