// Rock-dwelling species use their point of contact as origin. The radial
// sea star instead rests against a nearly vertical face around its centre.
function buildBottom(m,kind){
 const {PI,sin,cos,sqrt,abs,pow}=Math,T=2*PI
 let seed=651
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const lerp=(p,q,u)=>p.map((n,i)=>n+(q[i]-n)*u)
 function curve(a,b,c){
  return u=>lerp(lerp(a,b,u),lerp(b,c,u),u)
 }
 function bead(p,r,col,id){m.ball(p,[r,r,r],col,id,8,6)}
 function limb(a,b,c,r,s,color,id){
  m.tube(8,8,curve(a,b,c),u=>r+(s-r)*u,color,id)
 }
 if(kind==='crab'||kind==='redcrab'){
  const rock=kind==='redcrab',shell=rock?'#96291e':'#705048',leg=rock?'#df482c':'#bb7656'
  const tip=rock?'#261527':'#fff0c9',cream=rock?'#ec9061':'#fccc97'
  // The upper carapace tips towards the viewer. Only the lateral edges
  // carry teeth. The two species differ especially in the size and tips of the claws.
  m.grid(112,22,(u,v)=>{
   const a=u*T,l=sin(v*PI),r=l*(1+.036*pow(abs(cos(a)),3)*sin(a*24))
   const h=cos(v*PI)*(rock?.177:.16)+.012*cos(6*a)*l*l
   return [.485*r*cos(a),-(rock?.297:.34)-h-(rock?.094:.15)*r*sin(a),-(rock?.317:.354)*r*sin(a)+h*.38]
  },(u,v)=>v>.54?cream:v>.46?leg:sin(41*u+cos(v*21))*cos(u*101+v*30)>.61?leg:shell,1)
  // Paired maxillipeds cover the mouth. Short sensory antennae project
  // between the raised eye stalks rather than sprouting from the shell.
  m.ball([0,-.259,.282],[.127,.082,.038],'#3e2128',1)
  for(const s of [-1,1]){
   const P=(x,y,z)=>[x*s,y,z]
   m.ball(P(.052,-.248,.3),[.046,.063,.033],leg,1)
   limb(P(.063,-.301,.293),P(.07,-.423,.37),P(.148,-.45,.487),.011,.002,cream,1)
   for(let j=0;j<9;j++){
    const u=(j+.5)/10,a=PI*u*.48
    const x=.476*cos(a),z=.302*sin(a)
    limb(P(x*.94,-.334+.115*sin(a),z*.93),P(x,-.343+.115*sin(a),z),P(x*1.042,-.362+.115*sin(a),z*1.054),.022,.001,leg,1)
   }
   for(let i=0;i<4;i++){
    // Alternate stance and recovery on opposite sides of the shell.
    const gait=10+i+(s>0?4:0)
    const z=.115-.117*i,k=(rock?.769:.854)-.051*i-.02*i*i
    const A=P(.28,-.28,z),B=P(k,-(rock?.269:.345)-.075*sin(1.15*i)+.017*s,z*1.85),C=P(k+.15,-.135,z*2.45)
    limb(A,P(k-.1,-.235,z*1.5),B,.059,.037,leg,gait)
    bead(B,.041,cream,gait)
    limb(B,P(k+.1,-.235,z*2.1),C,.037,.023,leg,gait)
    limb(C,P(k+.2,-.048,z*2.7),P(k+.158,-.007,z*3),.026,.002,tip,gait)
   }
   limb(P(.18,-.342,.215),P(.208,-.376,.307),P(.21,-.407,.327),.037,.024,leg,1)
   bead(P(.21,-.407,.327),.035,'#112337',1)
   bead(P(.21,-.419,.357),.009,'#ffffff',1)
   // Rock crab has heavy, square palms with black hooked fingers.
   // Dungeness chelae are paler, narrower and carried farther forward.
   const ex=rock?.572:.693,cy=rock?-.224:-.321
   const elbow=P(ex,-.183,.224)
   limb(P(.24,-.252,.114),P(ex-.09,-.129,.193),elbow,rock?.093:.069,.059,shell,2)
   limb(elbow,P(ex+.071,cy,.35),P(ex-.084,cy,.446),.062,rock?.103:.067,leg,2)
   const chela=(x,y,z)=>P(ex+x,cy+y,z)
   m.grid(26,22,(u,v)=>{
    const a=v*T,q=sin(PI*u)**(rock?.32:.49),r=rock?.125:.079
    return chela(-.011-.317*u,-.03+.07*u+q*r*sin(a),.382+.178*u+q*r*.68*cos(a))
   },(u,v)=>u>.89?tip:v<.38?leg:rock?'#bb3929':'#d89170',2)
   const point=rock?-.467:-.538
   limb(chela(-.217,.066,.519),chela(point+.077,.102,.61),chela(point,.003,.633),.054,.003,tip,2)
   limb(chela(-.202,-.047,.507),chela(point+.116,-.122,.606),chela(point+.022,-.021,.636),.047,.004,tip,2.3)
   for(let j=0;j<4;j++)bead(chela(-.308-.024*j,.052,.575+.009*j),.009,tip,2)
  }
 }else if(kind==='abalone'){
  m.ball([0,-.066,0],[.476,.065,.298],'#412636',0)
  // Concentric ridges grow around an offset apex with open respiratory pores.
  function cap(u,v){
   const a=T*u,r=v*(1+.019*sin(15*a+v*2))
   return [.49*cos(a)*r-.232*(1-r),-.094-.227*(1-r*r)+.006*sin(87*v)-.083*r*sin(a),-.33*r*sin(a)+.06*(1-v*v)]
  }
  m.grid(80,65,cap,(u,v)=>{
   const f=sin(v*52+sin(19*u))+sin(67*u+v*7)
   return v>.946?'#e57655':f>1.31?'#9e997c':f<-.9?'#602435':f>.38?'#c25c46':'#89322a'
  },0)
  for(let i=0;i<5;i++){
   const p=cap(.724+.036*i,.714+.036*i)
   bead(p,.032,'#ffa268',0)
   bead([p[0],p[1]-.012,p[2]+.013],.022,'#291925',0)
  }
  for(let i=0;i<27;i++){
   const a=i*T/27,x=.425*cos(a),z=.254*sin(a)
   limb([x,-.055,z],[x*1.16,-.073,z*1.16],[x*1.21,-.135+.085*rnd(),z*1.31],.008,.001,'#ba745d',.4)
  }
 }else if(kind==='cucumber'){
  function skin(u,a,h=0){
   const r=.117*pow(sin(PI*u),.26)*(1+.049*cos(46*u)+.046*sin(a*7))+h
   return [u-.5,-.121-r*cos(a),.079*sin(6*u)+r*sin(a)]
  }
  m.grid(60,24,(u,v)=>skin(u,T*v),(u,v)=>sin(47*u+73*v)>.42?'#b23b26':'#892437',3)
  for(let i=0;i<78;i++){
   const u=.035+.93*(Math.floor(i/6)+rnd()*.82)/13,a=(i%6-2.5)*.71+.20*rnd(),b=skin(u,a,-.009),e=skin(u,a,.013+.036*rnd())
   e[0]+=.029*(rnd()-.5)
   limb(b,lerp(b,e,.7),e,.018,.005,t=>t>.67?'#ffd687':t>.38?'#e3753b':'#a03828',3)
  }
 }else if(kind==='sunflower'){
  const orange='#f97539',peach='#ffbd6e'
  m.ball([0,0,0],[.164,.164,.082],orange,4,30,12)
  for(let i=0;i<21;i++){
   const a=i*T/21,l=.427+.071*rnd()
   const arm=u=>{
    const r=.102+u*(l-.102),b=a+.118*sin(u*5+i)*u+.058*u
    return [cos(b)*r,sin(b)*r,.019*sin(u*5+i)*u]
   }
   m.tube(19,10,arm,u=>.048*pow(1-u*.999,.52),u=>u>.89?peach:i%3?orange:'#db5432',4)
   for(let j=0;j<11;j++){
    const p=arm(j/12)
    p[2]+=.047*sqrt(1-j/12)
    bead(p,.006,j%2?peach:'#fd9b56',4)
   }
  }
  for(let i=0;i<83;i++){
   const r=.15*sqrt(rnd()),a=T*rnd()
   bead([r*cos(a),r*sin(a),.08*sqrt(1-(r/.164)**2)],.007,peach,4)
  }
 }else if(kind==='plumose'){
  m.grid(22,38,(u,v)=>{
   const r=.121+.071*pow(1-u,9)+.12*pow(u,8)+.004*cos(16*T*v)
   return [.044*sin(4*u)+r*cos(T*v),-.764*u,r*sin(T*v)]
  },u=>u<.3?'#ce947c':'#fce0bb',5)
  // The short feeding tentacles follow a folded, fluted oral disc.
  m.grid(96,11,(u,v)=>{
   const a=u*T,r=v*(.24+.044*cos(6*a))
   return [r*cos(a)-.027,-.711-.079*v*cos(6*a)-.045*sin(PI*v),r*sin(a)]
  },'#ffc89a',5)
  for(let i=0;i<352;i++){
   const a=T*i/328,r=.17+rnd()*.102,h=.704+.076*cos(6*a)+rnd()*.058
   const at=(r,y)=>[r*cos(a)-.027,-y,r*sin(a)]
   const root=at(r*.67,h-.062),tip=at(r+.161*rnd(),h+.036+.139*rnd())
   limb(root,at(r+.03,h+.153),tip,.019,.004,u=>u>.45?'#fff7e9':i%3?'#ffe4c2':'#edba93',5)
  }
 }else if(kind==='prawn'){
  // A vaulted abdomen tapers into overlapping plates and a broad tail fan.
  // An uninterrupted shell carries six overlapping abdominal plates.
  // White lateral spots occur on the first and fifth segments.
  function shell(u,v){
   const a=T*v,x=u*.809-.386
   const f=Math.max(0,(u-.446)/.554)
   const r=.103*sqrt(1-pow(1-u,18))*(1-.65*pow(f,1.25))*(1+.054*sin(6*T*f))
   return [x,-.217-.017*sin(PI*u)+.104*f*f+r*cos(a),r*.77*sin(a)]
  }
  m.grid(124,34,shell,(u,v)=>{
   if(u<.445&&abs(abs(cos(v*T))-.49)<.094)return '#ffdeb5'
   if(u>.445&&((u-.445)/.555*6)%1>.81)return '#ffb77d'
   return cos(v*T)>.28?'#fa9369':'#ce462d'
  },6)
  for(const i of [1,5])for(const side of [.25,.75]){
   const x=.446+.554*(i-.5)/6
   bead(shell(x,side),i===1?.026:.019,'#ffefd5',6)
  }
  limb([-.33,-.272,0],[-.42,-.281,0],[-.5,-.345,0],.032,.002,'#fc9160',6)
  for(const s of [-1,1]){
   bead([-.364,-.278,s*.055],.026,'#241e2a',6)
   bead([-.373,-.288,s*.077],.006,'#ffffff',6)
   for(let i=0;i<5;i++){
    const x=-.306+.065*i,k=.074*s
    limb([x,-.177,k*.5],[x-.053,-.122,k],[x-.082,-.092,k],.012,.008,'#ffc99d',6)
    limb([x-.082,-.092,k],[x-.103,-.042,k],[x-.168+.047*i,-.003,k*1.35],.009,.002,'#ed6d50',6)
    const p=shell(.47+i*.094,s>0?.118:.882)
    limb(p,[p[0]+.014,p[1]+.055,k],[p[0]+.064,p[1]+.063,k],.011,.003,'#ffa66b',6.4)
   }
   m.ball([.431,-.116+s*.021,s*.031],[.069,.022,.042],'#ed795e',6)
   for(let i=0;i<2;i++){
    const path=curve([-.338,-.235,.032*s],[-.56,-.517+i*.21,.11*s],[-.756-i*.131,-.33+.094*s,.25*s])
    m.tube(21,6,path,u=>.005-.003*u,'#ffae83',7)
   }
  }
 }
}
const bottomMotion=`
void moveBottom(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float a=t+seed;
 if(part>=10.){
  // The CPU supplies progress along the ledge in seed. The legs stop
  // when the animal pauses, but its claws continue probing for food.
  float foot=smoothstep(.31,.63,abs(p.x));
  float phase=seed*16.54+3.14159*mod(part+step(14.,part),2.);
  p.x-=foot*.121*sin(phase);
  p.y-=foot*.108*max(0.,-cos(phase));
 }else if(part>.3&&part<.5){
  p.y+=.015*sin(t*2.+p.x*24.+seed)*smoothstep(.35,.54,length(p.xz));
 }else if(part>1.5&&part<2.5){
  if(part>2.2)p.y-=.057*smoothstep(.516,.638,p.z)*(.5+.5*sin(1.54*a+sign(p.x)));
  p.y+=.035*sin(2.*a+sign(p.x))*smoothstep(.22,.55,p.z);
 }else if(part>2.5&&part<3.5){
  float wave=sin(a*.78+p.x*10.);
  p.z+=.028*wave;
  p.y*=1.+.07*wave;
 }else if(part>3.5&&part<4.5){
  float tip=smoothstep(.15,.48,length(p.xy));
  p.z+=.025*cos(.57*a+10.*p.x+7.*p.y)*tip;
  p.xy+=.028*tip*vec2(-p.y,p.x)*sin(.63*a+16.*p.x-11.*p.y);
 }else if(part>4.5&&part<5.5){
  float h=-p.y;
  p.x+=h*h*.065*sin(a*.8+2.*h);
  p.y+=.018*cos(2.*a+18.*p.x)*smoothstep(.68,.91,h);
  n.y+=n.x*.13*h*sin(a*.8+2.*h);
 }else if(part>6.2&&part<6.5){
  p.x+=.023*sin(a*5.+p.x*42.)*smoothstep(-.16,-.07,p.y);
 }else if(part>6.5){
  p.y+=.047*sin(2.6*a+5.*p.x)*smoothstep(.38,.84,-p.x);
 }
}`
