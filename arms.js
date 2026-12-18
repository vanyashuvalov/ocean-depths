// Units are resting wing span for the bat ray and visible reach for the
// crouching octopus. Positive z faces the observer.
function buildArms(m,kind){
 const {sin,cos,PI,sqrt,abs,max,min}=Math, tau=PI*2
 const sides=[-1,1]
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const rgb=arr=>'#'+arr.map(n=>Math.round(max(0,min(255,n))).toString(16).padStart(2,'0')).join('')
 const salt=(u,v)=>.5+.23*sin(u*21+v*17)+.19*cos(v*33-u*19)+.08*sin(v*83+u*64)
 if(kind==='ray'){
  const slate=[48,62,76],bronze=[111,117,119]
  // Join the two wings along the midline. Each section is a flattened
  // closed foil, with a blunt leading edge and a thin trailing edge.
  function wing(u,v){
   const x=u-.5,r=abs(x)*2,a=tau*v
   // Sweep the leading edge back to a thin point. A shallow concavity
   // behind the shoulder separates the wings from the pelvic fins.
   const front=-.177+.222*r-.026*sin(r*PI)
   const rear=.189-.144*r-.055*sin(r*PI)
   const y=.5*(front+rear+(rear-front)*cos(a))
   const z=.036*(1-r)**2+.019*r**4
     +(.055-.054*r)*sqrt(max(0,1-r*r))*(1-.47*cos(a))*sin(a)
   return [x,y,z]
  }
  m.grid(112,48,wing,(u,v)=>{
   const r=abs(u-.5)*2
   if(v>.51&&v<.98)return '#dce2db'
   return rgb(mix(slate,bronze,.28+.27*salt(u,v)+.21*cos(v*tau*2)-.21*r))
  },0)
  // Rostrum, gill region and central ridge merge into the caudal peduncle.
  m.grid(64,36,(u,v)=>{
   const a=v*tau,y=-.261+.456*u
   const f=(1-(2*u-1)**2)**.36
   const w=(.116-.087*u)*f
   return [w*cos(a),y,.029+.023*sin(PI*u)+(.048-.019*u)*f*sin(a)]
  },(u,v)=>sin(v*tau)<-.46?'#d2dad7':rgb(mix(slate,bronze,.4+.29*salt(u,v))),0)
  for(const s of sides){
   // Eyes sit at the lateral margin. The larger openings behind them are spiracles.
   m.ball([.067*s,-.19,.049],[.014,.019,.012],'#545559',0,20,14)
   m.ball([.073*s,-.195,.057],[.007,.009,.006],'#0e1d27',0)
   m.ball([.073*s-.002,-.198,.062],[.002,.002,.001],'#dcfaf9',0)
   m.ball([.066*s,-.154,.059],[.011,.02,.004],'#26343f',0)
   m.ball([.047*s,.145,.01],[.032,.057,.015],'#3a4a5b',0,22,12)
  }
  m.tube(80,14,u=>[.012*sin(5*u)*u,.139+.695*u,.043-.075*u],u=>.021*(1-u)**4+.0047*(1-u*.92),'#394858',0)
  m.grid(18,12,(u,v)=>[.008*(1-u)*sin(v*tau),.184+.047*u+.05*(1-u)*cos(v*tau),.049+.048*u],'#455868',0)
  return
 }
 if(kind!=='octopus')return
 // Control points run from the skirt to the tips, with four depth layers.
 // A curled tip can reverse its direction, so the local transverse axis
 // follows the spline tangent, not a fixed left-right offset.
 // Eight separate paths in depth order. The leading left arm unfolds
 // over the ledge while the opposite arm folds back under the mantle.
 const arms=[
  [[-.06,.063,-.04],[-.13,.095,-.102],[-.247,.10,-.14],[-.325,.043,-.17],[-.378,.082,-.19],[-.353,.116,-.186],[-.324,.093,-.183]],
  [[.02,.074,-.061],[.192,.112,-.089],[.304,.114,-.108],[.323,.035,-.114],[.38,.027,-.128],[.399,.081,-.125],[.371,.088,-.124],[.362,.073,-.127]],
  [[-.079,.055,.01],[-.20,.116,-.026],[-.286,.108,-.02],[-.404,.141,-.024],[-.471,.096,-.03],[-.494,.055,-.02],[-.478,.039,-.027]],
  [[.048,.066,.002],[.194,.113,-.002],[.31,.145,.005],[.439,.118,.018],[.493,.149,.032],[.477,.173,.041],[.45,.157,.043]],
  [[-.102,.048,.053],[-.181,.12,.075],[-.276,.15,.107],[-.382,.146,.124],[-.398,.095,.139],[-.354,.063,.142],[-.326,.099,.142],[-.354,.118,.149],[-.371,.099,.149]],
  [[.036,.081,.059],[.147,.106,.071],[.218,.063,.101],[.281,.099,.124],[.307,.148,.134],[.384,.163,.14],[.422,.129,.144],[.404,.111,.151]],
  [[-.078,.028,.083],[-.138,.081,.124],[-.195,.155,.151],[-.272,.17,.165],[-.295,.124,.187],[-.258,.097,.194],[-.224,.123,.199],[-.237,.151,.201],[-.262,.133,.207]],
  [[-.033,.045,.084],[.015,.126,.146],[.114,.156,.166],[.19,.116,.175],[.234,.145,.185],[.194,.182,.188],[.131,.187,.207],[.057,.16,.214],[-.014,.171,.216],[-.051,.15,.229]]
 ]
 function spline(pts,u){
  const f=min(.999999,max(0,u))*(pts.length-1),i=Math.floor(f),a=f-i
  return pts[i].map((b,j)=>{
   const p=pts[max(0,i-1)][j],c=pts[i+1][j],q=pts[min(i+2,pts.length-1)][j]
   return b+.5*a*(c-p+a*(2*p-5*b+4*c-q+a*(3*(b-c)+q-p)))
  })
 }
 function path(s,k,u){return spline(arms[k*2+(s>0?1:0)],u)}
 function skin(u,v){
  const a=u+.037*sin(16*v+4*cos(u*18)),b=v+.028*cos(u*22-v*7)
  const patch=salt(a,b),fleck=sin(136*a+31*b)*sin(113*b-17*a)
  return rgb(mix([133,29,26],[244,101,54],.18+.64*patch+.17*fleck))
 }
 for(const s of sides)for(let k=0;k<4;k++){
  const part=10+2*k+(s>0?1:0)
  function section(u,a,scale=1){
   const [x,y,z]=path(s,k,u),p=path(s,k,u-.001),q=path(s,k,u+.001)
   const dx=q[0]-p[0],dy=q[1]-p[1],r=scale*(.054-.001*k)*(1-u)**1.07
   const offset=s*r*cos(a)/max(.0000001,Math.hypot(dx,dy))
   return [x-dy*offset,y+dx*offset,z+r*sin(a)]
  }
  m.grid(86,22,(u,v)=>section(u,v*tau),(u,v)=>{
   const a=v*tau
   if(cos(a-.81)>.81)return '#d8825b'
   return skin(u+k*.25,v+.12*s)
  },part)
  // Two tapering rows of cups. Dished centres and raised rims share the
  // arm's motion identifier so they stay attached as the animal crawls.
  for(const row of sides)for(let j=0;j<15;j++){
   const u=.19+.68*(1-(1-j/15)**1.6)+row*.006
   const p=section(u,.81+row*.26,1.008)
   const r=.0095*(1-u)**1.1
   m.grid(10,5,(a,b)=>{
    const x=cos(a*tau)*r*b,y=sin(a*tau)*r*b
    const h=r*(.27+.52*sin(b*PI))
    return [p[0]+x,p[1]+.77*y+.63*h,p[2]-.63*y+.77*h]
   },(a,b)=>b<.42?'#993e34':'#ffd5ac',part)
  }
 }
 // The pear-shaped mantle leans back and narrows into the collar.
 // Low, irregular folds are displaced from the skin, not added as beads.
 m.grid(86,66,(u,v)=>{
  const a=tau*u,b=v*PI
  const radius=sin(b)*(1+.17*cos(b))*(1+.021*sin(a*9+b*3)*sin(b*12)+.014*cos(17*a-11*b))
  return [.076+.122*cos(b)+.108*radius*cos(a),-.061-.084*cos(b)+.106*radius*cos(a),-.034+.122*radius*sin(a)]
 },skin,1)
 // Continuous head and web. The skirt has radial ridges over each
 // arm root and draws up between roots as it approaches the rock.
 const profile=[
  [-.066,-.102,.002,.002,.026],[-.069,-.091,.051,.051,.036],
  [-.071,-.055,.09,.091,.039],[-.069,-.008,.096,.1,.041],
  [-.059,.032,.105,.104,.039],[-.048,.067,.144,.118,.035],
  [-.023,.11,.203,.141,.019],[-.008,.15,.235,.15,.01],
  [-.005,.155,.173,.082,.001],[0,.15,.001,.001,0]
 ]
 function web(u,v){
  const a=tau*u,[x,y,w,r,z]=spline(profile,v)
  const spread=max(0,min(1,(v-.36)*3))
  const ridge=cos(8*a+.42*sin(3*a))
  const fold=1+spread*(.095*ridge+.043*sin(12*a))+.012*sin(14*a+13*v)*sin(27*v)
  return [x+w*fold*cos(a),y+spread*(.017*ridge+.008*sin(5*a)),z+r*fold*sin(a)]
 }
 m.grid(126,76,web,(u,v)=>skin(v+.413,u),1)
 // Both eyes are shallow patches following the surface normal of the
 // head. A three-quarter view hides most of the farther lateral eye.
 for(const s of sides){
  const angle=s>0?2.01:4.03
  m.grid(56,36,(u,v)=>{
   const a=tau*u,du=.079*v*cos(a),dv=.066*v*sin(a)
   const p=web((angle+du*tau)/tau,.231+dv+.007*cos(a)*v)
   const brow=max(0,-sin(a))**2
   const relief=.002+.009*(1-v*v)+(.007+.008*brow)*Math.exp(-((v-.71)**2)*60)-.006*v**10
   p[0]+=cos(angle)*relief;p[2]+=sin(angle)*relief
   return p
  },(u,v)=>{
   const a=tau*u
   if(v>.59)return skin(v*.31,u*.23)
   if(v>.49)return '#672a1d'
   const x=v*cos(a),y=v*sin(a)
   if((x/.461)**2+(y/.164)**2<1)return '#100f15'
   return rgb(mix([137,69,24],[246,184,87],.48+.22*cos(19*a)+y*.52))
  },1)
 }

}

const armsMotion=`
void moveArms(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 if(part<.5){
  // A travelling stroke rolls down each wing. The outer chord lags the
  // leading edge and the tips foreshorten as they lift.
  float r=max(abs(p.x)-.075,0.)/.425;
  float beat=t*2.12+seed-r*1.84-p.y*3.6;
  float rise=.165*r*r*sin(beat);
  float slope=.165*sign(p.x)*r*(2.*sin(beat)-1.84*r*cos(beat))/.425;
  p.z+=rise;
  p.x*=1.-.106*r*r*sin(beat)*sin(beat);
  n.x-=slope*n.z;
  n.y+=.594*r*r*cos(beat)*n.z;
  float tail=max(0.,p.y-.198);
  p.x+=tail*.132*sin(t*1.44-7.4*tail+seed);
  p.z+=tail*.038*cos(t*1.44-5.*tail+seed);
  float tilt=.42+.075*sin(.77*t+seed);
  mat2 bank=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
  p.yz=bank*p.yz;
  n.yz=bank*n.yz;
 }else{
  float breath=sin(2.1*t+seed);
  float mantle=1.-smoothstep(.015,.19,p.y+.17);
  p.x+=.014*sin(t*.87+seed)*mantle;
  p.y+=.007*breath*mantle;
  p.z+=.009*breath*mantle;
  if(part>9.5){
   float u=smoothstep(.176,.38,length(p));
   float a=t*1.22+seed+2.4*part-13.*length(p);
   p.x+=.009*u*sin(a);
   p.z+=.023*u*cos(a);
   p.y-=.011*u*max(0.,sin(a+.87));
  }
  color*=.955+.045*sin(1.2*t+seed+p.x*8.+p.z*4.);
 }
 n=normalize(n);
}`
