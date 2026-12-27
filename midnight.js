// Family 13. Local x increases from the mouth towards the tail. The arms
// of cephalopods extend towards -x, and medusae trail below their bell.
function buildMidnight(m,kind){
 const {PI,cos,sin,sqrt,pow,max,min,round,floor,abs}=Math,T=2*PI
 const id=['seadevil','barreleye','longdragon','gulper','fangtooth','vampire','sevenarm',
  'armhook','firework','bigred','phantom','balloon'].indexOf(kind)
 const ink='#07131d',pearl='#e4e2ca',photon='#acfffd'
 function dye(rgb,k=1){
  return '#'+rgb.map(x=>min(255,max(0,round(k*x))).toString(16).padStart(2,'0')).join('')
 }
 const ball=(p,r,c,channel=id,n=12,b=8)=>m.ball(p,r,c,channel,n,b)
 const line=(curve,r,c,steps=14,edges=7,ch=id)=>m.tube(steps,edges,curve,r,c,ch)
 const ring=(f,r,c,n=32)=>line(u=>f(T*u),r,c,n,6)
 // Stations give the axis, section centre and the vertical/lateral radii.
 // Interpolation leaves the largest slopes near jaws and tail stocks.
 function sample(rows,u){
  const f=min(rows.length-1.000001,u*(rows.length-1)),i=floor(f),a=f-i
  return rows[i].map((q,k)=>{
   const p=rows[max(0,i-1)][k],r=rows[i+1][k],s=rows[min(i+2,rows.length-1)][k]
   return q+.5*a*(r-p+a*(2*p-5*q+4*r-s+a*(3*(q-r)+s-p)))
  })
 }
 function loft(rows,rgb,rough=.09,n=38){
  m.grid(n,24,(u,v)=>{
   const [x,y,h,w]=sample(rows,u),a=T*v
   const grain=1+rough*.2*cos(29*x+4*a)*sin(8*a)
   return [x,y+h*cos(a)*grain,w*sin(a)*grain]
  },(u,v)=>dye(rgb,.91+.15*cos(T*v)+rough*sin(86*u+4*sin(19*v))*cos(72*v)),id)
 }
 function fin(a,b,w,color,lateral=0,part=id){
  m.grid(14,9,(u,v)=>{
   const u1=1-u,q=cos(v*T),r=sin(v*T),span=pow(u1,.56),x=w*span*(q+.22*sin(PI*u))
   const y=w*.074*span*r
   return [a[0]*u1+b[0]*u+x,a[1]*u1+b[1]*u+(lateral?y:0),a[2]*u1+b[2]*u+(lateral?0:y)]
  },(u,v)=>dye(color,.91+.16*cos(16*PI*v)+.09*u),part)
 }
 function eye(x,y,z,r,iris){
  for(const s of [-1,1]){
   ball([x,y,s*z],[1.04*r,r,.59*r],iris)
   ball([x-.085*r,y+.04*r,s*(z+.38*r)],[.81*r,.78*r,.37*r],ink)
   ball([x-.31*r,y-.34*r,s*(z+.68*r)],[.15*r,.105*r,.09*r],'#c4edf1',id,7,5)
  }
 }
 if(id<5){
  const devil=id===0,barrel=id===1,dragon=id===2,gulper=id===3,fang=id===4
  const hide=[[61,51,63],[53,82,93],[42,53,68],[36,43,58],[86,79,76]][id]
  const rows=[
   [[-.423,-.171,.003,.015],[-.342,-.145,.094,.123],[-.267,-.085,.183,.169],[-.158,-.012,.273,.212],[-.012,0,.235,.211],[.144,.024,.157,.141],[.238,.017,.099,.083],[.3,0,.061,.055],[.317,0,.012,.014]],
   [[-.5,.062,.008,.012],[-.47,.057,.048,.064],[-.392,.058,.072,.109],[-.295,.044,.105,.119],[-.197,-.006,.166,.127],[-.053,-.016,.161,.126],[.124,-.01,.119,.083],[.245,0,.07,.048],[.319,0,.036,.028],[.329,0,.003,.005]],
   [[-.5,-.012,.003,.003],[-.477,-.009,.021,.014],[-.419,0,.037,.029],[-.321,.003,.035,.034],[-.086,.006,.024,.021],[.166,0,.017,.012],[.35,-.003,.013,.008],[.424,0,.005,.004]],
   [[-.5,-.04,.001,.002],[-.486,-.039,.017,.015],[-.443,-.028,.026,.024],[-.371,-.003,.042,.038],[-.314,.012,.043,.04],[-.2,.008,.027,.027],[.031,0,.015,.014],[.2,0,.008,.008],[.412,0,.004,.005],[.5,0,.001,.001]],
   [[-.4,-.13,.01,.014],[-.348,-.125,.065,.073],[-.28,-.064,.138,.122],[-.156,-.019,.192,.139],[-.004,.003,.171,.12],[.164,.003,.106,.088],[.298,.012,.046,.037],[.343,.009,.021,.018],[.349,.009,.005,.005]]
  ][id]
  loft(rows,hide,fang?.32:devil?.19:.087)
  // A separate mandible leaves an actual gape. Both tooth rows end
  // inside the lips rather than projecting through the cheek.
  if(devil||fang||gulper){
   const hinge=gulper?-.317:devil?-.158:-.197
   const tip=gulper?.138:devil?.116:.107,deep=gulper?.02:devil?.078:.055
   const high=devil?-.164:fang?-.119:-.03
   const w=gulper?.039:devil?.145:.107
   loft([[-.499,tip,.002,.003],[-.473,tip+.01,deep*.54,w*.51],[-.408,tip+.017,deep*.88,w*.84],
    [hinge-.037,tip*.71,deep*1.24,w],[hinge+.038,tip*(gulper?.15:.57),deep*.73,w*.64]],hide,.17,24)
   for(const s of [-1,1]){
    const lip=t=>[-.49+(hinge+.49)*t,tip*(1-.34*t)-deep*(.19+.64*sin(PI*t)),s*w*sqrt(t)]
    const start=gulper?-.49:devil?-.42:-.396
    const upper=t=>[start+(hinge-start)*t,high+(.056-high)*sqrt(t),s*w*sqrt(t)]
    line(lip,gulper?.003:.009,dye(hide,1.7))
    line(upper,gulper?.003:.008,dye(hide,1.6))
    if(!gulper){
     for(let i=0;i<10;i++){
      const u=.056+i*.079,l=lip(u),h=upper(u)
      const height=fang&&i===1?.211:.025+.05*(1-u)*(.71+.29*sin(i*1.53))
      const tooth=(p,len,slope)=>line(t=>[p[0]+slope*t*t,p[1]+t*len,p[2]-.009*s*t],t=>.0081*(1-.95*t),pearl,5,5)
      tooth(l,-height,.025)
      tooth(h,fang&&i===1?.103:.96*height,-.016)
     }
     line(u=>[hinge+.101+.072*sin(PI*u),-.113+.233*u,s*w*(1.118+.136*sin(PI*u))],.009,dye(hide,1.35))
    }
   }
   if(gulper){
    // A distensible pouch folds into the throat at the hinge.
    loft([[-.497,.135,.001,.001],[-.401,.139,.037,.048],[-.333,.082,.061,.056],[-.28,.037,.028,.032],[-.256,.017,.004,.005]],hide,.13,23)
    eye(-.47,-.045,.019,.006,'#91a5b9')
    ball([.492,0,0],[.008,.006,.006],photon,20)
    for(const s of [-1,1])fin([-.286,.022,s*.023],[-.234,.054,s*.067],.018,hide,1)
    return
   }
   eye(devil?-.288:-.31,devil?-.138:-.119,devil?.147:.097,devil?.023:.021,'#aa9b82')
   if(devil){
    line(t=>[-.227-.337*t,-.249-.186*sin(t*2.35),0],t=>.009-.005*t,'#95837d',23)
    ball([-.564,-.381,0],[.031,.038,.031],photon,20)
   }
  }
  if(barrel){
   // Layered rings outline the transparent head shield. An opaque mesh
   // in front of the tubular eyes would hide them in the depth pass.
   ball([-.342,-.026,0],[.137,.13,.071],'#6ea397',id,24,14)
   for(const s of [-1,1]){
    line(u=>[-.49+.31*u,.029-.226*pow(sin(PI*u*.82),.68),s*.078*sin(PI*u)],.0054,'#a4ddd1',22)
    ball([-.333,-.053,s*.078],[.065,.09,.059],'#648a73')
    ball([-.347,-.113,s*.084],[.055,.051,.055],'#94cc4d')
    ball([-.362,-.14,s*.104],[.031,.019,.034],'#c9e977')
    ball([-.451,.005,s*.069],[.013,.012,.008],ink)
    fin([-.084,.113,s*.076],[.12,.237,s*.168],.087,[104,138,103],1)
   }
  }
  if(dragon){
   eye(-.45,-.014,.021,.012,'#a8c0b5')
   for(const s of [-1,1]){
    line(t=>[-.495+t*.083,.004+.007*t,s*(.012+.019*t)],.005,ink)
    for(let i=0;i<17;i++){
     const u=i/16
     ball([-.375+.7*u,.026-.019*u,s*(.025-.018*u)],[.004,.003,.003],photon,20,6,4)
    }
    fin([.04,.021,s*.015],[.316,.104,s*.047],.018,[72,84,97],1)
   }
   line(t=>[-.487+.071*t*t,.006+.117*t,0],t=>.0024*(1-t*.6),'#a0857c')
   ball([-.416,.123,0],[.004,.006,.004],'#e5cfb2')
  }
  const stock=dragon?.415:fang?.336:.3,tail=dragon?.044:devil?.168:.141
  m.grid(16,24,(u,v)=>{
   const a=T*v,y=tail*(.15+.85*u)*cos(a)
   return [stock-.026+(.525-stock)*u-.039*u*u*(1-cos(a)**2),y,.018*sin(a)*(1-.78*u)]
  },(u,v)=>dye(hide,1.33+.34*cos(30*v*PI)),id)
  fin([dragon?.258:.141,dragon?-.01:-.088,0],[dragon?.361:.259,dragon?-.083:devil?-.225:-.24,0],dragon?.055:.086,hide)
  if(!barrel)fin([dragon?.241:.189,dragon?.012:.092,0],[dragon?.383:.285,dragon?.067:.169,0],dragon?.063:.071,hide)
  if(devil||fang)for(const s of [-1,1])fin([-.045,.035,(fang?.102:.16)*s],[.094,.17,.269*s],.042,hide,1)
  return
 }
 if(id<8){
  const vamp=id===5,seven=id===6
  const red=vamp?[118,33,42]:seven?[160,93,78]:[182,129,98]
  const body=vamp?[[-.147,.01,.011,.011],[-.113,0,.126,.125],[.013,0,.166,.16],[.146,0,.178,.165],[.343,-.002,.153,.136],[.466,.012,.078,.067],[.498,.015,.002,.003]]:
   seven?[[-.168,0,.026,.019],[-.111,0,.174,.168],[.008,-.012,.198,.183],[.207,-.042,.208,.208],[.402,-.036,.153,.144],[.481,-.023,.077,.074],[.5,-.018,.003,.003]]:
    [[-.112,0,.002,.004],[-.075,0,.059,.058],[.006,0,.066,.077],[.078,0,.071,.069],[.223,0,.059,.058],[.371,-.017,.047,.041],[.5,-.026,.001,.001]]
  loft(body,red,seven?.21:.18)
  const iris=vamp?'#80b4c1':seven?'#b58a6a':'#9a9692'
  eye(vamp?-.086:seven?-.092:-.038,vamp?.009:seven?-.027:0,vamp?.129:seven?.161:.057,vamp?.061:seven?.032:.041,iris)
  // The paired fins are twisted blades with a narrow fold at their roots.
  if(!seven)for(const s of [-1,1]){
   m.grid(24,14,(u,v)=>{
    const a=v*T,k=sin(PI*u),x=(vamp?.272:.333)+.104*u+(vamp?.106:.156)*sqrt(max(0,1-u*u))*cos(a)
    return [x,-.016-.065*k+.025*sin(a)*(1-u)+.059*u*cos(a),s*((vamp?.104:.019)+(vamp?.219:.163)*u)]
   },(u,v)=>dye(red,1.23+.26*cos(v*10)),id)
  }
  function arm(i,u){
   const a=T*i/8+.19*sin(4*u+i*2.3),r0=vamp?.115:seven?.133:.041
   const reach=(vamp?.372:seven?.379:.338)*(.895+.104*cos(3*i))
   const r=r0+(vamp?.123:seven?.059:.042)*sin(PI*u*.83)+.06*u*u*sin(i*4+u*5)
   return [-(vamp?.118:seven?.099:.084)-reach*u,.036*u*u+r*cos(a),r*sin(a)]
  }
  for(let i=0;i<8;i++){
   const thick=vamp?.023:seven?.038:.012
   line(u=>arm(i,u),u=>thick*(1.13-1.04*u),dye(red,.95+.18*sin(i*8)),22,9)
   if(vamp||seven){
    const span=vamp?.91:.54
    // Each sector connects two adjacent arm centrelines, with a shorter
    // scalloped rim between them. The web and arms share the same wave.
    m.grid(19,9,(u,v)=>{
     const x=u*(span-.13*sin(PI*v)),a=arm(i,x),b=arm((i+1)%8,x),k=1+.046*sin(PI*v)
     return [a[0]*(1-v)+b[0]*v,k*(a[1]*(1-v)+b[1]*v),k*(a[2]*(1-v)+b[2]*v)]
    },(u,v)=>dye(red,1.13-.28*u+.11*cos(12*v+u*3)+.16*cos(22*u+i)),id)
    for(let k=0;k<7;k++){
     const t=.32+k*.089,[x,y,z]=arm(i,t)
     if(vamp){
      line(u=>[x-.019*u,y*(1-.21*u),z*(1-.21*u)],u=>.004*(1-.93*u),'#efad80',4,4)
     }else{
      const r=.018-.009*t
      ball([x,y*.86,z*.86],[r,r*.75,r],'#dda487',id,7,5)
     }
    }
   }
  }
  if(vamp){
   line(u=>[-.151-.96*u,.037+.44*u*u+.127*sin(4*u),.071+.14*sin(3*u)],u=>.0033-.0021*u,'#eac9a7',34,6)
  }else if(!seven){
   for(const s of [-1,1]){
    const tentacle=u=>[-.071-.418*u,.022+.082*sin(3.5*u),s*(.03+.038*sin(3*u))]
    line(tentacle,u=>.005+.007*pow(sin(u*u*u*PI),2),'#e0aa87',24)
   }
  }
  return
 }
 if(id<11){
  const fire=id===8,red=id===9
  const body=fire?[87,128,191]:red?[179,46,37]:[122,32,47]
  const lobes=fire?16:red?12:20
  // The lower surface turns inwards under the rim so the bell has a
  // visible concavity from below, including during the power stroke.
  const rows=fire?[[.001,-.199],[.174,-.185],[.353,-.124],[.469,-.043],[.5,.017],[.456,.003],[.264,-.068],[.001,-.092]]:
   red?[[.001,-.354],[.219,-.325],[.394,-.239],[.481,-.111],[.49,.014],[.469,.108],[.386,.08],[.284,.021],[.001,-.018]]:
   [[.001,-.31],[.163,-.296],[.28,-.249],[.367,-.151],[.418,-.047],[.494,.061],[.46,.078],[.333,.021],[.231,-.104],[.001,-.111]]
  function bell(a,u){
   const [r,y]=sample(rows,u),edge=pow(r*2,5)
   const wave=r*(1+edge*(.022*cos(a*lobes)+.024*sin(6*a)))
   return [wave*cos(a),y+edge*((fire?.006:.024)*sin(lobes*a)+.026*sin(5*a)),wave*sin(a)]
  }
  m.grid(104,26,(u,v)=>bell(u*T,v),(u,v)=>{
   const ribs=.061*cos(lobes*T*u)+.042*sin(6*T*u+3*v)
   if(red&&v<.56)return dye([199,119,101],.98+ribs-.14*v+.15*sin(4*v))
   return dye(body,1+ribs+.096*sin(11*v)+.083*cos(7*T*u+11*v))
  },id)
  ring(a=>bell(a,fire?4/7:5/(rows.length-1)),fire?.014:.012,fire?'#dec9fa':red?'#f9b5a1':'#d34e5f',96)
  if(fire){
   for(let i=0;i<20;i++){
    const a=i*T/20
    line(t=>bell(a+.03*sin(PI*t),t*.559),.009,i%2?'#ffb58c':'#ffdfbc',14,5)
    if(i%2)line(t=>bell(a+.03*sin(PI*(.53+.47*t))+.14*t,.559*(.53+.47*t)),.006,'#ffd9a8',8,5)
   }
   for(let i=0;i<48;i++){
    const a=i*T/48,[x,y,z]=bell(a,4/7)
    line(t=>{
     const k=1+.22*t+.27*sin(4*t+i)*t
     return [x*k,y+(.432+.267*cos(3.45*i))*t,z*k]
    },t=>.0057-.0042*t,i%3?'#e1bff6':'#ed9d78',9,4)
   }
  }else if(red){
   for(let i=0;i<6;i++){
    const a=i*T/6+.302
    m.grid(18,12,(u,v)=>{
     const h=sin(u*2.5),b=v*T,r=.149+.086*h+.11*u*u*cos(i*3.08)+.038*sin(b)
     const s=.123*(1-.37*u)*cos(b)*(1+.15*sin(13*u))
     return [r*cos(a)-s*sin(a),(.43+.081*sin(i*7))*u+.082*u*u*cos(b),r*sin(a)+s*cos(a)]
    },(u,v)=>dye([166,42,36],1.1+.32*cos(v*T*2)+.29*u),id)
   }
  }else{
   // Four solid ruffled ribbons each twist around their own centreline.
   for(let i=0;i<4;i++){
    const a=.57+i*T/4
    m.grid(77,12,(u,v)=>{
     const y=u*(5.11+.67*sin(i*4)),theta=a+.64*sin(1.9*y+i)+1.62*y
     const k=.246+.32*sin(.67*y)+.17*sin(i*4+2*y)
     const span=.176*(1+.18*sin(9*y+i))*(1-.69*u**4)
     const dx=span*cos(T*v),dz=.018*sin(T*v)
     return [k*cos(a)+dx*cos(theta)-dz*sin(theta)+.18*sin(y*2.74+i)*u,y-.062+.066*sin(y*6+a)*cos(T*v),
      k*sin(a)+dx*sin(theta)+dz*cos(theta)+.241*cos(y*2.36+i)*u]
    },(u,v)=>dye(body,.99+.19*cos(v*T*2)+.096*cos(u*51+i)),id)
   }
  }
  return
 }
 // The transparent body wall is suggested by contour lines, leaving the
 // golden gut visible without a second blended pass on mobile GPUs.
 loft([[-.5,0,.001,.001],[-.431,.01,.045,.05],[-.268,0,.061,.059],[-.163,0,.091,.086],[.13,0,.04,.033],[.461,.02,.008,.005]], [185,128,51],.15,26)
 for(let i=0;i<8;i++){
  const a=T*i/8
  line(t=>[t-.5,.166*sin(t*PI)*cos(a),.146*sin(t*PI)*sin(a)],.009,'#97bbc7',17,5)
 }
}

// The light points stay on channel 20 for the shared emissive material.
// Their rest positions identify the matching skeleton before deformation.
const midnightMotion=`
void moveMidnight(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float x=p.x,y=p.y,z=p.z;
 float k=part==20.?(y<-.24?0.:(x>.45?3.:2.)):part;
 if(k<4.5){
  float u=max(0.,x+(k==3.?.27:.16));
  float phase=seed+t*(k==2.?4.9:k==3.?2.85:3.35)-(k==3.?11.:7.)*x;
  float a=k==3.?.28:k==2.?.34:.22;
  p.z+=a*u*u*sin(phase);
  n.x-=a*u*n.z*(2.*sin(phase)-(k==3.?11.:7.)*u*cos(phase));
  if(k==0.){
   // The illicium bends at the base while its tip sweeps the gape.
   float bend=smoothstep(.25,.53,-x)*smoothstep(.265,.33,-y);
   float wave=seed+2.17*t+.55*sin(.87*t);
   p+=bend*vec3(.077*cos(wave),.102*sin(wave),.11*sin(.76*wave));
  }else if(k==1.){
   float gaze=smoothstep(.3,.95,sin(seed+.9*t))*smoothstep(.05,.14,-y)*smoothstep(.26,.32,-x);
   p.x-=.023*gaze;
   p.y+=.015*gaze;
  }else if(k==2.){
   float whisker=smoothstep(.025,.12,y)*smoothstep(.34,.4,-x);
   p.x+=.036*whisker*cos(3.3*t+seed);
   p.z+=.052*whisker*sin(3.3*t+seed);
  }else if(k==3.){
   p.y+=.21*u*u*cos(phase);
   n.x-=.21*u*n.y*(2.*cos(phase)+11.*u*sin(phase));
   p.y-=.094*smoothstep(.31,.48,-x)*smoothstep(.04,.13,y)*(.5+.5*sin(t*1.41+seed));
  }
 }else if(k<7.5){
  float beat=t*(k==7.?4.8:k==6.?1.42:2.74)+seed;
  float arm=smoothstep(.09,.51,-x);
  float curl=beat+8.*x+4.*z;
  float r=1.+.17*arm*sin(curl)+.034*smoothstep(.03,.33,x)*sin(beat);
  p.yz*=r;
  p.y+=arm*.055*cos(curl);
  p.z+=arm*.083*sin(beat*.73+7.*x+5.*y);
  if(k!=6.){
   float blade=smoothstep(.115,.29,x)*smoothstep(k==5.?.132:.048,k==5.?.32:.18,abs(z));
   p.y+=blade*.111*sin(beat+7.*x);
   n.z-=blade*.51*sign(z)*sin(beat+7.*x)*n.y;
   p.y+=.065*max(0.,-x-.49)*sin(t*1.12+7.*x+seed);
  }
 }else if(k<10.5){
  float f=t*(k==8.?3.7:k==9.?1.69:1.13)+seed;
  float pulse=max(0.,sin(f-1.3*y));
  float edge=pulse*pulse*smoothstep(-.32,.04,y);
  p.xz*=1.-.147*edge;
  p.y-=.062*pulse;
  float lag=max(0.,y-.012);
  if(k==10.){
   float w=f*.81-2.18*y+z;
   p.x+=.105*lag*sin(w);
   p.z+=.092*lag*cos(f*.69-1.55*y+x);
   n.y-=.105*n.x*(sin(w)-lag*2.18*cos(w));
  }else{
   p.x+=lag*.18*sin(.66*f-4.*y+2.*z);
   p.z+=lag*.13*cos(.52*f-3.*y+2.*x);
  }
 }else{
  float w=t*1.21+seed-5.2*x;
  p.y+=.033*cos(w);
  p.z+=.049*sin(w);
  n.x-=.172*n.y*sin(w)-.255*n.z*cos(w);
 }
 n=normalize(n);
}`
