// The transect compresses depth, but a chase plays out in local metres.
// Evaluate all participants from the same clock; moving the camera or
// skipping a frame cannot detach the ink or make prey react to a silhouette.
const [huntPod,huntThresher,huntSquid]=(()=>{
 const {PI,sin,cos,exp,atan2,sqrt,min,max,round}=Math,turn=2*PI
 const nearest=(t,period)=>t-period*round(t/period)
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const pulse=(s,start,peak,end)=>ease((s-start)/(peak-start))*ease((end-s)/(end-peak))
 function encounter(depth,draw){
  let elapsed=0,last=-1
  return t=>{
   const y=Y(depth)
   if(y< -1.45*ppm||y>H+1.45*ppm||across<-.3)return
   // Reset the introduction only after this part of the bay has left
   // the viewport. Do not restart a chase during a fast scroll or bank.
   if(last<0||t<last||t-last>.6)elapsed=0
   else elapsed+=(t-last)*ease((across+.02)/.24)
   last=t
   draw(elapsed-4.9+.47*sin(.28*(elapsed-4.9)),y,W/ppm)
  }
 }
 // The local -X axis points to the mouth. A squid jets mantle first (+X).
 // Direction comes from a short chord in 3D, also through an end-on turn.
 function pose(path,t,i,beat=0,jet=false){
  const dt=.034,a=path(t-dt,i,beat-dt),b=path(t+dt,i,beat+dt)
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const yaw=jet?atan2(dz,dx):atan2(-dz,-dx)
  const roll=atan2(dx*dy,dx*dx+.4*dz*dz+.000001)
  return {x:W*.5+ppm*(a[0]+b[0])*.5,y:ppm*(a[1]+b[1])*.5,z:(a[2]+b[2])*.5,yaw,roll}
 }
 const headings=new Map()
 function shoal(kind,id,count,t,y,path,stroke){
  const group=headings.get(id)||[]
  if(!group.length)headings.set(id,group)
  for(let i=0;i<count;i++){
   // A passing stroke may change an individual's swimming pace, never
   // the shared moment of contact with the hunter.
   const boost=advance(id,i,clock)-clock
   const p=pose(path,t,i,t+boost,kind==='market')
   // At the end of a jet the water can carry a squid sideways. Avoid
   // flipping a stationary body when a tiny residual velocity changes sign.
   const prior=group[i],dt=prior?clock-prior.time:1
   if(dt>=0&&dt<.6){
    const limit=kind==='market'?3.3:6.1
    const yaw=nearest(p.yaw-prior.yaw,turn)
    p.yaw=prior.yaw+max(-dt*limit,min(dt*limit,yaw))
    p.roll=prior.roll+max(-dt*3,min(dt*3,p.roll-prior.roll))
   }
   p.time=clock
   group[i]=p
   animal(kind,p.x,y+p.y,p.yaw,p.roll,i*2.1,p.z,id,i,boost+stroke)
   objects[objects.length-1].choreographed=true
  }
 }

 // Pacific white-sided dolphins cooperate to herd schooling fish.
 // https://www.fisheries.noaa.gov/species/pacific-white-sided-dolphin
 // Two guard the perimeter; the third cuts across. Seven turns in three
 // feeding bouts shifts the attacking role to the next animal each time.
 const pod=encounter(4.4,(t,y,w)=>{
  const period=13.4,u=nearest(t,period),radius=min(2.05,.408*w)
  function dolphin(s,i){
   const f=turn*s/period,b=f/3+i*turn/3,a=2*f+b+.1*sin(2*f)
   const pass=exp(-5*(1-cos(f)))*(.5+.5*cos(b))**5
   const orbit=radius*(1-.12*cos(f+.64)+.044*cos(b+s*.3))
   return [orbit*sin(a)+.13*sin(.48*s),
    .38+.27*sin(a-.35)+.19*cos(b*3.25+i)+.13*sin(1.46*s+i)-.42*pass,
    .88*cos(a)-.28-.58*pass]
  }
  for(let i=0;i<3;i++){
   const p=pose(dolphin,t,i)
   animal('dolphin',p.x,y+p.y,p.yaw,p.roll,2*i+.64*sin(turn*t/period),p.z,'pod',i)
  }
  function bait(s,i,swim){
   const level=2*((i*.618034)%1)-1,r=sqrt((i+4)/42)*(1-.27*level*level)
   const f=nearest(s,period)
   const fold=pulse(f,-4.6,-.65,2.5)
   const split=pulse(f+.47-.17*cos(i*2.4),-.45,.47,2.64)
   const a=i*2.39996+swim*(.68+.083*sin(i))+.54*sin(turn*s/period)
   const span=.98-.41*fold
   return [.22*sin(.55*s)+span*r*cos(a)+.33*split,
    -.11+.082*sin(.87*s)+(.31-.094*fold)*level+.077*cos(2*a+i)
      +split*(level>.27?.52:-.42),
    .13+.49*span*r*sin(a)+.21*split*sin(i*3.41)]
  }
  shoal('anchovy','bait',38,t,y,bait,.31*sin(turn*(u+.4)/period))
 })

 // Common threshers strike with their upper caudal lobe. Their approach
 // must bring the *tail*, not the snout, through the school.
 // https://pubmed.ncbi.nlm.nih.gov/20557638/
 const thresher=encounter(29.6,(t,y,w)=>{
  const period=14.2,u=nearest(t,period)
  function flank(s){
   const f=turn*s/period,a=f+.46+.33*sin(f)+.20*sin(2*f)
   return [min(1.83,.345*w)*sin(a)+.19,.28+.21*cos(f)+.08*cos(3*f),
    .84*cos(a-.48)-.69+.21*sin(f)]
  }
  const p=pose(flank,t,0)
  // Phase-lock the fin beat to the sweep. A visitor arriving mid-session
  // sees the same close pass even though the shader uses global time.
  const beat=turn*7*t/period+3+.83*sin(turn*t/period)
  animal('thresher',p.x,y+p.y,p.yaw,p.roll,beat-3.1*clock,p.z)
  objects[objects.length-1].reaction=u<.64?ease((u+.78)/1.42):0
  function bait(s,i,swim){
   const wave=turn*s/period
   const edge=(i%6-2.5)/2.5,row=Math.floor(i/6)-1.5
   const f=nearest(s,period)+edge*.1
   const dodge=pulse(f,-.18,.86,3.4)
   const a=swim*.84+i*2.39
   return [-.16+.53*sin(wave)+edge*.49+.066*cos(a)-.6*dodge,
    -.25+.115*row+.046*sin(a)+.069*cos(wave*2)+dodge*(row<0?-.45:.37),
    .15+.17*sin(a+.43)+.31*dodge*cos(i*1.3)]
  }
  shoal('anchovy','anchovy@30',22,t,y,bait,.41*sin(turn*t/period))
 })

 // Pelagic squid are important prey of offshore blue sharks off California.
 // https://www.hawaii.edu/fishlab/pubs/Tricas%201979.pdf
 // Market squid swim mantle-first during escape; ink trails a braking jet.
 // https://www.sealifebase.ca/Ecology/SpeciesEcologySummary.php?GenusName=Doryteuthis&SpeciesName=opalescens&StockCode=4166
 const squid=encounter(231.6,(t,y,w)=>{
  const period=14.8,u=nearest(t,period),rate=turn/period
  const drift=s=>.18*sin(.38*s)+.074*sin(.83*s)
  const radius=min(1.78,.39*w),lead=Math.asin(1.14/radius)
  function intercept(s){
   const f=rate*s,a=f+.39*sin(f)+.23*sin(2*f)
   // Aim just short of the moving cluster, then peel off below it.
   return [drift(s)+radius*sin(a-lead),
    .035+.27*(1-cos(f))+.31*pulse(nearest(s,period),.07,1.4,4.7),
    .82*cos(a-.14)-.75]
  }
  const shark=pose(intercept,t,0)
  fish('shark',shark.x,y+shark.y,3.45*clock+1.47*sin(rate*t),shark.roll,shark.yaw,null,shark.z-.11)
  function jet(s,i,swim){
   // Neighbours ride different phases of a travelling bend. A staggered
   // spacing through depth keeps the group from forming a flat grid.
   const lane=Math.floor(i/5)-1,phase=.51*swim+.94*i
   const x=(i%5-2)*.309+.105*lane+.095*sin(phase)+.037*cos(2.5*i)
   const f=nearest(s,period)-.32*x+.083*sin(3*i)
   const flight=pulse(f,-.66,.13,4.15)+.37*pulse(f,.14,.65,3.12)
   const a=swim*.79+i*2.4
   return [drift(s)+x+.051*sin(a)+(.33+.18*sin(i))*flight,
    .191*lane+.078*cos(a*1.3)+.083*sin(.71*s+3.1*x)+.053*cos(phase)+(lane>0?.39:-.37)*flight,
    .137+.21*sin(i*2.2)+.1*sin(a)+.28*cos(i)*flight]
  }
  shoal('market','market@231',13,t,y,jet,.58*sin(rate*t))
  for(const i of [1,5]){
   const release=i===1?-.13:-.025,elapsed=u-release,age=elapsed/2.7
   if(age<=0||age>=1)continue
   // Back-sample the emitting mantle at ejection, so the cloud drifts
   // in water instead of chasing the squid or following the camera.
   const time=t-elapsed
   const [x,dy,z]=jet(time,i,time)
   objects.push({kind:'ink',x:W/2+ppm*(x-.074-.17*age),
    y:y+ppm*(dy+.091*age),z:ppm*(z+.039),
    age,seed:i+round(t/period)*1.81,size:ppm*(.08+(i===1?1.11:.8)*(1-exp(-3.3*age)))})
  }
 })
 return [pod,thresher,squid]
})()

// Curl only the free lobe. An arc-length bend keeps the narrow tail
// attached at its base and preserves its length through the stroke.
const pursuitMotion=`
void sweepThresher(inout vec3 p,inout vec3 n,float u){
 float reach=p.x-.027;
 if(reach<=0.||p.y>.02)return;
 float load=smoothstep(0.,.33,u)*(1.-smoothstep(.33,.57,u));
 float snap=smoothstep(.36,.59,u)*(1.-smoothstep(.59,1.,u));
 float a=(.49*load-.74*snap)*reach/.47;
 mat2 tip=mat2(cos(a),sin(a),-sin(a),cos(a));
 float halfA=.5*a;
 mat2 chord=mat2(cos(halfA),sin(halfA),-sin(halfA),cos(halfA));
 vec2 pivot=vec2(.027,-.003);
 p.xy=pivot+chord*(p.xy-pivot)*(1.-a*a/24.);
 n.xy=tip*n.xy;
}`
