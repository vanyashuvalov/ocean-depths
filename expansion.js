// One site per species drives the map and placement. A school's ID is
// independent of which members are on screen or which way we approached it.
const newSites={...shoalsSites,...shelfSites,...pelagiaSites}
for(const [id,set] of [[10,shoalsSites],[11,shelfSites],[12,pelagiaSites]]){
 for(const key in set)familyOf[key]=id
}
// Benthic depths refer to a specific physical outcrop on the transect.
// The two values below are distance along its lip and tilt into view.
const anchors={
 ochre:[.18,-.52],seahare:[.59,-.4],kelpcrab:[.46,-.4],
 moonSnail:[.33,-.24],redurchin:[.54,0],giantstar:[.16,-.58],
 pinkstar:[.22,-.55],ruby:[.47,-.46],basket:[.36,-.51],whip:[.28,0],
 gumboot:[.73,-.45],dollar:[.49,-.09],rose:[.42,-.08],sheepcrab:[.83,-.46],
 seapen:[.57,0],glass:[.79,0],squat:[.34,-.49],
 horn:[.79,0],angel:[.63,-.45],bigskate:[.71,-.45],electric:[.52,-.45],
 cabezon:[.64,0],grenadier:[.68,0]
}
const ledgeYaw={kelpcrab:.28,sheepcrab:.28,moonSnail:.19,squat:.69,angel:3.18,electric:3.18,bigskate:3.18,cabezon:3.03}
const shelfLife=new Map(),openLife=[[],[],[]]
for(const [kind,site] of Object.entries(newSites)){
 const [side,m]=site
 if(anchors[kind]){
  const id=m*3+side
  if(!shelfLife.has(id))shelfLife.set(id,[])
  shelfLife.get(id).push(kind)
 }else if(kind!=='seaotter')openLife[side+1].push(kind)
}
function onLedge(side,m,t,width,X,top,front){
 const life=shelfLife.get(m*3+side)
 if(!life)return
 for(const kind of life){
  const [,,mode,count,,lift=0]=newSites[kind],size=ppm*catalog[kind][2]
  const [u,pitch]=anchors[kind]
  const sand=['dollar','moonSnail','pinkstar','seapen','whip','angel','electric','bigskate'].includes(kind)
  const radius=min(width*.48,max(.21*ppm,size*(count>1?1.48:.85)))
  const thick=min((sand?.46:.27)*ppm,radius*.67)
  const base=top(u),x=X(u)
  // Build a fixed lip embedded in the rock. Only the feet move across it.
  objects.push({kind:sand?'bank':'stone2',x,y:base+.47*thick,z:front-.07*ppm,
   size:[radius*2,thick,.58*ppm],roll:0})
  if(sand){
   for(const s of [-1,1])objects.push({kind:s<0?'stone0':'stone2',x:x+s*.81*radius,
    y:base+thick*(.57+.09*s),z:front+.086*ppm,size:[.66*radius,.88*thick,.32*ppm],roll:.31*s})
  }
  for(let i=0;i<count;i++){
   const phase=t*(kind==='seahare'||kind==='gumboot'||kind==='moonSnail'?.092:.31)+m+i*3
   const walk=mode==='crawl'?.32*sin(phase):kind==='grenadier'?.29*sin(phase*.66):0
   const path=count>1?1.24*((i+.5)/count-.5)+walk*.27:walk
   const yaw=(ledgeYaw[kind]??(side===-1?PI-.16:.16))+.23*i
   const liftOff=kind==='grenadier'?-.32+.04*cos(phase):kind==='cabezon'?-.108:lift
   const y=base+size*liftOff+thick*(.26*path*path-.03)
   objects.push({kind,x:x+radius*path,y,z:front+(.17-.09*(i%2))*ppm,size,yaw,pitch,seed:m+walk*6+i})
  }
 }
}
const lanes={kelpperch:.29,senorita:.78,stripedperch:.48,blacksmith:.69,herring:.52,jack:.68,
 bonito:.29,albacore:.71,dalls:.38,sevengill:.45,white:.61,elephant:.52,seaotter:.36,
 girdle:.27,gooseberry:.31,salp:.32,silky:.76,atolla:.24,solmissus:.68,canary:.42,yellowtail:.61}
// Resident fish hold station near cover. Open-water species follow longer
// circuits. Gelatinous animals move with a shared current and pulse slowly.
function populateExpansion(side,t){
 for(const kind of openLife[side+1]){
  const [,m,mode,count]=newSites[kind],base=Y(m),size=ppm*catalog[kind][2]
  if(abs(base-H*.5)>.75*H+size)continue
  const center=lanes[kind]??(side<0?.61:.45),w=W/ppm
  if(mode==='drift'){
   for(let i=0;i<count;i++){
    const a=i*2.4+m,b=t*.54+a,offset=i-(count-1)*.5
    const y=base+ppm*(.15*offset+.071*sin(b)+.025*sin(b*3.1))
    const x=W*(center+.084*sin(t*.18+m)+.071*cos(a))+.042*ppm*cos(b)
    animal(kind,x,y,.42*sin(b*.43),.19*sin(b*.54),a,.1+.15*cos(a))
   }
  }else if(mode==='hover'){
   const phase=t*.57+m,inspect=(.5+.5*sin(phase*.84))**6
   const x=W*center+ppm*(.083*sin(phase)+.115*inspect)
   animal(kind,x,base+ppm*(.047*cos(phase)+.073*inspect),PI+.32*sin(phase*.52),.05*sin(phase)+.13*inspect,m,.16)
  }else if(mode==='school'){
   const spacing=size/ppm*1.35,id=kind+'@'+m
   const cols=min(Math.ceil(count/2),max(1,Math.floor(.57*w/spacing)))
   for(let i=0;i<count;i++){
    const time=advance(id,i,t),j=i%cols-(cols-1)*.5,row=Math.floor(i/cols)-(Math.ceil(count/cols)-1)*.5
    const fast=['jack','bonito','albacore','dalls'].includes(kind)
    const p=formation(time,fast?.54:.36,m,w*(fast?.21:.145),spacing,j,row,i)
    animal(kind,W*center+p.x*ppm,base+p.y*ppm,p.yaw,p.angle,i*1.9+.4*p.stroke,
      .16+p.z,id,i,time-t)
   }
  }else{
   const otter=kind==='seaotter'
   const p=cruise(t,otter?.23:.36,m,w*(otter?.155:.31),otter?.085:.37)
   animal(kind,center*W+ppm*p.x,base+ppm*p.y,p.yaw,p.angle,m+.43*p.stroke,.13+p.z)
  }
 }
 // Break up the canyon wall with two small terraces opposite the
 // crowded right ledge. Each lip is part of the rock beneath it.
 if(side===0)for(const m of [37,56]){
  const width=W*(m===37?.24:.29),base=Y(m)
  if(abs(base-H/2)>H)continue
  objects.push({kind:'stone3',x:width*.1,y:base+.92*width,z:-.42*ppm,size:[width*2,1.94*width,ppm]})
  onLedge(0,m,t,width,u=>width*u,u=>base+u*u*.12*W,-.05*ppm)
 }
}
function rootedKind(kind){
 return kind==='bamboo'||newSites[kind]?.[2]==='root'||['kelp','grass','coral','lace','plumose'].includes(kind)
}
