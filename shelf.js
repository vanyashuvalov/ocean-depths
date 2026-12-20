// Bottom fauna, family 11. y = 0 is the attachment plane. Stationary
// colonies use one unit of height, mobile animals one span or body length.
function buildShelf(m,kind){
 const {sin,cos,PI,pow,sqrt,abs,max,min,round}=Math,T=PI*2
 const tint=(rgb,k)=>'#'+rgb.map(c=>round(max(0,min(255,c*k))).toString(16).padStart(2,'0')).join('')
 const at=(a,r,y)=>[cos(a)*r,y,sin(a)*r]
 const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
 if(['giantstar','pinkstar','ochre'].includes(kind)){
  const giant=kind==='giantstar',pink=kind==='pinkstar'
  const base=giant?[204,141,88]:pink?[253,156,177]:[160,74,163]
  const thick=pink?.076:giant?.085:.105
  const skin=(u,v)=>tint(base,.97+.09*cos(u*37+sin(v*T*9))+.07*cos(v*T*12+u*45))
  m.ball([0,-.058,0],[.149,.059,.149],skin,1,22,10)
  for(let i=0;i<5;i++){
   const a=T*i/5+.1,wave=.083*sin(i*7+1)
   const limb=(u,v,r=0)=>{
    const h=(.01+thick*pow(1-u,.65)),angle=a+wave*sin(u*4)
    const [x,y,z]=at(angle,.077+.439*u,-h*.63-.006)
    const w=(h+r)*sin(T*v)
    return [x-w*sin(angle),y-(.61*h+r)*cos(T*v),z+w*cos(angle)]
   }
   m.grid(20,12,limb,skin,1)
   // Giant spined stars have blue collars, ochre stars a reticulated
   // network, and short-spined pink stars clusters of smaller bumps.
   if(!pink&&!giant){
    for(const s of [-1,1])m.tube(26,5,u=>limb(u,s*(.074+.057*sin(8*PI*u))),u=>.0056*(1-.54*u),'#ffd3a8',1)
   }
   for(let j=0;j<14;j++){
    const u=.05+.064*j,v=.151*sin(j*2.36+i)
    const r=(giant?.017:.009)*(1-.4*u)
    if(giant)m.ball(limb(u,v),[r,.67*r,r],'#2964b7',1,7,4)
    m.ball(limb(u,v,giant?.012:.003),[.59*r,.75*r,.59*r],pink?'#fff2e4':'#ffdab5',1,6,4)
   }
  }
 }else if(kind==='basket'){
  // Five rays fork repeatedly. The stem spacing expands with the branch
  // angle, and only the slender tips curl around passing food.
  m.ball([0,-.113,0],[.097,.042,.097],'#e4ba7f',2)
  function branch(o,a,n,seed){
   const len=.152*pow(.771,n),width=.026*pow(.636,n)
   const point=u=>{
    const b=a+.31*sin(seed+3*u)+(n===4?2.46*u*u:0)
    return [o[0]+len*u*cos(b),o[1]-len*u*(.63+.417*sin(seed+1.7*u)),o[2]+len*u*sin(b)]
   }
   m.tube(n===4?8:5,5,point,u=>width*(1-(n===4?.86:.29)*u),u=>tint([242,187,105],1+.12*cos(18*u)),2)
   if(n<4)for(const s of [-1,1])branch(point(1),a+s*(.43+.117*n),n+1,seed+s*3.82+n)
  }
  for(let i=0;i<5;i++){
   const a=T*i/5
   m.tube(9,6,u=>at(a+.15*u,.044+.106*u,u*.112-.114),u=>.019-.011*u,'#b87b50',2)
   branch(at(a,.027,-.114),a,0,1.9*i)
  }
 }else if(kind==='dollar'){
  // Feeding sand dollars lean in the flow. Five respiratory petals are
  // offset towards the upper edge, characteristic of Dendraster.
  const pose=(x,z,h)=>[x,-.32+.74*z-.67*h,.67*z+.74*h]
  m.grid(56,20,(u,v)=>{
   const a=T*u,r=.5*sin(v*PI)*(1+.019*cos(5*a))
   return pose(r*cos(a),r*sin(a),.07*cos(v*PI))
  },(u,v)=>tint([117,69,116],.91+.12*cos(u*T*28+v*46)),3)
  for(let j=0;j<5;j++){
   const a=T*j/5+.29,L=.292-.095*sin(a)
   m.tube(24,5,u=>{
    const r=.03+L*sin(PI*u),b=a+.29*cos(PI*u),x=r*cos(b),z=-.077+r*sin(b)
    return pose(x,z,.069*sqrt(max(0,1-4*(x*x+z*z))))
   },.008,u=>tint([220,168,209],.91+.11*cos(75*u)),3)
  }
 }else if(kind==='redurchin'){
  m.ball([0,-.29,0],[.245,.226,.245],'#801731',4,18,10)
  for(let i=0;i<168;i++){
   const y=i*1.59/168-1,a=2.39996*i,r=sqrt(1-y*y),len=.45+.05*sin(i*3.41)
   m.tube(3,5,u=>{
    const l=.213+(len-.213)*u
    return at(a+.03*u,r*l,-.268+y*l)
   },u=>.016*(1.03-u**1.6),u=>tint([205,39,57],.67+.44*u+.18*sin(i*2)),4)
  }
 }else if(kind==='rose'){
  m.grid(28,20,(u,v)=>at(T*u,.218+.066*cos(T*v)+.018*sin(T*8*u),-.39*v),
   (u,v)=>tint([230,56,32],.83+.16*sin(T*u*13)+.12*v),5)
  m.ball([0,-.395,0],[.29,.053,.29],'#e59b7d',5,22,8)
  m.ball([0,-.441,0],[.067,.011,.029],'#8c372b',5)
  for(let i=0;i<62;i++){
   const a=i*2.4,k=i/62
   m.tube(9,6,u=>at(a+.15*sin(u*5+i),.104+.174*k+.22*k*u,-.39-u*(.177+.137*(1-k)+.04*sin(i))),
    u=>.031*(1-u**4.8)+.001,u=>u<.22?'#f57c61':u<.44?'#f2aa92':'#fff3dc',5)
  }
 }else if(kind==='seapen'||kind==='whip'){
  const thin=kind==='whip',id=thin?7:6
  const stalk=u=>[.044*u*sin(4*u),-u,.05*u*u]
  m.tube(35,9,stalk,u=>(thin?.0074:.044)*(1-.83*u**9),thin?'#ead4a8':'#ef7844',id)
  // White sea pens have two opposed ranks of short ridges. On the
  // orange species each lateral polyp leaf instead forms a broad fan.
  const count=thin?84:20
  for(let i=0;i<count;i++)for(const s of [-1,1]){
   const f=i/count,h=thin?.09+.895*f:.238+.743*f
   const length=thin?.014:.038+.137*pow(sin(f*PI),.59)
   const [x,y,z]=stalk(h)
   const leaf=(u,v)=>[x+s*u*length,y-u*length*(thin?.79:.28+.22*f)-v*length*.154,z+u*(v*.34+.19*cos(i*1.15))*length]
   m.grid(thin?2:7,thin?4:10,(u,v)=>{
    const p=leaf(u,sin(T*v))
    p[1]+=(thin?.003:.012)*cos(T*v)
    return p
   },(u,v)=>tint(thin?[253,222,174]:[251,117,39],.93+.16*cos(T*v)+.12*u),id)
   if(!thin)for(let j=0;j<5;j++){
    const p=leaf(.91,j*.45-.9)
    m.tube(2,4,u=>[p[0]+s*u*.018,p[1]-.014*u,p[2]],u=>.007*(1-.43*u),'#ffd783',id)
   }
  }
 }else if(kind==='glass'){
  // Thin-walled chalice with an open lumen, fluted exterior and fingers
  // of silica at its margin. Its rigid skeleton does not billow.
  m.grid(72,34,(u,v)=>{
   const a=u*T,t=1-abs(2*v-1),ridge=.5+.5*cos(17*a+.3*sin(5*a))
   const finger=pow(ridge,2)*(.08+.064*cos(a*6))
   const r=(.073+.402*pow(t,.71))*(.96+.063*ridge+.046*sin(8*a))-(v>.5?.029:0)
   return at(a,r,-t*(.72+.048*cos(5*a)-.109*sin(a))-pow(t,7)*finger)
  },(u,v)=>tint(v>.5?[160,135,89]:[241,226,189],.93+.079*cos(T*u*17)+.076*sin(136*v)*cos(163*u)),8)
  m.ball([0,-.036,0],[.122,.04,.122],'#d9ba87',8)
  for(let i=0;i<10;i++){
   const a=T*i/10
   const f=.536+.155*sin(i*4)
   m.tube(12,7,u=>at(a,.251+u*.205,-.26-u*f),u=>.057*(1-.37*u)*(1-u**16),u=>tint([241,225,193],.97+.06*sin(64*u)),8)
  }
 }else if(kind==='gumboot'){
  m.ball([0,-.06,0],[.493,.069,.274],'#bb794a',9,28,8)
  m.grid(48,24,(u,v)=>{
   const a=T*u,r=sin(PI*v),x=.499*r*cos(a)
   const h=cos(PI*v)*(.137+.005*cos(x*T*8))
   return [x,-.083-.58*max(h,0)-.41*h,.282*r*sin(a)]
  },(u,v)=>tint([181,64,35],.94+.08*cos(42*u+v*7)+.15*sin(114*v+cos(81*u))),9)
 }else if(kind==='moonSnail'){
  m.ball([0,-.106,0],[.5,.113,.357],'#d8ba94',10,30,12)
  m.ball([-.238,-.171,0],[.233,.116,.265],'#e2c8a3',10,24,10)
  // A logarithmic whorl sweeps continuously from apex to shell lip.
  m.ball([.067,-.281,0],[.278,.221,.221],'#b9855f',10,21,12)
  m.grid(84,18,(u,v)=>{
   const a=T*(2.69*u+.685),r=.166*pow(.113,1-u),b=T*v
   const rho=r*(1+1.15*cos(b))
   return [.081+rho*cos(a),-.267+rho*sin(a),.277-.34*u*u+1.28*r*sin(b)]
  },(u,v)=>tint([205,146,96],.88+.16*cos(T*v)+.051*sin(173*u)+.16*u),10)
  for(const s of [-1,1])m.tube(9,6,u=>[-.39-.107*u,-.18-.083*u,s*(.096+.085*u)],u=>.014*(1-.88*u),'#b98865',10)
 }else if(kind==='seahare'){
  const shade=(u,v)=>tint([133,52,62],.97+.18*sin(57*v+22*u)+.16*cos(59*u)*sin(28*v))
  m.ball([.015,-.081,0],[.479,.082,.189],shade,11,24,10)
  m.ball([.088,-.19,0],[.335,.19,.183],shade,11,26,12)
  m.tube(17,14,u=>[-.124-.224*u,-.178-.131*u,0],u=>.134-.064*sin(u*PI),shade,11)
  for(const s of [-1,1]){
   // Rolled rhinophores and a folded pair of parapodia.
   m.grid(13,10,(u,v)=>[-.323+(.072+s*.084)*u+.037*cos(T*v)*u,-.337-.212*u,s*(.039+.109*u+.031*sin(T*v))],shade,11)
   m.tube(9,7,u=>[-.376-.131*u,-.244-.017*u,s*(.069+.101*u)],u=>.049*(1-.91*u),'#a8515b',11)
   m.grid(28,9,(u,v)=>{
    const k=pow(max(0,sin(u*PI)),.57)
    return [-.21+.613*u,-.08-v*k*(.36+.045*sin(u*16)),s*(.197*k+.048*sin(14*u+v*3)*v+.031-.039*v*v)]
   },(u,v)=>v>.9?'#db8475':shade(u,v),12)
  }
 }else if(kind==='ruby'){
  const skin=(u,v)=>tint([204,66,33],.91+.17*sin(70*v+21*u)*sin(54*u)+.052*cos(v*47))
  m.ball([.13,-.169,0],[.196,.135,.156],skin,13,26,14)
  m.ball([-.059,-.123,0],[.141,.111,.147],skin,13,22,12)
  for(const s of [-1,1]){
   m.ball([-.083,-.184,s*.113],[.057,.044,.044],skin,13)
   m.ball([-.09,-.186,s*.14],[.033,.024,.018],'#e7a74a',13)
   m.ball([-.095,-.184,s*.152],[.028,.008,.007],'#221f27',13)
   for(let j=-1;j<=1;j++)m.tube(5,5,u=>[-.079+j*.025,-.209-.035*u,s*.117],u=>.012*(1-u),'#ca6037',13)
  }
  for(let i=0;i<8;i++){
   const a=i*T/8+.23
   function arm(u){
    const r=.079+.386*u,b=a+.27*sin(u*7+i*3)
    return [-.036+r*cos(b),-.015-.081*(1-u)**2-.022*sin(PI*u)+.008*sin(u*12+i),r*sin(b)]
   }
   m.tube(24,8,arm,u=>.004+.062*(1-u)**1.28,skin,14)
   for(let j=0;j<9;j++){
    const f=.18+j*.076,r=.013*(1-f)+.004,p=arm(f)
    p[1]+=.027*(1-f)
    p[2]+=.059*(1-f)*cos(a)
    p[0]-=.059*(1-f)*sin(a)
    m.ball(p,[r,r*.66,r],'#ffb487',14,6,4)
   }
  }
 }else if(['kelpcrab','sheepcrab','squat'].includes(kind)){
  const kelp=kind==='kelpcrab',lobster=kind==='squat'
  const base=kelp?[118,104,29]:lobster?[244,100,74]:[171,80,42]
  const H=lobster?.146:kelp?.231:.194,R=lobster?.122:kelp?.139:.182
  const shell=(u,v)=>tint(base,.92+.16*sin(26*u+sin(35*v))+.065*sin(57*u+30*v))
  // The pointed kelp crab, pear-shaped sheep crab and squat lobster
  // differ in carapace proportions, appendages and visible walking legs.
  m.grid(26,18,(u,v)=>{
   const a=T*v,r=pow(sin(PI*u),lobster?.29:kelp?.72:.48)
   const w=R*r*(lobster?1:(.52+.821*u))
   return [w*cos(a),-H+.64*R*r*sin(a),(.5-u)*(lobster?.384:.424)]
  },lobster?(u,v)=>sin(44*u)>.85?'#fcdabd':shell(u,v):shell,15)
  if(lobster)for(let i=0;i<5;i++){
   const r=.114-.011*i
   m.ball([0,-H+.011*i,-.17-.035*i],[r,.053,.042],i%2?'#ffe4cb':'#f06c4d',15)
  }
  if(!kelp&&!lobster)for(let i=0;i<36;i++){
   const a=2.4*i,l=sqrt((i+.5)/36)
   m.ball([R*.87*l*cos(a),-H-.107*sqrt(1-l*l),.177*l*sin(a)],[.016,.021,.018],i%2?'#c07050':'#95573a',15,6,4)
  }
  function segment(p,q,r,b,id){
   m.tube(5,7,u=>mix(p,q,u),u=>(r+(b-r)*u)*(1+.112*sin(PI*u)),shell,id)
   m.ball(p,[r*1.09,r*1.09,r*1.09],tint(base,1.17),id,8,5)
  }
  for(const s of [-1,1]){
   const eye=[s*.074,-H-.024,.164]
   segment([s*.054,-H,.106],eye,.023,.014,15)
   m.ball(eye,[.018,.019,.019],'#191527',15)
   if(lobster)m.tube(15,5,u=>[s*(.05+.294*u),-H-.134*sin(u*2),.136+.578*u],u=>.006*(1-.91*u),'#db9264',15)
   for(let i=0;i<(lobster?3:4);i++){
    const w=lobster?.9:1,z=.11-.098*i
    const id=16+i+(s===1?4:0)
    const a=[s*R*.68,-H,z],b=[s*.232*w,-H+.044,z*1.38]
    const c=[s*w*(.39-.024*i),-H-.023+sin(i)*.027,z*1.99]
    const d=[s*w*(.471-.024*i),-.089,z*2.22]
    const end=[s*w*(.5-.023*i),0,z*2.82]
    const r=kelp?.018:lobster?.022:.028
    segment(a,b,r,r,id);segment(b,c,r,r*.78,id)
    segment(c,d,.86*r,.64*r,id);segment(d,end,.68*r,.002,id)
   }
   const r=kelp?.027:lobster?.031:.041
   const wrist=[s*(lobster?.187:.229),-H+.066,lobster?.499:.364]
   const elbow=[s*.237,-H+.057,.195]
   segment([.069*s,-H,.107],elbow,r,r,15)
   segment(elbow,wrist,r,r*.82,15)
   const [x,y,z]=wrist
   m.ball(wrist,[r*1.21,r*1.43,r*2.07],shell,15,12,8)
   for(const sign of [-1,1])m.tube(8,6,u=>[x-s*u*.031,y+sign*(r*.69+.029*sin(PI*u)-.018*u),z+.027+.096*u],u=>r*.81*(1-.92*u),u=>u>.42?'#f9c69c':tint(base,1.32),15)
  }
 }
}

const shelfMotion=`
void moveShelf(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float a=.87*t+seed;
 float h=max(0.,-p.y);
 if(part<1.5){
  float reach=smoothstep(.16,.49,length(p.xz));
  p.y-=h*.28*reach*sin(a+11.*p.z+3.*p.x);
 }else if(part<2.5){
  float flex=smoothstep(.14,.4,h);
  p.x+=.028*flex*sin(a-6.*h);
  p.z+=.016*flex*cos(1.3*a+9.*p.x);
 }else if(part<3.5){
  p.z+=.027*h*sin(a);
 }else if(part<4.5){
  float reach=smoothstep(.229,.48,length(p-vec3(0.,-.29,0.)));
  p.xz+=.024*reach*vec2(sin(a+8.*p.z),cos(a+9.*p.x));
 }else if(part<5.5){
  float reach=smoothstep(.39,.74,h);
  p.x+=.054*reach*cos(2.*a+4.*p.z);
  p.z+=.028*reach*sin(a+7.*p.x);
 }else if(part<7.5){
  // Bending increases from the anchored peduncle to the colony tip.
  float k=part==6.?.075:.114;
  p.x+=k*h*h*sin(a-2.*h);
  n.y+=2.*k*h*(sin(a-2.*h)-h*cos(a-2.*h))*n.x;
 }else if(part>8.5&&part<11.5){
  float k=sin(2.*a-14.*p.x);
  p.z+=k*.008*(1.-smoothstep(.043,.165,h));
  if(part==11.)p.z+=smoothstep(.31,.57,h)*.026*sin(a);
 }else if(part==12.){
  p.z+=sign(p.z)*.048*sin(1.9*a+8.*p.x)*smoothstep(.12,.39,h);
 }else if(part==13.||part==14.){
  color*=1.+.12*sin(1.4*a+11.*p.x+7.*p.z);
  if(part==13.)p.y*=1.+.047*sin(2.6*a)*smoothstep(-.06,.19,p.x);
  else{
   float wave=4.*a+16.*p.x+11.*p.z;
   p.x+=.03*sin(wave)*smoothstep(.17,.41,length(p.xz));
   p.y-=.012*(1.+sin(wave));
  }
 }else if(part==15.){
  float reach=smoothstep(.26,.6,p.z);
  p.y+=.029*reach*sin(2.9*a+sign(p.x));
 }else if(part>15.5){
  // Alternate footholds while keeping the limb roots under the shell.
  float phase=4.1*a+part*3.14+step(19.5,part)*2.8;
  float foot=1.-smoothstep(.013,.15,h);
  p.y-=.031*foot*max(0.,sin(phase));
  p.x+=.033*foot*cos(phase);
 }
 n=normalize(n);
}
`
