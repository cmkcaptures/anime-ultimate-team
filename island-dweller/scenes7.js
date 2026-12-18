// Two Years Later: their own scenes. Same four acts as the others: 0 build-up, 1 the stand, 2 the Ultimate wind-up, 3 the hit.
import { HERO, END } from './scenes6.js?v=6b247c08'
// bg = the place, fx = what their power does to it (g = how strong), hit = the Ultimate landing
const mk = (rim, dark, flash, bg, fx, hit) => HERO + bg + fx + `
vec3 aa(vec2 p,float t){float g=S(0.,2.,t);p+=shk(t,.02*g);vec3 c=bg(p,t)*(.3+.7*g);c=fx(c,p,t,g*.7);vec2 u=uvA(p,vec2(0.,-.14),1.65+.08*t);return shade(c,u,${rim},.03+.6*S(1.2,2.,t));}
vec3 bb(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);p*=1.-.02*t;vec2 hc=mix(vec2(W*.36,-.14),vec2(.02,.22),tall);float hs=mix(2.05,1.65,tall)*(1.+.014*t);vec3 c=bg(p,t);c=fx(c,p,t,.55);c=mix(c,${dark},mix(S(W*.15,-W*.72,p.x+p.y*.25),S(-.02,-.72,p.y),tall)*.84);return hero(c,uvA(p,hc+vec2(.6*exp(-t*7.),.008*sin(t*2.)),hs*(1.+.25*exp(-t*7.))),${rim},.6);}
vec4 cc(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85),g=S(.0,.8,t);p+=shk(t,.05*g);vec3 c=bg(p,t*3.)*(1.-.4*g);c=fx(c,p,t*2.,.4+g);c=hero(c,uvA(p,vec2(mix(W*.18,0.,tall)+.4*exp(-t*10.),-.18),mix(2.1,1.7,tall)),${rim},.6);return vec4(c,S(0.,.1,t));}
` + hit + END('aa', 'bb', 'cc', 'hit', flash)

// Luffy: the sky turns, Conqueror's Haki cracks it black and red, then a hundred fists
const LUFFY = mk('vec3(1.,.35,.2)', 'vec3(.14,.02,.02)', 'vec3(1.,.8,.6)', `
vec3 bg(vec2 p,float t){vec3 c=clouds(p,t*1.4,vec3(1.,.55,.25),vec3(.35,.06,.08),vec3(.22,.03,.05),vec3(1.,.75,.4));c+=vec3(1.,.6,.2)*exp(-length(p-vec2(0.,-.1))*1.8)*.5;return c;}`, `
vec3 fx(vec3 c,vec2 p,float t,float g){for(int i=0;i<4;i++){float s=float(i);float z=zap(ro(s*1.4+.3)*p-vec2((s-1.5)*.45,0.),t,s*5.);float on=step(.45,h1(vec2(floor(t*8.),s)));c=mix(c,vec3(.02,0.,.01),S(.15,.7,z)*g*on);c+=vec3(1.,.08,.1)*z*g*on*.6;}return c;}`, `
vec3 hit(vec2 p,float t){float a=max(0.,t-.3);p+=shk(t,.04+.12*exp(-a*3.)*step(.3,t));vec3 c=bg(p,t*4.)*.55;
 for(int i=0;i<26;i++){float s=float(i);float tt=t*1.6-s*.045;if(tt<0.)continue;vec2 o=vec2(h1(vec2(s,1.))*2.4-1.2,h1(vec2(s,2.))*1.4-.7);float r=.13+.08*h1(vec2(s,3.));float k=fract(tt*2.2);vec2 q=p-o;float d=length(q*vec2(1.,1.15))-r*(1.+.5*k);vec3 f=mix(vec3(.05,.0,.02),vec3(.6,.05,.05),S(r,-.02,length(q-vec2(-.03,.03))));c=mix(c,f,S(.01,-.01,d)*(1.-k*k));vec2 tr=q-vec2(-.25*(1.-k),.0);c+=vec3(1.,.3,.1)*S(.02,0.,abs(tr.y))*S(-.5,0.,tr.x)*step(tr.x,-r)*(1.-k)*.6;c+=vec3(1.,.5,.2)*exp(-abs(d)*40.)*(1.-k)*.9;c+=vec3(1.,.85,.5)*exp(-abs(length(q)-k*.6)*30.)*(1.-k)*.5;}
 float l=length(p);c+=vec3(1.,.4,.15)*exp(-abs(l-ez(a)*2.2)*6.)*S(1.2,.2,a);return c+vec3(1.,.9,.7)*exp(-a*7.)*step(.3,t)*1.5;}`)

// Zoro: dark green mist, slashes that hang in the air, then nine blades at once
const ZORO = mk('vec3(.4,1.,.55)', 'vec3(.01,.06,.03)', 'vec3(.8,1.,.85)', `
vec3 bg(vec2 p,float t){vec3 c=mix(vec3(.01,.04,.03),vec3(.06,.22,.12),S(-1.,1.,p.y));float m=fbm(vec2(p.x*1.3+t*.15,p.y*2.-t*.05));c=mix(c,vec3(.25,.6,.4),S(.5,.85,m)*.5);c+=vec3(.3,1.,.5)*exp(-length(p-vec2(0.,-.2))*2.)*.25;return c;}`, `
float cutl(vec2 p,float a,float o,float w){vec2 q=ro(a)*p;return S(w,0.,abs(q.y-o))*S(1.6,.2,abs(q.x));}
vec3 fx(vec3 c,vec2 p,float t,float g){for(int i=0;i<5;i++){float s=float(i);float a=-.6+s*.32+.2*sin(s*3.),o=(h1(vec2(s,4.))-.5)*1.2;float k=fract(t*.6+s*.21);c+=vec3(.5,1.,.65)*cutl(p,a,o,.008+.02*(1.-k))*(1.-k)*g*1.3;}return c;}`, `
vec3 hit(vec2 p,float t){float a=max(0.,t-.45);vec3 c=bg(p,t*3.)*.4;
 for(int i=0;i<9;i++){float s=float(i);float at=s*.05;float k=S(at,at+.08,t);float a2=-1.2+s*.3,o=(s-4.)*.11;vec2 q=ro(a2)*p;float L=k*2.;float line=S(.03,0.,abs(q.y-o))*step(abs(q.x),L);c+=vec3(.6,1.,.75)*line*(1.6-a*.8);c+=vec3(.2,1.,.45)*exp(-abs(q.y-o)*25.)*k*.4;}
 if(a>0.){vec2 q=ro(-.35)*p;float sh=sign(q.y)*ez(a*1.5)*.08;c=mix(c,bg(p+vec2(0.,sh),t)*.7,S(.02,.06,abs(q.y)));c+=vec3(.8,1.,.85)*S(.02,0.,abs(q.y))*2.;}
 return c+vec3(.8,1.,.9)*exp(-a*7.)*step(.45,t)*1.4;}`)

// Sanji: night street, embers, the leg catches fire, then a kick that sets the screen alight
const SANJI = mk('vec3(1.,.55,.2)', 'vec3(.1,.03,.01)', 'vec3(1.,.8,.5)', `
vec3 bg(vec2 p,float t){vec3 c=mix(vec3(.05,.02,.04),vec3(.3,.08,.04),S(-1.,.6,p.y));c+=embers(p,t,.5)*.7;c+=vec3(1.,.4,.1)*exp(-length(p-vec2(0.,-.6))*1.6)*.35;return c;}`, `
vec3 fx(vec3 c,vec2 p,float t,float g){float f=fir(vec2(p.x*1.2,p.y+.9),t)*S(.6,-.9,p.y);return c+ramp(f*g*1.2)*g*.8;}`, `
vec3 hit(vec2 p,float t){float a=max(0.,t-.35);p+=shk(t,.03+.15*exp(-a*3.5)*step(.35,t));vec3 c=bg(p,t*3.)*.5;
 float sw=S(0.,.35,t);vec2 q=p-vec2(-.2,-.5);float ang=atan(q.y,q.x),l=length(q);float arc=S(.09,0.,abs(l-1.))*S(-.2,.2,ang-(3.3-sw*2.6))*step(ang,3.3);c+=ramp(arc*(1.2+fbm(q*6.-t*3.)))*1.3;
 if(a>0.){float r=ez(a*1.3)*2.4;float e=fir(p*1.2,t*2.)*S(r,r*.3,length(p));c+=ramp(e*1.4)*S(1.6,.3,a);c+=vec3(1.,.6,.2)*exp(-abs(length(p)-r)*7.)*S(1.2,.2,a);}
 return c+vec3(1.,.85,.6)*exp(-a*8.)*step(.35,t)*1.5;}`)

// Jinbe: deep water, light coming down, then the whole sea turns into a drill
const JINBE = mk('vec3(.4,.8,1.)', 'vec3(.0,.04,.1)', 'vec3(.7,.9,1.)', `
vec3 bg(vec2 p,float t){vec3 c=mix(vec3(.0,.04,.12),vec3(.05,.35,.6),S(-1.,1.2,p.y));float r=0.;for(int i=0;i<5;i++){float s=float(i);r+=S(.06,0.,abs(p.x+.3*p.y-(s-2.)*.35-.05*sin(t*.5+s)))*.25;}c+=vec3(.4,.8,1.)*r*S(-.6,1.,p.y);c+=vec3(.5,.85,1.)*pow(fb3(p*3.+vec2(t*.2,t*.1)),4.)*.6;return c;}`, `
vec3 fx(vec3 c,vec2 p,float t,float g){for(int i=0;i<3;i++){float z=float(i);vec2 q=vec2(p.x*(4.+z*3.),p.y*(3.+z*2.)-t*(1.+z*.4));vec2 id=floor(q),f=fract(q)-.5;float h=h1(id+z);float b=S(.12,.08,length(f))-S(.08,.05,length(f-vec2(.03,.03)));c+=vec3(.6,.9,1.)*b*step(.7,h)*g*.7;}return c;}`, `
vec3 hit(vec2 p,float t){float a=max(0.,t-.4);p+=shk(t,.03+.12*exp(-a*3.)*step(.4,t));vec3 c=bg(p,t*3.)*.6;
 float l=length(p),an=atan(p.y,p.x);float sp=fract((an/6.28318)*5.+1.2/(l+.15)-t*3.);float g=S(0.,.5,t);float drill=S(.5,.0,abs(sp-.5))*S(.05,.25,l)*S(1.4,.2,l/g);c=mix(c,vec3(.6,.9,1.),drill*.7);c+=vec3(.3,.7,1.)*exp(-l*3.)*g;
 if(a>0.)c+=vec3(.7,.95,1.)*exp(-abs(l-ez(a)*2.5)*6.)*S(1.2,.2,a);return c+vec3(.8,.95,1.)*exp(-a*8.)*step(.4,t)*1.4;}`)

// Hody: red water, veins of the steroids, then a storm of water arrows
const HODY = mk('vec3(1.,.25,.3)', 'vec3(.08,.0,.02)', 'vec3(1.,.7,.7)', `
vec3 bg(vec2 p,float t){vec3 c=mix(vec3(.04,.0,.03),vec3(.35,.04,.1),S(-1.,1.2,p.y));c+=vec3(.9,.1,.2)*pow(fb3(p*2.5+vec2(t*.3,0.)),3.)*.5;return c;}`, `
vec3 fx(vec3 c,vec2 p,float t,float g){float v=abs(fbm(p*3.+vec2(0.,t*.4))-.5);c+=vec3(1.,.1,.15)*S(.03,0.,v)*g*(.6+.4*sin(t*8.));return c;}`, `
vec3 hit(vec2 p,float t){float a=max(0.,t-.3);p+=shk(t,.02+.1*exp(-a*3.)*step(.3,t));vec3 c=bg(p,t*3.)*.5;
 for(int i=0;i<18;i++){float s=float(i);float y=h1(vec2(s,1.))*1.8-.9,sp=2.+h1(vec2(s,2.))*2.;float x=-2.+fract(t*sp*.5+h1(vec2(s,3.)))*4.;vec2 q=p-vec2(x,y+.1*(x));float body=S(.02,0.,abs(q.y)-.012*S(-.6,0.,q.x))*S(-.6,0.,q.x)*step(q.x,0.);float tip=S(.05,0.,length(q*vec2(1.,2.5)));c+=vec3(.6,.9,1.)*body*.8+vec3(1.,.4,.4)*tip;}
 return c+vec3(1.,.7,.7)*exp(-a*8.)*step(.3,t)*1.3;}`)

// Law: cold sky, the Room spreads out, then the Gamma Knife goes straight through
const LAW = mk('vec3(.5,.85,1.)', 'vec3(.01,.04,.08)', 'vec3(.8,.95,1.)', `
vec3 bg(vec2 p,float t){vec3 c=clouds(p,t,vec3(.7,.82,.95),vec3(.12,.2,.35),vec3(.1,.16,.28),vec3(.9,.95,1.));for(int i=0;i<2;i++){float z=float(i);vec2 q=vec2(p.x*(5.+z*4.)+sin(p.y*3.+t+z),p.y*(5.+z*4.)+t*(1.+z));vec2 f=fract(q)-.5;c+=vec3(1.)*S(.06,.0,length(f))*step(.8,h1(floor(q)+z))*.8;}return c;}`, `
vec3 fx(vec3 c,vec2 p,float t,float g){float r=.4+g*1.4;float l=length(p*vec2(1.,1.2));float edge=exp(-abs(l-r)*30.);c=mix(c,c*vec3(.75,.9,1.1)+vec3(.0,.05,.1),S(r,r-.05,l)*.6*g);c+=vec3(.6,.9,1.)*edge*g;c+=vec3(.5,.8,1.)*S(.01,0.,abs(fract(atan(p.y,p.x)*3.)-.5))*S(r-.02,r,l)*S(r+.08,r,l)*g*.4;return c;}`, `
vec3 hit(vec2 p,float t){float a=max(0.,t-.4);vec3 c=bg(p,t*2.)*.4;c=fx(c,p,t,1.);
 float b=S(0.,.35,t);float y=p.y+p.x*.15;float beam=exp(-abs(y)*(60.-40.*b))*step(p.x,-1.8+b*4.);c+=vec3(.7,.95,1.)*beam*1.6;c+=vec3(1.)*S(.012,0.,abs(y))*step(p.x,-1.8+b*4.);
 if(a>0.){c+=vec3(.6,.9,1.)*exp(-abs(y)*4.)*S(1.,.1,a)*.6;}return c+vec3(.9,1.,1.)*exp(-a*8.)*step(.4,t)*1.4;}`)

// Caesar: Punk Hazard gas rolls in purple and green, then Shinokuni swallows everything
const CAESAR = mk('vec3(.8,.45,1.)', 'vec3(.05,.01,.08)', 'vec3(.9,.8,1.)', `
vec3 bg(vec2 p,float t){vec3 c=mix(vec3(.04,.01,.06),vec3(.25,.08,.35),S(-1.,1.,p.y));float m=fbm(vec2(p.x*1.4-t*.1,p.y*1.8+t*.08));c=mix(c,vec3(.55,.25,.7),S(.45,.85,m)*.6);return c;}`, `
vec3 fx(vec3 c,vec2 p,float t,float g){float m=fbm(vec2(p.x*2.-t*.3,p.y*2.5+t*.2)),n=fb3(p*4.+t*.5);c=mix(c,mix(vec3(.6,.2,.85),vec3(.75,1.,.4),S(.4,.8,n)),S(.5,.85,m)*g*.7);return c;}`, `
vec3 hit(vec2 p,float t){float a=max(0.,t-.35);p+=shk(t,.02+.1*exp(-a*3.)*step(.35,t));vec3 c=bg(p,t*3.)*.5;
 float l=length(p),an=atan(p.y,p.x)+t*1.5+1./(l+.3);float m=fbm(vec2(cos(an),sin(an))*(1.5+l)+vec2(0.,l*2.-t));float r=ez(t*1.2)*2.6;c=mix(c,mix(vec3(.4,.1,.6),vec3(.8,1.,.45),S(.5,.8,m)),S(r,r*.4,l)*S(.35,.65,m));
 c+=vec3(.8,1.,.5)*exp(-abs(l-r)*5.)*.6;return c+vec3(.9,.8,1.)*exp(-a*8.)*step(.35,t)*1.3;}`)

export const SCENES7 = { luffy4: LUFFY, zoro3: ZORO, sanji2: SANJI, jinbe2: JINBE, hody1: HODY, law2: LAW, caesar1: CAESAR }
