// The opening scene's one trip inside his head: two halves of a brain held together by a cord, and the cord gives way.
const R=(a,b)=>a+Math.random()*(b-a),{sin,cos,PI,min,max,abs,exp}=Math,cl=(v,a,b)=>min(b,max(a,v));
export const SNAPS=[.7,1.12,1.42,1.62,1.78,1.9],LAST=2.75,BRAIN=3.55;
export function makeBrain(T,near,far){
 const sc=new T.Scene();sc.background=new T.Color(0xffffff);const cam=new T.PerspectiveCamera(38,1,near,far);
 // the folds: where a tangle of slow waves crosses zero there is a groove, which winds about just as the real ones do
 const fold=(x,y,z)=>{const a=x+.24*sin(y*4.1+z*2.3),b=y+.24*sin(z*3.7-x*2.9),c=z+.24*sin(x*4.4+y*2.1);return sin(a*7.3+1.3*sin(b*3.1))+sin(b*6.7+1.3*sin(c*3.4))+sin(c*7.9+1.3*sin(a*2.7))};
 const half=s=>{const g=new T.SphereGeometry(1,190,130),p=g.attributes.position,C=new Float32Array(p.count*3),pink=new T.Color(0xe88a86),deep=new T.Color(0x7d1a26),pale=new T.Color(0xffc0b0),c=new T.Color();
  for(let i=0;i<p.count;i++){let x=p.getX(i)*s,y=p.getY(i),z=p.getZ(i);const f=fold(x+s*3,y,z),gr=exp(-((f/.42)**2)),r=1-.085*gr+.02*min(1,abs(f));x*=.86*r;y*=.84*r;z*=1.12*r;const w=x-.02;if(w<.12)x=.02+(w<0?.10*exp(w*3.2)*.6:.06+w*.5)+.04*(1-gr);p.setXYZ(i,x*s,y+.02,z);c.copy(pink).lerp(pale,cl(abs(f)*.28-.12,0,.45)).lerp(deep,gr*.92);c.toArray(C,i*3)}
  g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0}))};
 const L=half(-1),Rr=half(1);sc.add(L,Rr);
 const key=new T.DirectionalLight(0xfff0e4,3.1);key.position.set(-1.6,3,3.2);const rim=new T.DirectionalLight(0xff6a70,2.2);rim.position.set(2.5,.4,-3);const under=new T.PointLight(0xff5a40,2.2,5);under.position.set(0,-.7,.9);sc.add(key,rim,under,new T.HemisphereLight(0xffc4c0,0x4a0a18,1.25));
 // the cord: seven strands laid round each other. Each is a chain of points that can stretch, shake, break and whip back
 const NS=7,NP=26,SD=7,st=[];const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5});
 for(let k=0;k<NS;k++){const g=new T.BufferGeometry(),n=NP*SD,ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));for(let i=0;i<NP-1;i++)for(let j=0;j<SD;j++){const a=i*SD+j,b=i*SD+(j+1)%SD;ix.push([a,b,a+SD,b,b+SD,a+SD])}
  g.setIndex(ix.flat());const m=new T.Mesh(g,mat);m.frustumCulled=false;sc.add(m);st.push({m,g,k,ix,p:new Float32Array(NP*3),o:new Float32Array(NP*3)})}
 const NB=70,bg=new T.BufferGeometry(),bp=new Float32Array(NB*3).fill(9),bv=[];for(let i=0;i<NB;i++)bv.push({x:0,y:0,z:0,l:0});bg.setAttribute('position',new T.BufferAttribute(bp,3));const pts=new T.Points(bg,new T.PointsMaterial({color:new T.Color(6,3.2,1.2),size:.028}));pts.frustumCulled=false;sc.add(pts);let bi=0;
 const burst=(x,y,z,n,v)=>{while(n--){const i=bi++%NB,a=R(0,6.28),e=R(-1,1);bp.set([x,y,z],i*3);const u=v*R(.3,1);bv[i]={x:cos(a)*u,y:e*u+.3,z:sin(a)*u,l:R(.25,.6)}}};
 let t=0,gap=.2,gv=0,on=[];
 const rest=(k,i)=>{const u=i/(NP-1),W=gap+.17,x=(u*2-1)*W,e=abs(u*2-1),core=k==NS-1,r=core?0:lerpR(e),a=k/6*2*PI+u*7.5;return[x,-.02+cos(a)*r,.62+sin(a)*r]};const lerpR=e=>.052+.075*e**3;
 const reset=()=>{t=0;gap=.2;gv=0;on=st.map(()=>1);bp.fill(9);for(const s of st){s.cut=-1;for(let i=0;i<NP;i++){const q=rest(s.k,i);s.p.set(q,i*3);s.o.set(q,i*3)}s.g.setIndex(s.ix.flat())}};
 const cut=s=>{const c=s.cut=Math.floor(R(NP*.4,NP*.6)),i=c*3;on[s.k]=0;s.g.setIndex(s.ix.filter((_,q)=>Math.floor(q/SD)!=c).flat());burst(s.p[i],s.p[i+1],s.p[i+2],s.k==NS-1?50:7,s.k==NS-1?2.2:1.1);const a=R(0,6.28);for(let j=0;j<NP;j++){const e=exp(-abs(j-c)/4),d=j<=c?-1:1;s.o[j*3]-=d*.05*e;s.o[j*3+1]-=cos(a)*.035*e;s.o[j*3+2]-=(abs(sin(a))*.6+.2)*.035*e}};
 const step=dt=>{ // returns which strands went this frame: 1 a strand, 2 the last one
  const was=t;t+=dt;let ev=0;SNAPS.forEach((x,i)=>{if(was<x&&t>=x){cut(st[i]);ev=1}});if(was<LAST&&t>=LAST){cut(st[NS-1]);gv=1.5;ev=2}
  const left=on.reduce((a,b)=>a+b,0);if(t<LAST)gap=.2+.022*(NS-left)+.045*cl((t-1.9)/(LAST-1.9),0,1)**2+.004*sin(t*9);else{gv*=exp(-dt*5.5);gap+=gv*dt}
  L.position.x=-gap;Rr.position.x=gap;const kick=max(0,1-(t-LAST)/.5)*(t>=LAST);L.rotation.z=.03*sin(t*4)+kick*.12;Rr.rotation.z=-.03*sin(t*4.3)-kick*.12;L.scale.setScalar(1+.007*sin(t*8.5));Rr.scale.setScalar(1+.007*sin(t*8.5+.6));
  for(const s of st){const P=s.p,O=s.o,alone=s.k==NS-1&&left==1,sh=(alone?.016:.0045)*(1+t*.4);
   if(s.cut<0){for(let i=0;i<NP;i++){const q=rest(s.k,i),u=i/(NP-1),w=sin(PI*u)*sh*sin(t*(alone?128:86)+s.k*2+i*.25);O[i*3]=P[i*3];O[i*3+1]=P[i*3+1];O[i*3+2]=P[i*3+2];P[i*3]=q[0];P[i*3+1]=q[1]+w;P[i*3+2]=q[2]+w*.6}}
   else for(let q=0;q<2;q++){const h=dt/2;for(let i=0;i<NP;i++)for(let c=0;c<3;c++){const j=i*3+c,v=(P[j]-O[j])*.972;O[j]=P[j];P[j]+=v-(c==1?1.5*h*h:0)}
    const l=.0125;for(let it=0;it<7;it++){for(let i=0;i<NP-1;i++){if(i==s.cut)continue;const a=i*3,b=a+3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],d=Math.hypot(x,y,z)||1e-5,f=(d-l)/d*.22;P[a]+=x*f;P[a+1]+=y*f;P[a+2]+=z*f;P[b]-=x*f;P[b+1]-=y*f;P[b+2]-=z*f}for(const i of[0,NP-1])P.set(rest(s.k,i),i*3)}}
   const V=s.g.attributes.position,N=s.g.attributes.normal,C=s.g.attributes.color;for(let i=0;i<NP;i++){const a=max(0,i-1)*3,b=min(NP-1,i+1)*3,A=s.cut>=0&&i==s.cut+1?i*3:a,B=s.cut>=0&&i==s.cut?i*3:b;let x=P[B]-P[A],y=P[B+1]-P[A+1],z=P[B+2]-P[A+2];const d=Math.hypot(x,y,z)||1;x/=d;y/=d;z/=d;let ux=-y,uy=x,uz=0;const m=Math.hypot(ux,uy)||1;if(m<.05){ux=0;uy=0;uz=1}else{ux/=m;uy/=m}const wx=y*uz-z*uy,wy=z*ux-x*uz,wz=x*uy-y*ux,u=i/(NP-1),thin=alone?.62-.36*sin(PI*u)*cl((t-1.9)/.8,0,1):1,end=s.cut>=0?cl(abs(i-s.cut-.5)/4,.35,1):1,r=(.030+.03*abs(u*2-1)**4)*thin*end,hot=alone?cl((t-2)/.7,0,1)*sin(PI*u)**3:s.cut>=0?(1-end)*.8:0;
     for(let j=0;j<SD;j++){const g=j/SD*2*PI,cx=ux*cos(g)+wx*sin(g),cy=uy*cos(g)+wy*sin(g),cz=uz*cos(g)+wz*sin(g),q=(i*SD+j);V.setXYZ(q,P[i*3]+cx*r,P[i*3+1]+cy*r,P[i*3+2]+cz*r);N.setXYZ(q,cx,cy,cz);const st_=.88+.12*sin(j*2+i*.9);C.setXYZ(q,(1.0+hot*.5)*st_,(.78-hot*.42)*st_,(.66-hot*.5)*st_)}}
   V.needsUpdate=N.needsUpdate=C.needsUpdate=true}
  for(let i=0;i<NB;i++){const b=bv[i];if(b.l<=0){bp[i*3+1]=9;continue}b.l-=dt;b.y-=2.4*dt;bp[i*3]+=b.x*dt;bp[i*3+1]+=b.y*dt;bp[i*3+2]+=b.z*dt}bg.attributes.position.needsUpdate=true;
  // starts wide on the whole brain and goes in after the cord
  const e=cl(t/2.2,0,1),k=e*e*(3-2*e),j=(ev==1?.02:0)+(t>LAST?.05*exp(-(t-LAST)*6):.0025*left<7?.003*(7-left):0);cam.position.set(.5*(1-k)+R(-j,j),1.15*(1-k)+.13+R(-j,j),3.7-1.95*k+(t>LAST?(t-LAST)*.35:0));cam.lookAt(R(-j,j),-.02*k,.45*k+.1);cam.rotateZ(-.10*(1-k)+.05*k);return ev};
 reset();return{sc,cam,step,reset,get t(){return t}}}
