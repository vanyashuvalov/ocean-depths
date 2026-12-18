// Bell diameter, dorsal mantle length or total length is one local unit.
// Parts 1–6 are jelly tissues, 10–12 squid, 20–23 krill and 30–42 seals.
function buildDrift(m,kind){
 const {sin,cos,PI,min,max,floor,sqrt}=Math,tw=PI*2
 const sphere=(p,r,color,id)=>m.ball(p,[r,r,r],color,id)
 const loop=(a,r,y)=>[cos(a)*r,y,sin(a)*r]
 const tint=(a,b,u)=>'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*u).toString(16).padStart(2,'0')).join('')
 if(kind==='moon'||kind==='egg'){
  const egg=kind==='egg',id=egg?5:1
  // The oral surface is tilted toward the viewer to show the four horseshoes.
  m.grid(112,24,(u,v)=>{
   const a=tw*u,b=PI*v,h=egg?.156:.097
   const r=sin(b)*(.49+.01*cos(a*(egg?16:8)))
   return loop(a,r,-h*cos(b)-.043*sin(b)**2+.018*cos(16*a)*sin(b)**8)
  },(u,v)=>{
   const veins=.09*(1+cos(16*u*tw))*(sin(v*PI)**3)
   const rim=Math.exp(-55*(v-.51)**2)
   return tint(egg?[222,195,160]:[147,172,220],[242,252,255],min(1,.18+veins+.73*rim))
  },id)
  if(egg){
   m.ball([0,.112,0],[.273,.168,.275],(u,v)=>tint([255,222,102],[249,138,20],v),id,32,20)
  }
  for(let j=0;j<4;j++){
   const a=j*PI/2+.29
   if(!egg)m.tube(30,7,u=>{
    const b=(u-.5)*5.23
    return [cos(a)*(.194+.086*cos(b))-.085*sin(a)*sin(b),.075,sin(a)*(.194+.086*cos(b))+.085*cos(a)*sin(b)]
   },.026,'#9258af',id)
   m.grid(egg?80:32,7,(u,v)=>{
    const b=a+u*(egg?5:1.7)+.21*sin(u*19)
    const r=(egg?.16:.054)+(.14*v-.044)*(1-u*.64)+.031*sin(44*u+v*4)
    return loop(b,r,(egg?.18:.08)+u*(egg?1.27+.12*j:.247)+.019*v*sin(u*69))
   },(u,v)=>v>.79?'#fffbf2':egg?'#ffe2b6':'#cb96db',id+1)
  }
  for(let i=0;i<48;i++){
   const a=i*tw/48,l=egg?1.05+.96*(.5+.5*cos(i*5.1)):.064+.04*sin(8*i)
   m.tube(egg?32:5,4,u=>loop(a+.08*u*sin(u*19+i),.477-u*(egg?.224:.006)+.03*u*sin(u*28+i),-.036+l*u),
    u=>.005-.002*u,i%3?'#f8e8d9':'#b9daff',id+1)
  }
  return
 }
 if(kind==='market'){
  // The mantle ends at the collar. The two feeding tentacles extend
  // beyond the shorter ring of eight arms and end in expanded clubs.
  const mantle=v=>.121*sqrt(1-v)*(.82+v)
  m.grid(32,38,(u,v)=>{
   const r=mantle(v)
   return [v-.5,r*sin(tw*u),r*cos(tw*u)]
  },(u,v)=>v<.04?'#ffd5ac':sin(tw*u)>.36?'#ffedda':cos(87*v+u*26)>.76?'#ce7154':'#ebae8e',10)
  // Each lateral eye is a shallow optical dome recessed into a broad
  // head. The corneal reflection comes from the scene light.
  m.grid(48,32,(u,v)=>{
   const a=tw*u,w=sin(v*PI)**.53
   return [-.672+.222*v,.003+.079*sin(a)*w,.103*cos(a)*w]
  },(u,v)=>tint([159,73,56],[244,202,168],.56+.27*sin(u*tw)+.11*cos(88*v+u*tw*9)),10)
  for(const s of [-1,1]){
   m.grid(16,28,(u,v)=>{
    const w=sin(PI*v)**.9
    return [v*.52-.023-.09*w,s*(.032+.182*w+.094*w*cos(tw*u))*(1-v*.68),.018*w*sin(tw*u)]
   },(u,v)=>v<.6?'#e58d70':'#f2bb9e',11)
   m.grid(48,26,(u,v)=>{
    const a=tw*u,h=.115-.018*v*v-.041*v**8
    const rim=.003*Math.exp(-((v-.84)**2)*160)
    return [-.561+.057*cos(a)*v,-.004+.049*sin(a)*v,s*(h+rim)]
   },(u,v)=>{
    const a=tw*u
    if(v<.435+.042*cos(2*a))return '#091824'
    if(v<.5)return '#314348'
    // A silver annulus blends into the chromatophores of the skin.
    if(v<.785)return tint([87,125,132],[234,231,203],.49+.32*sin(a)+.14*sin(a*16))
    return tint([111,58,43],[209,132,97],.53+.38*cos(a*5))
   },10)
  }
  for(let j=0;j<10;j++){
   const a=j*tw/10,long=j===2||j===7
   m.tube(24,7,u=>{
    const rad=.047+.058*u+.025*sin(u*6+a)*u
    return [-.585-u*(long?.607:.275+.04*sin(j*3)),rad*sin(a),rad*cos(a)]
   },u=>.004+.019*(1-u)**2+(long?.017*sin(PI*u**5)**2:0),j%2?'#ffb899':'#dc8165',12)
  }
  return
 }
 if(kind==='krill'){
  const pose=u=>[-.48+.92*u,-.085*sin(u*PI)+.074*u*u,0]
  m.ball([-.285,-.043,0],[.203,.105,.109],'#f0ad8d',20,20,12)
  for(let i=0;i<7;i++){
   const p=pose(.39+i*.094),r=.097-i*.009
   m.ball(p,[.092,r,r*.83],(u,v)=>v>.6?'#ffdfa9':v<.26?'#e36346':'#f68958',20)
  }
  for(const s of [-1,1]){
   sphere([-.444,-.085,s*.085],.052,'#1a2130',20)
   sphere([-.467,-.109,s*.12],.013,'#ffffff',20)
   m.tube(10,4,u=>[-.45-.39*u,-.084-.046*sin(u*3)-.05*s*u,.07*s+.044*u],u=>.007-.005*u,'#e68c75',20)
   for(let i=0;i<7;i++){
    m.tube(8,4,u=>[-.38+.041*i+.078*u-.13*u*u,.008+.19*u-i*.008,s*(.055+.052*u)],u=>.013-.009*u,'#fca37b',21)
   }
   for(let i=0;i<5;i++){
    const [x,y]=pose(.446+i*.092)
    m.tube(8,5,u=>[x+.067*u,y+.018+.136*u,s*.045],u=>.008+.017*sin(PI*u),'#ffbb87',22)
   }
   m.ball([.418,.075+.04*s,0],[.082,.033,.027],'#f7976b',20)
  }
  return
 }
 const lion=kind==='lion',id=lion?40:30
 // Profile rings are joined with a uniform Catmull–Rom spline. Both species
 // share a rig but differ in neck length, skull, external ears and gait.
 const sections=lion?
 [[-.497,-.083,0],[-.475,-.079,.026],[-.431,-.081,.035],[-.391,-.098,.058],[-.347,-.094,.067],[-.276,-.068,.067],[-.178,-.025,.093],[-.06,-.006,.108],[.078,.006,.097],[.23,.008,.067],[.345,.01,.034],[.377,.01,0]]:
 [[-.497,-.05,0],[-.48,-.053,.034],[-.448,-.061,.046],[-.418,-.069,.064],[-.374,-.064,.076],[-.3,-.037,.087],[-.19,-.01,.118],[-.059,.002,.126],[.095,.01,.117],[.26,.012,.076],[.358,.017,.037],[.38,.018,0]]
 m.grid(52,68,(u,v)=>{
  const q=v*(sections.length-1),i=min(floor(q),sections.length-2),w=q-i
  const [x,y,r]=sections[i].map((b,j)=>{
   const a=sections[max(0,i-1)][j],d=sections[min(sections.length-1,i+2)][j],e=sections[i+1][j]
   return b+.5*w*(e-a+w*(2*a-5*b+4*e-d+w*(3*(b-e)+d-a)))
  })
  return [x,y+r*sin(tw*u),.93*r*cos(tw*u)]
 },(u,v)=>{
  const h=sin(tw*u)
  const shade=min(1,max(0,.49+h*.49+.088*sin(13*v+tw*u)))
  const light=lion?[166,115,78]:[214,213,198]
  return tint(lion?[74,52,46]:[75,90,104],light,shade**1.34)
 },id)
 m.ball([-.487,lion?-.089:-.064,0],[.013,.013,.025],'#26202a',id)
 for(const s of [-1,1]){
  const a=lion?-.408:-.431,b=lion?-.105:-.079,z=(lion?.043:.052)*s
  m.ball([a,b,z],[.016,.014,.009],lion?'#432920':'#515052',id)
  m.ball([a-.003,b-.001,z+s*.005],[.012,.011,.01],'#151824',id)
  sphere([a-.006,b-.005,z+s*.014],.0028,'#fff8db',id)
  if(lion)m.ball([-.33,-.093,.061*s],[.018,.006,.006],'#543931',id)
  const y=lion?-.077:-.048
  m.ball([-.464,y,.018*s],[.028,.018,.019],lion?'#bb8966':'#c6c5b9',id)
  m.tube(12,5,u=>[-.488+.065*u,y+.013+.006*sin(PI*u),s*(.019+.022*u)],u=>.0025*sin(PI*u),'#322835',id)
  for(let j=0;j<6;j++){
   m.tube(9,4,u=>[-.481+j*.003+.077*u*u,y+u*(j-2)*.01,s*(.028+.062*u)],u=>.0016-.0014*u,'#f4ebde',id)
  }
  const fin=lion?'#493535':'#596975'
  // Broad shoulders taper into a curved paddle. Offset the two
  // strokes slightly so both flippers can be read in profile.
  m.grid(24,32,(u,v)=>{
   const a=u*tw,r=sin(PI*v)**.52
   return [(lion?-.166:-.182)+(lion?.253:.167)*v-.048*r+(.066-.029*v)*r*cos(a),
    .033+(lion?.129:.094)*v+.021*r*sin(a)+.021*s*v,
    s*((lion?.052:.075)+(lion?.274:.108)*v)]
  },fin,id+1)
  m.grid(36,26,(u,v)=>{
   const a=u*tw,r=sin(PI*v)**.34,tip=.008*(1-cos(a*10))*v**8
   return [.316+v*.184-tip,.014+s*(.007+.036*v)+(.018+.024*v)*r*cos(a),s*(.008+.049*v)+.016*r*sin(a)]
  },fin,id+2)
 }
}

const driftMotion=`
void moveDrift(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float a=t+seed*2.73;
 if(part<9.){
  bool egg=part>4.;
  float f=sin(a*(egg?1.8:2.95));
  float u=max(0.,p.y);
  float r=1.-(.072+.07*f)*exp(-3.*u);
  p.xz*=r;
  p.y*=1.+.11*f*exp(-5.*u);
  p.x+=u*.117*sin(5.*u-a);
  p.z+=u*.097*cos(4.*u-a);
  float b=(egg?.34:.91)+.16*sin(.79*a);
  mat2 tilt=mat2(cos(b),sin(b),-sin(b),cos(b));
  p.yz=tilt*p.yz;n.yz=tilt*n.yz;
 }else if(part<19.){
  if(part>11.5){
   float u=max(0.,-.59-p.x);
   p.y+=.137*u*sin(u*11.-a*4.);
   p.z+=.15*u*cos(u*9.-a*3.);
  }else if(part>10.5){
   p.z+=.31*p.y*sin(a*6.-8.*p.x);
  }else p.yz*=1.-.081*smoothstep(-.5,.06,p.x)*pow(.5+.5*sin(a*3.5),4.);
 }else if(part<29.){
  if(part>21.5)p.x+=.46*max(0.,p.y)*sin(a*13.+p.x*18.);
  else if(part>20.5)p.x+=.17*p.y*sin(a*9.+p.x*16.);
  p.y+=max(0.,p.x)*.32*pow(.5+.5*sin(a*4.),5.);
 }else{
  bool lion=part>39.;
  bool fore=abs(part-(lion?41.:31.))<.4;
  if(!lion&&!fore){
   float grain=sin(p.x*157.+p.z*75.)+cos(p.y*189.+p.x*72.)+sin(p.z*177.-p.y*47.);
   color*=1.-.44*smoothstep(1.15,2.34,grain)*smoothstep(-.46,-.27,p.x);
  }
  // Sea lions propel with their front flippers, harbour seals sweep the hind pair.
  if(fore){
   float stroke=sin(a*(lion?3.4:1.8)-abs(p.z)*3.8+sign(p.z)*.16);
   float reach=max(0.,abs(p.z)-.08);
   p.y+=reach*(lion?.74:.31)*stroke;
   p.x+=reach*(lion?.46:.17)*cos(a*3.4-abs(p.z)*3.8);
   p.z*=1.-.18*stroke*stroke*smoothstep(.08,.32,abs(p.z));
   n.z-=sign(p.z)*stroke*.58*n.y;
  }
  float u=max(0.,p.x+.13);
  float k=lion?.11:.29,w=a*(lion?2.2:4.2)-p.x*5.;
  p.z+=u*u*k*sin(w);
  n.x-=n.z*k*u*(2.*sin(w)-5.*u*cos(w));
  p.y+=.038*u*cos(w);
 }
}
`
