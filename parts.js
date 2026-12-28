// Cuts a model into the loose pieces it breaks into. Pure numbers, so it runs on a thread of its own while the city is being built
function fine([sP,sN,sC], e) {const {max} = Math, N = sP.length / 3, e2=e*e,W=new Float64Array(9*14);let cap=N*6+300,n=0,O=[0,1,2].map(()=>new Float32Array(cap));
 const q=(a,b)=>{const x=W[a]-W[b],y=W[a+1]-W[b+1],z=W[a+2]-W[b+2];return x*x+y*y+z*z},put=v=>{for(let k=0;k<3;k++){O[0][n+k]=W[v+k];O[1][n+k]=W[v+3+k];O[2][n+k]=W[v+6+k]}n+=3},
 go=(A,B,C,d)=>{const x=q(A,B),y=q(B,C),z=q(C,A),m=max(x,y,z);if(m<e2||d>9){if(n+9>cap){cap*=2;O=O.map(o=>{const r=new Float32Array(cap);r.set(o);return r})}put(A);put(B);put(C);return}const M=27+d*9,a=m==x?A:m==y?B:C,b=m==x?B:m==y?C:A;for(let k=0;k<9;k++)W[M+k]=(W[a+k]+W[b+k])/2;if(m==x){go(A,M,C,d+1);go(M,B,C,d+1)}else if(m==y){go(A,B,M,d+1);go(A,M,C,d+1)}else{go(A,B,M,d+1);go(M,B,C,d+1)}};
 for(let i=0;i<N;i+=3){for(let v=0;v<3;v++)for(let k=0;k<3;k++){const s=(i+v)*3+k;W[v*9+k]=sP[s];W[v*9+3+k]=sN[s];W[v*9+6+k]=sC[s]}go(0,9,18,0)}return O.map(o=>o.subarray(0,n))}
export function pieces(src,seeds,sc=1,ed=.75){const{min,max,round}=Math,[A,nA,cA]=fine(src,ed),N=A.length/3,up=new Int32Array(N),f=a=>{while(up[a]!=a)a=up[a]=up[up[a]];return a};for(let i=0;i<N;i++)up[i]=i;
 // corners that share a spot belong together: found through a flat table, a map object per corner took seconds
 let hz=1024;while(hz<N*2)hz*=2;const hk=new Float64Array(hz),hv=new Int32Array(hz).fill(-1);
 for(let i=0;i<N;i++){const x=round(A[i*3]*200)+3e3,y=round(A[i*3+1]*200)+3e3,z=round(A[i*3+2]*200)+6e3,k=x+y*1e4+z*1e8;let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&hz-1;while(hv[h]>=0&&hk[h]!=k)h=h+1&hz-1;if(hv[h]<0){hv[h]=i;hk[h]=k}else up[f(i)]=f(hv[h])}for(let i=0;i<N;i+=3){up[f(i+1)]=f(i);up[f(i+2)]=f(i)}
 const bi=new Int32Array(N).fill(-1),bb=[];for(let i=0;i<N;i++){const k=f(i);let s=bi[k];if(s<0){s=bi[k]=bb.length;bb.push(9e9,9e9,9e9,-9e9,-9e9,-9e9)}for(let a=0;a<3;a++){const v=A[i*3+a];if(v<bb[s+a])bb[s+a]=v;if(v>bb[s+a+3])bb[s+a+3]=v}}
 const nS=seeds.length,near=(x,y,z)=>{let b=0,d=1e9;for(let i=0;i<nS;i++){const s=seeds[i],e=(s[0]-x)**2+(s[1]-y)**2+(s[2]-z)**2;if(e<d){d=e;b=i}}return b},out=seeds.map(()=>[]);
 for(let i=0;i<N;i+=3){const o=bi[f(i)],whole_=max(bb[o+3]-bb[o],bb[o+4]-bb[o+1],bb[o+5]-bb[o+2])<1.7;let x=0,y=0,z=0;if(whole_){x=(bb[o]+bb[o+3])/2;y=(bb[o+1]+bb[o+4])/2;z=(bb[o+2]+bb[o+5])/2}else for(let a=0;a<3;a++){x+=A[(i+a)*3]/3;y+=A[(i+a)*3+1]/3;z+=A[(i+a)*3+2]/3}out[near(x,y,z)].push(i)}
 return out.filter(l=>l.length>5).map(l=>{const m=l.length*3,P_=new Float32Array(m*3),Q=new Float32Array(m*3),C=new Float32Array(m*3),lo=[9e9,9e9,9e9],hi_=[-9e9,-9e9,-9e9];let w=0;for(const i of l)for(let a=0;a<9;a++){const v=A[i*3+a]*sc;P_[w]=v;Q[w]=nA[i*3+a];C[w++]=cA[i*3+a];lo[a%3]=min(lo[a%3],v);hi_[a%3]=max(hi_[a%3],v)}
  const o=[0,1,2].map(a=>(lo[a]+hi_[a])/2),s=[0,1,2].map(a=>hi_[a]-lo[a]),l3=[9e9,9e9,9e9],h3=[-9e9,-9e9,-9e9];
  for(let i=0;i<w;i+=3){const u=1/(Math.sqrt(Q[i]*Q[i]+Q[i+1]*Q[i+1]+Q[i+2]*Q[i+2])||1);for(let a=0;a<3;a++){P_[i+a]=P_[i+a]-o[a]+0;Q[i+a]*=u;const v=P_[i+a];l3[a]=min(l3[a],v);h3[a]=max(h3[a],v)}}
  const b=[0,1,2].map(a=>(l3[a]+h3[a])/2);let R=0;for(let i=0;i<w;i+=3)R=max(R,(P_[i]-b[0])**2+(P_[i+1]-b[1])**2+(P_[i+2]-b[2])**2);
  return{P:P_,Q,C,o,b:[...b,Math.sqrt(R)],r:max(.12,min(...s)*.42),s:max(...s)}})}
if(typeof WorkerGlobalScope!='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=e=>{const[k,...a]=e.data,l=pieces(...a);self.postMessage([k,l],l.flatMap(c=>[c.P.buffer,c.Q.buffer,c.C.buffer]))};
