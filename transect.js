// One continuous transect. A sector is slightly wider than the viewport;
// its neighbours share the same camera, metre scale and depth buffer.
const sectorWidth=1.12
let across=0,destination=0,drag=null,lit=true
function steer(value){
 destination=clamp(value,-1,1)
 if(!card.hidden)closeCard()
 routeNote=null;hint.hidden=true
}
function moveSide(step){
 steer(step>0?Math.floor(destination+.04)+1:Math.ceil(destination-.04)-1)
}
function grab(x,time){
 routeNote=null;hint.hidden=true
 drag={start:x,at:across,x,time,speed:0}
 destination=across
 pressed=null;mouse=null;touchLight=null
}
function pullSide(x,time){
 const unit=W*sectorWidth
 const elapsed=time-drag.time
 if(elapsed>0)drag.speed=.38*drag.speed+.62*(drag.x-x)/unit/max(8,elapsed)
 drag.time=time;drag.x=x
 across=clamp(drag.at+(drag.start-x)/unit,-1,1)
 destination=across
}
function releaseSide(time){
 if(!drag)return
 // A flick travels farther than a slow drag. Allow stopping between sites.
 const drift=time-drag.time<90?clamp(drag.speed*210,-.81,.81):0
 const goal=across+drift
 steer(abs(goal-Math.round(goal))<.125?Math.round(goal):goal)
 drag=null
}
function steerFrame(dt,instant){
 if(drag)return
 const gap=destination-across
 across=instant||abs(gap)*W<.18?destination:across+gap*(1-exp(-dt*7.6))
}

// Each ledge is built from overlapping boulders; the occupants use the
// same surface function as their support, including in portrait mode.
function cliff(t){
 const width=W/ppm
 const bands=[[9,.52,'sheephead'],[32,.35,'wolfeel'],[59,.55,'plumose'],[91,.36,'lingcod'],
  [126,.62,'rockfish'],[164,.39,'plumose'],[204,.49,'prawn'],[241,.64,'plumose'],
  [278,.37,'prawn'],[320,.51,'sablefish'],[362,.6,'thornyhead'],[396,.36,'plumose'],
  [439,.49,'prawn'],[479,.58,'thornyhead']]
 for(const [m,u,resident] of bands){
  const base=Y(m)
  if(base>H*1.55&&m!==9||base< -H)continue
  const end=W*(u+.16),rise=min(.4*H,.42*end)
  const surface=x=>base+rise*(.16*sin(4*x+m)+.34*x*x)
  const rock=(kind,x,y,z,a,b,c,roll=0)=>objects.push({kind,x,y,z,size:[a,b,c],roll})
  // The cliff runs down the left boundary. Keep its face behind the
  // attachment points and below the waterline in the shallow forest.
  rock('wall',-.11*W,base+.59*H,-.64*max(W,H),1.07*W,1.25*H,.43*W,.09*sin(m))
  rock('stone3',-.16*W,base+.53*H,-.94*ppm,.54*W,1.13*H,1.12*ppm,.07)
  rock('stone2',.23*end,base+.83*rise,-.64*ppm,1.53*end,1.47*rise,.84*ppm,.22)
  for(let j=0;j<7;j++){
   const x=.142*j
   rock('stone'+(j+2)%4,x*end,surface(x)+rise*.57,-.43*ppm,.44*end,rise*(.64+.19*sin(j+m)),.81*ppm,.29*sin(j))
  }
  for(let j=0;j<10;j++){
   const x=.106*j
   rock('stone'+j%4,x*end,surface(x)+rise*.31,-.36*ppm,.31*end,rise*(.61+.15*cos(j*3.1+m)),.48*ppm,.23*sin(j+m))
  }
  const ledge=(kind,x,offset=0,seed=0)=>{
   const size=catalog[kind][2]*ppm,y=surface(x)
   const lip=min(.118*end,.31*ppm)
   rock('stone'+seed%4,x*end,y+lip*.38,-.136*ppm,lip*2.34,lip,.49*ppm,.07*cos(m+seed))
   objects.push({kind,x:end*x,y:y+size*offset,z:.071*ppm,size,seed:seed+m,yaw:.22*sin(seed)})
  }
  for(let i=0;i<4;i++){
   const x=.04+.19*i
   ledge(m<40?'urchin':m<100?'lace':i%2?'plumose':'coral',x,m<40?-.14:.025,i)
  }
  if(m===9){
   for(let i=0;i<11;i++){
    const x=W*(.02+.066*i+.026*sin(4*i))
    const h=H*(.6+.32*sin(i*7.9)),span=min(h,ppm*3.1)
    objects.push({kind:'kelp',x,y:surface(x/end)+.18*rise,z:-ppm*(i%3?1.61:.47),
     size:[span,h,span],seed:i*5,yaw:i,roll:.22*sin(i)})
   }
   ledge('anemone',.88,-.08)
   ledge('lace',.28,.015,5)
   ledge('lace',.75,.015,6)
   ledge('star',.48,.2,7)
   for(let i=0;i<10;i++){
    const a=.065+.022*i
    animal('grass',a*end,surface(a),i*2.42,.16*sin(i),i,-.07)
   }
   // The sheephead lowers its head towards the urchins between patrols.
   const p=cruise(t,.44,2.8,width*.19,.068)
   const x=.38*W+p.x*ppm,inspect=(.5+.5*cos(.88*t))**5
   animal('sheephead',x,surface(x/end)-ppm*(.41+.05*sin(t)-.14*inspect),p.yaw,p.angle-.43*cos(p.yaw)*inspect,4,.16)
  }else if(m===32){
   const x=.7*end,y=surface(.7)
   rock('stone0',x-.25*ppm,y-.13*ppm,-.27*ppm,.81*ppm,.49*ppm,.51*ppm,-.21)
   // The tail stays hidden in a crevice behind the lip of the rock.
   rock('stone3',x-.09*ppm,y+.12*ppm,-.08*ppm,1.55*ppm,.29*ppm,.37*ppm,.03)
   animal('wolfeel',x-.045*ppm*sin(.38*t),y-.105*ppm,PI+.09*sin(.46*t),-.032,2,.12)
   rock('stone1',x-.72*ppm,y+.01*ppm,.17*ppm,.87*ppm,.62*ppm,.41*ppm,.18)
  }else if(fishKinds.includes(resident)){
   const ambush=resident==='lingcod'?exp(-(((t%12)-6)**2)/.48):0
   fish(resident,end*.82+ppm*(.23*ambush+.03*sin(t*.66)),surface(.82)-ppm*(.18+.02*sin(t)+.16*ambush),1.7*t+ambush*4,.03,PI+.23*sin(t*.49),null,.08)
  }else ledge(resident,.84,0)
 }
 const y=Y(14)
 if(y>-.35*H&&y<1.1*H){
  // A face of bare rock gives the tiny nudibranch a contrasting background.
  rockPool(y,t)
 }
 flock('bluefish',4.2,9,.33,.57,.35)
 flock('bluefish',28,6,.32,.66,.38)
 flock('anchovy',19,14,.17,.53,.57)
 for(const [m,k] of [[43,'seal'],[76,'salmon'],[107,'lion'],[144,'mola'],[188,'egg'],[220,'squid'],[259,'squid'],[306,'comb'],[342,'squid'],[383,'comb'],[422,'comb'],[464,'crown'],[496,'crown']]){
  if(abs(Y(m)-H*.5)>H)continue
  const swims=['seal','lion','salmon','mola'].includes(k)
  const p=cruise(t,swims?.39:.16,m,width*(swims?.21:.095),swims?.23:.085)
  animal(k,W*.73+ppm*p.x,Y(m)+ppm*p.y,swims?p.yaw:.27*sin(t*.4),swims?p.angle:.18*sin(t*.51+m),m,.12+p.z)
 }
}
function rockPool(y,t){
 const x=W*.46
 objects.push({kind:'stone0',x:x-.24*W,y:y+.114*W,z:-.37*ppm,size:[.84*W,.32*W,.72*ppm],roll:.15})
 objects.push({kind:'stone2',x:x-.08*W,y:y+.19*ppm,z:-.11*ppm,size:[.36*W,.35*ppm,.39*ppm],roll:.11})
 objects.push({kind:'stone1',x,y:y+.114*ppm,z:.012*ppm,size:[.82*ppm,.25*ppm,.43*ppm]})
 for(let i=-1;i<=1;i++){
  const a=.137*i+.021*sin(.14*t+i)
  animal('nudibranch',x+a*ppm,y+ppm*(.036*a+.36*a*a-.004),i>0?0:PI,.05+i*.12,i,.19)
 }
}
function animal(kind,x,y,yaw,roll,seed,z,schoolId){
 const size=catalog[kind][2]*ppm
 objects.push({kind,x,y,z:z*ppm,yaw,roll,seed,size,schoolId})
}
function flock(kind,m,count,spacing,center,pace){
 if(abs(Y(m)-H*.5)>H) return
 const cols=min(Math.ceil(count/2),max(3,Math.floor(W*.52/(spacing*ppm))))
 for(let i=0;i<count;i++){
  const row=Math.floor(i/cols)-(Math.ceil(count/cols)-1)*.5
  const p=formation(clock,pace,m,.155*W/ppm,spacing,i%cols-(cols-1)*.5,row,i)
  animal(kind,W*center+p.x*ppm,Y(m)+p.y*ppm,p.yaw,p.angle,i*1.6+.52*p.stroke,.09+p.z,kind+'@'+m)
 }
}
// A small visible part of a dolphin pod circles the shoal. Their staggered
// dives pass through the school at different times and depths.
function pod(t){
 if(Y(4)<-H*.5)return
 const w=W/ppm
 for(let i=0;i<3;i++){
  const a=t*.68+i*2.03
  const dx=.43*w*cos(a),dz=-.68*sin(a),dy=.84*cos(2*a+.6)
  const turn=Math.atan2(-dz,-dx)
  animal('dolphin',W*(.53+.43*sin(a)),Y(4.9)+ppm*(.42*sin(2*a+.6)+.44*(i-1)),
   turn,Math.atan2(dy*dx,dx*dx+dz*dz),i*3,.68*cos(a)-.43*i,'pod')
 }
 // Longitudinal spacing is larger than the vertical separation in a bait ball.
 for(let i=0;i<38;i++){
  const a=i*2.39996+.27*sin(t*.72+i),r=Math.sqrt((i+.5)/38)
  const x=.5*W+ppm*(.20*sin(t*.74)+.84*r*cos(a))
  const y=Y(4.4)+ppm*(.30*r*sin(a)+.115*sin(.8*t+1.3*r))
  animal('anchovy',x,y,PI*.5+1.39*sin(t*.74+1.5+.42*cos(a)),.15*cos(a),i*2.1,.07+.12*sin(i*4.8),'bait')
 }
}
function offshore(t){
 pod(t)
 const width=W/ppm
 for(const [m,k,x,pace] of [[15,'purple',.32,.16],[20,'purple',.68,.17],[29,'thresher',.48,.36],
  [51,'salmon',.49,.53],[77,'lion',.53,.43],[103,'moon',.32,.18],[106,'moon',.65,.16],
  [157,'mola',.52,.29],[187,'egg',.31,.17],[198,'egg',.7,.16],[232,'shark',.52,.34],
  [266,'squid',.58,.24],[292,'squid',.35,.22],[333,'squid',.63,.22],[362,'viper',.48,.25],
  [383,'comb',.41,.16],[403,'comb',.68,.18],[426,'viper',.6,.24],[451,'crown',.45,.14],
  [478,'viper',.52,.21],[499,'siphon',.42,.15]]){
  const y=Y(m)
  if(y< -H||y>H*1.45)continue
  const drift=['moon','egg','purple','squid','comb','crown','siphon'].includes(k)
  const p=cruise(t,pace,m,width*(drift?.105:.29),drift?.083:.28)
  if(k==='shark')fish(k,x*W+p.x*ppm,y+p.y*ppm,3.2*t,p.angle,p.yaw,null,p.z)
  else animal(k,x*W+p.x*ppm,y+p.y*ppm,drift?.39*sin(t*.43):p.yaw,drift?.18*sin(t*.54+m):p.angle,m+.61*p.stroke,.12+p.z)
 }
 for(const a of [['anchovy',30,22,.16,.55,.54],['mackerel',54,10,.39,.52,.46],
  ['market',78,12,.29,.51,.58],['tuna',130,3,.97,.51,.65],['market',162,9,.27,.64,.42],
  ['market',231,13,.32,.53,.44],['krill',311,29,.079,.5,.22],['lantern',359,16,.17,.52,.49],
  ['lantern',421,21,.17,.53,.42],['lantern',481,17,.16,.55,.32]])flock(...a)
}

// Soft avoidance rides on top of the animal's own route. An individual
// retains its impulse while its neighbours and the camera keep moving.
const reflexes=new Map()
const response={
 anchovy:'scatter',mackerel:'scatter',hake:'scatter',bluefish:'scatter',lantern:'scatter',
 market:'jet',squid:'jet',krill:'scatter',barracuda:'bank',tuna:'bank',salmon:'bank',
 seal:'look',lion:'look',dolphin:'look',ray:'bank',mola:'bank',shark:'bank',
 thresher:'bank',leopard:'bank',sheephead:'bank',rockfish:'bank',sablefish:'bank',
 viper:'bank',lingcod:'look',wolfeel:'look',thornyhead:'look',
 octopus:'hide',anemone:'fold',plumose:'fold',kelp:'bend',grass:'bend',
 prawn:'duck',redcrab:'duck',crab:'duck'
}
const food={dolphin:['anchovy'],thresher:['anchovy'],lion:['market'],shark:['market','hake'],
 viper:['lantern','krill'],barracuda:['anchovy'],salmon:['anchovy'],lingcod:['bluefish']}
function react(o,key,dt,point,hunters){
 const mode=response[o.kind]
 if(!mode)return
 const height=Array.isArray(o.size)?o.size[1]:o.size
 const x=o.x+o.z*pan,y=o.y-height*(mode==='bend'?.61:o.kind==='plumose'?.72:0)
 let ax=0,ay=0,strength=0
 if(point){
  const r=clamp(height*.59+.19*ppm,42,.36*min(W,H))
  const dx=x-point[0],dy=y-point[1]
  const dist=Math.hypot(dx,dy)
  strength=max(0,1-dist/r)
  // The small dead zone leaves time to tap a moving fish.
  ax=dx/(dist+8)*strength;ay=dy/(dist+8)*strength
 }
 if(mode==='scatter'||mode==='jet'){
  for(const h of hunters){
   if(!food[h.kind].includes(o.kind))continue
   const side=h.kind==='thresher'?.05:.35
   const dx=o.x-h.x+side*h.size*cos(h.yaw),dy=o.y-h.y,dz=o.z-h.z+side*h.size*sin(h.yaw)
   const r=h.size*.39+ppm*.21,dist=Math.hypot(dx,dy,dz*.67)
   if(dist>=r)continue
   const fear=(1-dist/r)**2
   ax+=dx*3.3*fear/(dist+1);ay+=dy*3.3*fear/(dist+1)
   strength=max(strength,fear)
  }
 }
 let state=reflexes.get(key)
 if(!state){
  if(!strength)return
  state={x:0,y:0,f:0}
  reflexes.set(key,state)
 }
 state.time=clock
 const follow=1-exp(-dt*(strength>state.f?9:2.75))
 state.f+=(strength-state.f)*follow
 state.x+=(ax-state.x)*follow
 state.y+=(ay-state.y)*follow
 const f=state.f
 if(mode==='fold'||mode==='hide'||mode==='bend'||mode==='duck'){
  o.reaction=mode==='bend'?state.x:f
 }else if(mode==='look'){
  o.pitch=(o.pitch||0)-.41*state.y
  o.roll=(o.roll||0)+.26*state.y*cos(o.yaw)
  o.yaw+=.26*state.x
 }else{
  const flight=mode==='bank'?.24:mode==='jet'?.56:.43
  o.x+=ppm*flight*state.x
  o.y+=ppm*flight*(state.y-(mode==='jet'?.3*f:0))
  const turn=state.y*cos(o.yaw)*.61
  if(o.fish){o.angle+=turn;o.beat+=2.3*f}
  else {o.roll+=turn;o.seed+=1.56*f}
  o.yaw+=sin(o.yaw)*state.x*.86
 }
}
function assemble(dt,point){
 // Place in local coordinates, then project only once. Picking, keyboard
 // targets, lighting and movement all consume the same projected positions.
 objects=[];targets=[]
 const view=[],hunters=[]
 function area(id,populate){
  const offset=(id-across)*W*sectorWidth
  if(abs(offset)>1.56*W)return
  // No left-hand habitat reaches beyond the far edge of the centre.
  if(id===-1&&across>.22)return
  objects=[]
  populate()
  const indices=new Map()
  for(const o of objects){
   o.x+=offset
   if(response[o.kind]){
    const prefix=o.schoolId||o.kind
    const index=indices.get(prefix)||0
    indices.set(prefix,index+1)
    o.identity=id+':'+prefix+':'+index
   }
   if(food[o.kind])hunters.push(o)
   view.push(o)
  }
 }
 area(0,()=>{
  coast(W,H,ppm,Y,habitat,clock)
  inhabitants(dt)
  encounters(clock)
  const width=clamp(W*.174,158,248)
  for(const m of [0,200]){
   const y=Y(m)+(m===0?max(width*.21,viewHeight*.049):0)
   if(y<-.5*width||y>H+.65*width)continue
   objects.push({kind:m?'mesoPlate':'epiPlate',size:width,x:width*.52+min(96,W*.21),
    y,z:-.08*ppm,roll:.024*sin(clock*.59+m)-.038,yaw:.21+.09*sin(clock*.46+m),pitch:-.08})
  }
 })
 area(-1,()=>cliff(clock))
 area(1,()=>offshore(clock))
 objects=[]
 for(const o of view){
  if(o.identity)react(o,o.identity,dt,point,hunters)
  if(catalog[o.kind])markObject(o)
  const extent=drawRadius(o)+15
  const cx=o.x+pan*o.z
  const cy=boundY(o)
  if(cx-extent>W||cx+extent<0&&(d>=100||cx+extent+.31*(H-cy+extent)<0))continue
  if(cy-extent>H||d>=100&&cy+extent<0)continue
  objects.push(o)
 }
 for(const [id,s] of reflexes)if(clock-s.time>.5||s.f<.001)reflexes.delete(id)
}
function markObject(o){
 const size=typeof o.size==='number'?o.size:o.size[1],k=o.kind
 const rooted=['kelp','grass','coral','lace','plumose'].includes(k)
 const r=rooted?.44:o.fish?.13+.4*abs(cos(o.yaw)):.53
 const h=rooted?.5:o.fish?.15+.33*abs(sin(o.angle)):k==='mola'?.64:.41
 const x=o.x+pan*o.z
 mark(k,x,o.y-(rooted?.5*size:0),size*r,h*size)
 if(k==='nettle'||k==='purple')mark(k,x,o.y+size*1.23,size*.44,size*1.28)
}
