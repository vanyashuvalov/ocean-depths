// Unit specimens. A deterministic growth pattern keeps each mesh stable as
// camera depth changes. The instance phase drives the underwater current.
function buildReef(m,kind){
 const {sin,cos,PI,sqrt,pow}=Math
 let state=17591
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const tau=2*PI
 function tint(low,high,t){
  const a=parseInt(low.slice(1),16),b=parseInt(high.slice(1),16)
  let out='#'
  for(const shift of [16,8,0]){
   const p=(a>>shift)&255,q=(b>>shift)&255
   out+=Math.round(p+(q-p)*Math.min(1,Math.max(0,t))).toString(16).padStart(2,'0')
  }
  return out
 }
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 if(kind==='star'){
  // Raised radial ridges fade into the web between the five arms.
  function skin(u,v){
   const a=u*tau,ridge=pow((1+cos(5*a))*.5,2.2)
   const r=v*(.272+.238*ridge)*(.97+.043*sin(3*a+.8))
   return [r*cos(a),r*sin(a),(.12-.103*v*v+.043*ridge*sin(v*PI))*(1+.032*sin(19*a+6*v))]
  }
  m.grid(100,16,skin,(u,v)=>tint('#f04d27','#ffae47',.19+.22*cos(u*tau*5)+.49*v**6+.26*rand()),6)
  m.grid(100,8,(u,v)=>{
   const [x,y,z]=skin(u,v)
   return [x,y,z-(.172*(1-v*v))]
  },'#ed803b',6)
  // Small calcified plates follow each radial ridge.
  for(let i=0;i<5;i++)for(let j=1;j<13;j++){
   const v=j/14,r=.009*(1-.47*v)
   m.ball(skin(i/5,v),[r,r,r],'#ffc88e',6,6,4)
  }
  for(let i=0;i<118;i++){
   const u=rand(),v=.94*sqrt(rand()),r=.005+rand()*.009
   m.ball(skin(u,v),[r,r,r],i%4?'#ffc278':'#bf3820',6,5,4)
  }
 }else if(kind==='lace'){
  // The rigid hydrocoral has dense flattened sprays, unlike the soft fan.
  function spray(base,a,len,r,level){
   const tip=[base[0]+sin(a)*len,base[1]-cos(a)*len,base[2]+(rand()-.5)*len*.69]
   const curve=(rand()-.5)*.063
   const axis=u=>{const p=mix(base,tip,u);p[0]+=curve*sin(u*PI);return p}
   const tone=tint('#e44778','#ff956f',rand())
   // At phone scale the last forks are only a few pixels long. Keep
   // every tip, with fewer samples along these nearly straight branches.
   m.tube(m.compact&&level<2?3:5,7,axis,u=>r*(1.12-.29*u),u=>tint('#ca2f67',tone,u),7)
   m.ball(tip,[r,r*1.2,r],level?tone:'#ffb899',level?7:8,7,5)
   if(!level){
    const stub=[tip[0]+r*1.75,tip[1]-r*1.6,tip[2]+r*.54]
    m.tube(1,6,u=>mix(tip,stub,u),u=>r*(.91-.46*u),'#ff9c8a',7)
    m.ball(stub,[r*.5,r*.58,r*.5],'#ffd1a7',7,6,4)
   }
   if(level)for(const s of [-1,1])spray(tip,.57*a+s*(.23+.57*rand()),len*(.55+rand()*.39),r*.74,level-1)
  }
  for(let j=-2;j<=2;j++)spray([.033*j,0,0],j*.46,.31-.027*Math.abs(j),.043,4)
 }else if(kind==='kelp'){
  const stem=u=>[.019*sin(9*u)*u,-.99*u,.022*sin(11*u)*u]
  m.tube(60,7,stem,u=>.0038-.002*u,'#668743',1)
  for(let i=0;i<36;i++){
   const h=.035+.96*pow(i/36,.89),a=2.81*i+.3*rand()
   const [x,y,z]=stem(h)
   const len=Math.min(.98+y,.088+.063*rand())*(i<4?.87:1)
   const w=.123*len,lean=.62+rand()*.68,twist=rand()*1.6-1
   const dx=cos(a),dz=sin(a)
   const base=[x+.009*dx,y-.009,z+.009*dz]
   const bulb=.004+.003*rand()
   m.tube(2,5,u=>mix([x,y,z],base,u),()=>.0028,'#94a947',1)
   m.ball(base,[bulb,bulb*1.55,bulb],'#d2b643',1,8,5)
   // Broad corrugated laminae grow from gas bladders. The folded margins
   // twist about the midrib so the blades retain volume when seen obliquely.
   const tip=tint('#89d675','#ffe884',rand())
   // A narrow leaf still needs its longitudinal folds. Four transverse
   // intervals preserve the midrib and both margins on small displays.
   m.grid(19,m.compact?4:8,(u,v)=>{
    const s=2*v-1,theta=lean*(1-.65*u)+.19*sin(u*6+a)
    const r=1.45*len*u*sin(theta),b=twist+u*1.9+sin(a)
    const rim=sin(u*29+a)*s*s
    const W=w*(.04+pow(sin(PI*u),.72))*(1+.18*rim)
    const lateral=s*W,fold=W*(.44*s*s+.26*rim-.16)
    const side=lateral*cos(b)+fold*sin(b),front=fold*cos(b)-lateral*sin(b)
    return [base[0]+dx*(r+side*cos(theta))-dz*front,
     base[1]-len*u*cos(theta)+side*sin(theta),base[2]+dz*(r+side*cos(theta))+dx*front]
   },(u,v)=>tint('#075c53',tip,.16+.62*u+.16*Math.abs(2*v-1)+.065*sin(25*u+a)+.13*pow(1-Math.abs(v*2-1),12)),1)
  }
 }else if(kind==='grass'){
  // A rosette of long, narrow strap leaves. Older outer leaves bow over.
  for(let i=0;i<28;i++){
   const a=i*2.4,r=sqrt(i/28),dx=cos(a),dz=sin(a)
   const height=1-.55*r*rand()-.18*r,span=.49*r
   const lean=rand()-.5,w=.010+.010*rand()
   const tip=tint('#70c87b','#b8de63',rand())
   m.grid(19,5,(u,v)=>{
    const s=2*v-1,T=(u-.5)*2.6+a,edge=s*w*(1-.81*pow(u,22))
    const bend=span*(.05+u*u*.95)+.055*sin(u*6+a)*u
    const curl=edge*sin(T)+w*.43*s*s
    return [dx*bend+edge*cos(T)+lean*.072*u,-height*u+.14*r*u**5,dz*bend+curl]
   },(u,v)=>tint('#064d48',tip,.05+.86*u+.10*cos(tau*v)),2)
  }
 }else if(kind==='urchin'){
  m.ball([0,0,0],[.307,.26,.307],'#421651',3,24,15)
  for(let i=0;i<245;i++){
   const y=1-2*(i+.5)/245,a=i*2.39996,r=sqrt(1-y*y)
   const dx=r*cos(a),dz=r*sin(a),len=.15+.081*rand()
   const tip=tint('#7248b4','#e496e8',rand())
   m.tube(4,5,u=>{
    const s=.275+u*len
    return [dx*s+.026*dz*u*u,y*s*.89,dz*s-.026*dx*u*u]
   },u=>.017*(1-u*.79),u=>tint('#371451',tip,u*u),3)
  }
 }else if(kind==='anemone'){
  // Incline the oral disc toward the open water. Tentacles encircle the
  // mouth in staggered rings with exposed tips catching more light.
  const disc=(a,r,h)=>[r*cos(a),r*sin(a)*.8-h*.6,r*sin(a)*.6+h*.8]
  m.ball([0,.097,-.09],[.335,.307,.29],'#0a6860',4,24,14)
  m.grid(54,13,(u,v)=>disc(tau*u,.015+.345*v,.18+.053*sin(v*PI)+.026*v*cos(u*tau*9)),
   (u,v)=>tint('#10514b','#c5ee79',.08+.79*sin(PI*v)+.1*cos(tau*u*33)),4)
  m.ball([0,-.109,.144],[.057,.022,.021],'#194c3e',4)
  for(let i=0;i<104;i++){
   const ring=i%4,a=i*2.39996,bend=.29*(rand()-.5)
   const root=.149+ring*.049,h=.106+.098*rand(),reach=.074+.109*rand()
   const light=tint('#8effbd','#e4fa89',rand())
   m.tube(8,6,u=>disc(a+bend*sin(5*u)+.14*u,root+u*reach+.011*sin(PI*u*2+a),.157+h*sin(u*1.95)),
    u=>.021*(1-.27*u)*sqrt(1-.997*u**12),u=>tint('#098578',light,u),4.5)
  }
 }else if(kind==='coral'){
  // Paragorgia grows a branching fan with rounded polyp clusters. Branches
  // bifurcate in a shallow 3D volume to face flow across the reef.
  const limbs=[]
  function grow(start,a,b,len,r,level){
   const end=[start[0]+len*sin(a),start[1]-len*cos(a),start[2]+len*b]
   const wobble=rand()-.5
   limbs.push({start,end,r,wobble})
   if(!level)return
   const next=len*(.72+.15*rand())
   for(const side of [-1,1]){
    const angle=a*.69+side*(.26+.49*rand())
    grow(end,angle,b*.45+.54*rand()-.27,next*(.86+.24*rand()),r*.765,level-1)
   }
  }
  grow([0,0,0],.05,-.02,.211,.032,6)
  const scale=-1/Math.min(...limbs.map(l=>l.end[1]))
  for(const {start,end,r,wobble} of limbs){
   const center=u=>{
    const [x,y,z]=mix(start,end,u)
    return [(x+wobble*.027*sin(u*PI))*scale,y*scale,(z+.014*sin(u*PI))*scale]
   }
   const tone=tint('#c14466','#fd8a7c',rand())
   m.tube(6,6,center,u=>r*(1-.29*u+.057*cos(u*21)),u=>tint('#b52954',tone,u),5)
   const count=r>.012?7:4
   for(let j=1;j<=count;j++){
    const p=center(j/count),a=rand()*tau
    const rad=r*(.75+.59*rand())
    p[0]+=.66*r*sin(a);p[2]+=.69*r*cos(a)
    m.ball(p,[rad,rad*1.22,rad],tint(tone,'#ffb99d',rand()*.7),5,6,4)
   }
  }
 }
}

// The rigid holdfast stays at the attachment point. Sway increases with
// distance along the stem, with a shorter wave over the blade surface.
const reefMotion=`
void moveReef(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 if(part<2.5){
  float h=max(0.,-p.y);
  float k=part<1.5?.061:.13;
  float a=.84*t-3.2*h+seed*.29;
  float b=1.7*t+seed+7.*h;
  p.x+=k*h*(sin(a)+.32*sin(b));
  p.z+=k*h*.53*cos(a);
  n.y+=k*(n.x*(sin(a)-3.2*h*cos(a)+.32*sin(b)+2.24*h*cos(b))+n.z*.53*(cos(a)+3.2*h*sin(a)));
  color*=.85+.15*smoothstep(0.,.45,h);
 }else if(part<3.5){
  float k=.06*sin(t*.93+seed+9.*p.x)*smoothstep(.26,.5,length(p));
  p.xz=mat2(cos(k),sin(k),-sin(k),cos(k))*p.xz;
 }else if(part>4.2&&part<4.8){
  float h=smoothstep(.14,.32,dot(p,vec3(0.,-.6,.8)));
  p.x+=.033*h*sin(t*1.4+8.*p.y+seed);
  p.y+=.023*h*cos(t*1.1+11.*p.x+seed);
 }else if(part>6.5){
  // Only the feeding tips extend. The hydrocoral skeleton stays rigid.
  if(part>7.5)p.y-=.006*(1.+sin(t*1.6+21.*p.x+seed));
  color=mix(color,color.grb*vec3(1.6,.48,1.25),.29*(1.+sin(seed)));
 }else if(part>5.5){
  float r=length(p.xy);
  p.z+=.027*smoothstep(.23,.5,r)*sin(.71*t+11.*p.x+seed);
  color.g*=.9+.37*sin(seed);
 }else if(part>4.8){
  p.x+=.011*p.y*p.y*sin(t*.59+seed-2.*p.y);
 }
}`
