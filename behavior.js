// A fast sweep stands in for a passing disturbance. Reading a label, entering
// the canvas or scrolling past an animal must never push it out of the way.
let lastAim=null
function passingStroke(point,dt){
 const from=lastAim
 lastAim=point
 if(!from||!point||dt<=0)return null
 const dx=point[0]-from[0],dy=point[1]-from[1],length2=dx*dx+dy*dy
 if(length2<max(5,dt*clamp(ppm*2.8,310,780))**2)return null
 return (x,y,r)=>{
  const u=((x-from[0])*dx+(y-from[1])*dy)/length2
  if(u<=0)return 0
  const progress=min(1,u)
  const distance2=(x-from[0]-dx*progress)**2+(y-from[1]-dy*progress)**2
  return distance2<r*r?1/(1+progress+distance2/(r*r)):0
 }
}
const food={dolphin:['anchovy','herring'],thresher:['anchovy','herring'],lion:['market','jack'],
 shark:['market','hake'],viper:['lantern','krill'],barracuda:['anchovy'],salmon:['anchovy','herring'],
 lingcod:['bluefish'],bonito:['anchovy','herring'],dalls:['herring','jack','mackerel'],albacore:['jack','market']}
const agile=new Set(['anchovy','sardine','herring','kelpperch','blacksmith','stripedperch','senorita',
 'mackerel','bluefish','lantern','market','jack','canary','yellowtail','hake','krill','bonito','barracuda'])
// Each school keeps the distance it gained. Reversing the impulse would
// make a fish slide backwards to its old track when the pointer leaves.
const flights=new Map()
function advance(id,i,t){
 const f=flights.get(id)
 if(!f)return t
 const u=clamp((t-f.start-(f.delay[i]||0))/f.duration,0,1)
 return t+f.offset+f.gain*u*u*(3-2*u)
}
function startle(o,school,byHunter){
 const id=o.schoolId,prior=flights.get(id)
 if(prior&&clock-prior.start<prior.rest)return
 const delay=[]
 for(const other of school){
  if(other.schoolId!==id)continue
  const distance=Math.hypot(o.x-other.x,o.y-other.y,o.z-other.z)/ppm
  delay[other.member]=min(.32,.14*distance)
 }
 const swift=['anchovy','herring','sardine','market','lantern'].includes(o.kind)
 flights.set(id,{delay,start:clock+.045,offset:advance(id,0,clock)-clock,
  gain:(byHunter?.74:.46)*(swift?1:.63),duration:swift?.51:.68,rest:byHunter?2.4:3.6})
}
function hunting(o,h){
 if(!food[h.kind].includes(o.kind))return false
 // Ignore a predator swimming away or merely crossing the same screen pixels.
 const dx=o.x-h.x,dy=o.y-h.y,dz=o.z-h.z,fx=-cos(h.yaw),fz=-sin(h.yaw)
 const along=dx*fx+dz*fz
 return along>.18*h.size&&along<.86*h.size+ppm*.13&&
  (dx*fz-dz*fx)**2+dy*dy<(.21*h.size+.15*ppm)**2
}
let camouflage=-16,flash=-5
function observe(view,hunters,stroke){
 let leaders
 for(const o of view){
  const x=o.x+o.z*pan
  if(o.kind==='atolla'){
   if(stroke&&clock-flash>3&&stroke(x,o.y,.62*o.size))flash=clock
   o.reaction=max(0,1-(clock-flash)/1.7)
   continue
  }
  if(o.kind==='octopus'){
   if(stroke&&clock-camouflage>4&&stroke(x,o.y,.27*o.size))camouflage=clock
   const age=clock-camouflage
   o.reaction=max(o.cryptic||0,(1-exp(-5*age))*exp(-.73*age))
   continue
  }
  if(!o.schoolId||!agile.has(o.kind))continue
  const f=flights.get(o.schoolId)
  if(f&&clock-f.start<f.rest)continue
  const predator=!o.choreographed&&hunters.some(h=>hunting(o,h))
  if(predator){startle(o,view,true);continue}
  if(!stroke)continue
  const score=stroke(x,o.y,clamp(.35*o.size+ppm*.07,17,69))
  if(!score)continue
  // The first close pass sets the origin of the wave, even if that
  // individual happens to be last in the renderer's draw order.
  leaders??=new Map()
  if(score>(leaders.get(o.schoolId)?.score||0))leaders.set(o.schoolId,{o,score})
 }
 if(leaders){
  for(const {o} of leaders.values())startle(o,view,false)
 }
}
