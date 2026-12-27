// Depths describe encounters along the dive. The first one for each
// species is a stable destination in the directory. Additional sightings
// must fit the documented interval, including after edits to the tour.
const deepSites={...midnightSites,...seafloorSites}
const diveRanges={...midnightRanges,...seafloorRanges,atolla:[500,2000],
 comb:[500,1000],siphon:[500,1500],squid:[500,1000]}
for(const key in deepSites)familyOf[key]=seafloorSites[key]?14:13
const diveLanes=[[],[],[]]
function stockLane(side){
 const lane=diveLanes[side+1]
 const {sin,floor,abs}=Math
 const hash=n=>{const x=sin(n*43.78+side*22.3)*761.03;return x-floor(x)}
 function place(kind,m,primary=false){
  const bottom=!!seafloorSites[kind]
  const right=side===0&&hash(m+3)>.32
  const x=bottom?(right?.61:.4):primary?.5:.29+.43*hash(m+7)
  lane.push({kind,m,bottom,right,x})
 }
 for(const [kind,[area,m]] of Object.entries(deepSites))if(area===side)place(kind,m,true)
 if(side===1)place('bigred',2000,true)
 // Generate once, not at frame time. Keep the few documented brooding
 // and giant jelly encounters unique. A terrain patch never spans open water.
 function add(m,bottom,spacing=185){
  const choices=Object.keys(diveRanges).filter(kind=>{
   const [low,high]=diveRanges[kind]
   return !!seafloorSites[kind]===bottom&&m>=low&&m<=high&&
    !['phantom','brooder','sevenarm'].includes(kind)&&
    lane.every(o=>o.kind!==kind||abs(o.m-m)>spacing)
  })
  if(choices.length)place(choices[floor(hash(m)*choices.length)],m)
 }
 if(side!==1){
  for(let m=side<0?566:621;m<=2000;m+=84+floor(hash(m)*26)){
   if(!lane.some(o=>abs(o.m-m)<(o.bottom?77:19)))add(m,true)
  }
 }
 // A small species should still be discoverable in the light beam on
 // portrait displays. Vary separations and leave room for larger bells.
 for(let m=516;m<=1995;m+=5){
  if(side===0&&abs(m-1000)<12)continue
  if(lane.some(o=>abs(o.m-m)<(m<610?15:m<1000?19:24)+9*hash(m+1)))continue
  add(m,false)
 }
 // Fixed stops can leave a double gap between two landmarks.
 // Split it once, prioritising the cliff and keeping the zone sign clear.
 lane.sort((a,b)=>a.m-b.m)
 for(let i=lane.length-1;i>0;i--){
  const a=lane[i-1].m,b=lane[i].m
  if(b-a<=43)continue
  const m=side===0&&a<1000&&b>1000?986:Math.round(.5*(a+b))
  const n=lane.length
  if(side<1&&!lane.some(o=>o.bottom&&abs(o.m-m)<63))add(m,true)
  if(lane.length===n)add(m,false,100)
 }
 lane.sort((a,b)=>a.m-b.m)
}
for(const side of [-1,0,1])stockLane(side)

function deepWater(side,t){
 const lane=diveLanes[side+1]
 // The phantom jelly is the only model with a multi-screen trailing edge.
 const marginScreens=1.6+7*ppm/(viewHeight||H)
 for(let i=lowerBound(lane,travel-marginScreens);i<lane.length;i++){
  const site=lane[i]
  if(site.y>travel+marginScreens)break
  const {kind,m,bottom}=site,y=Y(m),size=ppm*catalog[kind][2]
  // The phantom jelly's ribbons can trail through the next viewport.
  const margin=bottom?H:max(.12*H,(radii[kind]||1)*size+.24*ppm)
  if(y>H+margin||y< -margin)continue
  if(bottom)deepLedge(site,t,y,size)
  else midwater(site,t,y,size)
 }
}
function midwater({kind,m,x},t,y,size){
 const mode=midnightSites[kind]?.[2]||'drift',a=.49*t+m
 if(mode==='swim'){
  const p=cruise(t,kind==='armhook'?.35:.21,m,min(.225*W/ppm,1.24),.148)
  animal(kind,x*W+p.x*ppm,y+p.y*ppm,p.yaw,p.angle,m+.64*p.stroke,.09+p.z)
 }else if(mode==='hover'){
  // A pause to inspect overhead, then a short upward dart, followed
  // by a slow recovery. The lure and the fish share one coordinate frame.
  const sight=(.5+.5*cos(.62*a))**6,strike=(.5+.5*cos(.62*a-.72))**40
  const dir=m%2?1:-1
  animal(kind,x*W+ppm*(.055*sin(a)-dir*.12*strike),y+ppm*(.036*cos(a)-.085*strike),
   (dir===1?0:PI)+.21*cos(.5*a),dir*(.043*sin(a)+.43*sight+.19*strike),m,.16)
 }else{
  const drift=.048*sin(.17*t+m),swell=sin(a)
  animal(kind,W*(x+drift)+.035*ppm*swell,y+ppm*(.06*cos(a*.76)+.012*sin(2*a)),
   .32*sin(.33*a),.11*swell,m,.13+.074*cos(.27*a))
 }
}
function deepLedge({kind,m,x,right},t,y,size){
 const [,,mode,count,,lift=0]=seafloorSites[kind]
 const direction=right?-1:1,anchor=W*x,edge=right?W:0
 const soft=['seaPig','rattail','kingcrab','deepSkate','tanner','ratfish'].includes(kind)
 const height=min(H*.29,W*.4),width=W*.69
 const stone=(k,u,v,z,a,b,c,roll=0)=>objects.push({kind:k,x:u,y:v,z,size:[a,b,c],roll})
 const rock=soft?'bank':'stone1'
 // The substrate continues into the canyon wall. All feet and the
 // contact shadows use its top as an anchor, including during a crawl.
 stone('wall',edge,y+height*1.42,-.6*W,width*1.45,height*3.1,.52*W,.14*direction)
 stone('stone3',edge+width*direction*.26,y+height*.78,-.67*ppm,
  width*1.5,1.42*height,1.05*ppm,.18*direction)
 stone(rock,edge+direction*width*.36,y+.36*height,-.31*ppm,1.35*width,.73*height,.86*ppm)
 const radius=min(width*.49,max(.16*W,size*.86))
 const thick=min(height*.5,radius*.39)
 stone(rock,anchor,y+.48*thick,.045*ppm,radius*2,thick,.47*ppm)
 for(let j=0;j<9;j++){
  const u=(j+.25)/9,r=.09+.074*cos(j*4+m),k='stone'+(m+j)%4
  const a=width*r*(soft?.69:1.15)
  stone(k,edge+direction*u*width,y+.39*a+height*(.057+.16*sin(m+3*j)**2),
   (.15-.06*sin(m+j))*ppm,a,a*.74,a*.61,.42*sin(j))
 }
 for(let i=0;i<count;i++){
  const a=t*(kind==='seaPig'?.066:.31)+m+i*3
  let offset=count>1?(i-1)*.49:0,dy=size*lift,roll=0,yaw=right?.1:PI-.1,pitch=0
  if(mode==='crawl'){
   offset+=(count===1?.48:.115)*sin(a)
   if(kind==='seaPig')yaw=PI*.5+1.4*Math.tanh(5*cos(a))
   else{pitch=-.33;yaw=.2*sin(a*.41)}
  }else if(mode==='hover'){
   if(kind==='flapjack'){
    const rise=(.5+.5*sin(.44*a))**2
    yaw=.22*sin(a);dy=-.28*size-.32*ppm*rise;offset=.22*cos(a*.5)*rise
   }else{
    const p=cruise(t,.195,m,radius*.51/ppm,.052)
    offset=p.x*ppm/radius;yaw=p.yaw;roll=p.angle+.086*cos(a)
    if(kind==='deepSkate')pitch=-.53
    dy+=p.y*ppm-.095*ppm-size*(kind==='deepSkate'?.3:.23)
   }
  }else if(kind==='brooder'){pitch=-.28;yaw=.31}
  else if(kind==='bamboo')yaw=.16*sin(m)
  const px=anchor+radius*offset,ground=y+thick*(.27*offset*offset-.016)
  objects.push({kind,x:px,y:ground+dy,z:(.34+.03*i)*ppm,
   size,pitch,yaw,roll,seed:m+i+.44*sin(a),schoolId:count>1?kind+'@'+m:null,member:i})
 }
}
