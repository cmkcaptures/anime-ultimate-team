// Legendary moments: an intro the first time they show up, and their own Ultimate. One WebGL canvas, only alive while a scene plays.
// To add a Legendary: give them an entry in WHO and their own scenes in SCENES (four acts: 0 intro, 1 intro held, 2 Ultimate pose, 3 Ultimate hit).
import * as SND from './sound.js?v=6b248126'
import { SCENES2, WHO2 } from './scenes2.js?v=6b248126'
import * as HXM from './hero.js?v=6b248126'
import { SCENES7 } from './scenes7.js?v=6b248126'
import { SCENES3, WHO3 } from './scenes3.js?v=6b248126'
import { SCENES4, WHO4 } from './scenes4.js?v=6b248126'
import { SCENES5, WHO5 } from './scenes5.js?v=6b248126'
import { SCENES6, WHO6 } from './scenes6.js?v=6b248126'
export const WHO = { ...Object.fromEntries(Object.entries({ ...WHO2, ...WHO3, ...WHO4, ...WHO5, ...WHO6 }).map(([k, w]) => [k, { ...w, look: 'fire tint' }])),
  mihawk1: { first: 'Dracule', name: 'MIHAWK', line: 'Greatest swordsman in the world', tag: 'Warlord of the Sea', ult: ['World\'s', 'Strongest Slash'] },
  ace1: { first: 'Portgas D.', name: 'ACE', line: 'Commander of the Second Division', tag: 'Whitebeard Pirates', ult: ['Great Flame Commandment', 'Flame Emperor'], look: 'fire' },
  luffy2: { first: 'Monkey D.', name: 'LUFFY', line: 'You will never keep up with me', tag: 'Gear Second', ult: ['Gum-Gum', 'Jet Gatling'], look: 'fire jet', hand: 'fist1' },
  enel1: { first: 'The God of Skypiea', name: 'ENEL', line: 'I am thunder', tag: 'Thunder-Thunder Fruit', ult: ['One hundred million volts', 'El Thor'], look: 'fire volt' },
  // a transformation: the intro is the change itself. was = who they were a moment before
  amaru1: { first: '200 million volts', name: 'AMARU', line: 'Kneel before your god', tag: 'Enel, transformed', ult: ['The end of the sky', 'Raigo'], look: 'fire volt', was: 'enel1' },
  lucci1: { first: 'The strongest of CP9', name: 'ROB LUCCI', line: 'The pigeon says goodbye', tag: 'Cipher Pol No. 9', ult: ['Six Powers, secret art', 'Rokuogan'], look: 'fire law' },
  leopard1: { first: 'Cat-Cat Fruit', name: 'LEOPARD', line: 'Blood is the only honest thing', tag: 'Lucci, transformed', ult: ['All six at once', 'Great Rokuogan'], look: 'fire cat', was: 'lucci1' } }
const V = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`
export const HEAD = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float T;uniform sampler2D A,B;uniform float asp;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hi(ivec2 p){uvec2 q=uvec2(p)*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8)/16777215.;}
float vn(vec2 p){vec2 b=floor(p),f=p-b;ivec2 i=ivec2(b);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+ivec2(1,0)),f.x),mix(hi(i+ivec2(0,1)),hi(i+1),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
float fb3(vec2 p){float v=0.,a=.55;for(int i=0;i<3;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
float ez(float x){x=clamp(x,0.,1.);return 1.-pow(1.-x,4.);}
float S(float a,float b,float x){return smoothstep(a,b,x);}
vec2 uvA(vec2 p,vec2 c,float s){vec2 q=(p-c)/s;return vec2(q.x/asp+.5,.5-q.y);}
vec4 cut(vec2 u,float l){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return textureLod(A,u,l);}`
const MIHAWK = `
float flame(vec2 p,float k){p.x+=(vn(vec2(p.y*9.-T*5.,k))-.5)*.05*S(.0,.16,p.y);float w=.036*S(-.03,.03,p.y)*pow(max(0.,1.-p.y/.19),.8);return S(w,w*.25,abs(p.x))*step(-.03,p.y)*step(p.y,.19);}
float hz=-.2;
vec3 moonsky(vec2 p){vec3 c=mix(vec3(.004,.022,.032),vec3(.03,.2,.19),exp(-max(p.y-hz,0.)*1.7));vec2 m=vec2(0.,.3);float d=length(p-m);
 float disc=S(.62,.607,d);c+=vec3(.12,.5,.38)*exp(-max(d-.6,0.)*3.2)*.75;c=mix(c,vec3(.8,1.,.84)*(.62+.5*fb3(p*4.+7.)),disc);
 float cl=fb3(vec2(p.x*1.1+T*.05,p.y*3.4))*1.06;c=mix(c,vec3(.008,.05,.058)+vec3(.1,.3,.24)*pow(cl,3.),S(.46,.72,cl)*.88);return c;}
vec3 night(vec2 p){float z=1.-.2*S(0.,1.5,T);p*=z;p.y+=.1*S(0.,1.5,T);vec3 c;
 if(p.y>hz)c=moonsky(p);else{float y=hz-p.y,d=1./(y+.03);vec2 w=vec2(p.x*d,d*1.5);float n=fb3(w*vec2(1.1,.8)+vec2(0.,T*1.1)),n2=fb3(w*vec2(3.,2.2)-vec2(T*.6,0.));
  c=mix(vec3(.003,.02,.028),vec3(.02,.13,.13),n*n*1.6);float g=exp(-pow((p.x+(n-.5)*.28)/(.22+y*.5),2.));c+=vec3(.62,1.,.76)*g*S(.5,.72,n*.55+n2*.5)*1.25;
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;c+=vec3(.12,.95,.45)*exp(-pow((p.x-s*.46+(n-.5)*.12)/.06,2.))*S(.42,.75,n2)*exp(-y*3.)*.9;}}
 // coffin boat, candles
 vec2 q=p-vec2(0.,hz-.05);q.y-=sin(T*1.7)*.008;float hull=S(.004,-.004,max(abs(q.x)-(.52+q.y*1.1),abs(q.y+.0)-.062));float lip=S(.003,-.003,max(abs(q.x)-.6,abs(q.y-.062)-.01));c=mix(c,vec3(.004,.012,.014),hull);c=mix(c,vec3(.07,.2,.16),lip);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 f=q-vec2(s*.46,.075);float k=S(.004,-.004,max(abs(f.x)-.018,abs(f.y-.055)-.055));c=mix(c,vec3(.1,.22,.18),k);vec2 g=f-vec2(0.,.135);float li=S(0.,.3,T-.12-float(i)*.16);float fl=abs(g.x)<.1&&abs(g.y-.1)<.16?flame(g/(.6+.6*li),float(i)*7.)*li:0.;c+=vec3(.15,1.,.5)*exp(-length(g-vec2(0.,.05))*7.)*.75*li*(.85+.15*vn(vec2(T*11.,s)));c=mix(c,mix(vec3(.2,1.,.5),vec3(.95,1.,.9),S(.09,.0,g.y)),fl);}
 // him, against the moon
 float hs=1.12;vec2 hc=vec2(.0,hz+.43);vec2 u=uvA(p,hc,hs);float wv=.018*sin(u.y*9.-T*4.)*S(.4,1.,u.y);float ck=S(.0,.012,u.x-(.1-.2*S(.5,1.,u.y)+wv))*S(.0,.012,(.87+.3*pow(S(.36,.95,u.y),.8)+wv)-u.x)*S(.395,.41,u.y+.16*pow(abs(u.x-.5),1.5)*-1.);float a=max(cut(u,0.).a*S(.97,.9,u.x),ck)*step(hz+.005,p.y);float e=cut(u,0.).a*S(.9,.8,u.x)-cut(u+vec2(.0,-.012),2.).a;vec3 body=vec3(.003,.012,.016)+cut(u,1.).rgb*.07*vec3(.5,1.2,1.)+vec3(.5,1.,.75)*max(e,0.)*.75;c=mix(c,body,a);
 float ey=S(.72,.95,T),fl2=exp(-pow((T-1.08)*7.,2.));for(int i=0;i<2;i++){vec2 eu=i==0?vec2(.437,.2):vec2(.519,.209);vec2 ep=vec2((eu.x-.5)*asp,.5-eu.y)*hs+hc;vec2 d=p-ep;c+=vec3(1.,.72,.1)*ey*(exp(-length(d*vec2(1.,2.1))*95.)*2.6+exp(-length(d)*17.)*.42*(1.+fl2*1.6)+exp(-abs(d.y)*330.)*exp(-abs(d.x)*(6.-fl2*3.5))*(.3+fl2*1.1));}
 if(p.y<.15){float fog=fb3(vec2(p.x*1.4-T*.22,p.y*2.6+T*.04));c=mix(c,vec3(.05,.22,.2),S(.4,.8,fog)*S(.15,-.75,p.y)*.65);}
 return c*S(-.02,.35,T);}
vec3 day(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=mix(vec2(W*.52,-.42),vec2(.02,.12),tall);float hs=mix(2.5,1.75,tall);
 float sy=p.y*.5+.5;vec3 c=mix(vec3(.1,.72,.78),vec3(.0,.2,.5),S(.0,1.,sy));float cl=fbm(vec2(p.x*1.3-t*.1,p.y*1.9+4.)),cd=fb3(vec2(p.x*1.3-t*.1+.12,p.y*1.9+4.2));float cm=S(.47,.62,cl);c=mix(c,mix(vec3(.45,.78,.86),vec3(1.),S(-.05,.16,cl-cd+.05)),cm*.92);
 float wl=-.62+.05*sin(p.x*5.+t*3.)+.16*(fb3(vec2(p.x*3.+t*.8,2.))-.5);vec3 wc=mix(vec3(.0,.2,.32),vec3(.05,.62,.66),fb3(vec2(p.x*4.+t,p.y*13.)));wc=mix(wc,vec3(1.),S(.05,.0,abs(p.y-wl))*.9);c=mix(c,wc,S(wl+.012,wl-.012,p.y));
 vec2 d=p-hc-vec2(0.,.45);float an=atan(d.y,d.x),r=length(d);float ray=pow(vn(vec2(an*17.,t*1.4)),2.)*.8+pow(vn(vec2(an*43.+9.,t*2.2)),4.);c+=vec3(.85,1.,.95)*ray*S(.3,1.6,r)*.42;
 c=mix(c,vec3(.004,.05,.055),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(.0,-.7,p.y),tall)*.9);
 // sea spray
 for(int i=0;i<3;i++){float k=float(i);vec2 g=vec2(p.x*(3.+k*3.)+p.y*1.5+t*(3.-k*.5),p.y*(5.+k*4.)-p.x*2.-t*(1.6+k*.4));vec2 id=floor(g);vec2 f=fract(g)-.5-(vec2(h1(id+k),h1(id+9.+k))-.5)*.7;float z=h1(id+3.*k);c+=vec3(.8,1.,.95)*S(.09*z,.0,length(f))*step(.84,z)*.5;}
 // the black blade's arc behind him
 float gro=ez(t*2.4);vec2 q=p-hc-vec2(-.55,.25);float ra=length(q*vec2(1.,1.12)),aa=atan(q.x*.36-q.y*-.93,q.x*.93-q.y*.36);aa=abs(mod(atan(q.y,q.x)-1.9+3.14159,6.28318)-3.14159);float span=S(2.2,.5,aa+3.*(1.-gro));float th=.17*span;float ed=1.22-ra;float arc=S(0.,.012,ed)*S(th,th*.1,ed)*span;c+=vec3(.15,1.,.6)*exp(-abs(ed-.03)*9.)*span*.6;c=mix(c,vec3(.86,1.,.92),arc);
 float sl=.75*exp(-t*8.5);vec2 cc=hc+vec2(sl+.03*t*(1.-tall)*-1.,-.015*t);vec2 u=uvA(p,cc,hs*(1.+.025*t));
 float sh=cut(u+vec2(.035,-.02),4.5).a;c*=1.-.5*sh;float au=cut(u,5.6).a;float lick=fbm(vec2(p.x*4.5,p.y*3.-t*3.4));c+=vec3(.05,.85,.42)*S(.12,.9,au*(.55+lick*.9))*.6;
 vec4 m=cut(u,0.);float rim=max(0.,m.a-cut(u+vec2(-.011,-.006),2.2).a);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.1+.5;b+=vec3(.7,1.,.85)*rim*.55;
 float gl=S(.06,.0,abs(dot(u-vec2(.5,.74),normalize(vec2(1.,.8)))+.9-t*1.15));b+=gl*.5*vec3(.8,1.,.9);c=mix(c,b,m.a);
 vec2 s=u-vec2(.415,.865);s.x*=asp;float tw=exp(-pow((t-.5)*3.6,2.));c+=vec3(.9,1.,.95)*tw*(exp(-abs(s.x)*130.)*exp(-abs(s.y)*5.)+exp(-abs(s.y)*130.)*exp(-abs(s.x)*5.)+exp(-length(s)*16.)*.8);
 return c+exp(-t*9.)*.9;}
// the Ultimate: sea and sky cut in two
vec3 sea(vec2 p,float t){float hh=.1+.02*sin(t*3.);p+=vec2(h1(vec2(floor(t*40.),1.))-.5,h1(vec2(floor(t*40.),2.))-.5)*.035*exp(-t*2.);float fr=ez(t*1.35);float W=R.x/R.y;vec3 c;
 float sky=S(.55,.95,t);
 if(p.y>hh){float y=p.y-hh;float cl=fbm(vec2(p.x*.9/(y+.28)+T*.2,1.1/(y+.16)));c=mix(vec3(.012,.07,.085),vec3(.2,.42,.4),pow(cl,1.6)*1.3);float gw=(.015+y*.34)*sky*(1.+.35*(fb3(vec2(y*6.,T))-.5));float g=S(gw,gw*.45,abs(p.x));vec3 li=mix(vec3(.75,1.,.86),vec3(.22,.75,.72),y*.9);c=mix(c,li,g);c+=vec3(.4,1.,.7)*exp(-abs(abs(p.x)-gw)*14.)*sky*.45;c+=vec3(.25,.8,.55)*exp(-y*5.)*(.15+sky*.6);}
 else{float y=hh-p.y,d=1./(y+.02);float cam=T*2.6;vec2 w=vec2(p.x*d,d);float n=fbm(w*vec2(1.,.75)+vec2(0.,cam)),n2=fb3(w*3.2+vec2(0.,cam*1.6));c=mix(vec3(.004,.04,.055),vec3(.05,.3,.3),n*n*1.9);c+=vec3(.7,1.,.9)*S(.62,.8,n*.6+n2*.45)*.35;c+=vec3(.3,.9,.65)*exp(-y*9.)*(.2+sky*.6);
  float fy=mix(1.2,.0,fr);float op=S(fy-.02,fy+.18,y);float gw=y*(.46*op)*(1.+.16*(fb3(vec2(d*2.+cam,3.))-.5));float ax=abs(p.x);
  if(ax<gw){float k=ax/gw;float wl=S(.42,1.,k);float st=fb3(vec2(d*4.+cam*1.6,k*3.));c=mix(vec3(.0,.012,.02),vec3(.03,.36,.33)*(.5+st),wl);c+=vec3(.6,1.,.85)*pow(k,14.)*1.3;c+=vec3(.3,1.,.6)*exp(-k*7.)*.35*(1.-fr);}
  float fo=exp(-abs(ax-gw)*(7.+d*1.2))*op;c=mix(c,vec3(.93,1.,.97),clamp(fo*(.5+n2*1.1),0.,1.));
  float sp=fbm(vec2(p.x*7.,p.y*4.-T*5.));c=mix(c,vec3(.9,1.,.96),S(.55,.85,sp+.28*exp(-abs(ax-gw)*9.)-.12)*op*exp(-max(ax-gw,0.)*6.)*.8);}
 // the flying slash
 float fy=mix(1.05,.02,fr),sc=.16+fy*1.6,yy=hh-fy*.9;vec2 q=(p-vec2(0.,yy+sc*.35))/sc;q=mat2(.9,.44,-.44,.9)*q;float ra=length(q-vec2(0.,-1.3)),ed=1.95-ra;float tp=S(1.55,.1,abs(q.x))*step(-.75,q.y);float vis=S(1.,.85,t);float cr=S(0.,.02,ed)*S(.3*tp,.0,ed)*tp*vis;c+=vec3(.12,1.,.55)*exp(-abs(ed-.06)*5.5)*tp*vis*.95;c=mix(c,vec3(.95,1.,.97),cr);
 c+=vec3(.2,1.,.55)*exp(-abs(p.x)*20.)*S(1.4,.2,t)*.35;return c+S(.98,1.18,t)*1.6+exp(-t*8.)*1.4;}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=vec2(mix(W-.78,0.,tall)-.05*t,-.04+tall*.1);float hs=mix(2.4,1.8,tall)*(1.+.06*t);vec2 u=uvA(p,hc+vec2(.5*exp(-t*11.),0.),hs);vec3 c=vec3(.0,.018,.02);
 float f=fbm(vec2(p.x*2.6,p.y*2.-t*2.6));c+=vec3(.01,.3,.17)*f*f*S(1.2,-.9,p.y);float st=pow(vn(vec2(p.y*38.,floor(t*24.)*3.+.5+p.x*.2)),7.);c+=vec3(.3,1.,.65)*st*.5;
 float au=cut(u,5.8).a;c+=vec3(.04,.9,.42)*au*(.35+f)*.75;vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);float l=dot(b,vec3(.3,.59,.11));b=mix(vec3(l)*vec3(.3,.75,.6),b,.5)*.75;b+=vec3(.4,1.,.7)*max(0.,m.a-cut(u+vec2(.012,-.004),2.2).a)*1.2;
 float sw=-.15+t*1.9;b+=vec3(.85,1.,.92)*exp(-abs(u.y+(u.x-.5)*.0-(1.05-sw))*26.)*S(.1,.05,abs(u.x-.41))*S(.4,.5,u.y)*1.5;c=mix(c,b,m.a);
 vec2 s=u-vec2(.415,.865);s.x*=asp;float tw=S(.28,.5,t)*(1.+1.6*S(.45,.62,t));c+=vec3(.85,1.,.92)*tw*(exp(-abs(s.x)*90.)*exp(-abs(s.y)*3.)+exp(-abs(s.y)*110.)*exp(-abs(s.x)*2.4)+exp(-length(s)*11.)*.6);return vec4(c,S(0.,.12,t));}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec2 n=normalize(vec2(.46,.89)),tg=vec2(n.y,-n.x);float sd=dot(p,n),al=dot(p,tg);vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 // night, then 1.3 one slash, then 1.62 the picture falls apart
 float a=1.3,b=1.62,t=max(T-b,0.),g=T<b?0.:2.6*pow(t/.62,2.2)+.012*S(0.,.05,t),s=sign(sd);
 if(T<b||abs(sd)>=g){c.rgb=night(p-(n*s*g+tg*s*g*.35));if(T>=b){c.rgb=c.rgb*.5+vec3(.75,1.,.88)*exp(-(abs(sd)-g)*24.);}else if(T>=a){float k=(T-a)/.09,L=R.x/R.y+1.2;c.rgb=c.rgb*.16+step(al,-L+2.*L*k)*(vec3(1.)*S(.012,.0,abs(sd))+vec3(.2,1.,.6)*exp(-abs(sd)*16.)*.85)*(.55+.45*exp(-(T-a)*6.));}}
 else c.rgb=day(p,t);
#elif ACT==1
 c.rgb=day(p,T-1.62);
#elif ACT==2
 if(T<.62)c=pose(p,T);else{float k=(T-.62)/.08,W=R.x/R.y;c.rgb=(vec3(S(.007,.0,abs(p.y)))+vec3(.1,1.,.5)*exp(-abs(p.y)*28.)*.6)*S(W*k*1.3,W*k*1.3-.25,abs(p.x));}
#else
 c.rgb=sea(p,T-.84);
#endif
 c.rgb*=1.-.22*dot(p*.55,p*.55);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.03;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
const ACE = `
float hz=-.34;
vec3 ramp(float x){x=clamp(x,0.,1.25);return vec3(min(1.,x*2.1),min(1.,pow(x,1.75)*1.12),min(1.,pow(x,4.2)*.72));}
float fir(vec2 p,float t){p.x+=.34*(fb3(vec2(p.x*1.4,p.y*1.1-t*1.3))-.5);return fbm(vec2(p.x*2.3,p.y*1.35-t*2.3));}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 embers(vec2 p,float t,float k){vec3 c=vec3(0.);for(int i=0;i<4;i++){float z=float(i);vec2 g=vec2(p.x*(3.+z*2.2)+.5*sin(p.y*2.+t*1.5+z),p.y*(2.6+z*2.)-t*(2.6-z*.3));vec2 id=floor(g),f=fract(g)-.5-(vec2(h1(id+z),h1(id+7.+z))-.5)*.8;float h=h1(id+3.*z);float tw=.5+.5*sin(t*14.*h+h*40.);c+=vec3(1.,.5,.12)*(S(.05+.03*h,.0,length(f*vec2(1.,.6)))*1.6+exp(-length(f)*13.)*.35)*step(1.-k,h)*tw;}return c;}
vec3 dark(vec2 p){float z=1.-.18*S(0.,1.4,T);p*=z;vec3 c;float li=S(.28,.5,T)*(.82+.18*vn(vec2(T*13.,2.)))+S(1.,1.35,T)*1.6;vec2 hc=vec2(.0,hz+.42);float hs=1.42;
 vec2 hand=vec2((.43-.5)*asp,.5-.075)*hs+hc+vec2(0.,.07);
 if(p.y>hz){c=mix(vec3(.012,.012,.045),vec3(.06,.035,.09),exp(-(p.y-hz)*1.6));vec2 g=p*26.;vec2 id=floor(g),f=fract(g)-.5;float h=h1(id);c+=vec3(.8,.85,1.)*step(.93,h)*S(.11*h,.0,length(f-(vec2(h1(id+2.),h1(id+5.))-.5)*.6))*(.5+.5*sin(T*5.*h+h*60.));float cl=fb3(vec2(p.x*1.2+T*.06,p.y*3.));c=mix(c,vec3(.02,.018,.04)+vec3(.55,.18,.04)*li*exp(-length(p-hand)*1.6),S(.5,.75,cl)*.8);}
 else{float y=hz-p.y,d=1./(y+.035);float n=fb3(vec2(p.x*d*1.1,d*1.3+T*1.2)),n2=fb3(vec2(p.x*d*3.,d*3.4-T*.7));c=mix(vec3(.006,.008,.025),vec3(.04,.035,.09),n*n*1.7);c+=vec3(1.,.42,.08)*exp(-pow((p.x-hand.x+(n-.5)*.4)/(.16+y*.7),2.))*S(.45,.72,n*.5+n2*.55)*li*1.5;}
 vec2 u=uvA(p,hc,hs);vec4 m=cut(u,0.);float sd=S(1.,.82,u.x)*S(.0,.05,u.x)*S(hz-.12,hz+.1,p.y);float a=m.a*sd;float e=sd*max(0.,m.a-cut(u+vec2(.006,.014),2.4).a);float lit=exp(-length(p-hand)*2.2)*li;vec3 b=m.rgb/max(m.a,.01);b=b*b*vec3(1.,.5,.25)*(.02+lit*.85)+vec3(1.,.55,.16)*e*li*.9;c=mix(c,b,a);
 c+=vec3(1.,.42,.09)*exp(-length(p-hand)*(4.2-1.8*S(1.,1.35,T)))*li*.7;
 float gr=1.+7.*pow(S(.98,1.45,T),2.);vec2 f=(p-hand)/(.2*gr*(.25+.75*S(.28,.45,T)));float n=fir(f*.55+3.,T*1.1);float sh=S(.62,.1,length(vec2(f.x*(1.25+max(0.,f.y)*.75),f.y*.62-.28))+(n-.5)*.75);c=mix(c,ramp(sh*(.55+n*.9)),S(.02,.4,sh)*step(.28,T));
 c+=embers(p,T,.02+.16*li)*li;
 // the wall of fire climbs up and swallows everything
 float w=fir(p*.8,T*1.25),lv=mix(-1.7,2.4,S(1.2,1.62,T))-p.y+(w-.5)*1.5;c=mix(c,ramp((.16+w*.95)*(.35+.65*S(.0,.55,lv))),S(.0,.2,lv));return c*S(-.02,.2,T);}
vec3 blaze(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=mix(vec2(W*.5,-.17),vec2(.0,.2),tall);float hs=mix(2.36,1.72,tall)*(1.+.02*t);
 float y=p.y*.5+.5;vec3 c=mix(vec3(1.,.5,.08),vec3(.62,.07,.05),S(.2,1.,y));vec2 sc=hc+vec2(-.06,.34);float sd=length(p-sc);c+=vec3(1.,.62,.2)*exp(-max(sd-.72,0.)*2.1)*.75;c=mix(c,vec3(1.,.7,.2)*(.86+.3*fb3(p*3.-t*.2)),S(.725,.71,sd));
 float cl=fbm(vec2(p.x*.9-t*.14,p.y*3.1+2.));c=mix(c,mix(vec3(.42,.04,.06),vec3(1.,.42,.1),S(.35,.75,fb3(vec2(p.x*.9-t*.14,p.y*3.1+2.25)))),S(.48,.66,cl)*.82*S(-.2,.5,p.y+.5));
 // a ring of fire turning behind
 vec2 d=p-sc+vec2(.0,.12);float r=length(d);vec2 v=ro(r*1.9-t*2.3)*d;float n=fbm(v*2.7+t*.15),n3=fb3(v*6.-t*.6);float rr=.98+.07*sin(t*3.);float rg=exp(-pow((r-rr)/(.2+.13*n),2.));float fl=rg*(.35+n*1.15+n3*.35);c+=vec3(1.,.32,.04)*exp(-pow((r-rr)/.5,2.))*.5;c=mix(c,ramp(min(fl*.78,.86)),S(.3,.7,fl));
 // flames licking up from below
 float f=fir(p*.95+vec2(t*.2,0.),t*1.05),lv=-.63-p.y+(f-.45)*1.35;vec3 low=ramp(.12+f*.8);c=mix(c,low*vec3(.9,.7,.7),S(.0,.4,lv));
 c=mix(c,vec3(.13,.008,.02),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(-.05,-.75,p.y),tall)*.88);
 vec2 cc=hc+vec2(.65*exp(-t*8.5),0.)+vec2(-.02*t*(1.-tall),.012*sin(t*2.));vec2 u=uvA(p,cc,hs);c*=1.-.6*cut(u+vec2(.03,-.022),4.4).a;float au=cut(u+vec2(0.,.02),5.4).a;c+=ramp(S(.1,.85,au*(.5+f))*.8)*.36;
 vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.16+.48;float rim=max(0.,m.a-cut(u+vec2(-.012,.004),2.3).a);b+=vec3(1.,.62,.2)*rim*.7;float gl=S(.06,.0,abs(dot(u-vec2(.5,.7),normalize(vec2(1.,.8)))+.85-t*1.1));b+=gl*.45*vec3(1.,.85,.55);c=mix(c,b,m.a);
 // the pendant catches the light
 vec2 s=u-vec2(.7,.375);s.x*=asp;float tw=exp(-pow((t-.7)*3.,2.))+.18;c+=vec3(1.,.9,.6)*tw*(exp(-abs(s.x)*120.)*exp(-abs(s.y)*5.)+exp(-abs(s.y)*120.)*exp(-abs(s.x)*5.)+exp(-length(s)*15.)*.6);
 float ff=fir(p*1.15+vec2(0.,1.),t*1.2),lf=-.86-p.y+(ff-.5)*1.05;c=mix(c,ramp(.1+ff*.85),S(.0,.35,lf)*.9);c+=embers(p,t,.16);
 // what is left of the wall burns away
 float w=fir(p*.8,(T)*1.25),k=t/.62;float left=w+.25*(1.-y)-mix(-.25,1.15,k);c=mix(c,ramp(.16+w*.95),S(.0,.16,left)*step(k,1.));c+=vec3(1.,.5,.1)*exp(-abs(left)*16.)*step(k,1.)*.8;return c;}
vec3 sun(vec2 q,float t){float r=length(q);vec2 v=ro(t*.5)*q*1.2;v*=1.+.4*r*r;float n=fbm(v*2.4+vec2(t*.5,-t*.9)),n2=fb3(v*6.-t*1.5);return ramp(.46+n*.62+n2*.28-.16*r*r)+vec3(1.,.5,.1)*pow(r,7.)*.8;}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=vec2(mix(W-.86,0.,tall)-.05*t,-.36+tall*.12);float hs=mix(2.2,1.75,tall)*(1.+.06*t);vec2 cc=hc+vec2(.5*exp(-t*11.),0.);vec3 c=mix(vec3(.06,.006,.02),vec3(.3,.03,.02),S(-1.,1.2,p.y));
 float f=fir(p*.8,t*1.5);c+=ramp(f*.75*S(1.1,-1.1,p.y+.2))*.5;float st=pow(vn(vec2(p.y*38.,floor(t*24.)*3.+.5+p.x*.2)),7.);c+=vec3(1.,.5,.15)*st*.45;
 vec2 hand=vec2((.46-.5)*asp,.5-.04)*hs+cc;float sr=mix(.1,.62,S(.05,.6,t));vec2 so=hand+vec2(-.05,sr*.92);float sd=length(p-so);c+=vec3(1.,.4,.07)*exp(-max(sd-sr,0.)*3.)*.95;float lick=fir((p-so)*1.4+4.,t*1.7);float ed=sr-sd+(lick-.5)*.3*sr;c=mix(c,ramp(.3+lick),S(-.03,.08,ed));c=mix(c,sun((p-so)/sr,t*2.),S(.01,-.02,sd-sr));
 vec2 u=uvA(p,cc,hs);vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b=b*b*vec3(1.1,.72,.55)*.75;float lit=exp(-length(p-so)*1.1);b+=m.rgb*vec3(1.,.55,.25)*lit*.9+vec3(1.,.6,.2)*max(0.,m.a-cut(u+vec2(0.,.013),2.3).a)*1.1;c=mix(c,b,m.a);c+=embers(p,t,.2);
 float k=max(0.,(t-.56)/.24);float go=k*k*3.4;c=mix(c,vec3(1.,.93,.72),S(go,go-.5,sd)*step(.001,k));return vec4(c,S(0.,.12,t));}
vec3 fall(vec2 p,float t){float hit=.62,a=max(0.,t-hit);p+=vec2(h1(vec2(floor(t*40.),1.))-.5,h1(vec2(floor(t*40.),2.))-.5)*(.012+.06*exp(-a*3.)*step(hit,t));float hh=-.12;vec2 so=vec2(0.,mix(1.5,hh+.1,pow(min(t/hit,1.),1.7)));float sr=mix(.62,.74,min(t/hit,1.));float pw=.6+.6*t;vec3 c;vec2 q=p-so;float sd=length(q);
 if(p.y>hh){float y=p.y-hh;float cl=fbm(vec2(p.x*.9/(y+.3),1.2/(y+.18)-T*.5));c=mix(vec3(.05,.008,.03),vec3(.75,.16,.04),pow(cl,1.5)*1.25*pw);c+=vec3(1.,.38,.07)*exp(-max(sd-sr,0.)*1.9)*pw;}
 else{float y=hh-p.y,d=1./(y+.025);float n=fbm(vec2(p.x*d*1.,d*.8+T*2.2)),n2=fb3(vec2(p.x*d*3.,d*2.6+T*3.4));c=mix(vec3(.03,.006,.025),vec3(.42,.07,.03),n*n*1.9*pw);c+=vec3(1.,.5,.12)*exp(-pow((p.x+(n-.5)*.5)/(.3+y*.9),2.))*S(.42,.75,n*.5+n2*.55)*1.6*pw;}
 float lick=fir(q*1.1+4.,t*2.2);vec2 tl=vec2(q.x*(1.+max(0.,q.y)*.25),q.y<0.?q.y:q.y*.62);float ed=sr-length(tl)+(lick-.5)*.42;vec3 fc=ramp(.22+lick*1.05);float sea=S(hh-.015,hh+.015,p.y+.03*sin(p.x*9.+t*8.));float keep=mix(sea,1.,0.);c=mix(c,fc,S(-.04,.14,ed)*keep);c=mix(c,sun(q/sr,t*1.6),S(.01,-.02,sd-sr)*keep);
 if(t>hit){float g=ez(a*1.9);vec2 e=p-vec2(0.,hh);float rr=length(e*vec2(1.,e.y<0.?3.2:1.))-g*2.6;c+=vec3(1.,.8,.4)*exp(-abs(rr)*9.)*(1.-g)*1.8;float col=abs(e.x)-(.28+g*.75+(fir(p*1.2,t*3.)-.5)*.8)*(1.+.35*max(0.,e.y));vec3 cf=ramp(.5+fir(p*.9+2.,t*2.8)*.85);c=mix(c,cf,S(.06,-.22,col)*S(hh-.5*g-.02,hh,p.y));c+=vec3(1.,.85,.55)*exp(-a*9.)*1.3;}
 c+=embers(p,t*1.6,.2);return c+S(.96,1.16,t)*1.7*vec3(1.,.95,.8)+exp(-t*9.)*vec3(1.,.8,.5);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<1.62?dark(p):blaze(p,T-1.62);
#elif ACT==1
 c.rgb=blaze(p,T-1.62);
#elif ACT==2
 c=pose(p,T);
#else
 c.rgb=fall(p,T-.84);
#endif
 c.rgb*=1.-.2*dot(p*.55,p*.55);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.025;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
const LUFFY2 = `
float hz=-.42;
vec3 embers(vec2 p,float t,float k){vec3 c=vec3(0.);for(int i=0;i<4;i++){float z=float(i);vec2 g=vec2(p.x*(3.+z*2.2)+.4*sin(p.y*2.+t+z),p.y*(2.4+z*2.)-t*(2.2-z*.3));vec2 id=floor(g),f=fract(g)-.5-(vec2(h1(id+z),h1(id+7.+z))-.5)*.8;float h=h1(id+3.*z);c+=vec3(1.,.55,.5)*S(.05+.03*h,.0,length(f))*step(1.-k,h);}return c;}
float steam(vec2 p,float t){p.x+=.3*(fb3(p*1.3-vec2(0.,t*.9))-.5);return fbm(vec2(p.x*1.5,p.y*1.1-t*1.5));}
vec3 city(vec2 p,float t){float y=p.y*.5+.5;vec3 c=mix(vec3(.6,.86,1.),vec3(.05,.3,.75),S(.15,1.1,y));float cl=fbm(vec2(p.x*1.1-t*.08,p.y*2.1+3.)),cd=fb3(vec2(p.x*1.1-t*.08+.1,p.y*2.1+3.18));c=mix(c,mix(vec3(.55,.72,.92),vec3(1.),S(-.05,.16,cl-cd+.04)),S(.45,.62,cl)*.95);return c;}
// before: he plants his fist, his heart beats, the blood starts to pump
vec3 dark(vec2 p){float b=0.;for(int i=0;i<3;i++){float a=T-.35-float(i)*.38;b+=exp(-max(a,0.)*9.)*step(0.,a);}float z=1.-.14*S(0.,1.5,T)-.05*b;p*=z;vec3 c=mix(vec3(.05,.015,.03),vec3(.32,.03,.06),exp(-length(p-vec2(0.,-.1))*1.1)*(.35+b));
 for(int i=0;i<3;i++){float a=T-.35-float(i)*.38;float r=length(p-vec2(0.,-.1));c+=vec3(1.,.18,.2)*exp(-abs(r-a*2.4)*12.)*exp(-a*2.2)*step(0.,a);}
 vec2 hc=vec2(.0,-.3);float hs=2.15;vec2 u=uvA(p,hc,hs);vec4 m=cut(u,0.);float e=max(0.,m.a-cut(u+vec2(.0,.013),2.4).a);vec3 q=m.rgb/max(m.a,.01);float red=S(.2,1.45,T);float sk=S(.06,.3,q.r-q.b)*S(.15,.4,q.r);q=q*q*vec3(.5,.32,.4)*(.16+.5*red+.45*b)+vec3(.9,.16,.14)*sk*(.12*red+.3*b)+vec3(1.,.3,.28)*e*(.4+b);c=mix(c,q,m.a);
 vec2 ey=vec2((.465-.5)*asp,.5-.268)*hs+hc,e2=vec2((.545-.5)*asp,.5-.266)*hs+hc;float on=S(.9,1.2,T);for(int i=0;i<2;i++){vec2 d=p-(i==0?ey:e2);c+=vec3(1.,.85,.75)*on*(exp(-length(d*vec2(1.,2.))*60.)*1.2+exp(-abs(d.y)*260.)*exp(-abs(d.x)*7.)*.55);}
 float s=steam(p,T*1.6);float k=S(.75,1.6,T);c=mix(c,vec3(.95,.72,.74)*(.5+s*.7),S(.5,.95,s*(.55+k*1.1)+.35*k-.25*abs(p.y+.2))*k);return c*S(-.02,.2,T)+vec3(1.)*S(1.5,1.63,T);}
vec3 go2(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=mix(vec2(W*.47,-.3),vec2(.0,.16),tall);float hs=mix(2.55,1.62,tall)*(1.+.02*t);vec3 c=city(p,t);
 vec2 so=hc+vec2(0.,-.3);float an=atan(p.y-so.y,p.x-so.x),r=length(p-so);float ray=S(.45,.75,vn(vec2(an*13.,floor(t*14.)))*.7+vn(vec2(an*41.,floor(t*14.)+4.))*.4);c=mix(c,vec3(1.),ray*S(.5,2.2,r)*.5);
 for(int i=0;i<3;i++){float a=t-float(i)*.16;float g=ez(a*1.5)*2.4;c=mix(c,vec3(1.,.95,.97),exp(-abs(length((p-so)*vec2(1.,2.1))-g)*11.)*S(1.1,.1,a)*step(0.,a)*.85);}
 float s=steam(p*.9+vec2(0.,1.),t);c=mix(c,mix(vec3(.96,.62,.68),vec3(1.),S(.3,.75,s)),S(.5,.82,s+.34*exp(-pow((p.x-hc.x)/.75,2.))-.06)*.9);
 c=mix(c,vec3(.02,.05,.2),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(-.05,-.75,p.y),tall)*.86);
 vec2 cc=hc+vec2(0.,-.55*exp(-t*9.));vec2 sh2=vec2(h1(vec2(floor(t*36.),1.))-.5,h1(vec2(floor(t*36.),2.))-.5)*.02*(.25+exp(-t*3.));vec2 u=uvA(p+sh2,cc,hs);c*=1.-.45*cut(u+vec2(.03,-.022),4.4).a;c+=vec3(1.,.32,.4)*cut(u,5.4).a*.5;
 vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.12+.5;b+=vec3(1.,.75,.78)*max(0.,m.a-cut(u+vec2(-.011,.004),2.3).a)*.8;float gl=S(.06,.0,abs(dot(u-vec2(.5,.6),normalize(vec2(1.,.8)))+.85-t*1.1));b+=gl*.45;c=mix(c,b,m.a);
 float f=steam(p*1.3+vec2(3.,0.),t*1.25);c=mix(c,vec3(1.,.97,.98),S(.6,.95,f+.5*S(-.35,-1.1,p.y)-.1)*.85);
 for(int i=0;i<4;i++){float z=float(i);vec2 g=vec2(p.x*(3.+z),(p.y+1.1)*(3.+z)-t*(5.-z)+t*t*2.2);vec2 id=floor(g),q=fract(g)-.5;float h=h1(id+z*5.);c=mix(c,vec3(.2,.16,.2),S(.03,.0,max(abs(q.x),abs(q.y))-.07*h)*step(.82,h)*S(1.6,.6,t));}
 return c+vec3(1.)*exp(-t*7.);}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec3 c=mix(vec3(.55,.04,.08),vec3(.1,.0,.06),S(-.2,1.4,abs(p.y)));float l=vn(vec2(p.x*.3-t*9.,p.y*42.));c+=vec3(1.,.5,.5)*pow(l,5.)*1.2;float s=steam(p,t*2.);c=mix(c,vec3(1.,.86,.88),S(.55,.9,s+.3*S(0.,-1.,p.y))*.75);
 vec2 hc=vec2(mix(W-.95,0.,tall)-.04*t,-.36+tall*.2);float hs=mix(2.7,1.7,tall)*(1.+.07*t);
 for(int i=2;i>=0;i--){float k=float(i);vec2 u=uvA(p,hc+vec2(.5*exp(-t*11.)+k*.14*S(.1,.4,t),k*.02),hs);vec4 m=cut(u,k*.9);vec3 b=m.rgb/max(m.a,.01);if(i>0)b=mix(b,vec3(1.,.3,.35),.65);else b+=vec3(1.,.6,.6)*max(0.,m.a-cut(u+vec2(.012,.0),2.3).a);c=mix(c,b,m.a*(i>0?.4:1.));}return vec4(c+vec3(1.)*S(.52,.62,t),S(0.,.12,t));}
// a storm of fists coming straight at you
vec3 gat(vec2 p,float t){float bz=t*26.;p+=vec2(h1(vec2(floor(bz),1.))-.5,h1(vec2(floor(bz),2.))-.5)*.05;float r=length(p),an=atan(p.y,p.x);vec3 c=mix(vec3(1.,.62,.5),vec3(.42,.0,.07),S(.0,1.2,r));float ln=vn(vec2(an*24.,floor(bz)));c=mix(c,vec3(1.),S(.5,.8,ln)*S(.5,1.7,r)*.55);c=mix(c,vec3(.16,.0,.05),S(.68,.9,vn(vec2(an*31.+5.,floor(bz)+7.)))*S(.5,1.8,r)*.8);
 vec2 fc=vec2((.465-.5)*asp,.5-.945);
 for(int i=0;i<16;i++){float k=float(i);float a=fract(t*2.35+k/16.);float n=floor(t*2.35+k/16.);vec2 d=vec2(h1(vec2(k,n))-.5,h1(vec2(n,k+3.))-.5)*vec2(2.5,1.7)*min(1.6,R.x/R.y*.7+.35);float z=.35+pow(a,2.)*2.2;d+=normalize(d+.001)*.35;vec2 q=p-d*(.25+.9*pow(a,1.3));float rt=atan(d.y,d.x)+1.571+(h1(vec2(k,n+9.))-.5)*.35;q=mat2(cos(rt),-sin(rt),sin(rt),cos(rt))*q;
  vec2 u=vec2(q.x/(z*.62)+.5,.82-q.y/(z*.775));vec4 m=vec4(0.);float sw=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){m=textureLod(B,u,1.3-a);sw=textureLod(B,u,5.).a;}float al=S(.0,.1,a)*S(1.,.93,a);vec3 b=m.rgb/max(m.a,.01);b=((b-.5)*1.15+.48)*(.7+.42*a);c*=1.-.55*sw*al;c=mix(c,b,m.a*al);}
 float s=steam(p*1.2,t*2.4);c=mix(c,vec3(1.,.95,.95),S(.65,1.,s+.3*S(.8,1.9,r))*.6);float f=exp(-pow(fract(t*7.)*3.,2.))*.12;c+=f;return c+S(.96,1.16,t)*1.7+exp(-t*9.);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<1.62?dark(p):go2(p,T-1.62);
#elif ACT==1
 c.rgb=go2(p,T-1.62);
#elif ACT==2
 c=pose(p,T);
#else
 c.rgb=gat(p,T-.84);
#endif
 c.rgb*=1.-.18*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
const ENEL = `
float bolt(vec2 p,float x,float s,float w){float n=(fb3(vec2(p.y*2.2+s*7.,s))-.5)*.75+(vn(vec2(p.y*13.,s*3.))-.5)*.12;return w/(abs(p.x-x-n)+.0015);}
vec3 strike(vec2 p,float x,float s,float a){float b=bolt(p,x,s,.006),q=bolt(p,x+.02,s+4.,.0022)*step(.4,vn(vec2(p.y*3.,s)));return (vec3(.25,.75,1.)*min(b*1.5,1.6)+vec3(1.)*S(.8,2.4,b)+vec3(.4,.8,1.)*min(q,1.2))*a;}
vec3 clouds(vec2 p,float t,float lit){float y=p.y+.3;float cl=fbm(vec2(p.x*.9+t*.1,p.y*1.5-t*.05)),cd=fb3(vec2(p.x*.9+t*.1+.1,p.y*1.5+.18));vec3 c=mix(vec3(.015,.02,.09),vec3(.12,.1,.36),cl*1.2);c+=vec3(.3,.28,.75)*S(.0,.22,cl-cd+.04)*(.25+lit);c+=vec3(.3,.7,1.)*lit*pow(cl,3.)*1.3;return c;}
// the white sea of clouds
vec3 wsea(vec3 c,vec2 p,float h,float t){float y=h-p.y+.1*(fb3(vec2(p.x*1.6+t*.12,1.))-.5);if(y<0.)return c;float d=1./(y+.22);float n=fbm(vec2(p.x*d*.8+t*.1,d*1.6)),m=fb3(vec2(p.x*d*.8+t*.1+.12,d*1.6+.2));return mix(c,mix(vec3(.34,.42,.78),vec3(.93,.97,1.),S(-.1,.18,n-m+.05)),S(.0,.05,y));}
float fl(float t,float s){float k=floor(t*9.);return step(.62,h1(vec2(k,s)))*(1.-fract(t*9.)*.7);}

// night over the clouds: four drums, one laugh
vec3 dark(vec2 p){float z=1.-.16*S(0.,1.5,T);p*=z;float f=fl(T,1.)*S(.1,.4,T);vec3 c=clouds(p,T,f*.9);vec2 mo=vec2(.0,.28);float r=length(p-mo);c+=vec3(.5,.7,1.)*exp(-max(r-.6,0.)*3.)*.35;c=mix(c,vec3(.93,.95,.8)*(.75+.3*fb3(p*4.)),S(.61,.6,r));
 for(int i=0;i<2;i++){float k=float(i),n=floor(T*5.+k*.5),a=fract(T*5.+k*.5);c+=strike(p,(h1(vec2(n,k+3.))-.5)*3.2,n*3.+k,(1.-a)*step(.35,h1(vec2(n,k))));}
 c=wsea(c,p,-.5,T);vec2 hc=vec2(-.03,-.0);float hs=1.6;vec2 u=uvA(p,hc,hs);float sd=S(-.95,-.5,p.y);vec4 m=cut(u,0.)*sd;float e=sd*max(0.,cut(u,0.).a-cut(u+vec2(.005,-.01),2.4).a);vec3 b=m.rgb/max(m.a,.01);b=b*b*vec3(.3,.5,.8)*(.07+f*.6)+vec3(.5,.85,1.)*e*(.6+f);c=mix(c,b,m.a);
 vec2 hd=vec2((.73-.5)*asp,.5-.13)*hs+hc;float g=S(.55,1.5,T);float d=length(p-hd);float an=atan(p.y-hd.y,p.x-hd.x);float sp=pow(vn(vec2(an*7.,floor(T*22.))),3.);c+=vec3(.3,.75,1.)*exp(-d*(7.-4.6*g))*g*1.5+vec3(1.)*S(.05+.28*g+.4*sp*g,.0,d)*g;
 return c*S(-.02,.2,T)+vec3(.8,.95,1.)*S(1.36,1.62,T)*1.4;}
vec3 god(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=mix(vec2(W*.47,-.16),vec2(.0,.16),tall);float hs=mix(2.5,1.85,tall)*(1.+.02*t);float y=p.y*.5+.5;
 vec3 c=mix(vec3(.2,.85,1.),vec3(.03,.12,.62),S(.1,1.1,y));vec2 so=hc+vec2(.28*hs*.5,.37*hs*.95);vec2 d=p-so;float r=length(d),an=atan(d.y,d.x);float ry=vn(vec2(an*15.,t*2.))*.7+vn(vec2(an*39.,t*3.))*.45;c+=vec3(.6,.95,1.)*S(.45,.95,ry)*S(.1,1.3,r)*.75;c+=vec3(.8,1.,1.)*exp(-r*1.4)*1.1;
 float cl=fbm(vec2(p.x*1.1+t*.12,p.y*2.+2.)),cd=fb3(vec2(p.x*1.1+t*.12+.1,p.y*2.+2.18));c=mix(c,mix(vec3(.25,.42,.9),vec3(.95,1.,1.),S(-.06,.16,cl-cd+.03)),S(.55,.72,cl+.16*S(.2,-.9,p.y))*.85);c=wsea(c,p,-.62,t);
 for(int i=0;i<3;i++){float k=float(i),n=floor(t*3.4+k*.33),a=fract(t*3.4+k*.33);c+=strike(p,(h1(vec2(n,k+3.))-.5)*W*2.2,n*3.+k,pow(1.-a,1.5)*step(.3,h1(vec2(n,k))));}
 c=mix(c,vec3(.01,.03,.22),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(-.05,-.75,p.y),tall)*.86);
 vec2 cc=hc+vec2(.0,.8*exp(-t*8.)+.012*sin(t*2.));vec2 u=uvA(p,cc,hs);c*=1.-.45*cut(u+vec2(.03,-.022),4.4).a;c+=vec3(.2,.7,1.)*cut(u,5.4).a*(.35+.25*fl(t,5.));vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.1+.5;b+=vec3(.6,.95,1.)*max(0.,m.a-cut(u+vec2(-.011,-.004),2.3).a)*.8;b+=S(.06,.0,abs(dot(u-vec2(.5,.6),normalize(vec2(1.,.8)))+.85-t*1.1))*.45;c=mix(c,b,m.a);
 vec2 o2=vec2((.73-.5)*asp,.5-.13)*hs+cc;float sp=pow(vn(vec2(atan(p.y-o2.y,p.x-o2.x)*6.,floor(t*20.))),4.);c+=vec3(.6,.95,1.)*exp(-length(p-o2)*4.)*(.45+.4*fl(t,2.))+vec3(1.)*S(.12+.5*sp,.0,length(p-o2))*.35;
 return c+vec3(.8,.97,1.)*exp(-t*6.);}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec3 c=clouds(p,t*2.,.25+fl(t,1.)*.7);for(int i=0;i<3;i++){float k=float(i),n=floor(t*11.+k*.4),a=fract(t*11.+k*.4);c+=strike(p,(h1(vec2(n,k+3.))-.5)*W*2.3,n*3.+k,(1.-a)*step(.3,h1(vec2(n,k))));}
 vec2 hc=vec2(mix(W-.95,0.,tall)-.04*t,-.2+tall*.2);float hs=mix(2.7,1.95,tall)*(1.+.07*t);vec2 cc=hc+vec2(.5*exp(-t*11.),0.);vec2 u=uvA(p,cc,hs);c+=vec3(.2,.7,1.)*cut(u,5.4).a*.6;vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b+=vec3(.5,.9,1.)*max(0.,m.a-cut(u+vec2(.011,-.004),2.3).a);c=mix(c,b,m.a);vec2 o2=vec2((.73-.5)*asp,.5-.13)*hs+cc;float g=S(.1,.62,t);c+=vec3(.7,.97,1.)*exp(-length(p-o2)*(5.-4.2*g))*g*2.2;return vec4(c,S(0.,.12,t));}
// El Thor: one pillar from the sky, straight down on the island
vec3 thor(vec2 p,float t){float h=-.3,a=max(0.,t-.3);p+=vec2(h1(vec2(floor(t*40.),1.))-.5,h1(vec2(floor(t*40.),2.))-.5)*.07*exp(-a*2.)*step(.3,t);float g=ez(a*3.2),w=.5*g*(1.+.08*sin(t*50.));vec3 c=clouds(p,t,.35+g*.8);
 vec2 q=vec2(p.x,(p.y-h)*2.6);float rl=length(q*vec2(.8,1.));c=wsea(c,p,h,t);c*=mix(vec3(1.),vec3(.45,.75,1.1),.55);float rk=S(.0,.02,.95-abs(p.x)-.35*max(0.,h-.06-p.y)-.08*vn(vec2(p.y*9.,1.)))*S(h+.06,h+.02,p.y);c=mix(c,vec3(.08,.13,.22)+vec3(.2,.5,.8)*g*S(.5,.0,abs(p.x))*.8,rk);
 for(int i=0;i<3;i++){float k=float(i),f=fract(a*1.6-k*.33);c+=vec3(.5,.9,1.)*exp(-abs(length(q*vec2(.55,1.))-f*2.6)*9.)*(1.-f)*step(.02,a)*1.1;}
 float ex=abs(p.x)+.05*(fb3(vec2(p.y*5.-t*22.,1.))-.5);float top=step(h-.04,p.y);float b=S(w,w*.55,ex)*top;c+=vec3(.15,.6,1.)*exp(-max(ex-w,0.)*4.)*g*top*1.2;c=mix(c,vec3(.45,.9,1.),b);c=mix(c,vec3(1.),S(w*.72,w*.3,ex)*top*g);float st=vn(vec2(p.x*26.,p.y*1.2+t*16.));c+=vec3(.2,.5,.8)*(st-.5)*b*.9;
 for(int i=0;i<4;i++){float k=float(i),n=floor(t*16.+k*.3);c+=strike(p-vec2(0.,0.),(i<2?-1.:1.)*(w+.12*k*.5),n+k*5.,g*top*.8);}
 c+=vec3(.8,.97,1.)*exp(-length(q*vec2(.6,.8))*2.4)*g*1.7;if(t<.3){float l=t/.3;c+=strike(p,0.,3.,step(1.2-l*1.6,p.y))*1.4;}
 return c+S(.98,1.16,t)*1.7+vec3(.8,.95,1.)*exp(-a*11.)*step(.3,t)*1.2;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<1.62?dark(p):god(p,T-1.62);
#elif ACT==1
 c.rgb=god(p,T-1.62);
#elif ACT==2
 c=pose(p,T);
#else
 c.rgb=thor(p,T-.84);
#endif
 c.rgb*=1.-.18*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
const AMARU = `
float bolt(vec2 p,float x,float s,float w){float n=(fb3(vec2(p.y*2.2+s*7.,s))-.5)*.75+(vn(vec2(p.y*13.,s*3.))-.5)*.12;return w/(abs(p.x-x-n)+.0015);}
vec3 strike(vec2 p,float x,float s,float a){float b=bolt(p,x,s,.006),q=bolt(p,x+.02,s+4.,.0022)*step(.4,vn(vec2(p.y*3.,s)));return (vec3(.25,.75,1.)*min(b*1.5,1.6)+vec3(1.)*S(.8,2.4,b)+vec3(.4,.8,1.)*min(q,1.2))*a;}
vec3 clouds(vec2 p,float t,float lit){float y=p.y+.3;float cl=fbm(vec2(p.x*.9+t*.1,p.y*1.5-t*.05)),cd=fb3(vec2(p.x*.9+t*.1+.1,p.y*1.5+.18));vec3 c=mix(vec3(.015,.02,.09),vec3(.12,.1,.36),cl*1.2);c+=vec3(.3,.28,.75)*S(.0,.22,cl-cd+.04)*(.25+lit);c+=vec3(.3,.7,1.)*lit*pow(cl,3.)*1.3;return c;}
// the white sea of clouds
vec3 wsea(vec3 c,vec2 p,float h,float t){float y=h-p.y+.1*(fb3(vec2(p.x*1.6+t*.12,1.))-.5);if(y<0.)return c;float d=1./(y+.22);float n=fbm(vec2(p.x*d*.8+t*.1,d*1.6)),m=fb3(vec2(p.x*d*.8+t*.1+.12,d*1.6+.2));return mix(c,mix(vec3(.34,.42,.78),vec3(.93,.97,1.),S(-.1,.18,n-m+.05)),S(.0,.05,y));}
float fl(float t,float s){float k=floor(t*9.);return step(.62,h1(vec2(k,s)))*(1.-fract(t*9.)*.7);}

const float EA=.6767;vec4 was(vec2 p,vec2 c,float s){vec2 q=(p-c)/s;vec2 u=vec2(q.x/EA+.5,.5-q.y);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return textureLod(B,u,0.);}
// Enel is hit by his own sky, turns white, and is gone
vec3 turn(vec2 p){float hit=.55,a=max(0.,T-hit),f=fl(T,1.);float z=1.-.22*S(0.,1.6,T);p*=z;p+=vec2(h1(vec2(floor(T*40.),1.))-.5,h1(vec2(floor(T*40.),2.))-.5)*.05*S(.3,1.5,T);vec3 c=clouds(p,T,f*.7+S(.6,1.5,T)*.6);
 vec2 ce=vec2(0.,.05);float r=length(p-ce),an=atan(p.y-ce.y,p.x-ce.x);c+=vec3(.3,.8,1.)*exp(-r*1.6)*S(.4,1.5,T)*1.1;
 for(int i=0;i<4;i++){float k=float(i),n=floor(T*8.+k*.25),q=fract(T*8.+k*.25);c+=strike(p,(h1(vec2(n,k+3.))-.5)*mix(3.2,.5,S(.4,1.3,T)),n*3.+k,(1.-q)*step(.25,h1(vec2(n,k)))*S(0.,.3,T));}
 c=wsea(c,p,-.6,T);vec4 m=was(p,vec2(-.05,-.02),1.75*(1.+.5*pow(S(.9,1.62,T),2.)));vec3 b=m.rgb/max(m.a,.01);float w=S(.45,1.15,T);float n=fbm(p*5.+vec2(0.,-T*3.));b=mix(b*.8,vec3(.55,.92,1.)+.6*vec3(S(.45,.7,n)),S(n*.8,n*.8+.2,w*1.15));c=mix(c,b,m.a);
 for(int i=0;i<3;i++){float k=float(i),q=fract(T*2.2+k/3.);c+=vec3(.6,.95,1.)*exp(-abs(r-(1.-q)*1.9)*14.)*q*S(.5,1.,T)*.9;}
 c+=pow(vn(vec2(an*8.,floor(T*24.))),4.)*vec3(.6,.95,1.)*S(.7,1.6,T)*exp(-r*1.)*1.8;return c*S(-.02,.12,T)+vec3(.85,.97,1.)*S(1.3,1.62,T)*1.7+vec3(.8,.95,1.)*exp(-a*10.)*step(hit,T)*.7;}
vec3 giant(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=mix(vec2(W*.36,-.05),vec2(.0,.22),tall);float hs=mix(2.35,1.5,tall)*(1.+.025*t);vec3 c=clouds(p,t,.4+fl(t,1.)*.5);
 vec2 so=hc+vec2(0.,.1*hs);vec2 d=p-so;float r=length(d),an=atan(d.y,d.x);c+=vec3(.5,.35,.95)*exp(-max(r-.6,0.)*1.4)*.7;float ry=vn(vec2(an*13.,t*2.))*.7+vn(vec2(an*37.,t*3.))*.45;c+=vec3(.4,.8,1.)*S(.5,1.,ry)*exp(-r*.45)*.8;
 for(int i=0;i<4;i++){float k=float(i),n=floor(t*4.5+k*.25),a=fract(t*4.5+k*.25);c+=strike(p,(h1(vec2(n,k+3.))-.5)*W*2.3,n*3.+k,pow(1.-a,1.4)*step(.2,h1(vec2(n,k))));}
 c=mix(c,vec3(.01,.01,.12),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(-.05,-.75,p.y),tall)*.8);
 vec2 cc=hc+vec2(0.,-1.1*exp(-t*5.));vec2 u=uvA(p,cc,hs);c+=vec3(.2,.65,1.)*cut(u,5.6).a*(.6+.35*fl(t,5.));vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.1+.5;float n=fbm(vec2(p.x*5.,p.y*4.-t*3.));b+=vec3(.5,.9,1.)*S(.55,.8,n)*.35;b+=vec3(.7,.97,1.)*max(0.,m.a-cut(u+vec2(0.,.012),2.4).a)*.7;c=mix(c,b,m.a);
 vec3 s=wsea(c,p,-.66+tall*.1,t);c=mix(c,s*vec3(.8,.95,1.1),.95);c+=strike(p,-W*.2+.6*sin(floor(t*7.)*9.),floor(t*7.),(1.-fract(t*7.))*.8);return c+vec3(.85,.97,1.)*exp(-t*5.);}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec3 c=clouds(p,t*2.,.5);vec2 hc=vec2(mix(W*.36,0.,tall),-.1+tall*.2);float hs=mix(2.7,1.7,tall)*(1.+.08*t);vec2 cc=hc+vec2(0.,-.5*exp(-t*9.));
 vec2 so=hc+vec2(0.,hs*.62);float g=S(.1,.8,t);for(int i=0;i<4;i++){float k=float(i),n=floor(t*13.+k*.25);c+=strike(p,(h1(vec2(n,k+3.))-.5)*W*2.3,n*3.+k,.8*step(.3,h1(vec2(n,k))));}vec2 u=uvA(p,cc,hs);c+=vec3(.2,.65,1.)*cut(u,5.6).a*.7;vec4 m=cut(u,0.);c=mix(c,m.rgb/max(m.a,.01),m.a);c+=vec3(.75,.95,1.)*exp(-length(p-so)*(3.6-2.8*g))*g*1.9;return vec4(c,S(0.,.12,t));}
// Raigo: a ball of thunder the size of an island comes out of the clouds
vec3 raigo(vec2 p,float t){float hit=.68,a=max(0.,t-hit),h=-.45;p+=vec2(h1(vec2(floor(t*40.),1.))-.5,h1(vec2(floor(t*40.),2.))-.5)*(.015+.08*exp(-a*3.)*step(hit,t));float dn=min(t/hit,1.);vec2 so=vec2(0.,mix(1.75,h+.35,pow(dn,1.5)));float sr=mix(.75,1.,dn);vec3 c=clouds(p,t,.35+.5*dn);c=wsea(c,p,h,t);c*=mix(vec3(.5,.65,1.),vec3(.8,.95,1.2),dn);
 float il=S(.0,.02,.5-abs(p.x-.1)-.5*max(0.,h-.02-p.y)-.12*vn(vec2(p.y*9.,1.)))*S(h+.13,h+.08,p.y-.1*vn(vec2(p.x*8.,2.)));c=mix(c,vec3(.04,.07,.12)+vec3(.1,.3,.5)*dn,il);
 vec2 q=p-so;float r=length(q);for(int i=0;i<3;i++){float k=float(i);float y=.12*k-.12;vec2 e=vec2(q.x,(q.y-sr*.2-y)*3.4);c+=vec3(.45,.6,1.)*exp(-abs(length(e)-sr*(1.35+.3*k))*10.)*.6;}
 c+=vec3(.2,.6,1.)*exp(-max(r-sr,0.)*2.6)*1.1;float b=S(sr,sr-.015,r);float z=sqrt(max(0.,1.-r*r/(sr*sr)));vec2 v=q/sr*(1.+.35*r*r/(sr*sr));float n=fbm(v*2.6+vec2(t*.7,-t*.4)),n2=fb3(v*7.-t);float ve=S(.07,.0,abs(n-.5))+S(.04,.0,abs(n2-.55))*.6;vec3 bc=mix(vec3(.05,.12,.6),vec3(.3,.75,1.),n+.25*z)+vec3(.7,.95,1.)*ve*.9;bc+=vec3(.4,.8,1.)*pow(1.-z,3.);c=mix(c,bc,b);
 for(int i=0;i<4;i++){float k=float(i),s=floor(t*15.+k*.25),an=h1(vec2(s,k))*6.28;vec2 e=mat2(cos(an),-sin(an),sin(an),cos(an))*q;c+=strike(e,0.,s+k,S(sr*1.5,sr*.9,e.y)*step(0.,e.y)*.7);}
 if(t>hit){float g=ez(a*2.);vec2 e=p-vec2(0.,h);c+=vec3(.7,.95,1.)*exp(-abs(length(e*vec2(1.,e.y<0.?2.6:1.2))-g*2.8)*7.)*(1.-g)*2.;c=mix(c,vec3(.9,.98,1.),S(g*1.6+.2,g*1.2,length(e*vec2(1.,.8)))*.9);}
 return c+S(.98,1.16,t)*1.8+exp(-t*9.);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<1.62?turn(p):giant(p,T-1.62);
#elif ACT==1
 c.rgb=giant(p,T-1.62);
#elif ACT==2
 c=pose(p,T);
#else
 c.rgb=raigo(p,T-.84);
#endif
 c.rgb*=1.-.18*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
const LAW = `
// rooftops, a huge moon and violet cloud
vec3 night(vec2 p,float t,float lit){float cl=fbm(vec2(p.x*.9+t*.07,p.y*1.7)),cd=fb3(vec2(p.x*.9+t*.07+.1,p.y*1.7+.17));vec3 c=mix(vec3(.16,.05,.3),vec3(.02,.01,.08),S(-.5,1.,p.y));c+=vec3(.42,.2,.75)*S(.0,.22,cl-cd+.03)*(.3+lit)*S(.3,.7,cl);return c;}
vec3 roofs(vec3 c,vec2 p,float t){for(int i=0;i<3;i++){float k=float(i),x=p.x*(1.5-.25*k)+k*4.3+t*.05*(k+1.),id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+2.));float top=-.36-.17*k+h*.24,y=top+.16-abs(f)*.36;float s=S(.006,-.006,p.y-y);vec3 m=mix(vec3(.2,.09,.36),vec3(.03,.012,.08),S(.0,-.5,p.y-top)+.18*k);m+=vec3(.6,.4,1.)*S(.02,.0,abs(p.y-y))*.5;vec2 w=abs(vec2(f,p.y-top+.1))-vec2(.07,.05);m=mix(m,vec3(1.,.75,.3),step(max(w.x,w.y),0.)*step(.55,h));c=mix(c,m,s);}return c;}
// a white feather from the pigeon
vec4 feathers(vec2 p,float t){vec4 o=vec4(0.);for(int i=0;i<3;i++){float z=float(i),sz=3.4-z*.8;vec2 g=vec2(p.x*sz+t*.5+.3*sin(p.y*2.+t+z*2.),p.y*sz+t*(.9+z*.3));vec2 id=floor(g);float h=h1(id+z*7.);vec2 f=fract(g)-.5;float a=h*6.3+t*(h-.5)*2.,cs=cos(a),sn=sin(a);f=mat2(cs,-sn,sn,cs)*f;f.y+=f.x*f.x*.8;float w=.085*sqrt(max(0.,1.-pow(f.x/.32,2.)))*(1.-.5*S(.0,.32,f.x));float m=S(.012,.0,abs(f.y)-w)*step(abs(f.x),.32)*step(.82,h1(id+z));vec3 fc=mix(vec3(.72,.66,.95),vec3(1.),S(-.06,.06,f.y));fc-=.16*S(.1,.0,abs(fract(f.x*16.+abs(f.y)*22.)-.5))+.2*S(.007,.0,abs(f.y));o=mix(o,vec4(fc,1.),m);}return o;}
// a hole punched through the glass by one finger
vec3 hole(vec3 c,vec2 p,vec2 q,float a){if(a<0.)return c;vec2 d=p-q;float r=length(d),an=atan(d.y,d.x),s=floor(q.x*31.+q.y*17.);float k=vn(vec2(an*3.2+s,s)),cr=S(.014,.0,abs(fract(an*1.43+k*.8+s)-.5)*r)*S(.2+.42*k,.0,r)*S(0.,.06,a);c+=vec3(.85,.75,1.)*cr*.9;c+=vec3(.8,.7,1.)*S(.012,.0,abs(r-.12-.05*k))*.4;c=mix(c,vec3(0.),S(.06,.05,r+.012*k));c+=vec3(1.)*S(.016,.0,abs(r-.058))*.9;return c+vec3(.9,.8,1.)*exp(-r*5.)*exp(-a*16.)*2.5;}
// sharp shards of light behind someone
vec3 shards(vec2 p,vec2 o,float t,vec3 a,vec3 b,vec3 hi){vec2 d=p-o;float r=length(d),an=atan(d.y,d.x);vec3 c=mix(b,a,S(2.4,.1,r));float n=vn(vec2(an*7.+floor(t*1.)*0.,3.)),m=step(.5,fract(an*3.5+n*1.7+t*.05)),k=step(.62,fract(an*8.+n*3.-t*.08));c=mix(c,c*1.55+hi*.12,m*S(.1,.9,r));c+=hi*k*S(.4,1.6,r)*.22;c+=hi*exp(-r*1.7)*.55;return c;}
vec3 who(vec3 c,vec2 u,vec3 rim,float glow){c*=1.-.5*cut(u+vec2(.03,-.02),4.6).a;c+=rim*cut(u,5.5).a*glow;vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.1+.52;b+=rim*max(0.,m.a-cut(u+vec2(-.012,-.004),2.3).a)*.9;return mix(c,b,m.a);}
// Six Powers: six blows in a ring, then everything at once from the middle
vec3 six(vec2 p,float t,vec3 A0,vec3 A1,vec3 H){float hit=.5,a=max(0.,t-hit);p+=vec2(h1(vec2(floor(t*40.),1.))-.5,h1(vec2(floor(t*40.),2.))-.5)*(.02+.1*exp(-a*4.)*step(hit,t));float r=length(p),an=atan(p.y,p.x);
 // the air itself bends where the shock passes
 float g=a*3.4;vec2 q=p+normalize(p+1e-4)*.22*exp(-pow((r-g)/.14,2.))*step(hit,t);float qr=length(q),qa=atan(q.y,q.x);float n=fbm(vec2(qa*2.5,qr*2.-t*5.)),ray=vn(vec2(qa*16.,2.))*.6+vn(vec2(qa*44.,floor(t*14.)))*.5;vec3 c=mix(A1,A0,S(.2,.95,ray+.3*n)*S(.15,1.5,qr));
 for(int i=0;i<6;i++){float k=float(i),s=t-.07*k,an2=1.57-k*1.0472;if(s<0.)continue;vec2 o=vec2(cos(an2),sin(an2))*vec2(.86,.7)*(1.-.0*s);vec2 d=p-o;float l=length(d),w=ez(s*5.);float ha=atan(d.y,d.x),star=.1+.2*pow(abs(cos(ha*4.+k)),9.);float f=1.-S(.18,.5,s);c=mix(c,vec3(1.),S(star*w,star*w*.6,l)*f);c+=H*S(.03,.0,abs(l-.38*w))*f*1.2+H*exp(-l*5.)*f*.8;c+=H*S(.018,.0,abs(dot(p,vec2(-sin(an2),cos(an2)))))*step(0.,dot(p,o))*S(.9,.2,r)*f*.7;}
 if(t>hit){for(int i=0;i<3;i++){float k=float(i),e=g*(1.-.22*k);c+=H*exp(-abs(r-e)*(22.-5.*k))*(1.-S(.0,.75,a))*1.6;}float st=.5+.75*pow(vn(vec2(an*9.,5.)),2.)+.5*pow(abs(cos(an*3.)),16.);float w=ez(a*4.);c=mix(c,H,S(st*w,st*w*.75,r)*.95);c=mix(c,vec3(1.),S(st*w*.75,st*w*.45,r));
  vec2 gd=vec2(an*5.,r*3.-a*6.);vec2 id=floor(gd),f=fract(gd)-.5;c=mix(c,vec3(.06,.02,.12),S(.02,-.02,max(abs(f.y)*1.1+f.x*(.5+h1(id+2.)),-f.x-.3*h1(id+5.))-.12)*step(.74,h1(id))*S(.5,.9,r)*.9);}
 return c+S(.98,1.16,t)*1.7+vec3(1.)*exp(-a*13.)*step(hit,t)*1.3;}
`
const LUCCI = LAW + `
vec3 before(vec2 p){float W=R.x/R.y;float z=1.-.14*S(0.,1.5,T);p*=z;vec3 c=night(p,T,.2);vec2 mo=vec2(.0,.3);float r=length(p-mo);c+=vec3(.6,.45,1.)*exp(-max(r-.62,0.)*2.6)*.5;c=mix(c,vec3(.95,.9,1.)*(.76+.3*fb3(p*4.)),S(.63,.62,r));c=roofs(c,p,T);
 float hs=2.5;vec2 hc=vec2(0.,-.62);vec2 u=uvA(p,hc,hs);vec4 m=cut(u,0.);float e=max(0.,m.a-cut(u+vec2(.012,-.006),2.4).a);vec3 b=m.rgb/max(m.a,.01);b=b*b*vec3(.2,.14,.36)*.35+vec3(.75,.6,1.)*e*.9;c=mix(c,b,m.a);
 vec2 ey=hc+vec2((.452-.5)*asp,.5-.207)*hs;float g=S(.55,.8,T);for(int i=0;i<2;i++){vec2 d=p-ey-vec2((float(i)-.5)*.088,0.);c+=vec3(.85,.5,1.)*(S(.013,.0,abs(d.y)*2.2+abs(d.x)*.45)*1.6+exp(-length(d*vec2(.6,1.6))*26.)*.8)*g;}
 vec4 f=feathers(p,T*.9);c=mix(c,f.rgb*.85,f.a);
 c=hole(c,p,vec2(-W*.48,.38),T-.82);c=hole(c,p,vec2(W*.52,.1),T-.97);c=hole(c,p,vec2(-W*.3,-.5),T-1.1);c=hole(c,p,vec2(W*.28,.62),T-1.21);c=hole(c,p,vec2(.02,-.1),T-1.36);
 return c*S(-.02,.2,T)+vec3(.95,.9,1.)*S(1.42,1.62,T)*1.5;}
vec3 after(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);float hs=mix(3.7,2.7,tall)*(1.+.02*t);vec2 hc=mix(vec2(W*.45,-.83),vec2(.02,-.28),tall);vec2 fc=hc+vec2(0.,.29*hs);vec3 c=shards(p,fc,t,vec3(.62,.2,.95),vec3(.07,.01,.17),vec3(.95,.75,1.));
 // two long kicks of wind
 for(int i=0;i<2;i++){float k=float(i);vec2 d=p-vec2(-W*.2+k*.5,.1-k*.7);float x=d.x*.94+d.y*.34,y=d.y*.94-d.x*.34+.22*x*x;float l=S(1.9,.2,abs(x))*S(0.,.35,t-.08*k);c=mix(c,vec3(1.,.95,1.),S(.035,.0,abs(y))*l*.85);c+=vec3(.75,.4,1.)*exp(-abs(y)*9.)*l*.55;}
 c=mix(c,vec3(.04,.0,.1),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(.05,-.75,p.y),tall)*.82);vec2 cc=hc+vec2(0.,-.8*exp(-t*8.)+.01*sin(t*2.));c=who(c,uvA(p,cc,hs),vec3(.85,.6,1.),.45);vec4 f=feathers(p*.8+3.,t+2.);c=mix(c,f.rgb,f.a*.95);return c+vec3(1.,.95,1.)*exp(-t*6.);}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);float hs=mix(4.7,3.4,tall)*(1.+.07*t);vec2 hc=vec2(mix(W*.36,0.,tall)-.05*t,mix(-1.2,-.7,tall));vec3 c=shards(p,hc+vec2(0.,.29*hs),t*4.,vec3(.55,.16,.9),vec3(.05,.0,.14),vec3(.95,.75,1.));c=who(c,uvA(p,hc+vec2(-.6*exp(-t*11.),0.),hs),vec3(.9,.65,1.),.5);float g=S(.35,.84,t);vec2 o2=vec2(mix(-W*.25,0.,tall),-.35);for(int i=0;i<2;i++){vec2 d=p-o2-vec2(0.,(float(i)-.5)*.34);c+=vec3(.9,.7,1.)*exp(-length(d)*(7.-5.*g))*g*1.5+vec3(1.)*S(.1*g,.0,length(d))*g;}return vec4(c,S(0.,.12,t));}
vec3 big(vec2 p,float t){return six(p,t,vec3(.6,.25,.95),vec3(.05,.0,.13),vec3(.88,.7,1.));}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<1.62?before(p):after(p,T-1.62);
#elif ACT==1
 c.rgb=after(p,T-1.62);
#elif ACT==2
 c=pose(p,T);
#else
 c.rgb=big(p,T-.84);
#endif
 c.rgb*=1.-.18*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
const LEOPARD = LAW + `
const float EA=.4918;vec4 was(vec2 p,vec2 c,float s){vec2 q=(p-c)/s;vec2 u=vec2(q.x/EA+.5,.5-q.y);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return textureLod(B,u,0.);}
// leopard rosettes
float ros(vec2 p){vec2 b=floor(p),f=p-b;float d=9.;vec2 w=vec2(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(h1(b+g+.3),h1(b+g+5.7))*.6+.2;vec2 e=g+o-f;float l=length(e);if(l<d){d=l;w=e;}}float a=atan(w.y,w.x);float th=d+.09*sin(a*3.+b.x)+.1*(vn(p*3.)-.5);return S(.4,.36,th)*S(.17,.22,th)*step(.16,fract(a*.48+.2));}
float claw(vec2 p,vec2 o,float a,float k){vec2 d=mat2(cos(a),-sin(a),sin(a),cos(a))*(p-o);float m=0.;for(int i=0;i<4;i++){float y=d.y-(float(i)-1.5)*.26-.07*d.x*d.x+.012*(vn(vec2(d.x*14.,float(i)))-.5);float l=1.-pow(abs(d.x)/1.75,2.);m=max(m,S(.055*l,.02*l,abs(y))*step(0.,l)*step(d.x,-1.8+3.7*k));}return m;}
vec3 before(vec2 p){float W=R.x/R.y,tall=step(W,.85),g=S(.3,1.35,T);p+=vec2(h1(vec2(floor(T*40.),1.))-.5,h1(vec2(floor(T*40.),2.))-.5)*.045*g;vec3 c=night(p,T,.3+g*.6);vec2 mo=vec2(0.,.3);float r=length(p-mo);c+=mix(vec3(.6,.45,1.),vec3(1.,.5,.1),g)*exp(-max(r-.62,0.)*2.2)*.7;c=mix(c,mix(vec3(.95,.9,1.),vec3(1.,.72,.25),g)*(.76+.3*fb3(p*4.)),S(.63,.62,r));c=roofs(c,p,T);
 // the shadow gets bigger first
 float gs=1.+1.1*ez((T-.35)*.8);vec4 sh=was(p+vec2(.0,.0),vec2(0.,-.55+.38*(gs-1.)),2.5*gs);c=mix(c,vec3(.015,.0,.04),sh.a*.62*S(.3,.6,T));
 float hs=2.5*(1.+.22*g);vec4 m=was(p,vec2(0.,-.62-.06*g),hs);vec3 b=m.rgb/max(m.a,.01);float sw=S(.0,.25,g*1.25-.1-(p.y+1.)*.42+.25*(fb3(p*4.)-.5));vec2 q=p*vec2(6.5,6.);vec3 fur=mix(vec3(.95,.62,.16),vec3(1.,.85,.5),vn(p*5.))*(.35+.9*dot(b,vec3(.33)));fur=mix(fur,vec3(.1,.04,.03),ros(q)*.95);b=mix(b*.75,fur,sw);b+=vec3(1.,.75,.3)*S(.12,.0,abs(sw-.5))*.5;c=mix(c,b,m.a);
 vec2 ey=vec2((.452-.5)*EA,.293)*hs+vec2(0.,-.62-.06*g);for(int i=0;i<2;i++){vec2 d=p-ey-vec2((float(i)-.5)*.1,0.);c+=vec3(1.,.8,.2)*(S(.016,.0,abs(d.y)*2.+abs(d.x)*.45)*1.8+exp(-length(d*vec2(.6,1.6))*20.))*g;}
 float k=claw(p,vec2(0.),-.75,S(1.22,1.42,T));c=mix(c,vec3(1.,.97,.88),k);float k2=claw(p,vec2(0.),.75,S(1.36,1.54,T));c=mix(c,vec3(1.,.97,.88),k2);return c*S(-.02,.12,T)+vec3(1.,.95,.85)*S(1.48,1.62,T)*1.6;}
vec3 den(vec2 p,vec2 o,float t,float W){vec3 c=shards(p,o,t,vec3(.98,.55,.1),vec3(.2,.03,.22),vec3(1.,.86,.5));float r=length(p-o);c=mix(c,c*.35,ros(p*2.1+vec2(t*.06,0.))*S(.5,1.3,r)*.7);float k=claw(p,vec2(-W*.28,.1),.8,1.);c=mix(c,vec3(.14,.02,.2),k*.85);c+=vec3(1.,.8,.4)*claw(p+vec2(.018,-.012),vec2(-W*.28,.1),.8,1.)*(1.-k)*.9;return c;}
vec3 after(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=mix(vec2(W*.42,-.1),vec2(.0,.16),tall);float hs=mix(2.5,1.7,tall)*(1.+.022*t);vec3 c=den(p,hc+vec2(.1,.1),t,W);c=mix(c,vec3(.09,.0,.12),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(-.1,-.8,p.y),tall)*.8);float z=1.+1.2*exp(-t*9.);c=who(c,uvA(p,hc,hs*z),vec3(1.,.8,.4),.45);
 vec2 g=vec2(p.x*4.-t*2.,p.y*4.-t*1.4);vec2 id=floor(g),e=fract(g)-.5-(vec2(h1(id),h1(id+4.))-.5)*.7;c+=vec3(1.,.75,.3)*S(.05,.0,length(e))*step(.78,h1(id+9.));return c+vec3(1.,.95,.85)*exp(-t*6.);}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=vec2(mix(W*.3,0.,tall),mix(-.22,.08,tall));float hs=mix(3.1,2.1,tall)*(1.+.12*t);vec3 c=den(p,hc,t*3.,W);c=who(c,uvA(p,hc+vec2(.0,-.6*exp(-t*11.)),hs),vec3(1.,.8,.4),.5);float g=S(.4,.84,t);vec2 o2=hc+vec2(-.1*hs,-.14*hs);c+=vec3(1.,.8,.4)*exp(-length(p-o2)*(5.-4.*g))*g*1.8;return vec4(c,S(0.,.12,t));}
vec3 big(vec2 p,float t){vec3 c=six(p,t,vec3(1.,.5,.1),vec3(.13,.01,.16),vec3(1.,.82,.45));float a=t-.5;if(a>0.){float f=1.-S(.28,.5,a);float k=claw(p*.8,vec2(0.),-.7,S(0.,.16,a)),e=claw(p*.8+vec2(.02,.02),vec2(0.),-.7,S(0.,.16,a));c=mix(c,vec3(1.,.95,.8),e*f);c=mix(c,vec3(.16,.02,.2),k*f);}return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 c.rgb=T<1.62?before(p):after(p,T-1.62);
#elif ACT==1
 c.rgb=after(p,T-1.62);
#elif ACT==2
 c=pose(p,T);
#else
 c.rgb=big(p,T-.84);
#endif
 c.rgb*=1.-.18*dot(p*.5,p*.5);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
const SCENES = { ...SCENES2, ...SCENES3, ...SCENES4, ...SCENES5, ...SCENES6, lucci1: LUCCI, leopard1: LEOPARD, mihawk1: MIHAWK, ace1: ACE, luffy2: LUFFY2, enel1: ENEL, amaru1: AMARU, ...SCENES7 }
let gl, cv, par, vs, cost = {}, P = {}, tex = {}, ready = {}
const img = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s })
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }
// four small programs for each character. Building one is heavy work for the whole computer, so only one is ever being built: see the line in load
const make = (k, n) => (P[k] ||= [])[n] ||= (() => { const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, (HEAD + SCENES[k]).replace('precision', `#define ACT ${n}\nprecision`)); gl.attachShader(p, vs); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, f } })()
function boot() { if (gl) return gl; cv = document.createElement('canvas'); cv.className = 'lg-cv'; gl = cv.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) return null
  par = gl.getExtension('KHR_parallel_shader_compile'); vs = sh(gl.VERTEX_SHADER, V)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  cv.addEventListener('webglcontextlost', () => { gl = null; ready = {}; tex = {}; P = {}; for (const k in built1) delete built1[k] }); return gl }
async function built(k) { for (let n = 0; n < 4; n++) { const x = make(k, n); if (x.U) continue; while (par && gl && !gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 40)); if (!gl) throw Error('context lost'); if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(x.f) || gl.getProgramInfoLog(x.p)); gl.useProgram(x.p); x.U = Object.fromEntries(['R', 'T', 'A', 'B', 'asp'].map(n => [n, gl.getUniformLocation(x.p, n)])); gl.uniform1i(x.U.A, 0); gl.uniform1i(x.U.B, 1); await new Promise(r => setTimeout(r, 16)) } }
function up(i, pre) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t }
Object.assign(WHO, Object.fromEntries(Object.entries(HXM.HX).map(([k, w]) => [k, { ...w, look: 'fire tint' }])))
export const has = k => k in WHO
// can = fully built, so it plays at once. halt = build nothing more while a fight is on
const built1 = {}; export const can = k => !!built1[k] && !!gl, halt = () => { line.length = 0 }
// warm everything up early so the first frame never stutters
// everyone waits in one line. first = go to the front of it, because they are about to walk on
const line = []; let busy = false
const turn = (k, first) => new Promise(r => { line[first ? 'unshift' : 'push']({ k, r }); if (!busy) next() })
const next = () => { const x = line.shift(); busy = !!x; x?.r() }
export const load = (k, first) => { if (first) { const i = line.findIndex(x => x.k === k); if (i > 0) line.unshift(...line.splice(i, 1)) } return ready[k] ||= turn(k, first).then(() => prepare(k)).then(() => { built1[k] = 1 }).catch(e => { console.warn('legend', e.message); delete ready[k]; throw e }).finally(next) }
const prepare = async k => { if (!boot()) throw Error('no webgl'); const [a, b] = await Promise.all([img(`cards/f_${k}.webp?v=6b248126`), img(WHO[k].hand ? `cards/${WHO[k].hand}.webp?v=6b248126` : WHO[k].was ? `cards/f_${WHO[k].was}.webp?v=6b248126` : `cards/f_${k}.webp?v=6b248126`)]); const ta = up(a, true); tex[k] = { a: ta, b: a.src === b.src ? ta : up(b, true), asp: a.width / a.height }; await built(k); cost[k] = [0, 0, 0, 0]; cv.width = 32; cv.height = 18; const q = time(k), at = [[0, 0, q.intro[0] * .5], [1, 0, q.intro[0] + .5], [2, 1, q.ult[0] * .5], [3, 1, q.ult[0] + .4]]; for (const [, m, t] of at) draw(k, m, t); const px = new Uint8Array(4), ms = (m, t) => { draw(k, m, t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const a = performance.now(); draw(k, m, t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a }; cv.width = 640; cv.height = 360; for (const [n, m, t] of at) cost[k][n] = ms(m, t) / 230400 }
// Supremes bring their own timing: they run about twice as long
const TIME = { intro: [2.3, 4.3], cue: [1.95, 2.25, 2.1], ult: [.84, 2], out: .62 }, time = k => WHO[k].time || TIME
const act = (k, m, t) => { const q = time(k); return m ? t < q.ult[0] ? 2 : 3 : t < q.intro[0] ? 0 : 1 }
function draw(k, m, t) { const x = tex[k], { p, U } = P[k][act(k, m, t)]; gl.useProgram(p); gl.viewport(0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, x.b); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.asp, x.asp); gl.drawArrays(gl.TRIANGLES, 0, 3) }
// plays one scene in a full screen box; cues are [time, class] switched on as it runs. Tap or any key skips.
function play(k, m, end, html, cues, speed) { return new Promise(done => { const o = document.createElement('button'); o.className = `lg ${WHO[k].look || ''}`; o.setAttribute('aria-label', 'Skip'); tint(o, k); o.innerHTML = html; o.prepend(cv); document.body.append(o); document.body.classList.add('lg-on'); o.style.setProperty('--sp', 1 / speed); const dpr = Math.min(devicePixelRatio || 1, 2), area = innerWidth * innerHeight, best = [0, 1, 2, 3].map(n => Math.max(.4, Math.min(dpr, 1600 / Math.max(innerWidth, innerHeight), Math.sqrt(9 / (cost[k][n] || 1e-9) / area)))); let drop = 1, q = 1, raf, slow = 0, last = 0, t0 = 0
  const size = t => { q = best[act(k, m, t)] * drop; const w = Math.round(innerWidth * q), h = Math.round(innerHeight * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } }, stop = full => { cancelAnimationFrame(raf); clearTimeout(safe); removeEventListener('keydown', key, true); document.body.classList.remove('lg-on'); done({ o, full }) }, key = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); stop(false) } }, safe = setTimeout(() => stop(false), end / speed * 1000 + 4000)
  const tick = now => { if (!gl) return stop(false); t0 ||= now; const dt = now - (last || now); last = now; if (dt > 30 && ++slow > 8 && drop === 1) drop = .75; const t = (now - t0) / 1000 * speed; if (t >= end) return stop(true); size(t); draw(k, m, t); cues.forEach(c => { if (!c.on && t >= c[0]) { c.on = 1; o.classList.add(c[1]) } }); raf = requestAnimationFrame(tick) }
  o.onclick = e => { e.stopPropagation(); stop(false) }; addEventListener('keydown', key, true); size(0); raf = requestAnimationFrame(tick) }) }
const soon = (k, ms = 3500) => Promise.race([load(k, true), new Promise((_, x) => setTimeout(() => x(Error('not ready')), ms))])
// lettering colours for the ones that bring their own
const tint = (o, k) => WHO[k].tone?.forEach((c, i) => o.style.setProperty('--t' + i, c)); export const fit = k => Math.min(1, 4.4 / WHO[k].name.length)
const halves = t => `<i>${t}</i><i aria-hidden="true">${t}</i>`
// to = where the card should land on screen { x, y, w } (centre x, top y), or nothing to just fade out
export async function intro(k, to, speed = 1) { SND.sfx('intro'); SND.duck(4.5 / speed); await soon(k); const w = WHO[k], { o, full } = await play(k, 0, time(k).intro[1], `<div class="lg-t" style="--fit:${fit(k)}"><em>${w.first}</em><strong>${halves(w.name)}</strong><p>${w.line}</p><span>${w.tag}</span></div><b class="lg-don" aria-hidden="true">ドン!!</b>`, [[time(k).cue[0], 'nm'], [time(k).cue[1], 'ep'], [time(k).cue[2], 'don']], speed)
  if (full && to) { const c = new Image(); c.src = `cards/${k}.webp?v=6b248126`; c.className = 'lg-c'; c.alt = ''; await c.decode().catch(() => { }); document.body.append(c); const z = Math.min(innerHeight * .82 / 1.42, innerWidth * .8), x = innerWidth / 2 - z / 2, y = innerHeight * .08; c.style.width = z + 'px'; o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 / speed, fill: 'forwards', easing: 'ease-in' })
    await c.animate([{ transform: `translate(${x}px,${y}px) scale(1.25) rotate(-5deg)`, opacity: 0, filter: 'brightness(3)' }, { transform: `translate(${x}px,${y}px) scale(1) rotate(0)`, opacity: 1, filter: 'brightness(1.1)', offset: .42 }, { transform: `translate(${to.x - z / 2}px,${to.y + to.w * .71 - z * .71}px) scale(${to.w / z})`, opacity: 1, filter: 'brightness(1)' }], { duration: 720 / speed, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.catch(() => { }); c.remove() }
  else await o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: full ? 300 : 120, fill: 'forwards' }).finished.catch(() => { }); o.remove() }
export async function ult(k, speed = 1) { SND.sfx('ult'); SND.duck(3 / speed); await soon(k); const w = WHO[k], { o, full } = await play(k, 1, time(k).ult[1], `<div class="lg-u"><em>${w.ult[0]}</em><strong>${halves(w.ult[1])}</strong></div>`, [[.08, 'nm'], [time(k).out, 'off']], speed); o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: full ? 160 : 80, fill: 'forwards' }).finished.then(() => o.remove(), () => o.remove()) }
// cuts the fight itself in two along a line through (x, y), then lets it snap back together
export function slice(world, x, y, speed = 1) { const W = innerWidth, H = innerHeight, b = world.getBoundingClientRect(), a = -.48, dx = Math.cos(a), dy = Math.sin(a), L = W + H, nx = -dy, ny = dx, pt = (u, v) => `${x - b.left + dx * u + nx * v}px ${y - b.top + dy * u + ny * v}px`, ms = 900 / speed
  for (const s of [-1, 1]) { const c = world.cloneNode(true); c.removeAttribute('id'); c.classList.add('lg-half'); c.setAttribute('aria-hidden', 'true'); c.style.clipPath = `polygon(${pt(-L, 0)},${pt(L, 0)},${pt(L, s * L)},${pt(-L, s * L)})`; world.after(c); const m = H * .035, t = `translate(${nx * s * m + dx * s * m * 1.4}px,${ny * s * m + dy * s * m * 1.4}px)`; c.animate([{ transform: 'none' }, { transform: t, offset: .12, easing: 'ease-out' }, { transform: t, offset: .62, easing: 'cubic-bezier(.7,0,1,.5)' }, { transform: 'none' }], { duration: ms }).onfinish = () => c.remove() }
  world.style.visibility = 'hidden'; setTimeout(() => { world.style.visibility = '' }, ms - 30)
  const l = document.createElement('div'); l.className = 'lg-line'; l.style.cssText = `left:${x}px;top:${y}px;width:${L * 2}px;margin-left:${-L}px;transform:rotate(${a}rad)`; document.body.append(l); l.animate([{ clipPath: 'inset(-40px 100% -40px 0)', opacity: 1 }, { clipPath: 'inset(-40px 0 -40px 0)', opacity: 1, offset: .14 }, { clipPath: 'inset(-40px 0 -40px 0)', opacity: 1, offset: .6 }, { clipPath: 'inset(-40px 0 -40px 0)', opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => l.remove(); return new Promise(r => setTimeout(r, ms * .8)) }
// the fight shakes and catches fire around (x, y)
function scorch(world, x, y, speed, look = '', k) { const ms = 900 / speed, o = document.createElement('div'); o.className = 'lg-burst ' + look; if (k) tint(o, k); o.style.cssText = `left:${x}px;top:${y}px`; o.innerHTML = '<i></i><i></i><i></i>'; document.body.append(o); [...o.children].forEach((e, n) => e.animate([{ transform: 'scale(.05)', opacity: 1 }, { transform: `scale(${[1, .72, 1.5][n]})`, opacity: n === 2 ? .7 : 1, offset: .35 }, { transform: `scale(${[1.25, .9, 2.1][n]})`, opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' })); world.animate([0, 1, 2, 3, 4, 5, 6, 7].map(n => ({ transform: `translate(${(n % 2 ? 1 : -1) * 16 * (1 - n / 7)}px,${(n % 3 - 1) * 11 * (1 - n / 7)}px)`, filter: `brightness(${1 + 1.3 * (1 - n / 7) ** 2}) sepia(${/tint/.test(look) ? 0 : .8 * (1 - n / 7)})${/volt/.test(look) ? ' hue-rotate(165deg)' : ''} saturate(${1 + (1 - n / 7)})` })), { duration: ms * .8 }); setTimeout(() => o.remove(), ms); return new Promise(r => setTimeout(r, ms * .8)) }
// how an Ultimate lands back in the fight
export const land = (k, ...a) => WHO[k].look ? scorch(...a, WHO[k].look, k) : slice(...a)
// for checking one frozen moment while designing: freeze('mihawk1', 0, 2.4)
export async function freeze(k, m, t) { await load(k); cv.width = innerWidth; cv.height = innerHeight; cv.style.cssText = 'position:fixed;inset:0;z-index:95'; document.body.append(cv); draw(k, m, t) }
