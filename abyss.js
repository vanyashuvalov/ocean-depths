// Family 15. Dimensions are normalized to the measurement on each card.
// A fish points along −X. Cephalopods hang vertically, facing +Z.
function buildAbyss(m,kind){
 const {PI,sin,cos,sqrt,abs,pow,min,max,round,exp}=Math,T=2*PI
 const tint=(a,k)=>'#'+a.map(x=>round(min(255,max(0,k*x))).toString(16).padStart(2,'0')).join('')
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
 const orb=(p,r,c,h)=>m.ball(p,r,c,h,10,7)
 const line=(p,q,r,s,c,h)=>m.tube(3,6,u=>mix(p,q,u),u=>r+(s-r)*u,c,h)
 function fin(a,b,c,d,col,h){
  m.grid(13,10,(u,v)=>{
   const p=mix(mix(a,b,v),mix(c,d,v),u)
   p[2]+=.005*sin(PI*v)*sin(PI*u)
   return p
  },(u,v)=>tint(col,.81+.17*u+.09*cos(v*T*4+u)),h)
 }
 if(['tripod','abyssRat','lizard','whiplash'].includes(kind)){
  const tripod=kind==='tripod',rat=kind==='abyssRat',eel=kind==='lizard'
  const h=tripod?1:rat?2:eel?3:4,Y=tripod?-.81:0
  // (x, centre, half height, half width). The whipnose model is
  // deliberately upside down, with jaws and lure below the snout.
  const rows=tripod?[[-.5,.01,.006,.004],[-.451,.006,.021,.026],[-.39,.002,.04,.041],[-.31,0,.052,.043],[-.19,0,.055,.041],[-.02,0,.049,.037],[.147,0,.037,.024],[.28,0,.019,.012],[.374,0,.012,.006]]:
   rat?[[-.5,.013,.002,.003],[-.48,-.003,.034,.033],[-.426,-.013,.067,.052],[-.364,0,.085,.056],[-.273,.003,.094,.059],[-.172,.009,.076,.051],[-.041,.013,.05,.036],[.10,.012,.036,.022],[.27,.008,.019,.01],[.5,.004,.001,.001]]:
   eel?[[-.5,.034,.005,.009],[-.47,.025,.021,.036],[-.405,.009,.047,.063],[-.315,0,.073,.077],[-.195,.004,.077,.069],[-.065,.002,.069,.057],[.104,-.002,.058,.045],[.246,0,.036,.021],[.381,.005,.023,.01]]:
   [[-.5,.05,.02,.018],[-.455,.032,.036,.04],[-.39,.012,.063,.064],[-.29,-.001,.092,.085],[-.171,.006,.093,.077],[-.045,.007,.081,.063],[.096,.009,.073,.049],[.23,0,.049,.033],[.365,0,.02,.012]]
  const top=tripod?[76,94,102]:rat?[85,83,91]:eel?[130,147,156]:[75,64,76]
  const low=tripod?[209,210,197]:rat?[150,142,142]:eel?[223,211,199]:[43,43,61]
  function profile(u){
   const j=(rows.length-1)*u,i=min(rows.length-2,Math.floor(j))
   return mix(rows[i],rows[i+1],j-i)
  }
  m.grid(56,34,(u,v)=>{
   const [x,y,b,a]=profile(u)
   return [x,Y+y-b*cos(v*T),a*sin(v*T)]
  },(u,v)=>tint(mix(top,low,.5-.5*cos(T*v)),.97+.07*sin(83*u+sin(v*7))*cos(62*v)+.08*cos(14*v+6*u)),h)
  if(!rat){
   for(const d of [-1,1])fin([.342,Y,0],[.342,Y+.017*d,0],[.463,Y,0],[.5,Y+d*(tripod?.073:.087),0],top,h)
   const x=tripod?-.084:eel?-.137:.053,a=eel?.165:tripod?.125:.09
   fin([x,Y-.046,0],[x+.178,Y-.028,0],[x+.051,Y-a,0],[x+.133,Y-.075,0],top,h)
   fin([.08,Y+.029,0],[.218,Y+.016,0],[.166,Y+.097,0],[.223,Y+.06,0],top,h)
  }else{
   fin([-.299,-.075,0],[-.16,-.054,0],[-.242,-.183,0],[-.189,-.1,0],top,h)
   for(const s of [-1,1])m.grid(42,7,(u,v)=>{
    const [x,y,b]=profile(.56+.44*u)
    return [x,y+s*(b*.86+.041*v*pow(sin(u*PI),.62)),.004*sin(v*PI)]
   },(u,v)=>tint(top,.86+.18*cos(119*u+v)),2)
   line([-.453,.043,0],[-.442,.088,0],.005,.001,'#bca892',2)
  }
  for(const s of [-1,1]){
   const r=tripod?.009:eel?.017:rat?.032:.009
   const x=rat?-.412:eel?-.366:tripod?-.441:-.383
   const y=Y+(rat?-.02:eel?-.031:tripod?-.006:.026),z=s*(rat?.051:eel?.06:tripod?.027:.061)
   orb([x,y,z],[r,r,r*.54],eel?'#b99464':'#807b76',h)
   orb([x,y,z+s*r*.36],[r*.81,r*.8,r*.41],'#141520',h)
   orb([x-r*.29,y-r*.31,z+s*r*.76],[.13*r,.11*r,.06*r],'#c6e0ec',h)
   if(h<4){
    const end=eel?.077:rat?.059:.041
    m.tube(13,6,u=>[-.496+(eel?.183:.104)*u,Y+(eel?.034:rat?.021:.013)+u*.011-.014*sin(PI*u),end*s*sqrt(u)],.003,'#4f3438',h)
   }
   if(tripod){
    // Two pelvic filaments and one caudal filament are load bearing.
    // The higher, paired feelers face the flow and remain free to move.
    m.tube(16,7,u=>[-.216+.08*u,Y+.031+.779*u,s*(.019+.32*u)],u=>.01-.006*u,'#ab9f91',1)
    fin([-.25,Y+.02,s*.02],[-.19,Y+.025,s*.04],[-.21,Y+.16,s*.066],[-.16,Y+.087,s*.051],low,h)
    for(let i=0;i<2;i++)m.tube(15,6,u=>[-.26-.33*u+.13*sin(PI*u),Y-.32*u+i*.07*u,s*(.036+.244*u)],u=>.006-.004*u,'#dacaba',5)
   }else{
    const y0=eel?.044:rat?.029:-.014
    fin([-.312,y0,s*.047],[-.221,y0+.014,s*.054],[-.201,rat?.118:.107,.146*s],[-.099,.067,.085*s],top,h)
    if(eel)fin([-.153,.042,.033*s],[-.086,.038,.049*s],[-.061,.102,.133*s],[.004,.066,.097*s],low,3)
    if(eel)for(let i=0;i<11;i++){
     const u=i/12,a=[-.489+u*.167,.04,s*(.025+.046*u)]
     line(a,[a[0]+.006,.016+.012*sin(i),a[2]],.004,.0007,'#ece0ba',3)
    }
   }
  }
  if(tripod)m.tube(20,7,u=>[.397+.06*u+.025*sin(u*PI),Y+.037+.773*u,0],u=>.009-.005*u,'#b7a998',1)
  if(h===4){
   // The jaw gap and flexible illicium are separate from the tail.
   m.tube(17,9,u=>[-.484+.159*u,-.057-.013*sin(PI*u),0],u=>.011+.023*u,'#4e3e47',4)
   for(let i=0;i<9;i++){
    const p=-.478+.014*i
    line([p,-.055,.008],[p+.006,-.018-.015*cos(7*i),.008],.0035,.0005,'#c1a68e',4)
   }
   m.tube(42,8,u=>[-.478-1.032*u,.052+.517*u+.068*sin(T*u),.05*sin(4*u)],u=>.011-.006*u,'#7d6b60',6)
   orb([-1.51,.569,-.038],[.054,.029,.03],'#b1e8d8',6)
  }
  return
 }
 if(kind==='dumbo'){
  // The arm web is continuous with the mantle. Eight ribs continue
  // below its scalloped edge, each curling around a single sucker row.
  m.grid(80,36,(u,v)=>{
   const a=u*T,w=pow(v,3),r=.287*sqrt(max(0,1-(1-min(1,v*3.45))**2))
   const b=r*(1+.12*sin(7*v)-.098*cos(PI*v)+.12*w*cos(8*a))
   return [b*cos(a),-.5+.827*v+.064*w*cos(8*a),b*sin(a)-.045*sin(6*v)]
  },(u,v)=>tint(mix([230,197,173],[142,117,153],v),1+.05*cos(8*T*u)*v+.065*sin(143*u)*cos(57*v)),7)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   const arm=u=>{
    const b=.266-.036*sin(PI*u)+.076*sin(u*4.2)-.096*u*u,q=a+.23*sin(u*4.8+i)
    return [b*cos(q),.21+.263*u+.063*sin(PI*u),b*sin(q)]
   }
   m.tube(21,10,arm,u=>.074*(1-.89*u*u),(u,v)=>tint([188,141,131],.91+.12*cos(v*6)),7)
   for(let j=0;j<6;j++){
    const u=.24+.137*j,p=arm(u),r=.027-.014*u
    m.ball([p[0]-.029*cos(a),p[1]+.05*(1-u*u),p[2]-.031*sin(a)],[r,.67*r,r],'#f6dbc0',7,7,5)
   }
  }
  for(const s of [-1,1]){
   m.grid(25,16,(u,v)=>{
    const a=T*v,b=pow(sin(PI*u),.63)
    return [s*(.175+.407*u),-.298+.139*u+.084*b*sin(a),.136*b*cos(a)-.05*u]
   },(u,v)=>tint([229,168,137],.9+.092*cos(15*u+v)+.09*cos(T*v)),8)
   orb([.218*s,-.094,.163],[.059,.057,.058],'#967969',7)
   orb([.234*s,-.091,.193],[.041,.039,.041],'#392933',7)
   orb([.239*s,-.09,.215],[.023,.033,.024],'#151320',7)
   orb([.23*s,-.105,.234],[.006,.008,.005],'#bbc6d3',7)
  }
  return
 }
 if(kind==='bigfin'){
  // A short mantle and ten elbowed appendages, including the two
  // tentacles. Most of the total length belongs to the distal threads.
  m.grid(32,20,(u,v)=>{
   const r=.022*sin(PI*v)*(.72+.42*v)
   return [r*cos(T*u),-.498+.126*v,r*sin(T*u)]
  },(u,v)=>tint([202,153,125],.86+.08*cos(8*T*u)+.1*sin(15*v+u)),9)
  orb([0,-.366,0],[.021,.029,.023],'#d79e7a',9)
  for(const s of [-1,1]){
   m.grid(22,18,(u,v)=>{
    const a=T*v,w=pow(sin(PI*u),.64)
    return [s*(.009+.056*u),-.46-.047*w*cos(a)+.018*u,.011*w*sin(a)]
   },(u,v)=>tint([207,166,129],.84+.14*u+.067*cos(43*u-5*v)),9)
   orb([.016*s,-.363,.01],[.01,.011,.009],'#292029',9)
   orb([.015*s,-.366,.017],[.0034,.0027,.002],'#abd0d2',9)
  }
  for(let i=0;i<10;i++){
   const a=i*T/10+.26,s=sin(a),c=cos(a)
   const elbow=-.31+.023*sin(13*i),r=.117+.02*sin(7*i)
   // Preserve the sharp change of direction when the grid is coarsened.
   const p=[r*c,elbow,r*s]
   m.tube(8,7,u=>[c*(.007+(r-.007)*u),-.354+(elbow+.354)*u+.009*sin(PI*u),s*(.007+(r-.007)*u)],u=>.0047-.0028*u,'#e9c3a1',9)
   m.tube(32,6,u=>[p[0]+.064*u*u+.013*sin(6*u+i)*u,elbow+(.5-elbow-.074*(1+sin(i*3)))*u,p[2]+.041*u*cos(i*7+u)],u=>.0021-.0011*u,'#dfbda8',9)
  }
  return
 }
 if(kind==='harp'){
  // The common base grows into several vanes. Filaments and spherical
  // tips grow from each vane, not from the substrate.
  line([0,.012,0],[0,-.165,0],.014,.009,'#e9dcaa',10)
  for(let i=0;i<4;i++){
   const a=.18+i*PI*.5,c=cos(a),s=sin(a)
   const branch=u=>[.474*u*c,-.14-.136*u-.073*u*u,.474*u*s]
   m.tube(14,7,branch,u=>.012-.007*u,'#dbcdad',10)
   for(let j=0;j<10;j++){
    const p=branch(.08+j*.102),h=.278+.057*cos(j*5+i)-.111*(j/10)**2
    const path=u=>[p[0]+.032*c*u*u,p[1]-h*u,p[2]+.032*s*u*u]
    m.tube(8,5,path,u=>.005-.002*u,'#dccfbd',10)
    m.ball(path(1),[.012,.014,.012],'#ede8ce',10,7,5)
    if(!(j%3))m.ball(path(.66),[.014,.018,.014],'#fff0d6',10,7,5)
   }
  }
  return
 }
 if(kind==='pelagothuria'){
  // An open funnel, mouth upwards. Radial ridges are the supporting
  // tentacles of the swimming veil, not jellyfish stingers.
  m.grid(104,16,(u,v)=>{
   const a=u*T,r=.048+.426*v+.025*cos(a*13)*v*v
   return [r*cos(a),-.327*v*v+.049*sin(a*13)*v-.087*sin(PI*v),r*sin(a)]
  },(u,v)=>tint(mix([183,99,141],[127,104,157],v),.89+.17*cos(u*T*13)+.08*cos(v*13)),11)
  for(let i=0;i<13;i++){
   const a=T*i/13
   m.tube(14,6,u=>[(.043+.456*u)*cos(a),-.327*u*u-.087*sin(PI*u),(.043+.456*u)*sin(a)],u=>.015-.01*u,'#c699b4',11)
  }
  m.tube(26,18,u=>[.044*sin(u*PI*1.6),-.093+.53*u,0],u=>.079*pow(sin(PI*u),.64),u=>tint([189,97,124],.91+.13*cos(24*u)),11)
  return
 }
 if(kind==='sailPig'){
  // The large flexible sail is an unpaired dorsal appendage.
  m.grid(48,30,(u,v)=>{
   const r=pow(sin(u*PI),.43),a=T*v
   return [u-.5,-.126-.101*r*cos(a)-.048*(1-u)**2,.166*r*sin(a)]
  },(u,v)=>tint([198,141,56],.97+.093*cos(83*u)*cos(13*v)+.09*cos(T*v)),12)
  m.grid(25,18,(u,v)=>{
   const b=pow(1-u,.55),a=T*v
   return [.271+.51*u-.077*sin(PI*u)+.067*b*sin(a),-.168-.512*u-.13*sin(PI*u),.125*b*cos(a)]
  },(u,v)=>tint([215,152,51],.94+.09*cos(T*v*3)),12)
  for(const s of [-1,1]){
   for(let i=0;i<12;i++){
    const x=-.392+.071*i,z=.123*s*(1-.28*x*x)
    line([x,-.089,z],[x+.015,-.002,z*1.26],.035,.012,'#c99851',12)
   }
   for(let j=0;j<7;j++){
    const p=[-.454-.045*cos(PI*j/7),-.137-.035*sin(j),s*.103*sin(PI*j/7)]
    line([-.42,-.16,s*.044],p,.024,.019,'#96492f',12)
   }
  }
  return
 }
 throw Error('Missing abyssal model '+kind)
}
const abyssMotion=`
void moveAbyss(inout vec3 p,inout vec3 n,inout vec3 col,float channel,float time,float phase){
 float t=time+phase;
 if(channel<4.5){
  float x=max(0.,p.x+.18),a=t*1.83-p.x*8.;
  float k=channel==2.?.24:channel==4.?.14:.034;
  p.z+=k*x*x*sin(a);
  n.x-=k*n.z*(2.*x*sin(a)-8.*x*x*cos(a));
  p.z*=1.+.021*sin(t*2.6)*(1.-smoothstep(-.39,-.18,p.x));
 }else if(channel==5.){
  p.z+=.045*sin(t*1.38+sign(p.z))*smoothstep(.041,.28,abs(p.z));
 }else if(channel==6.){
  p.y+=.072*sin(t*1.68+p.x*3.)*smoothstep(.49,1.49,-p.x);
  if(p.x< -1.46)col*=1.2+.18*sin(t*2.5);
 }else if(channel==7.){
  float w=smoothstep(.01,.47,p.y);
  p.xz*=1.+.13*w*sin(2.4*t-4.*p.y);
  p.y+=.037*w*cos(t*2.4+p.x*5.);
 }else if(channel==8.){
  float a=2.4*t-2.5*abs(p.x);
  p.y+=.202*sin(a)*smoothstep(.22,.58,abs(p.x));
  n.x-=.75*n.y*sign(p.x)*sin(a);
 }else if(channel==9.){
  float x=smoothstep(.016,.064,abs(p.x))*(1.-smoothstep(-.42,-.39,p.y));
  p.z+=.046*x*sin(t*2.5+p.y*53.);
  n.y-=1.6*x*n.z*cos(t*2.5+p.y*53.);
  float u=max(0.,p.y+.29);
  p.x+=.067*u*sin(t*.73-p.y*6.+3.*p.z);
 }else if(channel==10.){
  p.x+=.046*p.y*p.y*sin(t*.53+p.x*4.);
 }else if(channel==11.){
  float w=smoothstep(.07,.52,length(p.xz));
  p.y+=.138*w*sin(t*2.);
  p.xz*=1.+.12*w*sin(t*2.);
  p.x+=.058*smoothstep(.11,.41,p.y)*cos(t);
 }else{
  p.x+=.021*sin(21.*p.x+t*2.)*(1.-smoothstep(0.,.126,-p.y));
  p.z+=.099*sin(t*.77+5.*p.y)*smoothstep(.236,.62,-p.y);
 }
 n=normalize(n);
}`
