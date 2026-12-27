// These are separate field sites arranged on a depth axis, not one
// geographic cliff. Each observation has its own scale in metres. Change
// magnification for the entire local scene, never just for one animal.
const surveySites={...abyssSites,...trenchSites,architeuthis:[1,900,'swim',1,'Giant_squid']}
const surveyRanges={...abyssRanges,...trenchRanges,architeuthis:[900,900],seaPig:[3000,5900]}
const profiles=[[],[],[]]
function station(side,kind,m,primary=false){
 const y=levels[m]
 profiles[side+1].push({m,kind,y,primary,x:primary?.54:.49+.18*Math.sin(m*11.9+side)})
}
for(const [kind,[side,m]] of Object.entries({...surveySites,...equipment}))station(side,kind,m,true)
// Repeated sightings are restricted to the available depth data. Keep the
// single fish record and isolated observations unique. Store a sorted track
// once, so the renderer can seek it without simulating thousands of metres.
for(const [side,groups] of [
 [-1,{pelagothuria:[2110,2780,3160],whiplash:[2230,4050],lizard:[2600,3800,4620],tripod:[2410,3000],harp:[3330],dumbo:[3560,4900],seaPig:[4350,5450],sailPig:[5180],abyssRat:[5760,6390],alicella:[6070,6770],trenchCucumber:[7120,8170,9000,10000,10680],trenchWorm:[7790,8510,10350],hirondellea:[8820,9700,10800]}],
 [0,{pelagothuria:[2250,2630],lizard:[2150,3230],whiplash:[2750,4540,5480],dumbo:[3900,4980,5850],seaPig:[4150,4800],abyssRat:[6100],alicella:[6420,6900],seepWorm:[6700],trenchWorm:[7170,7930,8670,9920,10560],marianaFish:[7540],elpidia:[9110],hirondellea:[10240,10730,10810]}],
 [1,{bigfin:[2240,3300,5100],pelagothuria:[2060,2450,2840,3580,4270,5460],tripod:[2630],lizard:[3080],dumbo:[3760,4510,5300,5800],abyssRat:[6000,6440],alicella:[6690],marianaFish:[7050,7710],trenchCucumber:[7400,8030,9200,10120],trenchWorm:[8350,9440,10500],hirondellea:[10700]}]
]){
 for(const [kind,depths] of Object.entries(groups))for(const m of depths)station(side,kind,m)
 profiles[side+1].sort((a,b)=>a.m-b.m)
}
function lowerBound(sites,y){
 let a=0,b=sites.length
 while(a<b){
  const mid=(a+b)>>1
  if(sites[mid].y<y)a=mid+1
  else b=mid
 }
 return a
}
for(const lane of diveLanes)for(const site of lane)site.y=levels[site.m]

function surveyScale(side){
 const span=min(W,.82*viewHeight)
 const interpolate=(a,b,x)=>{const u=clamp(x,0,1);return a+(b-a)*u*u*(3-2*u)}
 // The camera approaches centimetre-scale animals on the trench floor.
 let scale=interpolate(ppm,min(W/1.4,viewHeight*.55),(d-2010)/920)
 scale=interpolate(scale,min(W/.53,viewHeight*1.42),(d-5800)/2500)
 if(side!==0)scale=interpolate(scale,min(W/.32,viewHeight*1.96),(d-10000)/800)
 const at=travel+.38
 function pullBack(m,length,width){
  const gap=abs(at-levels[m])
  const limit=width/length
  scale=interpolate(Math.min(scale,limit),scale,(gap-.24)/.48)
 }
 if(side===1){
  pullBack(900,8,.85*W)
  pullBack(9700,2.2,.46*span)
  for(const m of [2240,3300,3950,5100])pullBack(m,3.45,.67*viewHeight)
 }
 if(side===0){
  pullBack(2500,4.2,.54*span)
  pullBack(2891,12,min(.82*W,viewHeight*1.45))
  pullBack(maxDepth,15.5,min(.73*W,.82*viewHeight))
 }
 return scale
}
// Only the few sites intersecting the viewport allocate poses. A thick
// back wall joins successive cutaways, with the lip at local y=0.
function bed(x,y,m,side,span,final=false){
 const wide=max(span,.66*W),h=min(.18*viewHeight,.21*wide)
 const dir=side===1?-1:side===-1?1:m%3?-1:1
 const stone=(kind,x,y,z,w,h,t,roll=0)=>objects.push({kind,x,y,z,size:[w,h,t],roll})
 if(!final){
  const edge=x-dir*wide*.53
  stone('wall',edge,y+.54*h,-.27*W,wide*1.2,h*4,.35*W,.32*dir)
  stone('stone2',edge+.2*dir*wide,y+.63*h,-.15*W,wide,h*1.55,.18*W,.21*dir)
 }
 // Taper the rim into the face and recess its leading corners. This
 // avoids a vertical cut through the silt at either end of the shelf.
 if(!final){
  stone('stone3',x-.1*dir*wide,y+.96*h,-.15*W,wide*1.14,h*1.7,.27*W,-.16*dir)
  for(const s of [-1,1])stone('stone1',x+.44*s*wide,y+.53*h,-.043*W,.29*wide,1.04*h,.119*W,.27*s)
 }
 stone('silt',x,y,-.02*W,wide,final?viewHeight*1.28:h,.28*span)
 for(let i=0;i<(final?15:7);i++){
  const q=Math.sin(i*3.7+m),k=(i%2?-1:1)*(.19+.28*abs(q))
  const r=min(h,wide*.17)*(.065+.18*q*q)
  stone('stone'+((i+m)%4),x+k*wide,y+(.032+.32*k*k)*h,-.021*W,r,.66*r,.67*r,.33*q)
 }
}
function trenchFloor(side){
 // The side views show samples taken on separate transects. Only the
 // centre reaches the deepest measured point. Anchor each local bottom
 // to the last collection site rather than moving specimens to 10,935 m.
 return side===0?Y(maxDepth)+.24*min(.73*W,.82*viewHeight):Y(side<0?10897:10901)+.028*viewHeight
}
function survey(side,t){
 const lane=profiles[side+1],scale=surveyScale(side)
 const near=travel+.38
 const sizeOfScreen=min(W,viewHeight)
 for(let i=lowerBound(lane,near-1.45);i<lane.length;i++){
  const {kind,m,y:at,x:rel,primary}=lane[i]
  if(at>near+1.44)break
  const y=Y(m),x=(kind==='trieste'?.581:rel)*W
  // The newly added stations never project more than half a visible
  // screen above their centre (the plume is the one taller exception).
  if((y>H+viewHeight*.61&&kind!=='smoker')||y< -1.36*viewHeight)continue
  const prop=equipment[kind]
  if(prop){
   // Once the camera moves past a station, cap its projection so it
   // cannot expand back into view behind the next, much smaller animal.
   const limit=kind==='trieste'?min(.73*W,.82*viewHeight):kind==='whaleFall'?min(.82*W,1.45*viewHeight):min(W*.6,viewHeight*.48)
   const size=min(limit,prop[2]*scale),focusY=prop[3]
   const pose=kind==='trieste'?0:kind==='whaleFall'?-.14:kind==='lander'?-.09:0
   const ground=kind==='trieste'?trenchFloor(0):y+size*focusY
   if(kind!=='trieste')bed(x,ground,m,side,max(W*.92,size*1.14))
   objects.push({kind,x,y:ground,z:0,size,pitch:pose,focusY})
   if(kind==='smoker'){
    const h=size*1.06
    // The plume is a suspension of precipitates. Its scattering is only
    // visible in the beam, and the base stays attached to the vent throat.
    const strength=Math.max(.001,1.2-1.48*Math.hypot(spot[0]*W-x,spot[1]*H-ground+size)/sizeOfScreen)
    objects.push({kind:'ink',x,y:ground-size-.49*h,z:.01*size,size:h,age:t,seed:-strength})
   }
   continue
  }
  const [,,mode,count,,lift=0]=surveySites[kind]||seafloorSites[kind]
  const size=min(kind==='bigfin'?.67*viewHeight:kind==='architeuthis'?.85*W:Infinity,catalog[kind][2]*scale)
  if(kind==='architeuthis'){
   const phase=t*.23,thrust=sin(phase)+.16*sin(3*phase)
   objects.push({kind,x:x+.062*W*thrust,y:y+.046*viewHeight*sin(phase*.77),size,z:.035*W,
    roll:.35+.09*cos(phase),yaw:.14*sin(phase*.61),seed:m,focusY:0})
   continue
  }
  if(mode==='drift'||mode==='swim'){
   const bell=kind==='bigfin'
   objects.push({kind,x:x+.067*W*sin(t*.17+m),y:y+size*(bell?.26:0)+.033*viewHeight*cos(m+.32*t),
    z:.026*sizeOfScreen,size,roll:bell?0:.15*sin(.45*t),yaw:.22*sin(t*.25),seed:m,focusY:bell?.35:0})
   continue
  }
  const raised=kind==='tripod'?.78:kind==='harp'?.30:kind==='trenchAnemone'||kind==='seepWorm'?.57:0
  const fly=mode==='hover',height=fly?(lift? -lift*size:max(.38*size,.04*sizeOfScreen)):-lift*size
  const ground=m>=10890?trenchFloor(side):y+height+raised*size
  const width=primary?.96*W:.81*W
  if(m<10890)bed(x,ground,m,side,width)
  for(let j=0;j<count;j++){
   const phase=m+2.24*j,rate=kind==='dumbo'?.42:kind==='hirondellea'?.68:.29
   const a=phase+t*rate
   let dx=(j-(count-1)*.5)*min(.19*W,size*1.45),dy=0,yaw=.13,roll=0
   if(fly){
    const glide=kind==='dumbo'||kind==='whiplash'
    const span=glide?.034*W:min(.163*W/count,.84*size)
    dx+=span*cos(a)
    dy=height*(.23*sin(a*1.7)+.11*cos(a*.71))
    yaw=glide?.15*cos(a):Math.atan2(.24*cos(a),sin(a))
    roll=glide?.061*cos(a):.14*sin(2*a)
   }else if(mode==='crawl'){
    dx+=min(W*.094,size*.88)*cos(a*.27)
    yaw=PI*.5-1.42*Math.tanh(3*sin(a*.27))
   }
   objects.push({kind,x:x+dx,y:ground-height+dy+.19*(dx/width)**2*min(.24*viewHeight,.22*width),
    z:sizeOfScreen*(.023+.004*j),size,yaw,roll,seed:phase,focusY:raised,
    schoolId:count>1?kind+'@'+m:null,member:j})
  }
 }
 if(d>10600)bed(W*.54,trenchFloor(side),maxDepth,side,1.23*W,true)
}
// A short scale bar makes camera changes legible without changing the HUD
// at the surface. It reports the current field, not the compressed route.
const scaleBar=$('#scale')
function updateScale(){
 const side=Math.round(across)
 const visible=(d>2000||side===1&&d>833&&d<966)&&abs(side-across)<.24
 if(scaleBar.hidden===visible)scaleBar.hidden=!visible
 if(!visible)return
 const pixels=surveyScale(side)
 const metres=[5,2,1,.5,.2,.1,.05,.02,.01].find(v=>v*pixels<=84)||.01
 const label=metres>=1?metres+' м':Math.round(metres*100)+' см'
 const width=Math.round(pixels*metres)+'px'
 if(scaleBar.style.width!==width)scaleBar.style.width=width
 if(scaleBar.textContent!==label)scaleBar.textContent=label
}

const scopeDepth=10890,leaveScope=$('#leaveScope')
let microscope=false
function setScope(active){
 microscope=active
 leaveScope.hidden=!active
}
function sampleView(){
 // A separate scale avoids mixing metre-sized scenery with single cells.
 const unit=min(W,viewHeight)/10
 const center=bleed+.5*viewHeight
 for(const [index,x,y,angle] of [[0,.1,0,-.42],[1,-2.25,-2.55,.71],[2,2.22,2.64,.34]]){
  const t=clock*.24+index*2
  objects.push({kind:'microbe',x:W*.5+unit*(x+.16*sin(t)),y:center+unit*(y+.16*cos(t)),
   yaw:index===1?PI-.17:.095,roll:angle+.06*sin(.8*t),z:index?-.08*W:0,size:3*unit,seed:index*3})
 }
 if(scaleBar.hidden)scaleBar.hidden=false
 if(scaleBar.textContent!=='1 мкм')scaleBar.textContent='1 мкм'
 const width=Math.round(unit)+'px'
 if(scaleBar.style.width!==width)scaleBar.style.width=width
}
leaveScope.onclick=()=>{
 tracking=routeNote=null;hint.hidden=true
 if(!card.hidden)closeCard()
 setScope(false)
 // The sample has its own depth. Closing the microscope returns to
 // the terminal plaque instead of leaving the vehicle below the fold.
 previous=-1
 across=destination=0
 scrollTo(0,routeLength)
}
