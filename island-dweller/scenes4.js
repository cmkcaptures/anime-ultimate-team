// Marineford: Whitebeard's scenes, and the places the war is fought in. FIRE holds the shared noise, shake and spark helpers.
import { FIRE } from './scenes3.js?v=6b2409d9'
// cracks in the air: crooked spokes out of one point with straight pieces between them. g = how far they have spread
const CRACK = `
vec2 crk(vec2 p,vec2 o,float g){vec2 d=p-o;float r=length(d),a=atan(d.y,d.x)/6.28318*13.;a+=(vn(vec2(r*4.2,3.))-.5)*1.1*S(.05,.5,r);float id=mod(floor(a),13.),f=fract(a)-.5;float sp=(.5-abs(f))*r*.48;float q=r*cos(f*.48)*2.6+h1(vec2(id,4.))*1.3;float ri=floor(q);float rg=(.5-abs(fract(q)-.5))/2.6;float ok=S(g,g-.25,r+.25*h1(vec2(id,9.)));float w=.005+.012*S(1.6,.0,r);return vec2(max(S(w,w*.15,sp),S(w*.8,w*.1,rg)*step(.35,h1(vec2(id,ri))))*ok,id+ri*13.);}
vec3 sky(vec2 p,float t){vec3 c=mix(vec3(.34,.22,.6),vec3(.035,.03,.13),S(-.3,1.1,p.y));float a=fbm(vec2(p.x*.8-t*.06,p.y*1.9+t*.02)),b=fb3(vec2(p.x*.8-t*.06+.1,p.y*1.9+.17));return mix(c,mix(vec3(.05,.04,.16),vec3(.62,.5,.9),S(-.08,.17,a-b+.02)),S(.4,.7,a)*.85);}
vec3 wat(vec2 p,float hz,float t){float y=max(hz-p.y,0.),d=1./(y+.07);float n=fbm(vec2(p.x*d*.8,d*1.5+t*.9)),n2=fb3(vec2(p.x*d*2.6,d*3.6-t*1.1));vec3 c=mix(vec3(.02,.06,.16),vec3(.1,.32,.5),n);return c+vec3(.8,.9,1.)*S(.62,.8,n2)*.55;}
// a wall of water with white on top. s = which side, h = how high
vec3 wall(vec3 c,vec2 p,float s,float h,float t,float W){float x=p.x*s;float top=-.75+h*pow(clamp((x+.25)/(W*.9),0.,1.2),1.7)*1.7+.06*sin(p.x*5.+t*3.)+.12*(fb3(vec2(p.x*3.-t*s,t*.4))-.5);float d=top-p.y;float n=fbm(vec2(p.x*2.4+d*.8*s,d*3.4-t*2.2)),n2=fb3(vec2(p.x*9.,d*4.-t*4.));vec3 w=mix(vec3(.02,.08,.22),vec3(.13,.5,.68),n+.25*S(.5,.0,d));w+=vec3(.9,.97,1.)*(S(.17+.2*n,.02,d)*.95+S(.62,.85,n2)*S(.9,.1,d)*.55);return mix(c,w,S(0.,.02,d));}
vec3 ball(vec3 c,vec2 p,vec2 o,float r,float t){vec2 d=p-o;float l=length(d)/r,a=atan(d.y,d.x);float n=fbm(d/r*2.2+vec2(t*.6,-t*.9));c+=vec3(.75,.7,1.)*exp(-max(l-1.,0.)*2.6)*.6;vec3 b=mix(vec3(.5,.35,1.),vec3(1.),S(.25,1.,l))*(.35+.8*n);b+=vec3(1.,.5,.85)*S(.45,.8,sin(a*2.+l*5.-t*3.)*.5+.5)*.22+vec3(.3,.9,1.)*S(.5,.9,sin(a*3.-l*6.+t*4.)*.5+.5)*.22;b+=vec3(1.)*S(.1,.0,abs(l-.95));return mix(c,b,S(1.02,.96,l)*(.55+.4*S(.3,1.,l)));}
`
const WHITEBEARD = FIRE + CRACK + `
vec3 hero(vec3 c,vec2 u,float k){float e=S(1.,.93,u.x)*S(1.,.95,u.y)*S(.0,.05,u.x);c*=1.-.55*cut(u+vec2(.03,-.022),4.4).a*e;vec4 m=cut(u,0.)*e;vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.16+.52;float r=max(0.,m.a-cut(u+vec2(-.012,.005),2.3).a);b+=vec3(.75,.7,1.)*r*.95;b+=vec3(.6,.55,1.)*exp(-length((u-vec2(.92,.3))*vec2(asp,1.))*7.)*k;return mix(c,b,m.a);}
// the bay lies still. Then something white and very large comes up through it
vec3 bay(vec2 p,float t){float hz=.02;p*=1.-.06*S(0.,2.3,t);p+=shk(t,.03*S(1.,1.5,t));vec3 c=sky(p,t);vec2 mn=p-vec2(.0,.42);c+=vec3(.75,.75,1.)*exp(-length(mn)*2.2)*.6;c=mix(c,vec3(.95,.95,1.),S(.285,.275,length(mn)));
 float up=S(.75,2.1,t),y0=mix(-1.75,-.42,1.-pow(1.-up,2.2));
 if(up>0.){vec2 q=p-vec2(0.,y0);
  // masts and sails over its back
  for(int i=0;i<3;i++){float k=float(i)-1.,mh=1.42-.2*abs(k);vec2 e=q-vec2(k*.36,0.);float s=step(abs(e.x),.012)*step(e.y,mh);float sy=fract(clamp((e.y-.82)/(mh-.86),0.,.99)*2.);s=max(s,step(abs(e.x),.16*(1.-.22*sy)+.015*sin(t*3.+k))*step(.82,e.y)*step(e.y,mh-.04)*step(.09,sy));vec3 cl=mix(vec3(.12,.1,.2),vec3(.62,.58,.74),S(-.15,.16,e.x)*step(.02,abs(e.x)));c=mix(c,cl,s);}
  // the white whale
  float hd=length(vec2(q.x/.62,(q.y-.28)/(q.y>.28?.5:.95)));float sh=S(1.01,.985,hd);float lit=clamp(.55-q.x*.5+(q.y-.1)*.55,0.,1.);vec3 w=mix(vec3(.16,.17,.34),vec3(.95,.96,1.),lit*lit*1.2);w*=.86+.22*fbm(q*vec2(5.,9.));w*=1.-.35*S(.06,.0,abs(fract(q.x*9.)-.5)-.36)*step(q.y,.08);float ml=q.y-.16-.1*q.x*q.x*2.;w=mix(w,vec3(.1,.1,.2),S(.016,.006,abs(ml))*step(abs(q.x),.5));for(int i=0;i<2;i++){vec2 e=q-vec2((float(i)-.5)*.78,.3);w=mix(w,vec3(.04,.04,.1),S(.03,.023,length(e*vec2(1.,1.5))));w=mix(w,vec3(1.),S(.007,.003,length(e-vec2(-.008,.008))));}
  // water pouring off it
  float pr=vn(vec2(q.x*26.,q.y*1.6+t*7.))*vn(vec2(q.x*11.,q.y*.8+t*4.));w=mix(w,vec3(.75,.88,1.),S(.28,.6,pr)*S(2.3,1.3,t)*.8);c=mix(c,w,sh);}
 vec3 s=wat(p,hz,t);float gl=exp(-length(p*vec2(1.,2.2)+vec2(0.,.35))*3.)*S(.1,.9,t)*S(1.4,.9,t);s+=vec3(.55,.85,1.)*gl;float wl=hz-.42*up*S(.95,.2,abs(p.x));c=mix(c,s,S(.01,-.01,p.y-wl-.015*sin(p.x*9.+t*4.)));
 // the splash
 float a=max(0.,t-1.05);if(a>0.){float f=fbm(vec2(p.x*4.,p.y*2.6-a*2.4)),h=.75*sin(min(a*2.2,1.57))*exp(-max(a-.7,0.)*1.3);float d=abs(abs(p.x)-.6-.28*a)*1.6;float sp=S(.0,.35,h*(1.2-d)+(f-.5)*.9-(p.y-wl)*1.1)*step(-.3,p.y-wl);c=mix(c,vec3(.86,.94,1.),sp*S(1.5,.9,a)*.92);}
 return c;}
// he puts the blade down on the deck, and the sky behind him breaks
vec3 stands(vec2 p,float t){float hit=.72,a=max(0.,t-hit);p+=shk(t,.09*exp(-a*4.)*step(hit,t));vec2 o=vec2(.0,.28);vec3 c=sky(p,t+4.);float l=length(p-o);c+=vec3(.7,.7,1.)*exp(-l*1.5)*.5;c=mix(c,mix(vec3(.96,.95,1.),vec3(.75,.75,.95),fbm(p*3.)),S(.665,.65,l));if(a>0.){vec2 k=crk(p,o,a*7.);c*=1.-.25*h1(vec2(k.y,2.))*S(0.,.1,a);c=mix(c,vec3(1.),k.x);c+=vec3(.7,.6,1.)*exp(-abs(l-a*4.)*7.)*.7;}
 vec2 hc=vec2(.1,-.36);vec2 u=uvA(p,hc,mix(1.7,1.82,S(0.,1.3,t)));float e=S(1.,.9,u.x)*S(1.,.93,u.y)*S(0.,.05,u.x);vec4 m=cut(u,0.);float al=m.a*e,r=max(0.,al-cut(u+vec2(0.,.013),2.6).a);vec3 b=m.rgb/max(m.a,.01);c=mix(c,vec3(.015,.012,.05)+b*b*vec3(.3,.26,.5)*S(.7,1.1,t)+vec3(.8,.78,1.)*r,al);float f=fbm(vec2(p.x*1.4-t*.4,p.y*2.5));return mix(c,vec3(.3,.26,.52),S(.45,.9,f-.9*(p.y+.55))*.8);}
vec3 blaze(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);p*=1.-.03*t;p=ro(-.07*S(0.,1.2,t))*p;vec2 hc=mix(vec2(W*.36,-.06),vec2(.05,.26),tall);float hs=mix(2.35,1.72,tall)*(1.+.014*t);vec2 so=hc+vec2(.42*asp*hs,.2*hs);vec3 c=sky(p,t*2.+8.);vec2 k=crk(p,so,.4+ez(t*1.1)*5.);c*=.82+.36*h1(vec2(k.y,2.));c+=vec3(.45,.38,.9)*exp(-length(p-so)*1.1)*.7;c=mix(c,vec3(1.),k.x*(.7+.3*sin(t*9.)));
 c=wall(c,p,-1.,.95,t,W);c=wall(c,p,1.,.8,t+3.,W);
 c=mix(c,vec3(.02,.02,.08),mix(S(W*.2,-W*.75,p.x+p.y*.25),S(-.02,-.75,p.y),tall)*.82);
 c=hero(c,uvA(p,hc+vec2(.7*exp(-t*7.),.01*sin(t*2.)),hs*(1.+.3*exp(-t*7.))),.7+.3*sin(t*6.));
 c=ball(c,p,so,(.2+.015*sin(t*7.))*hs*.5,t);float f=fbm(vec2(p.x*2.+t*.3,p.y*2.-t*1.2)),lf=-.86-p.y+(f-.5)*.7;c=mix(c,vec3(.8,.92,1.),S(0.,.3,lf)*.8);float w=fbm(p*1.6+t),q=t/.6;return mix(c,vec3(.92,.94,1.),S(0.,.16,w+.25*(.5-p.y*.5)-mix(-.25,1.2,q))*step(q,1.));}
// the fist goes back. The whole picture leans with it
vec4 pull(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85),g=S(.1,1.35,t);p+=shk(t,.035*g);p=ro(.12*g)*p;vec2 hc=vec2(mix(.05,.02,tall),-.14);float hs=mix(2.2,1.75,tall)*(1.+.16*g);vec2 so=hc+vec2(.42*asp*hs,.2*hs);vec3 c=sky(p,t*3.);vec2 d=p-so;c+=vec3(.6,.55,1.)*S(.55,.95,vn(vec2(atan(d.y,d.x)*12.,floor(t*16.))))*g*.6;c=wall(c,p,-1.,.35*g,t,W);c=wall(c,p,1.,.5*g,t,W);c=hero(c,uvA(p,hc+vec2(-.5*exp(-t*10.),0.),hs),1.);c=ball(c,p,so,mix(.05,.36,g),t*1.5);vec2 k=crk(p,so,g*g*3.2);c=mix(c,vec3(1.),k.x*S(.5,.9,t));return vec4(c+vec3(.9,.9,1.)*S(1.38,1.5,t)*1.5,S(0.,.12,t));}
// the sea tips over, with the island on it
vec3 tip(vec2 p,float t){float hit=.95,a=max(0.,t-hit),W=R.x/R.y;vec2 q=p;vec2 k=crk(p,vec2(0.,.1),1.+t*9.);float sh=S(0.,.3,t)*(1.-S(1.5,2.2,t)*.5);p+=(vec2(h1(vec2(k.y,1.)),h1(vec2(k.y,6.)))-.5)*(.1+.1*a)*sh;p+=shk(t,.04+.13*exp(-a*3.)*step(hit,t));p=ro(.42*S(.05,.95,t)-.3*S(hit,hit+.8,t))*p;vec3 c=sky(p,t*2.);
 // a fortress, sliding
 vec2 f=p-vec2(-.5*S(.2,.95,t),-.34);float s=0.;for(int i=0;i<5;i++){float j=float(i)-2.,w=.2-.02*abs(j),h=.5-.13*abs(j);s=max(s,step(abs(f.x-j*.33),w)*step(f.y,h+.04*step(.5,fract(f.x*18.))));}s=max(s,step(abs(f.x),.13-.1*(f.y-.5))*step(f.y,.95)*step(.4,f.y));vec3 fc=mix(vec3(.42,.42,.56),vec3(.16,.14,.28),S(.5,-.3,f.y)+.3*step(.0,f.x));fc=mix(fc,vec3(1.,.85,.5),step(abs(fract(f.x*12.)-.5),.13)*step(abs(fract(f.y*8.)-.5),.2)*step(f.y,.35)*.7);c=mix(c,fc,s);
 c=mix(c,wat(p,-.3,t*2.),S(.01,-.01,p.y+.3));c=wall(c,p,-1.,mix(.5,1.7,S(0.,hit,t)),t*1.6,W);c=wall(c,p,1.,mix(.3,1.5,S(.1,hit,t)),t*1.6+4.,W);
 c*=.86+.3*h1(vec2(k.y,2.))*sh;
 if(a>0.){float n=fbm(vec2(q.x*2.2,q.y*1.7-a*3.4)),cl=mix(1.7,-.5,ez(a*1.7));float m=S(0.,.4,abs(q.x)/W*1.2-cl+(n-.5)*.9);vec3 fo=mix(vec3(.12,.42,.62),vec3(.95,.98,1.),S(.35,.7,n));c=mix(c,fo,m);c+=vec3(.8,.75,1.)*exp(-abs(length(q)-a*3.2)*5.)*(1.-S(0.,.9,a))*1.2;c=mix(c,c*vec3(.35,.4,.62),S(.7,1.2,a)*.6);}
 c=mix(c,vec3(1.),k.x*sh*(1.-S(.5,1.3,a)));return c+vec3(.95,.95,1.)*exp(-a*7.)*step(hit,t)*1.7;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<2.4?bay(p,T)*S(-.02,.3,T):stands(p,T-2.4)+vec3(.9,.9,1.)*exp(-(T-2.4)*9.)+vec3(.9,.9,1.)*S(1.2,1.35,T-2.4)*1.6;
#elif ACT==1
 c.rgb=blaze(p,T-3.75)+vec3(.9,.9,1.)*exp(-(T-3.75)*6.);
#elif ACT==2
 c=pull(p,T);
#else
 c.rgb=tip(p,T-1.5)+vec3(.9,.9,1.)*exp(-(T-1.5)*9.);c.rgb+=S(3.6,3.85,T)*1.6;
#endif
 c.rgb*=1.-.17*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
export const SCENES4 = { whitebeard1: WHITEBEARD }
export const WHO4 = { whitebeard1: { first: 'Edward Newgate', name: 'WHITEBEARD', line: 'I have come for my son', tag: 'The strongest man in the world', ult: ['Tremor-Tremor Fruit', 'Seaquake'], tone: ['#f1ecff', '#8a5cf0', '#150a3a', '#cdb8ff'], time: { intro: [3.75, 7.8], cue: [4.15, 4.5, 4.3], ult: [1.5, 3.85], out: 1.35 } } }

// a warship or a pirate ship seen from far off
const SHIP = `
float ship(vec2 q){float s=step(abs(q.x),.3+.12*q.y/.07)*step(0.,q.y)*step(q.y,.09);for(int j=0;j<3;j++){float mx=(float(j)-1.)*.18,mh=.44-.07*abs(float(j)-1.);s=max(s,step(abs(q.x-mx),.007)*step(q.y,mh)*step(0.,q.y));float sy=fract(clamp((q.y-.12)/(mh-.12),0.,.99)*2.);s=max(s,step(abs(q.x-mx),.078*(1.-.25*sy))*step(.12,q.y)*step(q.y,mh-.02)*step(.1,sy));}return s;}
vec4 fort(vec2 p,float g){vec2 f=p-vec2(0.,g);float s=0.;vec3 c=vec3(0.);for(int i=0;i<7;i++){float j=float(i)-3.,h=.3+.16*S(3.,0.,abs(j)),w=.19;float m=step(abs(f.x-j*.36),w)*step(f.y,h+.03*step(.5,fract(f.x*16.)));vec3 k=mix(vec3(.72,.74,.78),vec3(.4,.43,.52),S(-.1,.2,f.x-j*.36)+.25*step(fract(f.y*9.),.08));c=mix(c,k,m);s=max(s,m);}
 for(int i=0;i<3;i++){float w=.5-.15*float(i),y=.4+.17*float(i);float m=step(abs(f.x),w-.04*(f.y-y))*step(f.y,y+.15)*step(y-.1,f.y);vec3 k=mix(vec3(.86,.87,.88),vec3(.5,.54,.64),S(-.2,.35,f.x));float rf=step(y+.12,f.y)*step(abs(f.x),w+.03);k=mix(k,vec3(.18,.36,.5),rf);k=mix(k,vec3(.12,.15,.25),step(abs(fract(f.x*11.)-.5),.16)*step(abs(f.y-y-.05),.028));c=mix(c,k,max(m,rf*step(f.y,y+.17)));s=max(s,max(m,rf*step(f.y,y+.17)));}return vec4(c,s);}
vec3 ocean(vec2 p,float hz,float t,vec3 a,vec3 b){float y=max(hz-p.y,0.),d=1./(y+.08);float n=fbm(vec2(p.x*d*.9,d*1.7+t*.5)),n2=fb3(vec2(p.x*d*2.8,d*3.8-t*.7));return mix(a,b,n)+vec3(1.)*S(.62,.8,n2)*.45;}
vec3 cloud(vec2 p,float t,vec3 lo,vec3 hi,vec3 dk,vec3 lt){vec3 c=mix(lo,hi,S(-.2,1.1,p.y));float a=fbm(vec2(p.x*.8+t*.05,p.y*1.8)),b=fb3(vec2(p.x*.8+t*.05+.1,p.y*1.8+.17));return mix(c,mix(dk,lt,S(-.07,.16,a-b+.02)),S(.42,.7,a)*.9);}
`
export const PLACES4 = {
  // Marineford on the morning of the war: the fortress, the scaffold, the bay
  bay: SHIP + `
vec3 sc(vec2 p,float t,float W,float tall){p*=1.-.015*t;vec3 c=cloud(p,t,vec3(.95,.86,.74),vec3(.3,.5,.72),vec3(.55,.6,.72),vec3(1.,.98,.94));c+=vec3(1.,.85,.6)*exp(-length(p-vec2(.5,.35))*1.5)*.35;vec4 f=fort(p,-.12);c=mix(c,f.rgb,f.a);
 // the scaffold in front
 vec2 q=p-vec2(0.,-.14);float s=step(abs(abs(q.x)-.09),.012)*step(q.y,.2);s=max(s,step(abs(q.x),.14)*step(abs(q.y-.2),.018));s=max(s,step(abs(abs(q.x)*.9-abs(fract(q.y*6.)-.5)*.17),.008)*step(abs(q.x),.09)*step(q.y,.2));c=mix(c,vec3(.25,.16,.13),s*step(-.1,q.y));
 for(int i=0;i<2;i++){float k=float(i),x=p.x*(1.5-.35*k)+k*.45+.2,id=floor(x),e=fract(x)-.5;vec2 u=vec2(e,p.y+.17+.13*k)/(.55+.3*k);float m=ship(u)*step(.4,abs(x-.5+k*.4));vec3 k2=mix(vec3(.92,.93,.95),vec3(.45,.52,.62),S(-.1,.15,e))*(u.y<.1?.62:1.);c=mix(c,k2,m);}
 c=mix(c,ocean(p,-.18,t,vec3(.05,.24,.36),vec3(.22,.6,.68)),S(.005,-.005,p.y+.18)*(1.-0.));
 for(int i=0;i<1;i++){float x=p.x*1.1+.5,e=fract(x)-.5;vec2 u=vec2(e,p.y+.42)/1.05;float m=ship(u)*step(.55,abs(p.x));c=mix(c,mix(vec3(.9,.9,.92),vec3(.4,.46,.56),S(-.1,.2,e))*(u.y<.1?.55:1.),m);}
 return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  // under the bay, on a ship in a bubble
  deep: SHIP + `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(.01,.05,.13),vec3(.1,.45,.62),S(-1.,1.1,p.y));float a=p.x+.28*(1.-p.y);for(int i=0;i<3;i++){float k=float(i);float r=vn(vec2(a*(2.6+k*1.7)+t*.15*(k-1.),k*7.));c+=vec3(.45,.85,.95)*S(.55,.95,r)*S(-1.1,1.,p.y)*.3;}
 for(int i=0;i<3;i++){float k=float(i);vec2 o=vec2((k-1.)*W*.62+.1*sin(t*.3+k),.18-.2*mod(k,2.)+.02*sin(t+k));vec2 u=(p-o)/(.85-.18*mod(k+1.,2.));float m=ship(u-vec2(0.,-.18));c=mix(c,mix(vec3(.03,.1,.2),vec3(.16,.42,.55),.4+.4*u.y),m*.85);float l=length(u*vec2(.95,1.15));c+=vec3(.6,.95,1.)*S(.03,.0,abs(l-.52))*.5+vec3(.2,.5,.6)*S(.52,.3,l)*.1;c+=vec3(1.)*S(.07,.02,length(u-vec2(-.28,.3)))*.4;}
 float gy=-.62+.07*fb3(vec2(p.x*2.,1.));c=mix(c,mix(vec3(.02,.06,.12),vec3(.12,.2,.26),fb3(p*vec2(4.,12.))),S(.01,-.01,p.y-gy));float wd=step(p.y,-.8);c=mix(c,vec3(.22,.14,.1)*(.6+.5*fract(p.x*4.))*(.8+.3*fb3(p*vec2(3.,30.))),wd);
 for(int i=0;i<3;i++){float z=float(i);vec2 g=vec2(p.x*(5.+z*3.)+.4*sin(p.y*3.+t+z),p.y*(4.+z*3.)-t*(.9+z*.3));vec2 id=floor(g),e=fract(g)-.5;float l=length(e);c+=vec3(.75,.95,1.)*(S(.03,.0,abs(l-.12))*.6+S(.04,.0,length(e-vec2(-.05,.05)))*.6)*step(.82,h1(id+z*7.));}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  // the wave he stopped in the air
  frozen: SHIP + `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=cloud(p,t,vec3(.8,.9,.96),vec3(.22,.42,.66),vec3(.45,.58,.74),vec3(1.));vec4 f=fort(p*1.25,-.14);c=mix(c,mix(f.rgb,vec3(.75,.86,.95),.35),f.a);
 for(int i=0;i<2;i++){float s=i<1?-1.:1.;float x=p.x*s-mix(W*.32,.3,tall);float top=-.2+1.35*pow(clamp(x/(W*.62),0.,1.2),.8);float lip=.1*sin(x*9.)*S(.2,.9,x);float d=top+lip-p.y;float fc=vn(vec2(p.x*5.+d*2.,d*4.));float ed=abs(fract(p.x*3.2*s+d*1.7+fc*.6)-.5);vec3 ic=mix(vec3(.2,.52,.74),vec3(.86,.97,1.),fc*.8+S(.35,.0,d)*.6);ic=mix(ic,vec3(1.),S(.06,.0,ed)*.7);ic*=.86+.2*S(-.5,.5,p.y);c=mix(c,ic,S(0.,.012,d)*step(0.,x));float ci=fract(p.x*13.)-.5,h=.16*h1(vec2(floor(p.x*13.),3.));c=mix(c,vec3(.9,.98,1.),step(abs(ci)*.09,(p.y-(top+lip)+h)*.22)*step(0.,-d+h*0.)*0.);}
 float gy=-.3;float y=gy-p.y;if(y>0.){float d=1./(y+.12);float n=fbm(vec2(p.x*d*.7,d*1.4));vec3 g=mix(vec3(.55,.78,.9),vec3(.95,.99,1.),n);float cr=S(.03,.0,abs(fbm(vec2(p.x*d*.6+4.,d*1.1))-.47));g=mix(g,vec3(.18,.46,.66),cr*.8);c=mix(c,g,S(0.,.02,y));}
 for(int i=0;i<2;i++){float k=float(i)*2.-1.;vec2 u=(p-vec2(k*W*.36,-.36))/.8;float an=k*.16;u=mat2(cos(an),-sin(an),sin(an),cos(an))*u;float m=ship(u);c=mix(c,mix(vec3(.88,.9,.94),vec3(.3,.34,.46),S(-.15,.2,u.x*k))*(u.y<.1?.5:1.),m);}
 for(int i=0;i<3;i++){float z=float(i);vec2 g=vec2(p.x*(6.+z*3.)+t*(.6+z*.2),p.y*(6.+z*3.)+t*(1.+z*.3));vec2 id=floor(g),e=fract(g)-.5;c+=vec3(1.)*S(.07,.0,length(e-(h1(id)-.5)*.5))*step(.72,h1(id+z*5.))*.8;}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
  // high over the bay, with a warship coming down out of the clouds
  fall: SHIP + `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=cloud(p*1.2+vec2(0.,-t*.25),t,vec3(.98,.9,.78),vec3(.2,.46,.78),vec3(.6,.68,.82),vec3(1.));vec2 so=vec2(0.,.75);float a=atan(p.y-so.y,p.x-so.x);c+=vec3(1.,.92,.7)*(exp(-length(p-so)*2.)*.6+S(.5,.95,vn(vec2(a*9.,t*.4)))*.16);
 vec2 f=p*1.9+vec2(0.,1.15);vec4 q=fort(f,0.);c=mix(c,q.rgb,q.a*.9);c=mix(c,ocean(p*1.3,-.78,t,vec3(.1,.36,.48),vec3(.55,.82,.88)),S(.005,-.005,p.y+.6));
 float g=min(t*.07,.35);vec2 u=p-vec2(W*.2*(1.-tall),.34-g);u=mat2(.82,.57,-.57,.82)*u/1.1;u.y+=.12;float m=ship(u);c=mix(c,mix(vec3(.95,.95,.97),vec3(.36,.44,.58),S(-.15,.2,u.x))*(u.y<.1?.6:1.),m);
 // little people falling round it
 for(int i=0;i<14;i++){float k=float(i);vec2 o=vec2(W*.2*(1.-tall)+(h1(vec2(k,1.))-.5)*1.5,.5-g*1.4-h1(vec2(k,4.))*.75-.02*sin(t*4.+k));vec2 d=p-o;float r=t*3.+k;d=mat2(cos(r),-sin(r),sin(r),cos(r))*d;float b=min(length(d)-.011,min(max(abs(d.x)-.005,abs(d.y)-.028),max(abs(d.x)-.026,abs(d.y-.008)-.005)));c=mix(c,vec3(.12,.1,.18),S(.003,-.003,b));}
 for(int i=0;i<10;i++){float k=float(i),x=(h1(vec2(k,7.))-.5)*2.2*W;float l=fract(h1(vec2(k,8.))+t*1.3);c+=vec3(1.)*S(.004,.0,abs(p.x-x))*S(.3,.0,abs(p.y+1.2-l*2.6))*.45;}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}` }
const L = ['-W*.34,-.1', 2.3, '.0,.14', 1.6, -1, '.0,.06,.0,.06'], G = ['W*.34,-.1', 2.3, '.0,.14', 1.6, 1, '.04,.04,.0,.06']
export const PLACE4 = { bay: G, deep: L, frozen: G, fall: L }
