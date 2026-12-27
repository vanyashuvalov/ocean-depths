// Family 14. Swimmers face -X, stalks and feet meet the surface at y=0.
// One model unit is the dimension named in the species card.
function buildSeafloor(m,kind){
 const {PI,sin,cos,pow,sqrt,min,max,abs,exp,round}=Math,T=2*PI
 const hex=(a,k=1)=>'#'+a.map(v=>round(min(255,max(0,v*k))).toString(16).padStart(2,'0')).join('')
 const mix=(a,b,s)=>a.map((x,i)=>x+s*(b[i]-x))
 const line=(a,b,r,R,c,h)=>m.tube(3,7,t=>mix(a,b,t),t=>r+(R-r)*t,c,h)
 const orb=(p,r,c,h,n=12,j=8)=>m.ball(p,r,c,h,n,j)
 const profile=(rows,u)=>{
  const f=u*(rows.length-1),i=min(rows.length-2,Math.floor(f))
  return mix(rows[i],rows[i+1],f-i)
 }
 function eye(x,y,z,s,r,col,h){
  orb([x,y,z],[r,.9*r,r*.48],col,h,18,12)
  orb([x,y,z+s*r*.22],[r*.82,.79*r,r*.39],'#102330',h)
  orb([x-.12*r,y-.07*r,z+s*r*.53],[r*.61,.56*r,r*.21],'#060f1b',h)
  orb([x-.39*r,y-.32*r,z+s*r*.72],[.13*r,.1*r,.047*r],'#aeced6',h,8,5)
 }
 // A double-sided fin narrows to the free edge and carries a vein pattern.
 function fin(a,b,c,d,tone,h){
  m.grid(18,14,(u,v)=>{
   const w=.5-.5*cos(T*v)
   const pt=mix(mix(a,c,u),mix(b,d,u),w)
   pt[1]+=.005*sin(T*v)*(1-u)+.006*sin(PI*u)
   pt[2]+=.004*sin(T*v)*(1-u)
   return pt
  },(u,v)=>hex(tone,.92+.1*u+.1*cos(17*PI*cos(T*v)+u)),h)
 }
 if(['ratfish','rattail','longspine'].includes(kind)){
  const rat=kind==='ratfish',cod=kind==='rattail',h=rat?1:cod?2:3
  // Cross sections preserve a high forehead, short chin and shrinking caudal keel.
  const rows=rat?[[-.5,.018,.003,.005],[-.472,-.002,.054,.047],[-.419,-.013,.081,.079],[-.334,-.005,.094,.079],[-.246,0,.087,.067],[-.146,.004,.065,.05],[.015,.011,.034,.026],[.192,.016,.015,.008],[.313,.012,.008,.004],[.5,0,.001,.001]]:
   cod?[[-.5,.006,.002,.003],[-.486,-.004,.026,.026],[-.45,-.006,.055,.044],[-.39,-.004,.075,.05],[-.326,.002,.084,.052],[-.273,.002,.079,.044],[-.166,.008,.062,.037],[.027,.01,.035,.021],[.228,.013,.018,.009],[.471,.014,.003,.002],[.5,.013,0,0]]:
   [[-.5,.013,.005,.01],[-.465,.014,.076,.082],[-.395,-.006,.12,.113],[-.31,-.018,.139,.128],[-.196,-.007,.155,.124],[-.065,0,.14,.095],[.105,.007,.085,.06],[.238,.008,.052,.03],[.323,.007,.047,.023],[.36,.007,.005,.004]]
  const back=rat?[116,78,66]:cod?[73,86,103]:[160,49,35],belly=rat?[213,191,166]:cod?[178,183,179]:[245,142,103]
  const tone=(u,v)=>{
   const [x]=profile(rows,u),y=-cos(v*T)
   const side=mix(back,belly,min(1,max(0,.48+y*.62)))
   const detail=sin(117*x+3*sin(v*51))*cos(v*76+4*x)
   if(rat&&y<.55&&sin(154*x+2.6*sin(v*14))+cos(58*v-3.5*sin(18*x))>1.66)return '#efdeb9'
   return hex(side,.94+.08*detail+.07*cos(34*x+v*9))
  }
  m.grid(66,46,(u,v)=>{
   const [x,y,b,a]=profile(rows,u)
   return [x,y-b*cos(v*T),a*sin(v*T)]
  },tone,h)
  const x=rat?-.387:cod?-.426:-.338,y=rat?-.026:cod?-.018:-.047
  for(const s of [-1,1]){
   eye(x,y,(rat?.076:cod?.045:.115)*s,s,rat?.035:cod?.025:.057,rat?'#a4c6aa':cod?'#c9c6a7':'#f0b34a',h)
   m.tube(18,5,u=>[x+.08+.032*sin(PI*u),y+(u-.3)*(h===3?.21:.117),s*(rat?.078:cod?.049:.119)*(.76+.24*sin(PI*u))],.0024,'#4a3431',h)
   m.tube(14,6,u=>[-.497+.082*u,.022+.019*u-.012*u*u,s*(rat?.075:cod?.048:.116)*sqrt(u)],.003,'#4c342d',h)
   if(rat){
    fin([-.31,.007,.061*s],[-.146,.025,.03*s],[-.058,.052,.35*s],[-.032,.069,.296*s],[115,118,126],11)
    fin([-.075,.043,.03*s],[.027,.035,.01*s],[.063,.083,.12*s],[.1,.063,.074*s],[146,141,133],h)
   }else if(cod){
    fin([-.343,.025,.046*s],[-.303,.035,.05*s],[-.235,.102,.106*s],[-.17,.071,.087*s],[113,129,147],h)
    line([-.351,.042,.032*s],[-.289,.155,.085*s],.005,.001,'#c7bdb6',h)
   }else{
    fin([-.239,.018,.111*s],[-.135,.087,.078*s],[.083,.092,.185*s],[-.015,.204,.171*s],[210,75,55],h)
    for(let j=0;j<4;j++)line([-.36+.043*j,-.072,.096*s],[-.286+.044*j,-.114,.12*s],.016,.001,'#bd482a',h)
   }
  }
  if(cod)line([-.459,.037,0],[-.45,.075,0],.003,.0005,'#d5caca',h)
  if(rat||cod){
   line([-.297,-.077,0],[-.23,rat?-.227:-.163,0],.007,.001,'#d6cbb6',h)
   fin([-.298,-.077,0],[-.127,-.049,0],[-.23,rat?-.222:-.159,0],[-.175,rat?-.172:-.12,0],rat?[90,115,136]:[132,146,164],h)
   for(const sign of [-1,1]){
    m.grid(42,8,(u,v)=>{
     const [x,y,b]=profile(rows,.63+.37*u)
     const wide=(rat?.034:.027)*pow(sin(PI*u),.64)*(rat?.81+.23*cos(10*u):1)
     return [x,y+sign*(.9*b+wide*(1-cos(T*v))*.5),(.003+.002*sin(PI*u))*sin(T*v)]
    },(u,v)=>hex([121,137,153],.96+.1*cos(212*u)+.06*cos(v*T)),h)
   }
  }else{
   m.grid(65,8,(u,v)=>{
    const [x,y,b]=profile(rows,.26+.57*u)
    const spike=.061+.044*pow(.5+.5*cos(26*PI*u),2)
    return [x+.042*v,y-b+.018-v*spike*pow(sin(PI*u),.56),.006*sin(PI*v)]
   },(u,v)=>hex([187,63,42],1+.2*v),h)
   fin([.282,-.04,0],[.282,.046,0],[.494,-.092,0],[.497,.092,0],[181,62,42],h)
   fin([-.045,.114,0],[.142,.055,0],[.092,.176,0],[.154,.13,0],[204,74,50],h)
  }
  return
 }
 if(kind==='deepSkate'){
  const rows=[[-.5,.001,.002],[-.462,.056,.016],[-.392,.121,.029],[-.32,.176,.045],[-.253,.222,.041],[-.223,.232,.04],[-.171,.208,.041],[-.093,.128,.038],[-.059,.083,.031],[-.052,.018,.02]]
  m.grid(64,62,(u,v)=>{
   const [x,w,h]=profile(rows,u),z=w*sin(T*v)
   return [x,-h*cos(T*v)*(.16+.84*exp(-213*z*z))+.014*sin(12*x)*abs(z)/.23,z]
  },(u,v)=>hex(cos(T*v)>0?[144,113,106]:[94,77,81],.94+.094*cos(v*127+u*43)*sin(85*u)+.09*sin(6*v)),4)
  m.tube(34,12,u=>[-.124+.624*u,.001+.012*sin(PI*u),0],u=>.025*pow(1-u,.84)+.001,'#836467',4)
  for(let i=0;i<2;i++){
   const x=.348+.062*i
   fin([x,0,0],[x+.055,0,0],[x+.024,-.03,0],[x+.045,-.027,0],[99,77,81],4)
  }
  for(const s of [-1,1]){
   orb([-.394,-.029,s*.03],[.029,.014,.016],'#8e7276',4)
   orb([-.4,-.041,s*.032],[.012,.006,.009],'#151d24',4)
   orb([-.357,-.031,s*.034],[.024,.008,.012],'#473a43',4)
   orb([-.05,0,s*.044],[.053,.014,.037],'#806368',4)
   line([-.091,0,s*.054],[.017,.018,s*.084],.017,.001,'#8a6662',4)
  }
  for(let i=0;i<20;i++){
   const x=-.092+.022*i,u=(x+.124)/.624
   const y=.012*sin(PI*u)-.025*pow(1-u,.84)
   line([x,y+.003,0],[x+.01,y-.012,0],.004,.0007,'#c6a893',4)
  }
  return
 }
 if(kind==='flapjack'){
  // The continuous web flares into eight short lobes, with a raised lip
  // under the skirt. Paired fins sprout from the upper mantle.
  m.grid(96,30,(u,v)=>{
   const a=u*T,b=v*PI
   const r=.48*pow(sin(b),.65)*(.96+.053*cos(a*8))*(.84+.16*v)
   return [r*cos(a),.09-.115*cos(b)+.028*sin(a*8)*v,r*sin(a)]
  },(u,v)=>hex(v>.61?[255,172,143]:[210,74,53],.88+.13*sin(v*PI)+.043*cos(162*u)),5)
  m.grid(48,30,(u,v)=>{
   const a=T*u,b=v*PI,r=.251*pow(sin(b),.83)
   return [r*cos(a),-.091-.258*cos(b),r*sin(a)*1.12]
  },(u,v)=>hex([205,77,52],.97+.1*cos(8*u)+.073*sin(u*121)*cos(v*85)),5)
  for(const s of [-1,1]){
   m.grid(22,18,(u,v)=>{
    const a=T*v,w=.111*sqrt(sin(u*PI))
    return [s*(.125+.269*u),-.225-.129*u-.078*sin(PI*u)+.036*sin(a)*sin(u*PI),w*cos(a)]
   },(u,v)=>hex([233,110,73],.92+.07*sin(23*u)+.05*cos(5*v)),12)
   orb([s*.161,-.103,.184],[.058,.045,.046],'#9c4236',5)
   orb([s*.176,-.101,.213],[.046,.034,.027],'#41222b',5)
   orb([s*.179,-.101,.231],[.039,.021,.018],'#172332',5)
   orb([s*.186,-.108,.249],[.008,.005,.004],'#a2988a',5,8,5)
  }
  for(let i=0;i<8;i++){
   const a=i*PI/4
   m.tube(12,9,u=>[(.17+.33*u)*cos(a),.177-.058*u+.015*sin(4*u+i),(.17+.33*u)*sin(a)],u=>.049-.032*u,'#df795e',5)
  }
  return
 }
 if(kind==='brooder'){
  const base=[184,91,111]
  m.grid(46,32,(u,v)=>{
   const a=T*u,b=v*PI,r=.187*sin(b)*(1+.027*cos(117*u)*sin(78*v))
   return [r*cos(a),-.303-.216*cos(b),r*sin(a)-.059-.036*cos(b)]
  },(u,v)=>hex(base,.93+.085*cos(133*u)*sin(78*v)),6)
  orb([0,-.179,.055],[.177,.114,.182],'#a4566a',6,26,18)
  for(const s of [-1,1]){
   orb([s*.133,-.224,.159],[.058,.067,.053],'#ae5469',6)
   orb([s*.143,-.23,.198],[.046,.036,.035],'#361d32',6)
   orb([s*.145,-.231,.222],[.039,.022,.019],'#131829',6)
   orb([s*.133,-.237,.241],[.009,.006,.003],'#beabb4',6,7,5)
  }
  // Visible tips of eggs peek out beneath the protective arm skirt.
  for(let i=0;i<16;i++)orb([.17*sin(i*2.8),-.047,.072+.145*cos(i*3.8)],[.023,.047,.019],'#e2d4b1',16,8,6)
  for(let i=0;i<8;i++){
   const arm=u=>{
    const a=i*PI/4+.29*sin(i*7+u*5)*u*(1-.75*u*u),r=.08+u*.417
    return [cos(a)*r,-.021-.13*(1-u)**3-.04*sin(PI*u),sin(a)*r]
   }
   m.tube(22,10,arm,u=>.077*(1-u*.91),(u,v)=>hex([189,94,118],.93+.14*cos(7*v+2*u)),6)
   for(let j=0;j<6;j++){
    const u=.38+j*.097,p=arm(u),r=.025*(1-u*.64)
    orb([p[0],p[1]+.04*(1-u),p[2]+.035*(1-u)],[r,r*.68,r],'#efbe98',6,7,4)
   }
  }
  return
 }
 if(kind==='seaPig'){
  m.grid(38,26,(u,v)=>{
   const r=pow(sin(PI*u),.54)*(.96+.04*cos(u*11))
   return [u-.5,-.312-.189*r*cos(T*v)-.037*sin(u*PI),.206*r*sin(T*v)]
  },(u,v)=>hex([217,170,187],.98+.14*cos(T*v)+.06*cos(14*PI*u)),7)
  for(const s of [-1,1]){
   for(let i=0;i<6;i++){
    const x=i*.142-.36
    m.tube(10,9,u=>[x+.035*sin(i+u*3.5),-.242*(1-u),s*(.054+.174*sin(2.1*u))],u=>.031+.019*sin(5.7*u),'#e5b2ac',7)
   }
   for(let i=0;i<2;i++){
    const d=i?-1:1
    m.tube(15,7,u=>[(.249+.25*u)*d,-.439-.26*sin(2.28*u),s*(.066+.22*u)],u=>.036*(1-u)+.004,'#ded0d5',7)
   }
   for(let i=0;i<5;i++){
    const a=i*PI/5
    m.tube(8,6,u=>[-.38-.104*u*cos(a),-.256+.228*u,s*.144*sin(a)*u],u=>.017+.018*u,'#f1cbc2',7)
   }
  }
  return
 }
 if(kind==='bamboo'){
  // Dark protein nodes interrupt the pale calcite axis. Only the living
  // tissue carries the warm tint of the extended filter-feeding polyps.
  function stalk(path,rad,count){
   m.tube(18,7,path,u=>rad*(1-u*.55),(u,v)=>u>.03&&sin(u*43)>.88?'#755340':hex([217,169,88],.89+.21*u),8)
   for(let i=0;i<count;i++){
    const u=1-(i+.25)*.7/count,a=i*2.4,p=path(u)
    const q=[p[0]+cos(a)*.021,p[1]-.015,p[2]+sin(a)*.021]
    line(p,q,.005,.009,'#edcf95',8)
   }
  }
  for(let i=-4;i<=4;i++){
   const x=i*.075,a=i*2.39
   const reach=.979-.183*abs(x)*3+.064*sin(a)
   const branch=u=>[x*(1-exp(-4*u))+.013*sin(7*u+a)*u,-u*reach,.109*u*sin(a)]
   stalk(branch,.018,11)
   for(const k of [0,1]){
    const p=branch(.46+.19*k)
    stalk(u=>[p[0]+.046*sin(a+2*k)*sin(2*u),p[1]-.242*u,p[2]+.08*u*cos(a+2*k)],.009,5)
   }
  }
  return
 }
 if(kind==='tanner'||kind==='kingcrab'){
  const king=kind==='kingcrab',h=king?10:9
  const tone=king?[194,66,36]:[212,92,72]
  // A king crab carries its reduced last leg pair under the carapace.
  const legs=king?3:4,yr=king?-.181:-.118,w=king?.156:.132
  const spine=(p,dir,r)=>line(p,p.map((k,j)=>k+dir[j]),r,.001,'#ec8e56',h)
  m.grid(38,24,(u,v)=>{
   const a=u*T,b=v*PI,r=sin(b)*w*(.9+.1*cos(3*a))
   const x=r*cos(a),z=r*sin(a)*1.07
   return [x,yr-w*.54*cos(b)+.019*exp(-1100*x*x),z]
  },(u,v)=>hex(tone,.92+.15*sin(u*34)*cos(v*17)),h)
  if(king)for(let i=0;i<51;i++){
   const a=i*2.4,q=sqrt((.5+i)/51),r=.127*q
   spine([r*sin(a),yr-.056*sqrt(1-q*q),r*cos(a)],[.019*sin(a),-.041-.022*sin(i*17),.019*cos(a)],.013)
  }
  for(const s of [-1,1]){
   line([s*.031,yr,.063],[s*.042,yr-.019,.142],.014,.009,hex(tone),h)
   orb([s*.042,yr-.021,.143],[.013,.013,.016],'#301f1b',h,9,6)
   for(let i=0;i<legs;i++){
    const u=i/(legs-1),k=h+4+u*.2+(s>0?.3:0)
    const a=[.081*s,yr,.094-.179*u]
    const b=[(.299+.059*sin(PI*u))*s,yr-.079-.041*sin(PI*u),.146-.326*u]
    const c=[(.418+.019*sin(6*u))*s,yr+.045,.198-.422*u]
    const d=[(.5-.034*sin(u*5)**2)*s,0,.239-.521*u]
    const r=king?.023:.016
    line(a,b,r,r*.91,hex(tone,1.06),k)
    line(b,c,r*.91,r*.62,hex(tone),k)
    line(c,d,r*.62,.001,'#f0b081',k)
    for(const p of [b,c])orb(p,[r,r,r],'#c6664b',k,8,6)
    if(king)for(let j=0;j<5;j++){
     const p=mix(a,b,(j+1)/6)
     line(p,[p[0],p[1]-.04,p[2]],.01,.001,'#ed8c5d',k)
    }
   }
   const a=[s*.074,yr,.063],b=[s*.225,yr+.018,.137],c=[s*.122,yr+.032,.243]
   line(a,b,.018,.023,hex(tone),h)
   line(b,c,.023,.019,hex(tone,1.08),h)
   orb(c,[.053,.035,.045],'#e88c6e',h)
   for(const d of [-1,1])m.tube(11,7,u=>[s*(.103-.071*u),c[1]+d*(.016+.007*sin(5*u)),.256+.025*u],u=>.017*(1-u)+.003,king?'#622c26':'#f0b387',h)
  }
  return
 }
 throw Error('Missing slope model '+kind)
}
const seafloorMotion=`
void moveSeafloor(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float f=t+seed;
 if(part<3.5||part==11.){
  // Thrust comes from the pectorals in the chimaera and a travelling
  // wave down the long tail of the grenadier. The thornyhead rests.
  float u=max(0.,p.x+.21);
  float a=t*(part==3.?1.43:2.62)+seed-8.5*p.x;
  float k=part==2.?.225:part==3.?.043:.108;
  p.z+=k*u*u*sin(a);
  n.x-=n.z*k*(2.*u*sin(a)-8.5*u*u*cos(a));
  if(part==11.){
   float b=smoothstep(.069,.35,abs(p.z));
   p.y+=b*.116*sin(a+p.x*6.);
   n.z-=n.y*sign(p.z)*.56*cos(a+p.x*6.);
  }
  p.z*=1.+.023*sin(t*2.79+seed)*(1.-smoothstep(-.4,-.16,p.x));
 }else if(part==4.){
  float wing=smoothstep(.05,.23,abs(p.z)),beat=t*2.4+seed-p.x*8.;
  p.y+=wing*.078*sin(beat);
  n.z-=.5*sign(p.z)*n.y*wing*sin(beat);
  p.z+=.17*pow(max(0.,p.x+.075),2.)*sin(beat);
 }else if(part==5.||part==12.){
  float r=length(p.xz),wave=smoothstep(.21,.5,r);
  if(part==12.){
   p.y+=.148*sin(3.74*t+seed)*smoothstep(.139,.394,abs(p.x));
   n.x-=.57*sign(p.x)*sin(3.74*t+seed)*n.y;
  }else{
   float a=sin(3.74*t+seed-4.*r)*smoothstep(-.1,.083,p.y);
   p.y+=.079*wave*a;
   p.xz*=1.-.084*a*wave;
   p.y-=.014*cos(3.74*t+seed)*smoothstep(.17,.37,-p.y);
  }
 }else if(part==6.){
  float u=smoothstep(.19,.44,length(p.xz));
  p.x+=.018*u*sin(f+p.z*14.);
  p.z+=.022*u*cos(f+p.x*17.);
  p.y-=.011*sin(1.79*t+seed)*smoothstep(.25,.49,-p.y);
 }else if(part==7.){
  float a=sin(2.3*t+seed+16.*p.x+5.*p.z);
  p.x+=.038*a*(1.-smoothstep(0.,.21,-p.y));
  p.z+=.069*sin(f*1.28+p.x*9.)*smoothstep(.41,.68,-p.y);
  p.y-=.011*a;
 }else if(part==8.){
  p.x+=.037*p.y*p.y*sin(f*.7+2.*p.y);
  p.z+=.025*p.y*p.y*cos(f*.54+p.x*4.);
 }else if(part>=13.&&part<15.){
  float a=f*3.4+43.*part,foot=smoothstep(.21,.47,abs(p.x));
  p.x+=.028*foot*cos(a);
  p.y-=.023*foot*max(0.,sin(a));
 }else if(part==9.||part==10.){
  p.y+=.019*smoothstep(.132,.296,p.z)*sin(f*2.+sign(p.x));
 }
 n=normalize(n);
}`
