// Every recording in the game, made from scratch while the city loads. Each entry returns mono samples at SR.
export const SR=32000;
const {sin,cos,exp,PI,min,max,abs,floor,tanh,random}=Math,R=(a=1,b)=>b===undefined?random()*a:a+random()*(b-a),N=s=>floor(s*SR),W=()=>random()*2-1;
const mk=s=>new Float32Array(N(s));
// two-pole filter whose cutoff can move while it runs. m: 0 low, 1 band, 2 high
const svf=(m,q=.7)=>{let a=0,b=0;return(x,f)=>{const g=Math.tan(PI*min(f,SR*.45)/SR),k=1/q,h=(x-(g+k)*a-b)/(1+g*(g+k)),v=g*h+a,l=g*v+b;a=g*h+v;b=g*v+l;return m==0?l:m==1?v*k:h}};
const norm=(d,p=.95)=>{let m=0;for(const v of d)m=max(m,abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=p/m;return d};
const add=(d,at,s,f)=>{const o=N(at),n=min(N(s),d.length-o);for(let i=0;i<n;i++)d[o+i]+=f(i/SR,i)};
const fade=(d,s=.02)=>{const n=N(s);for(let i=0;i<n;i++)d[d.length-1-i]*=i/n;return d};
// pieces hitting the ground: short dull or sharp knocks, thinning out with time
const bits=(d,a,b,n,v,lo,hi,len=.05)=>{for(let k=0;k<n;k++){const u=random(),t=a+(b-a)*u**1.7,f=R(lo,hi),l=R(.4,1.6)*len,g=v*R(.2,1)**2*(1-u*.8),B=svf(1,R(2,7));add(d,t,l*3,(q,i)=>B(W()*(q<.004?3:1),f)*g*exp(-q/l*2))}};
// a loop: made a little too long, and the tail blended back over the start
const seam=(s,fn,x=.35)=>{const e=mk(s+x);fn(e);const n=N(s),m=N(x),d=e.slice(0,n);for(let i=0;i<m;i++){const u=i/m;d[i]=e[i]*Math.sqrt(u)+e[n+i]*Math.sqrt(1-u)}return d};
// slow uneven swell, so nothing sounds like a machine-made envelope
const swell=(r,lo,hi)=>{let v=R(lo,hi),t=R(lo,hi),n=0;return()=>{if(--n<0){n=N(R(.5,1.5)/r);t=R(lo,hi)}v+=(t-v)*r*4/SR;return v}};

function blast(s,{lp=2600,sub=62,drive=2.6,deb=40,crack=1}){const d=mk(s),A=svf(0,.8),B=svf(0,.6),C=svf(2);let ph=0;const w=swell(14,.55,1);
 for(let i=0;i<d.length;i++){const t=i/SR,x=W(),e=min(1,t/.002)*exp(-t*4.2/s),f=70+lp*exp(-t*9/s);ph+=(24+sub*exp(-t*7))/SR;
  d[i]=tanh(drive*(A(x,f)*e*1.7*w()+B(x,130)*2.6*exp(-t*2.8/s)*min(1,t/.03)*w()+sin(ph*2*PI)*1.1*exp(-t*3.6/s)*min(1,t/.004)))*.7+C(x,1800)*crack*exp(-t/.018)*.8}
 bits(d,.12,s*.9,deb,.8,300,2600);return fade(norm(d),.1)}
// a building coming down: no single bang, floor after floor landing on the next inside one long roar
function fall(s){const d=mk(s),A=svf(0,.7),B=svf(1,.6);let b=0;const w=swell(9,.3,1),w2=swell(5,.2,1);for(let i=0;i<d.length;i++){const t=i/SR,u=t/s,e=min(1,t/.35)*(1-u)**1.4,x=W();b+=(x-b)*.02;d[i]=(A(x,150+240*(1-u))*2.4*w()+b*5*w2()+B(x,900-500*u)*.28*w())*e}
 for(let t=.05,k=0;t<s*.8;k++){const v=(1-t/s)*R(.5,1),f=R(38,62),l=R(.16,.34),F=svf(0,.9);add(d,t,.8,q=>(sin(2*PI*(f*q+22*(1-exp(-q*16))/16))*1.5+F(W(),420*exp(-q*6)+90)*2.2)*v*exp(-q/l)*min(1,q/.003));t+=R(.07,.24)*(1+t*.25)}
 bits(d,.2,s*.95,150,.55,180,1700,.06);for(let i=0;i<d.length;i++)d[i]=tanh(d[i]*1.5);return fade(norm(d),.3)}
// hands meeting faster than sound: a pressure step, the crack of it, a shove of low air, then the street answering
function clap(s){const d=mk(s),H=svf(2),M=svf(1,.7),L=svf(0,.8);let ph=0;for(let i=0;i<d.length;i++){const t=i/SR,x=W();ph+=(27+95*exp(-t*17))/SR;
   d[i]=(t<.007?(1-2*t/.007)*1.5:0)+H(x,2300)*1.5*exp(-t/.011)+M(x,900*exp(-t*9)+240)*1.7*exp(-t/.06)+tanh(3*sin(ph*2*PI)*exp(-t/.26))*.95+L(x,190*exp(-t*1.4)+50)*3*min(1,t/.02)*exp(-t/.5)}
 const dry=d.slice();for(const[a,g,f]of[[.083,.4,1900],[.147,.34,1250],[.231,.27,850],[.36,.22,600],[.55,.17,420],[.83,.12,300],[1.2,.08,210]]){const F=svf(0),o=N(a*R(.9,1.1));for(let i=o;i<d.length;i++)d[i]+=F(dry[i-o],f)*g}
 for(let i=0;i<d.length;i++)d[i]=tanh(d[i]*1.3);return fade(norm(d),.3)}
// a boom off the wing: two steps close together
function sonic(s){const d=mk(s),L=svf(0,.7),M=svf(0,.7);for(const[a,g]of[[0,1],[.105,.85]]){const H=svf(2),K=svf(0,.8);let ph=0;add(d,a,.7,t=>{ph+=(30+80*exp(-t*20))/SR;return((t<.012?1.3*(1-2*t/.012):0)+H(W(),900)*.8*exp(-t/.012)+K(W(),700*exp(-t*14)+110)*1.5*exp(-t/.07)+sin(ph*2*PI)*1.1*exp(-t/.16))*g})}
 const w=swell(7,.3,1);for(let i=0;i<d.length;i++){const t=i/SR;d[i]=tanh((d[i]+(L(W(),120)*2.4+M(W(),420)*.3)*w()*min(1,t/.12)*exp(-t/(s*.3)))*1.4)}return fade(norm(d),.25)}
// a shot: the pressure step out of the barrel, the gas behind it, the thump in the chest, the ground right after, then every wall in the street in turn, each duller than the last
// T how long the pressure step lasts, th the thump and its pitch f, br how sharp it is, wet how much of the street answers, act the slide or bolt going back
const WALL=[[.031,.30,3400],[.058,.24,2600],[.094,.21,2000],[.142,.17,1500],[.213,.13,1100],[.317,.10,800],[.46,.07,600],[.67,.045,420]];
function gun(s,{T=.0007,th=1,f=150,br=1,wet=1,act=.05,gas=.011}){const d=mk(s),H=svf(2),M=svf(1,.6),L=svf(0,.7);let ph=0;const n0=min(d.length,N(.3));
 for(let i=0;i<n0;i++){const t=i/SR,x=W();ph+=(f*.42+f*1.5*exp(-t*55))/SR;const u=t/T;d[i]=tanh(2.6*((1-u)*exp(-u)*1.5+H(x,2600)*br*1.1*exp(-t/.0028)+M(x,1900*exp(-t*45)+520)*1.5*exp(-t/gas)+L(x,900*exp(-t*25)+160)*1.3*exp(-t/(gas*2.6))+sin(ph*2*PI)*th*min(1,t/.0012)*exp(-t/.05)))}
 const dry=d.slice(0,n0),put=(a,g,lp)=>{const F=svf(0,.6),o=N(a);for(let i=0;i<n0&&o+i<d.length;i++)d[o+i]+=F(dry[i],lp)*g};put(.0031,.42,5200);for(const[a,g,lp]of WALL)if(a<s*.8)for(let k=0;k<3;k++)put(a*R(.88,1.14)+k*R(.003,.009),g*wet*R(.35,.75),lp*R(.8,1.2));
 const Q=svf(0,.6),w=swell(16,.5,1);for(let i=0;i<d.length;i++){const t=i/SR;d[i]+=Q(W(),1500*exp(-t*5)+190)*.17*wet*w()*min(1,t/.03)*exp(-t/(s*.27))}
 if(act)for(const[a,g]of[[.043,1],[.071,.7]]){const B=svf(1,3),c=R(2700,3900);add(d,a,.03,t=>B(W(),c)*g*act*exp(-t/.004))}return fade(norm(d),.05)}
// a bullet going past: its own small crack, and the air closing behind it
const zip=()=>{const s=.26,d=mk(s),H=svf(2),B=svf(1,2.6),f0=R(4200,5600);for(let i=0;i<d.length;i++){const t=i/SR,x=W(),u=t/.00028;d[i]=(1-u)*exp(-u)*1.1+H(x,3800)*.9*exp(-t/.0022)+B(x,f0*exp(-t*9)+900)*.75*min(1,t/.004)*exp(-t/.05)}return fade(norm(d))};
const tankGun=(o,g)=>{const d=blast(1.9,o),b=gun(1.5,g);for(let i=0;i<b.length;i++)d[i]=tanh(d[i]*.8+b[i]*.95);return norm(d)};
function metal(s,n,lo,hi){const d=mk(s);for(let k=0;k<n;k++){const t=k?R(.02,s*.45)*R(.3,1):0,g=k?R(.15,.6):1,C=svf(0,.8),K=svf(1,1.2);add(d,t,.3,q=>(C(W(),700*exp(-q*14)+120)*1.9+K(W(),2100)*.8)*g*exp(-q/.05));const m=k?4:9;for(let j=0;j<m;j++){const f=R(lo,hi)*(1+j*.61),l=R(.03,.2)*(k?.6:1),p=R(6),wb=R(3,12);add(d,t,l*6,q=>sin(2*PI*f*q+p+sin(q*wb*6)*.6)*g*.16*exp(-q/l))}}bits(d,.05,s*.9,26,.5,2500,7000,.02);for(let i=0;i<d.length;i++)d[i]=tanh(d[i]*1.4);return fade(norm(d))}
function glass(s,n){const d=mk(s),H=svf(2);add(d,0,.2,t=>H(W(),3200)*.9*exp(-t/.022));for(let k=0;k<n;k++){const u=random(),t=.01+s*.8*u**1.8,g=R(.1,.5)*(1-u*.7);for(let j=0;j<3;j++){const f=R(2300,9200),l=R(.012,.07),p=R(6);add(d,t,l*5,q=>sin(2*PI*f*q+p)*g*exp(-q/l)*.6)}}return fade(norm(d))}
function thud(s,f,lp){const d=mk(s),L=svf(0,.8);let ph=0;for(let i=0;i<d.length;i++){const t=i/SR;ph+=(f+f*1.6*exp(-t*30))/SR;d[i]=tanh(1.8*(sin(ph*2*PI)*exp(-t*7/s)+L(W(),lp*exp(-t*18/s)+90)*1.5*exp(-t*9/s)))}bits(d,.03,s*.8,10,.25,300,1400,.03);return fade(norm(d))}
const step=()=>{const d=mk(.24),L=svf(0,.9),B=svf(1,1.2),C=svf(1,.9),h=R(1300,1900),g=R(.045,.07),f=R(74,92);add(d,0,.2,t=>L(W(),480)*2*exp(-t/.024)+B(W(),h)*.75*exp(-t/.010)+sin(2*PI*f*t)*.8*exp(-t/.035));add(d,g,.15,t=>(C(W(),h*.8)*.6*exp(-t/.022)+L(W(),350)*.5*exp(-t/.03))*min(1,t/.003));return fade(norm(d))};
// shared rolling low end: ground shaking, burning, distant destruction
const rumble=()=>seam(5,d=>{const A=svf(0,.7),B=svf(1,.7);const w=swell(4,.4,1),v=swell(9,.2,1);let b=0;for(let i=0;i<d.length;i++){const x=W();b+=(x-b)*.014;d[i]=A(x,95)*2.6*w()+b*4*v()+B(x,340)*.22*v()}for(let t=0;t<5.2;t+=R(.08,.3)){const f=R(34,55),g=R(.2,.8);add(d,t,.5,q=>sin(2*PI*f*q)*g*min(1,q/.01)*exp(-q/.14))}bits(d,0,5.2,170,.4,200,1500);norm(d)},.4);
const fire=()=>seam(4,d=>{const A=svf(1,.5);const w=swell(3,.4,1);for(let i=0;i<d.length;i++)d[i]=A(W(),380)*.5*w();for(let k=0;k<150;k++){const g=R()**3,f=R(900,5200),B=svf(1,2);add(d,R(4.2),.03,q=>B(W(),f)*g*1.6*exp(-q/.004))}norm(d)});
// 258 turns a minute on four blades is just over 17 slaps a second; the loop holds exactly 17
const rotor=(heavy=1)=>{const s=1,n=17,d=mk(s),L=d.length;const put=(at,len,f)=>{const o=N(at),m=N(len);for(let i=0;i<m;i++)d[(o+i)%L]+=f(i/SR)};for(let k=0;k<n;k++){const A=svf(0,.9),B=svf(1,1),g=k%4==0?1:.86;put(k/n,.11,t=>(A(W(),260*heavy+500*exp(-t*50))*2.3+B(W(),1100)*.4)*g*min(1,t/.006)*exp(-t/.02)+sin(2*PI*(54/heavy)*t)*g*heavy*min(1,t/.004)*exp(-t/.022))}
 const H=svf(1,.8);for(let i=0;i<L;i++){const t=i/SR;d[i]+=(sin(2*PI*1710*t)*.03+sin(2*PI*2380*t+sin(2*PI*3*t))*.025)/heavy+H(W(),700)*.12*(.7+.3*cos(2*PI*n*t))}return norm(d)};
const jet=()=>seam(4,d=>{const A=svf(0,.6),B=svf(1,.6),C=svf(0,.7);const w=swell(18,.45,1),v=swell(5,.6,1);for(let i=0;i<d.length;i++){const x=W(),t=i/SR;let y=A(x,520)*1.9*v()+B(x,1900)*.5*w()+C(x,120)*2;y+=sin(2*PI*2750*t+sin(2*PI*1.5*t)*2)*.03;d[i]=tanh(y*1.8*(.7+.5*w()))}norm(d)},.5);
const liner=()=>seam(4,d=>{const A=svf(0,.7),B=svf(1,.8);const v=swell(2,.6,1);for(let i=0;i<d.length;i++){const x=W(),t=i/SR;d[i]=A(x,300)*2*v()+B(x,850)*.35+sin(2*PI*118*t)*.12+sin(2*PI*236.5*t)*.06+sin(2*PI*1460*t)*.012}norm(d)},.5);
// an engine: one soft knock per cylinder, never quite even
const motor=(s,hz,lp,rough,hiss,extra)=>seam(s,d=>{const L=svf(0,1.1);let k=0;for(let t=0;t<d.length/SR-.05;k++){const g=R(1-rough,1)*(k%4==0?1.15:1),o=N(t),m=N(min(.09,2.2/hz));for(let i=0;i<m&&o+i<d.length;i++){const q=i/m;d[o+i]+=(1-q)**2*sin(q*PI*2.2)*g}t+=1/hz*R(1-rough*.08,1+rough*.08)}const H=svf(1,.6);for(let i=0;i<d.length;i++)d[i]=L(d[i],lp)+H(W(),1100)*hiss;extra&&extra(d);norm(d)},.2);
const tank=()=>motor(3,46,380,.5,.1,d=>{for(let t=0;t<3.1;t+=.105){const f=R(900,1500),K=svf(1,5),g=R(.3,1);add(d,t,.05,q=>K(W(),f)*g*1.1*exp(-q/.012))}for(let k=0;k<4;k++){const f=R(1500,2300),t=R(2.7);add(d,t,.22,q=>sin(2*PI*f*(1+q*.3)*q)*.07*sin(PI*q/.22))}});
const car=()=>motor(2,58,300,.2,.12),hum=()=>motor(2,42,420,.45,.12);
const ship=()=>motor(4,11,150,.3,0,d=>{const A=svf(1,.5);const w=swell(1.5,.3,1);for(let i=0;i<d.length;i++){const t=i/SR;d[i]=d[i]*1.2+sin(2*PI*44*t)*.12+A(W(),600)*.4*w()}});
const beam=()=>seam(2,d=>{const B=svf(1,.7),C=svf(2),A=svf(0,.8);const w=swell(60,.3,1);let p=0,q=0,r=0;for(let i=0;i<d.length;i++){p+=83/SR;q+=83.7/SR;r+=165.4/SR;const s=((p%1)+(q%1)+(r%1)*.7)-1.35,x=W();d[i]=tanh((A(s,900)*1.1+B(x,1700)*.9*w()+C(x,4200)*.22*w())*1.7)}for(let k=0;k<70;k++){const g=R(.2,.9),K=svf(1,1.5),f=R(1500,5000);add(d,R(2.1),.03,t=>K(W(),f)*g*exp(-t/.005))}norm(d)});
const wind=()=>seam(5,d=>{const A=svf(1,.55),B=svf(0,.7),C=svf(1,1.4);const w=swell(5,.45,1),v=swell(11,.3,1);for(let i=0;i<d.length;i++){const x=W();d[i]=A(x,430+260*w())*1.1*v()+B(x,130)*2*w()+C(x,1500)*.22*v()}norm(d)},.5);
const town=()=>seam(6,d=>{const A=svf(0,.7),B=svf(1,.6);const w=swell(.8,.5,1);for(let i=0;i<d.length;i++){const x=W();d[i]=A(x,210)*1.8*w()+B(x,620)*.3}for(let k=0;k<5;k++){const f=R(310,440),l=R(.15,.6),t=R(5);add(d,t,l,q=>(sin(2*PI*f*q)+sin(2*PI*f*1.26*q))*.035*min(1,q/.02,(l-q)/.03))}norm(d)});
const sea=()=>seam(8,d=>{const A=svf(1,.45),B=svf(0,.6);for(let i=0;i<d.length;i++){const t=i/SR,x=W(),u=(sin(2*PI*t/4)*.5+.5)**2*.75+.2;d[i]=A(x,500+700*u)*u+B(x,160)*.6}norm(d)},.5);
const horn=(f=392)=>{const d=mk(.5);add(d,0,.5,t=>{const e=min(1,t/.012,(.5-t)/.05);return tanh((sin(2*PI*f*t)+sin(2*PI*f*1.26*t)+.5*sin(2*PI*f*2*t)+.4*sin(2*PI*f*3*t))*1.6)*e});const L=svf(0);for(let i=0;i<d.length;i++)d[i]=L(d[i],2400);return norm(d)};
const rocket=()=>{const s=1.3,d=mk(s),A=svf(1,.6),C=svf(2);for(let i=0;i<d.length;i++){const t=i/SR,x=W();d[i]=tanh(2*(A(x,2600*exp(-t*3)+300)*min(1,t/.02)*exp(-t/.4)+C(x,2500)*.6*exp(-t/.03)))}return fade(norm(d))};
// steel under too much load
const groan=()=>{const s=R(.8,1.3),d=mk(s),f=R(105,170),M=[1,2.76,5.4,8.93,13.3].map((k,i)=>[f*k*R(.97,1.03),R(.05,.11)/(1+i*.5),[.55,.8,1,.7,.4][i]]);let t=.01,n=0;while(t<s*.72){const u=t/s,g=R(.25,1)*sin(PI*min(1,u*3+.15)/2)*(1-u)**.7;for(const[h,l,a]of M){const p=R(6);add(d,t,l*5,q=>sin(2*PI*h*q+p)*a*g*exp(-q/l))}const B=svf(1,2.5),c=R(1400,3600);add(d,t,.02,q=>B(W(),c)*g*1.1*exp(-q/.004));t+=R()<.13?R(.09,.2):R(.012,.034)*(1+.7*u)}for(let i=0;i<d.length;i++)d[i]=tanh(d[i]*.9);return fade(norm(d),.12)};

// the scene: a voice from the crowd, a heart, a strand letting go, and the last of them
// "Boo!": lips shut and humming, a soft pop, then one long round vowel that sags in pitch as the breath runs out
const heckle=()=>{const s=1.15,d=mk(s),key=[[0,170,240,650,2100],[.07,215,300,720,2150],[.16,262,370,860,2250],[.55,248,360,820,2200],[1,176,330,760,2150],[1.2,150,320,740,2100]],vc=[1,1.012,.79].map(k=>({k,p:R(0,1),F:[svf(1,8),svf(1,9),svf(1,8)]})),B=svf(1,1);
 for(let i=0;i<d.length;i++){const t=i/SR;let k=0;while(k<key.length-2&&t>key[k+1][0])k++;const a=key[k],b=key[k+1],u=min(1,max(0,(t-a[0])/(b[0]-a[0]))),v=j=>a[j]+(b[j]-a[j])*u,on=t<.07?.22*min(1,t/.02):min(1,.22+(t-.07)/.035)*min(1,(1.08-t)/.22);if(on<=0)continue;let y=0;
  vc.forEach((q,n)=>{const f0=v(1)*q.k*(1+.013*sin(t*34+n*2)+.01*W());q.p+=f0/SR;const g=q.p%1,src=(g<.5?sin(g/.5*PI/2)**2:-.9*((1-g)/.5)**3)+W()*.05;y+=(q.F[0](src,v(2))*1.7+q.F[1](src,v(3))*1.0+q.F[2](src,v(4))*.22+src*.05)*[1,.45,.35][n]});
  d[i]=tanh((y*on+B(W(),500)*.7*(t>.066?exp(-(t-.066)/.012):0))*1.7)}return fade(norm(d))};
// a crowd catching its breath: two dozen people, each a sharp breath in with a little voice in it, none quite together
const gasp=()=>{const s=1.25,d=mk(s);for(let k=0;k<24;k++){const w=k%5>1,f=w?R(230,330):R(125,185),g=R(.35,1)*(w?1:.8),l=R(.28,.5),v=w?1.16:1,b=R(.25,.9),A=svf(1,6),B=svf(1,7),C=svf(1,5),H=svf(1,1.3),q0=R(5,9);let p=R();add(d,.02+R()**1.5*.17,l+.2,t=>{const e=min(1,t/.045)*(t<l?1:exp(-(t-l)/.045)),u=min(1,t/l),n=W();p+=f*(1+.32*u*u+.01*sin(t*q0*6))/SR;const y=p%1,src=(y<.4?sin(y/.4*PI/2)**2:-.7*((1-y)/.6)**2)*b*(1-.45*u)+n*.5;return(A(src,(640+190*u)*v)*1.3+B(src,(1180+120*u)*v)*.95+C(src,2650*v)*.45+H(n,2300+1500*u)*.42)*e*g*.2})}return fade(norm(d),.08)};
const heart=()=>{const d=mk(.6);for(const[a,g]of[[0,1],[.19,.7]]){const L=svf(0);add(d,a,.3,t=>(sin(2*PI*(46*t+6*(1-exp(-t*30))/3))*exp(-t/.055)*1.3+L(W(),160)*exp(-t/.02)*1.2)*g*min(1,t/.004))}return fade(norm(d))};
// a plucked string: a burst of noise going round a short loop
const pluck=(d,at,f,g,l)=>{const n=floor(SR/f),b=Float32Array.from({length:n},W);let k=0,q=0;add(d,at,l,t=>{const y=b[k];b[k]=q=(y+b[(k+1)%n])*.4965;k=(k+1)%n;return y*g*min(1,(l-t)/.05)})};
const twang=()=>{const d=mk(.7);pluck(d,0,R(170,260),.9,.65);const H=svf(2);add(d,0,.05,t=>H(W(),2600)*exp(-t/.006)*1.2);return fade(norm(d))};
const snap=()=>{const d=mk(2.4),H=svf(2),M=svf(1,.8),L=svf(0,.8);let p=0;pluck(d,0,92,.8,1.6);pluck(d,.004,61,.7,2.2);for(let i=0;i<d.length;i++){const t=i/SR,x=W();p+=(30+120*exp(-t*22))/SR;d[i]+=H(x,2000)*1.7*exp(-t/.01)+M(x,1500*exp(-t*20)+300)*1.7*exp(-t/.045)+sin(p*2*PI)*1.25*exp(-t/.33)+L(x,120)*1.3*exp(-t/.4)+sin(2*PI*3150*t)*.05*min(1,t/.2)*exp(-t/.7)}for(let i=0;i<d.length;i++)d[i]=tanh(d[i]*1.5);return fade(norm(d),.2)};

// the tracking room: a sweep finding something, and the alarm. And the tube: air rising through thick water
const ping=()=>{const d=mk(1.6);for(const[a,g]of[[0,1],[.34,.32],[.68,.12]])add(d,a,.9,t=>(sin(2*PI*1180*t)+.35*sin(2*PI*2360*t))*g*min(1,t/.004)*exp(-t/.16));return fade(norm(d))};
const klax=()=>{const d=mk(.62),L=svf(0,.9);let p=0;for(let i=0;i<d.length;i++){const t=i/SR,f=t<.29?620:465;p+=f/SR;d[i]=L(tanh(3*sin(p*2*PI)+1.2*sin(p*4*PI)),2300)*min(1,t/.01,(.6-t)/.04)*(t>.27&&t<.31?.3:1)}return fade(norm(d,.85))};
const bub=()=>seam(4,d=>{const A=svf(0,.7);for(let i=0;i<d.length;i++)d[i]=A(W(),140)*.35;for(let k=0;k<90;k++){const f=R(170,620),l=R(.03,.11),g=R(.15,.8)**1.5,u=R(4,14);let p=0;add(d,R(4.2),l,t=>{p+=f*(1+u*t)/SR;return sin(p*2*PI)*g*sin(PI*t/l)*exp(-t/l)})}norm(d)});
// how a street sounds after a bang: a few hard walls, then a dark tail
export function echo(AC){const Q=AC.sampleRate,n=floor(2.4*Q),b=AC.createBuffer(2,n,Q);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/Q;l+=(W()-l)*min(.9,(3200*exp(-t*2)+250)*6.28/Q);d[i]=l*exp(-t*2.9)*min(1,t/.02)}for(let k=0;k<9;k++){const t=R(.025,.34);d[floor(t*Q)]+=R(.2,.5)*(R()<.5?-1:1)*(1-t*2.4)}}return b}
const MG={T:.0016,th:1.25,f:118,br:1.1,wet:.75,act:.04,gas:.015};
const J=[['mgb',()=>gun(.42,MG)],['mgb',()=>gun(.42,MG)],['mgb',()=>gun(.42,{...MG,f:112})],['mgb',()=>gun(.42,{...MG,f:123})],['zip',zip],['zip',zip],['zip',zip],['heckle',heckle],['gasp',gasp],['heart',heart],['twang',twang],['twang',twang],['snap',snap],['blast',()=>blast(2.4,{})],['blast',()=>blast(2.1,{lp:3200,sub:75})],['blast',()=>blast(2.8,{lp:2000,sub:52})],['big',()=>blast(5,{lp:1700,sub:46,deb:110,drive:3.2})],['fall',()=>fall(4.2)],['fall',()=>fall(5)],['clap',()=>clap(3)],['sonic',()=>sonic(2.6)],
 ['pistol',()=>gun(.8,{f:175})],['mg',()=>gun(.5,MG)],['mg',()=>gun(.5,MG)],['cannon',()=>tankGun({lp:4200,sub:88,deb:6,crack:1.8,drive:3.4},{T:.005,th:1.4,f:92,br:.8,wet:1.2,act:0,gas:.03})],['rocket',rocket],['metal',()=>metal(1.1,5,260,900)],['metal',()=>metal(.9,4,340,1200)],['metal',()=>metal(1.4,7,190,760)],
 ['glass',()=>glass(1.2,34)],['glass',()=>glass(.9,22)],['glass',()=>glass(1.7,60)],['thud',()=>thud(.55,58,700)],['thud',()=>thud(.45,72,1000)],['step',step],['step',step],['step',step],['groan',groan],['groan',groan],['groan',groan],['horn',()=>horn(392)],['horn',()=>horn(330)],
 ['rumble',rumble],['fire',fire],['rotor',()=>rotor(1)],['chop',()=>rotor(.72)],['jet',jet],['liner',liner],['tank',tank],['car',car],['hum',hum],['ship',ship],['beam',beam],['wind',wind],['town',town],['sea',sea],['ping',ping],['klax',klax],['bub',bub]];
// ── birds. A note: where its pitch starts, bends to and ends, with a little of the octave in it
const note=(d,at,l,a,b,c,g,h=.12,tr=0,tf=30)=>{let p=0;add(d,at,l,t=>{const u=t/l,f=(u<.4?a+(b-a)*u/.4:b+(c-b)*(u-.4)/.6)*(1+tr*sin(2*PI*tf*t));p+=f/SR;return(sin(p*2*PI)+h*sin(p*4*PI))*g*sin(PI*min(1,u*5)/2)*min(1,(1-u)*3)})};
const sparrow=()=>{const n=floor(R(1,5)),d=mk(.25+n*.21),f=R(3600,4600);for(let i=0,t=.01;i<n;i++){const k=R(.92,1.08)*f;note(d,t,R(.055,.09),k*1.25,k*.82,k*R(1,1.25),R(.6,1),.2,.03,90);t+=R(.13,.2)}return fade(norm(d))};
const robin=()=>{const n=floor(R(5,9)),d=mk(.3+n*.24);for(let i=0,t=.01;i<n;i++){const f=R(2100,3300),l=R(.1,.19);note(d,t,l,f,f*R(1.05,1.3),f*R(.78,1.05),R(.5,1),.08,R()<.3?.05:.008,R(24,38));t+=l+R(.01,.07)}return fade(norm(d))};
const chick=()=>{const d=mk(.95),f=R(3700,4100);note(d,.01,.36,f,f*1.01,f*.985,.9,.03);note(d,.44,.4,f*.86,f*.865,f*.84,.75,.03);return fade(norm(d))};
const trill=()=>{const n=floor(R(11,20)),d=mk(.2+n*.072),f=R(3900,5000);for(let i=0;i<n;i++)note(d,.01+i*.07,.05,f*1.12,f*.9,f*1.02,(.4+.6*sin(PI*(i+1)/(n+1)))*R(.8,1),.1);return fade(norm(d))};
const dove=()=>{const d=mk(2.3),f=R(440,520);for(const[t,l,k,g]of[[.02,.28,.95,.6],[.36,.42,1.18,1],[1.0,.38,.95,.75],[1.55,.42,.93,.6]])note(d,t,l,f*k*.92,f*k,f*k*.9,g,.06,.006,22);return fade(norm(d,.8))};
const gull=()=>{const n=floor(R(2,5)),d=mk(.4+n*.42),B=svf(1,1.2);for(let i=0,t=.02;i<n;i++){const f=R(1050,1300),l=R(.22,.36);let p=0;add(d,t,l,q=>{const u=q/l;p+=f*(u<.25?.8+u*1.6:1.2-.5*(u-.25))/SR;const y=p%1;return B((y*2-1)*.8+sin(p*4*PI)*.4+W()*.1,2300)*sin(PI*min(1,u*6)/2)*min(1,(1-u)*4)});t+=l+R(.05,.14)}return fade(norm(d))};
// more takes of whatever is heard over and over. They are made after the city is ready to play, so nobody waits for them
const J2=[['sparrow',sparrow],['robin',robin],['chick',chick],['trill',trill],['dove',dove],['gull',gull],['step',step],['pistol',()=>gun(.8,{f:165,T:.0008})],['pistol',()=>gun(.8,{f:188,T:.0006,br:1.15})],['cannon',()=>tankGun({lp:3900,sub:82,deb:8,crack:1.6,drive:3.4},{T:.005,th:1.4,f:92,br:.8,wet:1.2,act:0,gas:.03})],['rocket',rocket],['step',step],['sparrow',sparrow],['robin',robin],['sparrow',sparrow],['robin',robin],['chick',chick],['trill',trill],['dove',dove],['gull',gull],['robin',robin],['pistol',()=>gun(.8,{f:180,wet:1.15})],['cannon',()=>tankGun({lp:4500,sub:94,deb:7,crack:1.9,drive:3.3},{T:.005,th:1.4,f:92,br:.8,wet:1.2,act:0,gas:.03})],['rocket',rocket],['step',step],['thud',()=>thud(.5,64,820)],['thud',()=>thud(.6,54,600)],['clap',()=>clap(3)],['sonic',()=>sonic(2.6)],['big',()=>blast(4.6,{lp:1900,sub:50,deb:95,drive:3.1})],['big',()=>blast(5,{lp:1550,sub:43,deb:120,drive:3.2})]];
export const S={};
// made on a thread of its own, so the picture never waits for a sound. Without threads: one per turn of the event loop
const WK=typeof WorkerGlobalScope!='undefined'&&self instanceof WorkerGlobalScope;
if(WK)self.onmessage=()=>{for(const[k,f]of J){const d=f();self.postMessage([k,d],[d.buffer])}self.postMessage(0);for(const[k,f]of J2){const d=f();self.postMessage([k,d],[d.buffer])}self.postMessage(1)};
const here=async()=>{for(const k in S)delete S[k];for(const[k,f]of J){await new Promise(r=>setTimeout(r));(S[k]||=[]).push(f())}setTimeout(async()=>{for(const[k,f]of J2){await new Promise(r=>setTimeout(r,60));(S[k]||=[]).push(f())}})};
export const ready=WK?null:(async()=>{try{await new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{type:'module'});w.onmessage=e=>{if(!e.data){ok();return}if(e.data===1){w.terminate();return}(S[e.data[0]]||=[]).push(e.data[1])};w.onerror=e=>{e.preventDefault?.();no(e)};w.postMessage(1)})}catch{await here()}})();
