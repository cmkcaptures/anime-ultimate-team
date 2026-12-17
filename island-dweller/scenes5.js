// Marineford, parts two and three: Akainu's and the brothers' scenes, and the places. FIRE holds the shared noise, shake and spark helpers.
import { FIRE } from './scenes3.js?v=6b2409d9'
const HERO = `
vec3 hero(vec3 c,vec2 u,vec3 rim,float lo){float e=S(1.,.93,u.x)*S(.0,.05,u.x)*S(1.,.95,u.y)*S(.0,.02,u.y);c*=1.-.55*cut(u+vec2(.03,-.022),4.4).a*e;vec4 m=cut(u,0.)*e;vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.14+.51;float r=max(0.,m.a-cut(u+vec2(-.011,.005),2.3).a);b+=rim*r*.9;b+=rim*.35*S(.55,1.,u.y)*lo;return mix(c,b,m.a);}
vec3 shade(vec3 c,vec2 u,vec3 rim,float k){float e=S(1.,.92,u.x)*S(.0,.06,u.x)*S(1.,.93,u.y)*S(.01,.06,u.y);vec4 m=cut(u,0.);float a=m.a*e,r=max(0.,a-cut(u+vec2(0.,-.012),2.6).a);vec3 b=m.rgb/max(m.a,.01);return mix(c,vec3(.03,.008,.012)+b*b*k+rim*r,a);}
`
// black crust with the glow coming up through it. w = how far it has broken open
const ROCK = `
vec3 lava(vec2 p,float t,float w){vec2 q=p+.35*vec2(fb3(p*1.3+t*.12),fb3(p*1.3+9.-t*.1));float a=abs(fbm(q*1.5+vec2(0.,t*.08))-.48),b=abs(fb3(q*4.2-vec2(t*.1,0.))-.5);float v=S(.1*w+.015,.0,a)+.55*S(.06*w+.01,.0,b)*w;float n=fb3(p*7.);vec3 c=mix(vec3(.035,.02,.025),vec3(.17,.07,.06),n);float body=S(.42,.75,fbm(q*1.1+vec2(3.,t*.16))+.35*(w-.6));c=mix(c,ramp(.5+.5*fb3(q*3.-vec2(0.,t*.5))),body*w);return c+ramp(.45+.7*v)*v*1.2;}
// the real magma fist out of his own picture, as big as it needs to be. r = size, a = which way it points
vec3 punch(vec3 c,vec2 p,vec2 o,float r,float t,float a){vec2 d=ro(a)*(p-o);float l=length(d)/r;float fl=fir(d/r*.8+vec2(0.,2.),t*1.4);c+=vec3(1.,.36,.06)*exp(-max(l-.8,0.)*2.6)*.8;c=mix(c,ramp(.3+fl*.8),S(.0,.5,fl*1.1-max(l-.85,0.)*.9));vec2 u=vec2(.205,.715)+vec2(d.x,-d.y*asp)/r*.215;vec4 m=cut(u,0.);float k=m.a*S(1.06,.9,length((u-vec2(.205,.715))/vec2(.2,.235)));vec3 b=m.rgb/max(m.a,.01);b=b*1.25+vec3(1.,.4,.08)*S(.5,1.05,l)*.5;return mix(c,b,k);}
`
const AKAINU = FIRE + HERO + ROCK + `
vec3 smoke(vec2 p,float t){float a=fbm(vec2(p.x*.9+t*.1,p.y*1.5-t*.28)),b=fb3(vec2(p.x*.9+t*.1+.1,p.y*1.5-t*.28+.17));return mix(mix(vec3(.6,.12,.03),vec3(.05,.015,.03),S(-.7,.9,p.y)),mix(vec3(.03,.015,.03),vec3(.95,.3,.07),S(-.08,.2,b-a+.05)),S(.35,.72,a)*.9);}
// steel and stone underfoot. It turns orange, and he is standing in the middle of it
vec3 ground(vec2 p,float t){p+=shk(t,.018*S(.7,1.6,t));float hz=.12;vec3 c=smoke(p,t)*(.25+.75*S(.5,1.6,t));float y=hz-p.y;if(y>0.){float d=1./(y+.16);vec2 g=vec2(p.x*d*.55,d*1.25);float w=S(.25,1.8,t)*S(5.2*S(.2,1.7,t)+.1,0.,length(vec2(g.x,(g.y-2.)*.8)));vec3 l=lava(g,t,w);c=mix(c,l*(.5+.6*S(0.,.5,y)),S(0.,.015,y));c+=vec3(1.,.4,.08)*exp(-y*7.)*w*.8;}
 vec2 u=uvA(p,vec2(0.,-.16+.02*t),mix(1.5,1.72,S(0.,2.3,t)));c=shade(c,u,vec3(1.,.42,.08)*(.4+1.2*S(.6,1.7,t)),.12+.35*S(1.1,2.,t));float f=fir(p*vec2(1.,.8),t),lv=mix(-1.4,-.35,S(.9,2.1,t))-p.y+(f-.5)*1.1;c=mix(c,ramp(.15+f*.85),S(0.,.35,lv));return c+embers(p,t,.22*S(.5,1.4,t));}
vec3 erupt(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);p*=1.-.025*t;vec2 hc=mix(vec2(W*.36,-.1),vec2(.04,.3),tall);float hs=mix(2.3,1.72,tall)*(1.+.014*t);vec3 c=smoke(p,t*1.6);
 // pillars of molten rock behind him
 for(int i=0;i<5;i++){float k=float(i),x=(k-2.)*W*.42+.12*sin(k*5.),s=max(0.,t-.06*k);float h=-.9+2.2*ez(s*1.7);float n=fbm(vec2((p.x-x)*3.+k,p.y*1.6-t*2.2));float wd=.13+.06*h1(vec2(k,2.))+.1*S(h-.5,h,p.y);float b=wd-abs(p.x-x-.04*sin(p.y*4.+t*3.+k))+(n-.5)*.22;b*=step(p.y,h+.3*n);vec3 l=lava(vec2((p.x-x)*2.,p.y*1.3-t*1.4)+k,t,1.);c=mix(c,l*1.1+vec3(.5,.14,.02)*n,S(-.01,.05,b));c+=vec3(1.,.3,.05)*S(-.25,.05,b)*.28;}
 c=mix(c,vec3(.1,.005,.012),mix(S(W*.16,-W*.72,p.x+p.y*.25),S(-.02,-.75,p.y),tall)*.86);
 vec2 fo=hc+mix(vec2(-.36*asp*hs,-.16*hs),vec2(-.3*asp*hs,-.15*hs),tall);c+=vec3(1.,.4,.08)*exp(-length(p-fo)*2.)*.6;
 c=hero(c,uvA(p,hc+vec2(.7*exp(-t*7.),.01*sin(t*2.)),hs*(1.+.3*exp(-t*7.))),vec3(1.,.45,.12),1.);
 float f=fir(p*1.1,t*1.2),lf=-.84-p.y+(f-.5)*1.05;c=mix(c,ramp(.1+f*.85),S(0.,.35,lf)*.9);c+=embers(p,t,.24);float w=fir(p*.8,t*1.2),k=t/.6;return mix(c,ramp(.16+w*.95),S(0.,.16,w+.25*(.5-p.y*.5)-mix(-.25,1.2,k))*step(k,1.));}
// his arm goes up, and it is not an arm any more
vec4 raise(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85),g=S(.05,.8,t);p+=shk(t,.04*g);vec3 c=smoke(p,t*3.);float an=atan(p.y-.3,p.x);c+=vec3(1.,.36,.06)*S(.45,.95,vn(vec2(an*11.,floor(t*16.))))*g*.6;c=punch(c,p,vec2(mix(-.3,-.12,tall)*W,mix(-.5,.42,ez(g))),mix(.12,mix(.62,.46,tall),g),t*1.5,.12*sin(t*9.));vec2 hc=vec2(mix(W*.34,.1,tall),-.34);c=hero(c,uvA(p,hc+vec2(.4*exp(-t*11.),0.),mix(1.95,1.6,tall)),vec3(1.,.5,.14),1.);c+=embers(p,t*1.6,.2+.2*g);c+=vec3(1.,.7,.35)*S(.72,.84,t)*1.5;return vec4(c,S(0.,.1,t));}
// the sky is full of them
vec3 rain(vec2 p,float t){float W=R.x/R.y,hit=.42,a=max(0.,t-hit);p+=shk(t,.03+.12*exp(-a*4.)*step(hit,t));vec3 c=smoke(p*1.1,t*2.+3.);float gy=-.52,y=gy-p.y;if(y>0.){float d=1./(y+.14);c=mix(c,lava(vec2(p.x*d*.6,d*1.2),t*2.,S(0.,hit,t)),S(0.,.02,y));}
 for(int i=0;i<5;i++){float k=float(i),s=t-k*.07+.1;vec2 e=vec2((k-2.)*W*.36,gy+.05),b=e+vec2(.9,2.1);float q=clamp(s/.42,0.,1.);vec2 o=mix(b,e,q*q);if(q<1.)c=punch(c,p,o,.2+.07*h1(vec2(k,1.)),t*2.+k,-2.7);else{float z=s-.42,l=length((p-e)*vec2(1.,.8));float f=fir((p-e)*1.4+k,t*2.4);c=mix(c,ramp(.3+f*.9),S(.0,.2,(.55*ez(z*2.4)-l)+(f-.5)*.4)*S(1.1,.4,z));}}
 vec2 o=vec2(0.,mix(1.6,-.05,S(.1,hit,t)));if(a<=0.)c=punch(c,p,o,mix(.4,.8,S(.1,hit,t)),t*2.,3.14);
 else{float f=fir(p*.8,t*2.),e=ez(a*1.5),l=length(p-vec2(0.,gy)),lv=e*2.8-l+(f-.5)*.9;c=mix(c,ramp(.25+f*.95),S(0.,.35,lv)*S(1.3,.5,a));c=mix(c,lava(p*1.1,t,.9-.4*a),S(.35,.9,a));}
 c+=embers(p,t*2.,.4);return c+vec3(1.,.85,.6)*exp(-a*8.)*step(hit,t)*1.5;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=ground(p,T)*S(-.02,.3,T)+vec3(1.,.6,.25)*S(2.1,2.3,T)*1.4;
#elif ACT==1
 c.rgb=erupt(p,T-2.3)+vec3(1.,.7,.4)*exp(-(T-2.3)*6.);
#elif ACT==2
 c=raise(p,T);
#else
 c.rgb=rain(p,T-.84)+vec3(1.,.7,.4)*exp(-(T-.84)*9.);c.rgb+=S(1.85,2.,T)*1.4;
#endif
 c.rgb*=1.-.17*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
// fire on one side, gold lightning on the other
const BROTHERS = FIRE + HERO + `
vec3 gold(float x){x=clamp(x,0.,1.3);return vec3(min(1.,x*1.7),min(1.,pow(x,1.2)*1.15),min(1.,pow(x,3.4)*.8));}
float zap(vec2 p,float t,float s){float k=floor(t*18.);float x=p.y*1.6;float y=p.x+.34*(vn(vec2(x*2.2+k*3.1,s))-.5)+.12*(vn(vec2(x*9.+k*5.,s+4.))-.5);return S(.02,.0,abs(y))+.3*exp(-abs(y)*13.);}
vec3 halves(vec2 p,float t,float m){float f=fir(p*.8,t),g=fir(p*.8+7.,t*1.2);float e=S(-.22,.22,p.x+p.y*.35+(fb3(p*3.+t)-.5)*.35-m);vec3 a=ramp(.12+f*.9-.12*p.y),b=mix(vec3(.5,.2,.02),vec3(.98,.75,.2),S(.2,.8,g))+gold(g*1.1)*.3;return mix(a,b,e);}
// two fists come in from the two sides and meet
vec3 meet(vec2 p,float t){float W=R.x/R.y,hit=1.15,a=max(0.,t-hit),g=S(.1,hit,t);g*=g;p+=shk(t,.1*exp(-a*4.)*step(hit,t));vec3 c=mix(vec3(.03,.015,.05),vec3(.12,.04,.06),fbm(p*1.4+t*.1));
 for(int i=0;i<2;i++){float s=i<1?-1.:1.;vec2 o=vec2(s*mix(W*1.25,.13,g),.04);vec2 d=(p-o)*vec2(s,1.);float f=fir(vec2(d.x*.7-t*1.6,d.y*1.6)+float(i)*5.,t*1.5);float tr=S(.0,.4,.34-abs(d.y+.05*sin(d.x*5.-t*9.))+(f-.5)*.5)*S(-.05,.12,d.x);c=mix(c,i<1?ramp(.2+f*.95):gold(.25+f*.9),tr);
  float l=length(d*vec2(.8,1.));vec3 k=i<1?vec3(1.,.62,.2):vec3(1.,.93,.5);c+=k*(exp(-l*16.)*2.6+exp(-l*4.5)*.55);c+=k*S(.03,.0,abs(d.y+.03*sin(d.x*16.-t*20.)))*S(-.02,.1,d.x)*exp(-d.x*1.1)*1.1;if(i>0)c+=vec3(1.,.92,.5)*zap(vec2(d.y,d.x*.6),t,3.)*S(-.05,.1,d.x)*S(1.6,.2,d.x)*.8;}
 if(a>0.){float r=length(p),an=atan(p.y,p.x);c=mix(c,halves(p,t,0.),S(.0,.3,ez(a*1.6)*2.6-r));c+=vec3(1.,.9,.6)*exp(-abs(r-ez(a*1.6)*2.5)*6.)*(1.-S(0.,.9,a))*1.4;c+=vec3(1.,.95,.8)*S(.6,.98,vn(vec2(an*14.,2.)))*exp(-a*3.);vec2 u=uvA(p,vec2(0.,-.02),1.7+.12*a);c=shade(c,u,vec3(1.,.75,.3),.15+.6*S(.3,1.,a));c+=vec3(1.)*exp(-a*9.)*1.5;}return c+embers(p,t,.2);}
vec3 stand(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);p*=1.-.03*t;vec2 hc=mix(vec2(W*.37,-.08),vec2(.0,.24),tall);float hs=mix(1.86,1.6,tall)*(1.+.014*t);vec2 so=hc+vec2(.0,.1);vec3 c=halves(p,t,hc.x*.6);float an=atan(p.y-so.y,p.x-so.x),l=length(p-so);c=mix(c,vec3(1.,.93,.68),S(.5,.92,vn(vec2(an*8.+t*.5,t*.3))*.6+vn(vec2(an*23.,-t*.8))*.45)*S(2.2,.4,l)*.75);c+=vec3(1.,.8,.4)*exp(-l*1.8)*.5;for(int i=0;i<3;i++)c+=vec3(1.,.92,.5)*zap(p-vec2(W*(.3+.3*float(i)),0.),t,float(i)*3.)*step(.35,h1(vec2(floor(t*9.),float(i))))*.9;
 c=mix(c,vec3(.13,.02,.015),mix(S(W*.18,-W*.72,p.x+p.y*.25),S(-.02,-.75,p.y),tall)*.84);c=hero(c,uvA(p,hc+vec2(.7*exp(-t*7.),.012*sin(t*2.)),hs*(1.+.3*exp(-t*7.))),vec3(1.,.72,.25),.8);float f=fir(p*1.1,t*1.2),lf=-.86-p.y+(f-.5)*1.05;c=mix(c,mix(ramp(.1+f*.85),gold(.15+f),S(-.4,.6,p.x)),S(0.,.35,lf)*.9);return c+embers(p,t,.22);}
// they pull back together
vec4 wind(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85),g=S(.0,.8,t);p+=shk(t,.035*g);vec2 q=ro(g*1.6*exp(-length(p)*.7))*p;vec3 c=halves(q*(1.-.2*g),t*2.4,0.);float l=length(p),an=atan(p.y,p.x);c*=.55+.5*S(.3,.9,vn(vec2(an*12.,l*2.+t*9.)));vec2 o=vec2(0.,.05);c+=vec3(1.,.85,.5)*exp(-length(p-o)*mix(7.,2.,g))*g*1.3;c=hero(c,uvA(p,vec2(.4*exp(-t*10.),-.08),mix(2.15,1.75,tall)*(1.-.09*g)),vec3(1.,.78,.3),.8);c+=vec3(1.,.9,.65)*S(.7,.84,t)*1.5;return vec4(c,S(0.,.1,t));}
// one huge spiral of fire with a fist of light in the middle of it
vec3 bond(vec2 p,float t){float W=R.x/R.y,hit=.45,a=max(0.,t-hit),g=S(0.,hit,t);p+=shk(t,.03+.12*exp(-a*4.)*step(hit,t));vec3 c=mix(vec3(.25,.05,.02),vec3(.04,.01,.05),S(-.6,1.,p.y));float x=p.x+W,hd=mix(-.2,2.*W+.5,g);float wd=.2+.16*x/W;for(int i=0;i<2;i++){float s=i<1?1.:-1.;float yy=s*wd*.75*sin(x*3.4-t*15.);float f=fir(vec2(p.x*.6-t*2.4,p.y*1.6)+float(i)*3.,t*2.);float b=wd*.75-abs(p.y-yy)+(f-.5)*.4;vec3 k=i<1?ramp(.25+f*.95):gold(.3+f);c=mix(c,k,S(-.02,.2,b)*S(.0,.2,hd-x+(f-.5)*.4));}
 c+=vec3(1.,.95,.75)*exp(-abs(p.y)*9.)*S(.0,.15,hd-x)*.9;float l=length((p-vec2(-W+hd,0.))*vec2(1.,.9));c+=vec3(1.,.9,.6)*exp(-l*5.)*1.5;
 if(a>0.){float r=length(p-vec2(W*.35,0.)),f=fir(p*.9,t*2.2),e=ez(a*1.6);vec3 k=mix(ramp(.25+f*.95),gold(.3+f),S(-.3,.3,p.y+(f-.5)));c=mix(c,k,S(0.,.35,e*2.9-r+(f-.5)*.9));c+=vec3(1.,.9,.6)*exp(-abs(r-e*2.8)*4.)*(1.-e)*1.5;c=mix(c,c*vec3(.75,.42,.25),S(.6,1.1,a)*.6);}
 c+=embers(p,t*2.,.4);return c+vec3(1.,.95,.8)*exp(-a*8.)*step(hit,t)*1.6;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=meet(p,T)*S(-.02,.2,T)+vec3(1.,.85,.5)*S(2.1,2.3,T)*1.4;
#elif ACT==1
 c.rgb=stand(p,T-2.3)+vec3(1.,.9,.6)*exp(-(T-2.3)*6.);
#elif ACT==2
 c=wind(p,T);
#else
 c.rgb=bond(p,T-.84)+vec3(1.,.9,.6)*exp(-(T-.84)*9.);c.rgb+=S(1.85,2.,T)*1.4;
#endif
 c.rgb*=1.-.17*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
export const SCENES5 = { akainu1: AKAINU, brothers1: BROTHERS }
export const WHO5 = {
  akainu1: { first: 'Admiral', name: 'AKAINU', line: 'There is only one justice', tag: 'The Magma-Magma Fruit', ult: ['Magma-Magma Fruit', 'Great Eruption'], tone: ['#ffe0a8', '#f03a08', '#2c0402', '#ff9a3c'] },
  brothers1: { first: 'Sworn brothers', name: 'ACE & LUFFY', line: 'We said we would live with no regrets', tag: 'Fire Fist and Straw Hat', ult: ['Back to back', "Brothers' Bond"], tone: ['#fff0b4', '#f58a0a', '#3a1002', '#ffd23c'] } }

const YARD = `
float tow(vec2 p,float x,float w,float h,float g){return step(abs(p.x-x),w*(1.-.12*(p.y-g)/h))*step(p.y,g+h)*step(g-.4,p.y);}
vec3 haze(vec2 p,float t,vec3 lo,vec3 hi,vec3 dk,vec3 lt){vec3 c=mix(lo,hi,S(-.2,1.1,p.y));float a=fbm(vec2(p.x*.9+t*.05,p.y*1.7-t*.05)),b=fb3(vec2(p.x*.9+t*.05+.1,p.y*1.7-t*.05+.17));return mix(c,mix(dk,lt,S(-.07,.16,a-b+.02)),S(.4,.68,a)*.9);}
float gal(vec2 q){float s=0.;s=max(s,step(abs(abs(q.x)-.15),.016)*step(q.y,.5));s=max(s,step(abs(q.x),.23)*step(abs(q.y-.5),.028));float f=abs(abs(fract(q.y*4.)-.5)*.6-abs(q.x)*1.);s=max(s,step(f,.012)*step(abs(q.x),.15)*step(q.y,.5));return s*step(0.,q.y);}
`
export const PLACES5 = {
  // the square in front of the scaffold: white keeps, steel walls, fires
  square: YARD + `
vec3 sc(vec2 p,float t,float W,float tall){p*=1.-.015*t;vec3 c=haze(p,t,vec3(.98,.72,.48),vec3(.28,.36,.56),vec3(.3,.24,.32),vec3(1.,.86,.7));float g=-.16;
 for(int i=0;i<5;i++){float k=float(i)-2.;float w=.34-.035*abs(k),h=1.02-.24*abs(k);float m=tow(p,k*.56,w,h,g);vec3 s=mix(vec3(.93,.87,.82),vec3(.5,.46,.54),S(-.25,.3,p.x-k*.56));float fl=fract((p.y-g)*5.2);s=mix(s,vec3(.2,.36,.5),step(.86,fl));s=mix(s,vec3(.16,.16,.26),step(abs(fract(p.x*13.)-.5),.17)*step(abs(fl-.45),.17));c=mix(c,s,m);}
 c=mix(c,vec3(.95,.72,.52),.22*S(.7,-.1,p.y));vec2 q=p-vec2(0.,g);c=mix(c,vec3(.24,.13,.1),gal(q/1.15));
 for(int i=0;i<2;i++){float s=i<1?-1.:1.;float x=p.x*s-mix(W*.5,.5,tall);float h=.46+.34*x;float m=step(0.,x)*step(p.y,h);vec3 k=mix(vec3(.42,.46,.54),vec3(.2,.22,.3),S(-.4,.6,p.y))*(.82+.22*step(.06,fract(x*3.2)))*(.86+.16*fb3(p*vec2(3.,16.)));k+=vec3(1.,.5,.2)*S(.5,-.2,p.y)*.14;vec2 b=vec2(fract(x*3.2)-.5,fract(p.y*3.)-.5);k=mix(k,vec3(.07,.07,.11),S(.15,.13,length(b*vec2(.9,1.))));c=mix(c,k,m);}
 float y=g-p.y;if(y>0.){float d=1./(y+.11);vec2 v=vec2(p.x*d*.8,d*1.6);float ln=S(.03,.0,abs(fract(v.x)-.5)-.47)*1.;vec3 s=mix(vec3(.82,.74,.68),vec3(.48,.42,.46),fbm(v*1.4));s*=1.-.35*S(.05,.0,abs(fbm(v*.9+4.)-.48));s*=1.-.16*max(step(fract(v.x),.04),step(fract(v.y),.05));c=mix(c,s,S(0.,.012,y));}
 for(int i=0;i<4;i++){float k=float(i);vec2 o=vec2((k-1.5)*W*.56+.1,g-.05-.09*mod(k,2.));float f=fbm(vec2((p.x-o.x)*5.+k,(p.y-o.y)*3.-t*2.4));float b=.17-abs(p.x-o.x)*1.2-(p.y-o.y)*.36+(f-.5)*.3;c=mix(c,vec3(1.,.5,.12)+vec3(0.,.4,.2)*S(.1,.3,b),S(.0,.1,b)*step(o.y-.03,p.y)*.95);float sm=fbm(vec2((p.x-o.x-.1*p.y)*2.+k*3.,p.y*1.3-t*.5));c=mix(c,vec3(.2,.16,.2),S(.45,.75,sm)*S(.42,.0,abs(p.x-o.x-.12*(p.y-o.y)))*S(o.y,o.y+.4,p.y)*.6);}
 return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  // up on the scaffold, above the clouds of smoke, with the sea behind
  high: YARD + `
vec3 sc(vec2 p,float t,float W,float tall){p*=1.-.015*t;vec3 c=haze(p*.9,t,vec3(1.,.8,.5),vec3(.34,.42,.72),vec3(.52,.4,.5),vec3(1.,.93,.78));vec2 so=vec2(mix(-.5,0.,tall),.28);float l=length(p-so),an=atan(p.y-so.y,p.x-so.x);c+=vec3(1.,.82,.5)*(exp(-l*2.2)*.7+S(.5,.95,vn(vec2(an*9.,t*.2)))*.14*S(1.8,.2,l));c=mix(c,vec3(1.9,1.8,1.6),S(.15,.115,l));
 float hz=-.1,y=hz-p.y;if(y>0.){float d=1./(y+.07);float n=fbm(vec2(p.x*d*.8,d*1.6+t*.4));vec3 s=mix(vec3(.16,.26,.44),vec3(.7,.6,.6),n);s+=vec3(1.,.75,.4)*exp(-abs(p.x-so.x)*3.)*S(.5,.75,n);c=mix(c,s,S(0.,.01,y));}
 // the fortress roofs below
 for(int i=0;i<6;i++){float k=float(i),x=(k-2.5)*W*.4;float h=-.36+.1*h1(vec2(k,2.));float m=step(abs(p.x-x),.24)*step(p.y,h),r=step(abs(p.x-x),.28-(p.y-h)*.8)*step(h,p.y)*step(p.y,h+.11);vec3 s=mix(vec3(.9,.82,.78),vec3(.42,.38,.5),S(-.2,.24,p.x-x));s=mix(s,vec3(.14,.14,.24),step(abs(fract(p.x*13.)-.5),.16)*step(abs(fract(p.y*6.)-.5),.2));c=mix(c,s,m);c=mix(c,mix(vec3(.26,.44,.6),vec3(.12,.2,.32),S(-.2,.24,p.x-x)),r);}
 float a=fbm(vec2(p.x*1.2+t*.1,p.y*2.6-t*.1));c=mix(c,vec3(.72,.56,.56),S(.4,.7,a)*S(-.28,-.6,p.y)*.75);
 // planks underfoot
 float gy=-.66;y=gy-p.y;if(y>0.){float d=1./(y+.2);float x=p.x*d*1.2;vec3 s=mix(vec3(.6,.38,.24),vec3(.32,.19,.13),fb3(vec2(floor(x*1.4)*3.+x*.6,d*5.)));s*=1.-.6*S(.06,.0,abs(fract(x*1.4)-.5)-.45);s+=vec3(1.,.7,.35)*S(.06,.0,y)*.4;c=mix(c,s,S(0.,.01,y));}
 for(int i=0;i<2;i++){float s=i<1?-1.:1.;float x=abs(p.x-s*W*.72);c=mix(c,mix(vec3(.36,.22,.15),vec3(.16,.09,.08),S(-.04,.05,(p.x-s*W*.72)*s)),step(x,.045)*step(p.y,.95));c=mix(c,vec3(.3,.18,.13),step(abs(p.y+.42-.0*p.x),.02)*step(W*.72,abs(p.x)));}
 return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  // what is left of the square once Akainu has walked across it
  molten: FIRE + YARD + `
vec3 sc(vec2 p,float t,float W,float tall){p*=1.-.015*t;vec3 c=haze(p,t,vec3(.95,.34,.08),vec3(.1,.04,.1),vec3(.08,.04,.07),vec3(.85,.32,.12));float g=-.14;
 for(int i=0;i<6;i++){float k=float(i)-2.5;float h=.5+.5*h1(vec2(k,3.))-.08*abs(k);float br=.12*vn(vec2(p.x*9.,k));float m=tow(p,k*W*.36,.2,h-br,g);vec3 s=mix(vec3(.36,.14,.12),vec3(.1,.04,.07),S(-.2,.2,p.x-k*W*.36));s=mix(s,vec3(1.,.45,.12),step(abs(fract(p.x*12.)-.5),.15)*step(abs(fract(p.y*6.)-.5),.2)*step(.55,h1(vec2(floor(p.x*12.),floor(p.y*6.)))));c=mix(c,s,m);}
 c+=vec3(1.,.3,.05)*exp(-abs(p.y-g)*4.)*.4;
 float y=g-p.y;if(y>0.){float d=1./(y+.13);vec2 v=vec2(p.x*d*.7,d*1.4);vec2 q=v+.3*vec2(fb3(v*1.2+t*.06),fb3(v*1.2+5.));float a=abs(fbm(q*1.3+vec2(0.,t*.04))-.48);vec3 s=mix(vec3(.09,.05,.06),vec3(.3,.16,.14),fb3(v*4.));float w=S(.5,.68,fbm(q*.8+3.));s=mix(s,ramp(.55+.45*fb3(q*2.6-vec2(0.,t*.3))),w);s+=ramp(.9)*S(.045,.0,a)*1.1;c=mix(c,s,S(0.,.012,y));}
 for(int i=0;i<3;i++){float k=float(i);vec2 o=vec2((k-1.)*W*.8,g-.02);float f=fir(vec2((p.x-o.x)*1.4,(p.y-o.y)*.9)+k*4.,t*.9);float b=.3-abs(p.x-o.x)*.9-(p.y-o.y)*.32+(f-.5)*.6;c=mix(c,ramp(.2+f*.85),S(.0,.2,b)*step(o.y-.05,p.y)*.9);}
 return c+embers(p,t*.6,.22);}
vec3 fr(vec3 c,vec2 p,float t){return c;}` }
const L = ['-W*.34,-.1', 2.3, '.0,.14', 1.6, -1, '.0,.06,.0,.06'], G = ['W*.34,-.1', 2.3, '.0,.14', 1.6, 1, '.04,.04,.0,.06']
export const PLACE5 = { square: G, high: L, molten: G }
