// Family 17. The sediment surface is y=0. Overall length is one unit
// for the vessel and skeleton, overall height for the vent and lander.
function buildRelics(m,kind){
 const {PI,cos,sin,sqrt,abs,min,max,round,exp}=Math,T=2*PI
 const hex=(rgb,f)=>'#'+rgb.map(x=>round(min(255,max(0,x*f))).toString(16).padStart(2,'0')).join('')
 const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
 const rod=(p,q,r,col,R=r,n=8)=>m.tube(1,n,t=>mix(p,q,t),u=>r+(R-r)*u,col,0)
 const ball=(p,a,b,c,col,n=10,k=6,h=0)=>m.ball(p,[a,b,c],col,h,n,k)
 const steel='#acbdba',iron='#475965',carbon='#253039',black='#121e24',ivory='#f5efe0',rust='#bb4728'
 // Turned housings have separate end plates and bevels. Radii in the
 // plane perpendicular to the axis allow flattened covers and skids.
 function drum(axis,p,h,a,b,col,n=18,channel=0){
  const f=[0,.91,1,1,.91,0],g=[-1,-1,-.84,.84,1,1]
  m.grid(n,5,(u,v)=>{
   const j=round(v*5),q=p.slice()
   q[axis]+=h*g[j]
   q[(axis+1)%3]+=a*f[j]*cos(T*u)
   q[(axis+2)%3]+=b*f[j]*sin(T*u)
   return q
  },col,channel,true)
 }
 function rim(x,y,z,r,w,col,n=24){
  m.tube(n,6,t=>[x+r*cos(t*T),y+r*sin(t*T),z],w,col,0)
 }
 function lamp(x,y,z,r){
  drum(2,[x,y,z],.73*r,r,r,carbon)
  drum(2,[x,y,z+.69*r],.16*r,r*.89,r*.89,steel)
  ball([x,y,z+.88*r],r*.77,r*.77,r*.26,'#ffefbd',16,7,20)
 }
 if(kind==='trieste'){
  // Trieste had a buoyant fuel float, two shot hoppers flanking a
  // separate pressure sphere, and a vertical access shaft through the float.
  // https://www.history.navy.mil/content/history/nhhc/our-collections/art/exhibits/exploration-and-technology/bathyscaphe-trieste.html
  const y=-.229,r=.103
  const hull=x=>sqrt(max(0,1-(max(0,abs(x)-.382)/.118)**2))
  m.grid(82,40,(u,v)=>{
   const x=u-.5,d=hull(x)
   return [x,y-.099*d*cos(T*v),r*d*sin(T*v)]
  },(u,v)=>{
   const down=-cos(T*v)
   if(down>.44)return hex([41,53,58],1.06-.31*down)
   return hex([232,229,208],.953-.085*down+.023*sin(197*u+4*cos(v*T)))
  },0)
  // Tank seams, hold-down straps and the row of flood holes at each end.
  for(const x of [-.39,-.319,-.235,-.151,-.064,.064,.148,.232,.319,.39]){
   const band=abs(x)===.319||abs(x)===.064
   m.grid(1,38,(u,v)=>{
    const a=x+(u-.5)*(band?.015:.002),d=hull(a)+.01
    return [a,y-.099*d*cos(T*v),r*d*sin(T*v)]
   },band?carbon:'#acae9f',0)
   if(band)for(let j=0;j<7;j++){
    const a=.54+j*.33
    ball([x,y-.1*cos(a),.105*sin(a)],.002,.002,.002,steel,7,4)
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<5;j++){
    const x=s*(.346+.021*j)
    ball([x,y+.026,hull(x)*.104-.004],.006,.005,.003,black,10,5)
   }
   const x=s*.224
   rod([x,-.158,0],[x,-.063,0],.069,iron,.022,22)
   drum(1,[x,-.067,0],.012,.029,.029,carbon)
   drum(1,[x,-.055,0],.006,.02,.02,rust)
   for(const side of [-1,1]){
    rod([x+.083*side,-.149,.047],[x,-.07,.019],.0038,steel)
    rod([s*.104,-.141,side*.056],[s*.049,-.064,side*.053],.004,iron)
   }
   // Paired propulsion units, with encircling guards and individual blades.
   const a=s*.297,b=-.313,z=.072
   rod([a,-.27,.062],[a,b,z],.007,iron)
   drum(0,[a,b,z],.031,.012,.012,carbon)
   rod([a,b,z],[a+s*.052,b,z],.004,steel)
   m.tube(28,6,t=>[a+s*.043,b+.027*cos(T*t),z+.027*sin(T*t)],.002,iron,0)
   for(let j=0;j<3;j++){
    const theta=j*T/3
    m.tube(6,8,t=>[a+s*(.044+.005*t),b+.024*t*cos(theta+.35*t),z+.024*t*sin(theta+.35*t)],
     t=>.001+.005*sin(t*PI),'#c18c4a',0)
   }
  }
  // Painted lettering follows the curvature of the side plating.
  const letters={
   T:[[0,0,2,0],[1,0,1,3]],R:[[0,3,0,0],[0,0,2,0],[2,0,2,1.5],[0,1.5,2,1.5],[.6,1.5,2,3]],
   I:[[1,0,1,3]],E:[[0,0,0,3],[0,0,2,0],[0,1.5,1.7,1.5],[0,3,2,3]],
   S:[[0,0,2,0],[0,0,0,1.5],[0,1.5,2,1.5],[2,1.5,2,3],[0,3,2,3]]
  }
  Array.from('TRIESTE').forEach((letter,j)=>{
   const paint=(x,v)=>[.078+.021*j+x*.0063,y-.016+.008*v,sqrt(r*r-(.016-.008*v)**2)+.0012]
   for(const [a,b,c,d] of letters[letter])rod(paint(a,b),paint(c,d),.0022,carbon)
  })
  // Deck, entry trunk, mast, safety rails and a ladder over the curved tank.
  drum(0,[0,-.329,0],.345,.006,.037,iron,12)
  drum(1,[0,-.354,0],.036,.039,.054,ivory,24)
  drum(1,[0,-.39,0],.006,.041,.055,carbon,24)
  drum(1,[0,-.397,0],.004,.024,.031,rust,20)
  rod([.029,-.39,0],[.029,-.471,0],.0028,steel,.0017)
  rod([.012,-.454,0],[.045,-.454,0],.0017,iron)
  ball([.029,-.471,0],.004,.005,.004,rust)
  for(const s of [-1,1]){
   const z=.031*s
   for(let j=-5;j<=5;j++)rod([j*.064,-.326,z],[j*.064,-.368,z],.0017,steel)
   for(const h of [-.368,-.348])rod([-.32,h,z],[.32,h,z],.0014,steel)
  }
  const rung=(t,s)=>[-.196+s*.015,y-.112*cos(.31+1.63*t),.113*sin(.31+1.63*t)]
  for(const s of [-1,1])m.tube(16,7,t=>rung(t,s),.0024,iron,0)
  for(let i=0;i<=9;i++)rod(rung(i/9,-1),rung(i/9,1),.0017,iron)
  drum(1,[0,-.133,0],.023,.045,.045,carbon)
  ball([0,-.071,0],.071,.071,.071,'#cbcdbe',32,22)
  drum(1,[0,-.071,0],.004,.072,.072,iron,30)
  drum(2,[0,-.064,.068],.009,.025,.025,carbon,22)
  rim(0,-.064,.078,.021,.003,steel)
  ball([0,-.064,.079],.015,.015,.007,'#153949',16,9)
  ball([-.004,-.069,.085],.005,.003,.002,'#a2cccf')
  for(let j=0;j<10;j++)ball([.021*cos(T*j/10),-.064+.021*sin(T*j/10),.081],.0017,.0017,.0017,carbon,6,4)
  for(const s of [-1,1]){
   rod([s*.05,-.096,.037],[s*.098,-.075,.058],.004,steel)
   lamp(s*.096,-.076,.064,.013)
   m.tube(14,6,t=>[s*(.096+.048*t),-.075+.025*sin(PI*t)-.072*t*t,.055],.0018,black,0)
  }
  return
 }
 if(kind==='lander'){
  // A free-fall lander returns when the weights below its flotation release.
  // https://schmidtocean.org/technology/elevators-landers/
  const yellow='#fdb623',orange='#da6514'
  for(const s of [-1,1])for(const j of [-1,1]){
   const foot=[.346*s,-.055,.24*j],p=[.23*s,-.601,.16*j]
   drum(1,[foot[0],-.027,foot[2]],.027,.078,.087,iron)
   drum(1,foot,.019,.051,.069,carbon)
   rod(foot,p,.018,steel)
   rod([-.346*s,-.055,.24*j],p,.009,steel)
   if(s>0)rod(p,[-p[0],p[1],p[2]],.016,steel)
   if(j>0)rod(p,[p[0],p[1],-p[2]],.016,steel)
   if(j>0)rod(foot,[foot[0],foot[1],-foot[2]],.014,steel)
   rod(p,[.03*s,-.85,0],.012,iron)
   const x=.162*s,z=.162*j
   ball([x,-.734,z],.139,.139,.139,(u,v)=>hex([253,179,28],1.12-.28*v+.032*sin(36*u)),22,14)
   drum(1,[x,-.734,z],.009,.144,.144,orange,24)
   drum(1,[x,-.739,z],.003,.146,.146,yellow,24)
   for(let i=0;i<8;i++){
    const a=T*i/8
    ball([x+.142*cos(a),-.734,z+.142*sin(a)],.007,.011,.007,carbon,7,4)
   }
   drum(1,[x,-.87,z],.009,.038,.038,carbon)
   rod([x,-.879,z],[.012*s,-.932,0],.004,steel)
  }
  for(const s of [-1,1]){
   rod([-.346,-.055,s*.24],[.346,-.055,s*.24],.014,steel)
   drum(0,[0,-.106,s*.18],.23,.033,.052,iron,14)
   for(const x of [-.16,.16])drum(0,[x,-.106,s*.18],.014,.036,.055,rust,14)
   // Pressure batteries and power feeds frame the central camera.
   const x=s*.171
   drum(1,[x,-.343,-.066],.182,.068,.068,'#b0bbb6')
   for(const y of [-.183,-.482])drum(1,[x,y,-.066],.018,.072,.072,carbon)
   m.tube(18,7,t=>[x*(1-.49*t),-.51-.078*sin(PI*t)+.07*t,-.065+.188*t],.008,orange,0)
   rod([x,-.572,.174],[x,-.48,.214],.014,carbon)
   lamp(x,-.478,.218,.055)
   rod([s*.056,-.6,.08],[s*.056,-.36,.08],.012,steel)
  }
  drum(2,[0,-.357,.101],.169,.104,.104,carbon,26)
  for(const z of [-.029,.213,.262])drum(2,[0,-.357,z],.013,.11,.11,steel,26)
  drum(2,[0,-.357,.277],.011,.096,.096,iron,26)
  rim(0,-.357,.291,.077,.011,black,32)
  ball([0,-.357,.286],.073,.073,.039,'#102936',24,14)
  ball([0,-.357,.312],.048,.048,.017,'#28495c',22,14)
  ball([-.026,-.389,.319],.017,.011,.006,'#add5d9')
  for(let i=0;i<12;i++)ball([.098*cos(i*T/12),-.357+.098*sin(i*T/12),.28],.006,.006,.007,black,7,5)
  rod([0,-.6,0],[0,-.94,0],.022,steel)
  drum(1,[0,-.928,0],.023,.038,.038,orange)
  rim(0,-.963,0,.03,.007,steel)
  return
 }
 if(kind==='whaleFall'){
  // A baleen whale's long rostrum sits inside two separate bowed
  // mandibles. Leave the gap between them visible above the sediment.
  const bone='#e9dcb9',old='#b6a683',shade='#958769'
  const ivoryTone=(u,v)=>hex([233,220,185],.86+.096*sin(18*u+5*sin(T*v))+.085*cos(T*v))
  const skull=[[-.5,-.015,.004,.006],[-.45,-.031,.012,.017],[-.4,-.052,.017,.025],
   [-.344,-.071,.018,.034],[-.3,-.079,.018,.047],[-.267,-.082,.034,.063],
   [-.247,-.078,.053,.064],[-.225,-.069,.053,.051],[-.213,-.078,.027,.032]]
  m.grid(40,28,(u,v)=>{
   const f=u*8,j=min(7,Math.floor(f)),[x,y,d,w]=mix(skull[j],skull[j+1],f-j)
   const a=v*T,lobe=1+.14*cos(4*a)-.17*cos(2*a)
   return [x,y-d*cos(a)*lobe,w*sin(a)*lobe*.82]
  },ivoryTone,0)
  for(const s of [-1,1]){
   m.tube(29,10,u=>[-.497+.277*u,-.007-.014*u-.01*u**7,s*(.007+.081*sin(2.26*u))],
    u=>.005+.005*sin(u*PI)+.013*u**9,ivoryTone,0)
   m.tube(24,8,u=>[-.48+.222*u,-.023-.071*sin(1.25*u),s*(.008+.038*u)],
    u=>.003+.006*sin(u*2.5),bone,0)
   ball([-.249,-.062,s*.062],.039,.011,.03,old,14,8)
   m.tube(17,8,u=>[-.291+u*.059,-.065-.026*sin(PI*u),s*(.055+.028*sin(PI*u))],.007,bone,0)
   // Narrow struts of the scapula expand into a thin fan next to the ribs.
   m.grid(11,12,(u,v)=>[-.196+.081*u+.042*u*cos(v*T),-.019-.046*u+.004*sin(v*T),
    s*(.082+.047*u+.042*u*cos(v*T))],ivoryTone,0)
   rod([-.191,-.017,s*.085],[-.225,-.012,s*.137],.012,old,.008)
   for(const x of [-.229,-.215])rod([x,-.011,s*.136],[x-.041,-.006,s*.166],.004,bone)
   for(let i=0;i<4;i++){
    const p=[-.267+.006*i,-.005,s*(.161+.005*i)]
    rod(p,[p[0]-.053,-.004,p[2]+s*.008*i],.0035,old,.001)
   }
  }
  // The rib cage arches over the sediment, while the tail settles
  // in a shallow S and loses the paired transverse processes at its tip.
  const spine=u=>[-.219+.714*u,-.01-.115*exp(-((u-.19)**2)/.069)-.013*(1-u),
   .044*sin(8*u)*u-.012]
  m.tube(42,7,spine,u=>.009*(1-.76*u**3),shade,0)
  for(let i=0;i<50;i++){
   const u=i/49,[x,y,z]=spine(u),r=.016*(1-.76*u**3)
   drum(0,[x,y,z],.0054,r,r,i%4===2?old:bone,10)
   if(i<41){
    rod([x,y,z],[x+.013,y-r*(2.4+.54*sin(4*u)),z],r*.54,old,r*.2,6)
    for(const s of [-1,1])rod([x,y,z],[x+.004,y-r*.32,z+s*r*(2.04+.78*sin(PI*u))],r*.36,bone,r*.18,6)
   }
  }
  for(let i=0;i<14;i++)for(const s of [-1,1]){
   const f=i/13,[x,y,z]=spine((i+2)/49),length=.96-.31*f**4
   const w=.057+.039*sin(PI*f)
   m.tube(16,7,u=>[x+.018*sin(u*2)+.053*u*f,y*(1-u*length)+.011*sin(u*5.32),
    z+s*(.016*cos(u*1.54)+w*sin(2.23*u))],u=>.0042+.003*(1-u)**5+.0012*u**6,
    (u,v)=>hex(s<0?[176,154,121]:[247,235,203],1-.31*u+.046*sin(47*u+T*v)),0)
  }
  // Tufts represent colonies of red and white Osedax plumes. Their
  // roots remain hidden within the skeletal material.
  // https://www.mbari.org/news/whale-carcass-yields-bone-devouring-worms/
  for(const [x,y,z] of [[-.247,-.106,.048],[-.306,-.067,.043],[-.38,-.019,.074],
   ...[.13,.25,.52,.64,.74,.79,.91].map(u=>spine(u))]){
   for(let j=0;j<9;j++){
    const a=j*2.4,h=.012+.013*(.5+.5*cos(7*j+68*x))
    m.tube(4,5,u=>[x+.014*sin(a)*(1+u*.58),y-h*u,z+.009+.007*cos(a)+.009*u],
     u=>.001+.0026*sin(PI*u),u=>u<.5?'#eac7aa':j%3?'#d33429':'#f66850',u=>3+u)
   }
  }
  return
 }
 if(kind==='smoker'){
  // Sulfide spires build up around open conduits. Riftia live on the
  // cooler outskirts where surrounding water dilutes the vent fluid.
  // https://oceanexplorer.noaa.gov/ocean-fact/seeps-vents/
  function spire(x,z,h,w,lean,k,n,steps){
   function shape(u,a){
    const f=1-u
    const rough=.11*sin(7*a+u*4+k)+.056*sin(13*a+27*u)+.086*cos(5*a+3*sin(13*u))
    const radius=w*(.54+.66*f+.39*f**4+rough+.066*cos(55*u+3*sin(6*a)))
    return [x+lean*u+.12*w*sin(11*u)*f,-h*u-.009*sin(5*a+8*u)*u,z+.046*sin(7*u)*f,radius]
   }
   m.grid(steps,n,(u,v)=>{
    const a=T*v,[cx,cy,cz,r]=shape(u,a)
    return [cx+cos(a)*r,cy,cz+sin(a)*r]
   },(u,v)=>{
    const crust=sin(32*u+sin(T*v*5)+k)+.6*cos(T*v*7+14*u)
    const tone=crust>.86?[182,125,68]:crust<-.9?[48,55,61]:[89,94,92]
    return hex(tone,.83+.28*sin(81*u+6*cos(T*v*9))+.22*u)
   },0)
   // Fold the mineral lip inward and down to a dark recessed throat.
   m.grid(5,n,(u,v)=>{
    const a=T*v,[cx,cy,cz,r]=shape(1,a),t=round(u*5),R=r*[1,.88,.66,.57,.47,0][t]
    return [cx+R*cos(a),cy+w*[0,-.04,-.05,.014,.48,.62][t],cz+R*sin(a)]
   },u=>u<.5?'#b09965':u<.7?'#5a5045':'#151b21',0)
  }
  spire(0,0,1,.135,0,2,32,36)
  spire(-.16,-.086,.67,.107,-.045,1,22,21)
  spire(.146,.015,.76,.102,.05,3,24,24)
  spire(-.105,.128,.454,.093,.01,8,18,18)
  spire(.255,-.034,.39,.09,.052,6,16,17)
  spire(.089,.12,.55,.08,-.043,4,19,17)
  // Encrusted ledges and dark mussel beds break up the foot of the chimney.
  for(let i=0;i<19;i++){
   const a=i*2.4
   ball([.34*cos(a),-.003,.21*sin(a)],.108+.038*cos(12*a),.093+.048*sin(3*a),.089,
    (u,v)=>hex([91,93,86],.88+.25*cos(25*v+3*sin(T*u*5))+.18*sin(47*u)),10,6)
  }
  for(let j=0;j<42;j++){
   const a=j*2.4
   ball([.365*cos(a),-.067+.017*cos(9*a),.228*sin(a)],.016,.031,.018,
    j%3?'#354149':'#73614f',7,5)
  }
  for(let i=0;i<46;i++){
   const a=i*2.4,r=.28+.1*sin(i*7.23),x=r*cos(a),z=.69*r*sin(a)
   const h=(.2+.135*(.5+.5*sin(i*3.61)))*(.95+.19*cos(7*a))
   const lean=.107*cos(a)+.04*sin(i*8)
   const path=u=>[x+lean*u+.026*sin(5*u+a)*u,-.022-h*u,z+.076*sin(a)*u]
   m.tube(9,7,path,u=>.011-.002*u+.001*cos(37*u),
    u=>hex([246,232,209],.58+.38*u+.06*cos(37*u)),0)
   const [tx,ty,tz]=path(1)
   // A separate soft plume grows from the rigid white tube. Only the
   // plume carries a nonzero motion weight so the joint stays planted.
   m.tube(6,7,u=>[tx+u*lean*.16,ty-.057*u,tz+.011*u*u],
    u=>.008*(1-u)+.011*sin(PI*u),u=>u<.25?'#f3b094':u<.9?'#d52a21':'#ff6644',u=>1+u)
  }
 }
}
const relicsMotion=`
void moveRelics(inout vec3 p,inout vec3 n,inout vec3 col,float channel,float time,float phase){
 if(channel>.5&&channel<4.5){
  float weight=channel>2.5?(channel-3.)*.0024:(channel-1.)*.011;
  float a=time*1.76+phase+p.x*17.+p.z*23.;
  p.x+=weight*(sin(a)+.37*sin(2.46*a));
  p.z+=weight*.48*cos(a*.82);
 }
}`
