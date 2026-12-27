const $=s=>document.querySelector(s),canvas=$('#life'),renderer=oceanRenderer(canvas)
let objects=[],pan=0
const {sin,cos,PI,exp,abs,min,max}=Math
let W,H,ppm,d=0,travel=0,targets=[],mouse=null,clock=0,previous=-1
// Give shallow habitats more scrolling room. The metre reading and all
// encounter positions are inverse mappings of the same route.
const stops=[[0,0],[12,.74],[40,1.52],[100,2.85],[200,4.85],[300,6.85],[400,8.85],[500,10.85],
 [610,12.45],[1000,16.35],[2000,24.35],[3000,28.75],[4000,32.15],
 [6000,37.75],[8500,43.25],[10600,47.03],[10935,49.04]]
// The last metre belongs at the centre of the visible viewport, including
// on iOS, where the drawing buffer extends under both browser bars.
const maxDepth=stops.at(-1)[0],routeSpan=stops.at(-1)[1]-.38
function progressAt(m){
 const pos=convert(m,0)
 return (pos-min(.38,pos*.55/1.55))/routeSpan
}
function convert(value,k){
 const i=stops.findIndex(pair=>pair[k]>=value)
 if(i===0)return 0
 const j=i<0?stops.length-1:i,[a,b]=[stops[j-1],stops[j]]
 return a[1-k]+(b[1-k]-a[1-k])*(value-a[k])/(b[k]-a[k])
}
// Most anchors and ruler ticks are whole metres. Only the camera and
// fractional sites need a piecewise interpolation during the frame.
const levels=Float64Array.from({length:maxDepth+1},(_,m)=>convert(m,0))
const Y=m=>bleed+(bleed?viewHeight:H)*(.12+(levels[m]??convert(m,0))-travel)
// On iOS the large canvas extends below the visible scroll viewport.
let routeLength=1,routeNote=null
const stage=$('main')
let restoredScroll=-1,bleed=0,viewHeight=0,followByScript=false
// Only the colour buffer follows sustained GPU pressure. The ruler,
// picking buffer, shadows and world units stay fixed through each change.
const densities=[2,1.5,1.25]
let density=0,windowFrames=0,slowFrames=0,fastFrames=0,easyWindows=0
function adaptBuffer(seconds){
 if(min(W,H)>680||devicePixelRatio<=1.25||document.hidden||seconds<=0||seconds>.2)return
 if(seconds>.026)slowFrames++
 if(seconds<.019)fastFrames++
 if(++windowFrames<48)return
 // Ignore occasional uploads. Recovery needs several uninterrupted
 // windows so a single easy frame cannot make the display oscillate.
 easyWindows=fastFrames>=45&&density?easyWindows+1:0
 const next=slowFrames>24?min(density+1,densities.length-1):easyWindows>=4?density-1:density
 windowFrames=slowFrames=fastFrames=0
 if(next===density)return
 density=next;easyWindows=0
 const scale=min(devicePixelRatio,densities[density])
 if(canvas.width!==Math.round(W*scale))canvas.width=Math.round(W*scale)
 if(canvas.height!==Math.round(H*scale))canvas.height=Math.round(H*scale)
}
function alignStage(){
 if(followByScript)stage.style.setProperty('--offset',scrollY+'px')
}
addEventListener('scroll',alignStage,{passive:true})
function resize(){
 // Rotation changes the length of the scrollable document. Preserve the
 // camera's route fraction rather than the old pixel offset.
 const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight
 // With the browser bars open the drawing buffer is taller than the UI.
 // Keep pointer projection, ruler and labels in their respective coordinates.
 bleed=max(0,-(canvas.offsetTop||0))
 viewHeight=stage.clientHeight||innerHeight
 // Route and viewport resizes invalidate this measurement, scrolling does not.
 routeLength=max(1,document.documentElement.scrollHeight-(document.documentElement.clientHeight||innerHeight))
 if(bleed){
  stage.style.setProperty('--distance',routeLength+'px')
  followByScript=!CSS.supports('animation-timeline:scroll(root block)')
  alignStage()
 }else followByScript=false
 const resized=W&&W!==width
 if(min(width,height)>680)density=0
 const scale=min(devicePixelRatio,densities[density])
 previous=-1
 if(W===width&&H===height&&canvas.width===Math.round(width*scale)&&canvas.height===Math.round(height*scale))return
 W=width;H=height
 if(resized){
  // A rotation interrupts native smooth scrolling. A selected map stop
  // remains the destination until the visitor takes over navigation.
  const progress=routeNote?progressAt(routeNote[1]):travel/routeSpan
  scrollTo(0,progress*routeLength)
  restoredScroll=scrollY
  touchLight=null
 }
 canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
 ppm=pxPerMetre(W,H);previous=-1
}
resize();addEventListener('resize',resize)
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(resize)
 observer.observe(canvas);observer.observe(stage);observer.observe($('#route'))
}
const ticks=Array.from({length:28},()=>$('#ticks').appendChild(document.createElement('span')))
function ui(){
 const stride=d<12?1:d<42?2:d<505?5:d<2000?10:d<4000?20:d<10600?50:20
 const reading=Math.round(d)+' м'
 if(depthButton.textContent!==reading)depthButton.textContent=reading
 depthButton.style.top=(Y(d)-bleed)+'px'
 ticks.forEach((el,i)=>{
  const m=(Math.floor(d/stride)+i-13)*stride
  const visible=m>=0&&m<=maxDepth&&abs(Y(m)-Y(d))>23
  el.style.visibility=visible?'visible':'hidden'
  if(!visible)return
  el.style.top=(Y(m)-bleed)+'px'
  const major=m%(stride*5)===0,text=major?String(m):''
  if(major!==(el.className==='major'))el.className=major?'major':''
  if(el.textContent!==text)el.textContent=text
 })
}
const card=$('article'),buttons={}
const grip=$('#grip'),sheet=$('#sheet')
let pull,closing
function resetPull(){
 pull=null
 card.classList.remove('dragging')
 card.style.removeProperty('--pull')
}
function closeCard(){
 if(closing)return
 if(!card.hidden&&grip.offsetHeight&&!reducedMotion.matches&&card.animate){
  const from=getComputedStyle(card).transform
  closing=card.animate([{transform:from},{transform:'translate(-50%,105%)'}],{duration:165,easing:'ease-in'})
  closing.onfinish=()=>{closing=null;card.hidden=true;resetPull()}
  return
 }
 card.hidden=true
 resetPull()
}
grip.onpointerdown=e=>{
 grip.setPointerCapture(e.pointerId)
 pull={id:e.pointerId,y:e.clientY,start:e.timeStamp}
 card.classList.add('dragging')
}
grip.onpointermove=e=>{
 if(pull?.id===e.pointerId)card.style.setProperty('--pull',max(0,e.clientY-pull.y)+'px')
}
grip.onpointerup=e=>{
 if(pull?.id!==e.pointerId)return
 const dy=e.clientY-pull.y
 if(dy>min(110,card.offsetHeight*.25)||(dy>32&&dy/(e.timeStamp-pull.start)>.55))closeCard()
 else resetPull()
}
grip.onlostpointercapture=()=>{if(!closing)resetPull()}
// The Pacific sardine is covered by its species article. The hydrocoral
// has no dedicated English page, so link to the genus listing the species.
function wikiTitle(kind,latin){
 if(surveySites[kind])return surveySites[kind][4]
 if(deepSites[kind])return deepSites[kind][4]
 if(newSites[kind])return newSites[kind][4]
 return ({dolphin:'Pacific_white-sided_dolphin',bluefish:'Blue_rockfish',thresher:'Common_thresher',
  lantern:'Northern_lampfish',viper:'Pacific_viperfish',wolfeel:'Wolf_eel',sheephead:'California_sheephead',
  crown:'Helmet_jellyfish',siphon:'Marrus',lace:'Stylaster',sardine:'Sardinops',ray:'Bat_ray',nettle:'Chrysaora_fuscescens',
  rockfish:'Yelloweye_rockfish',shark:'Blue_shark',sablefish:'Sablefish',comb:'Lampocteis',
  anchovy:'Californian_anchovy',mackerel:'Chub_mackerel',salmon:'Chinook_salmon',tuna:'Pacific_bluefin_tuna',
  leopard:'Leopard_shark',mola:'Ocean_sunfish',seal:'Harbor_seal',lion:'California_sea_lion',
  crab:'Dungeness_crab',sunflower:'Sunflower_sea_star',market:'Doryteuthis_opalescens',
  cucumber:'California_sea_cucumber',egg:'Phacellophora',hake:'North_Pacific_hake'})[kind]||latin.replaceAll(' ','_')
}
// Reuse the browser's image request across hover, selection and reopening.
// A rejected request must leave the cache so a retry can actually fetch it.
const photoCache=new Map(),previews=new Set()
function photoUrl(kind,small){
 const src=photos[kind][0]
 if(small&&photos[kind][3])return photos[kind][3]
 // Use the bucket's regional endpoint for the fallback if the global host stalls.
 return small?src.replace('/medium.','/small.').replace('.s3.amazonaws.', '.s3.us-east-1.amazonaws.'):src
}
function loadPhoto(kind,small=false,priority='high'){
 const src=photoUrl(kind,small)
 if(photoCache.has(src))return photoCache.get(src)
 const image=new Image()
 image.alt=zones[kind]?.alt??catalog[kind][0]
 image.referrerPolicy='no-referrer'
 image.fetchPriority=priority
 const pending=new Promise(resolve=>{
  image.onload=()=>resolve(image)
  image.onerror=()=>{if(photoCache.get(src)===pending)photoCache.delete(src);resolve(null)}
 })
 // Do not retain decoded images for the entire atlas on a phone.
 if(photoCache.size>=24)photoCache.delete(photoCache.keys().next().value)
 photoCache.set(src,pending)
 image.src=src
 return pending
}
let selection=0,nextPhoto=0
function displayPhoto(kind){
 const id=++selection,slot=$('#photo'),credit=$('figcaption')
 let ready=false
 slot.textContent='Загружаю фото…'
 credit.hidden=true
 function render(image){
  if(id!==selection||!image)return
  ready=true
  image.alt=zones[kind]?.alt??catalog[kind][0]
  image.className=kind==='microbe'?'micrograph':''
  slot.replaceChildren(image)
  credit.hidden=false
 }
 function retry(){
  if(id!==selection||ready)return
  const button=document.createElement('button')
  button.textContent='Загрузить фото ещё раз'
  button.onclick=()=>{
   photoCache.delete(photoUrl(kind));photoCache.delete(photoUrl(kind,true))
   displayPhoto(kind)
  }
  slot.replaceChildren(button)
 }
 // A slow full image can upgrade the thumbnail only in its own card.
 const full=loadPhoto(kind)
 full.then(render)
 setTimeout(async()=>{
  if(id!==selection||ready)return
  const preview=await loadPhoto(kind,true)
  if(!ready)render(preview)
  if(!preview&&!(await full))retry()
 },photoCache.has(photoUrl(kind,true))?0:350)
 setTimeout(retry,9000)
}
function show(kind){
 hint.hidden=true;routeNote=null
 const zone=zones[kind]
 closing?.cancel();closing=null
 card.hidden=false
 const [,credit,license]=photos[kind]
 const terms=license==='pd'?'Public Domain':license.toUpperCase().replace('CC-','CC ')
 $('figcaption').textContent=credit+' · '+terms
 displayPhoto(kind)
 // Hide the whole species section so a previous animal's link cannot leak
 // into a zone card, including when the two photo requests finish out of order.
 const wiki=$('#latin'),facts=$('#facts'),range=$('#range')
 wiki.hidden=$('#species').hidden=!!zone
 facts.hidden=range.hidden=!zone
 card.scrollTop=sheet.scrollTop=0
 if(zone){
  $('#name').textContent=zone.name
  range.textContent=zone.range
  facts.replaceChildren()
  const intro=document.createElement('p')
  intro.textContent=zone.intro
  facts.append(intro)
  if(kind==='bottomPlate'){
   const look=document.createElement('button')
   look.textContent='Рассмотреть пробу под микроскопом'
   look.onclick=()=>{closeCard();visit(0,microRoute)}
   facts.append(look)
  }
  for(const [title,body] of zone.facts){
   const heading=document.createElement('h3'),text=document.createElement('p')
   heading.textContent=title;text.textContent=body
   facts.append(heading,text)
  }
  return
 }
 const [name,latin,size,metric,habitat,details]=catalog[kind]
 $('#name').textContent=name
 wiki.textContent=latin
 wiki.href='https://en.wikipedia.org/wiki/'+encodeURIComponent(wikiTitle(kind,latin))
 $('#length').textContent=metric+' · '+(size>=1?size.toLocaleString('ru')+' м':Number((size*100).toFixed(1)).toLocaleString('ru')+' см')
 $('strong').textContent=habitat;$('#species p').textContent=details
 card.scrollTop=sheet.scrollTop=0
}
for(const [key,entry] of Object.entries({...zones,...catalog})){
 const name=entry.name??entry[0]
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>show(key)
 b.hidden=true;$('nav').append(b);buttons[key]=b
}
$('#close').onclick=closeCard
addEventListener('keydown',e=>{if(e.key==='Escape'){if(microscope&&card.hidden)leaveScope.onclick();else closeCard()}})
addEventListener('scroll',()=>{
 // A resize correction is not a request to dismiss the open drawer.
 if(!card.hidden&&abs(scrollY-restoredScroll)>1)closeCard()
 restoredScroll=-1
})
function mark(kind,x,y,w,h){
 if(x+w<0||x-w>W||y+h<0||y-h>H)return
 targets.push({kind,x,y,w:max(10,w),h:max(10,h)})
}
// Remember the animal at press time so that a swimming fish cannot outrun a tap.
let pressed,highlight,touchLight,previewKind
const spot=new Float32Array([.5,.5,1,1]),lamp=new Float32Array(4)
function aimLight(dt){
 // Keep touch aiming independent of hover and native vertical scrolling.
 const point=guidedLight()||mouse||touchLight
 const follow=reducedMotion.matches?1:1-exp(-dt*28)
 spot[0]+=((point?point[0]/W:.5)-spot[0])*follow
 spot[1]+=((point?point[1]/H:(bleed+viewHeight*.5)/H)-spot[1])*follow
 spot[2]=W/min(W,H);spot[3]=H/min(W,H)
 // Undo the camera shear so the physical emitter projects onto the pointer.
 // Use the same world scale as the mesh shaders, including on narrow screens.
 const range=max(W,H)*1.6
 lamp[2]=max(.48*min(W,H),.22*max(W,H))/range
 lamp[0]=spot[0]*W/range-pan*lamp[2]
 lamp[1]=spot[1]*H/range
 lamp[3]=pan
}
let gesture,holdTimer,pressPoint
const hint=$('#hint')
canvas.onpointerdown=e=>{
 if(e.isPrimary===false||e.button>0)return
 routeNote=null
 const x=e.clientX,y=e.clientY+bleed
 const touch=e.pointerType==='touch'
 if(touch){
  mouse=null
  if(!card.hidden){closeCard();pressed=null;return}
  touchLight=[x,y]
  gesture={x,y,aiming:false,time:e.timeStamp}
  holdTimer=setTimeout(()=>{if(gesture&&!drag)trackLight(x,y)},240)
 }else{
  pressPoint={x,y,time:e.timeStamp}
  canvas.setPointerCapture(e.pointerId)
 }
 // Use the pose at press time even when the animal darts away before release.
 const pick=renderer.deferPick(x,y,touch)
 const under=!touch&&mouse&&Math.hypot(x-mouse[0],y-mouse[1])<4?highlight:null
 pressed=()=>pick()||under
}
canvas.onpointermove=e=>{
 if(e.pointerType==='touch')return
 if(pressPoint&&!drag&&abs(e.clientX-pressPoint.x)>5)grab(pressPoint.x,pressPoint.time)
 if(drag)pullSide(e.clientX,e.timeStamp)
 else {mouse=[e.clientX,e.clientY+bleed];touchLight=null}
}
canvas.onpointerup=e=>{
 if(e.pointerType==='touch')return
 releaseSide(e.timeStamp)
 pressPoint=null
}
function trackLight(x,y){
 gesture.aiming=true
 pressed=null
 hint.hidden=true
 touchLight=[x,clamp(y-48,bleed+12,bleed+viewHeight-12)]
}
function endTouch(){
 clearTimeout(holdTimer)
 gesture=null
}
// Lock the first deliberate gesture. Vertical travel stays native on iOS;
// a stationary hold owns the light even if the next movement is horizontal.
canvas.addEventListener('touchmove',e=>{
 if(!gesture)return
 if(e.touches.length!==1){cancelGesture();return}
 const x=e.touches[0].clientX,y=e.touches[0].clientY+bleed
 const dx=abs(x-gesture.x),dy=abs(y-gesture.y)
 if(!gesture.aiming&&!drag){
  if(max(dx,dy)<7)return
  if(dy>=dx||!e.cancelable){cancelGesture();return}
  clearTimeout(holdTimer)
  grab(gesture.x,gesture.time)
 }
 if(e.cancelable)e.preventDefault()
 if(drag)pullSide(x,e.timeStamp)
 else trackLight(x,y)
},{passive:false})
canvas.addEventListener('touchend',e=>{releaseSide(e.timeStamp);endTouch()})
function cancelGesture(){
 endTouch();pressed=null;pressPoint=null;mouse=null;touchLight=null;drag=null
}
canvas.onpointercancel=cancelGesture
canvas.addEventListener('touchcancel',cancelGesture)
canvas.oncontextmenu=e=>{if(gesture)e.preventDefault()}
canvas.onpointerleave=()=>mouse=null
canvas.onclick=()=>{
 const key=pressed?.();pressed=null
 if(key)show(key);else closeCard()
}
canvas.addEventListener('wheel',e=>{
 routeNote=null
 if(e.ctrlKey||(!e.shiftKey&&abs(e.deltaX)<=abs(e.deltaY)))return
 e.preventDefault()
 const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX
 steer(destination+dx*(e.deltaMode===1?20:e.deltaMode===2?W:1)/(W*sectorWidth))
},{passive:false})
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||chart.open)return
 if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))routeNote=null
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  if(!e.repeat)moveSide(e.key==='ArrowLeft'?-1:1)
 }
})
const sardines=school()
function hakeSchool(depth,time){
 if(abs(Y(depth)-H/2)>H)return
 // Each fish trails a slightly different stretch of the same curved track.
 // The shoal narrows at the ends. A shared turn travels through it as a wave.
 const wide=W/ppm,columns=max(3,Math.floor(wide/.69))
 for(let j=0;j<columns;j++){
  const u=(j+.5)/columns-.5
  const count=abs(u)>.35?2:abs(u)<.18?4:3
  for(let row=0;row<count;row++){
   const i=j*7+row,k=row-(count-1)*.5
   const local=advance('hake'+depth,i,time),p=formation(local,.39,depth,wide*.135,.595,j-(columns-1)*.5,k,i)
   fish('hake',W/2+ppm*p.x,Y(depth)+ppm*p.y,local*4.3+i*.78+p.stroke,p.angle,p.yaw,'hake'+depth,p.z,i)
  }
 }
}
function fish(kind,x,y,beat,angle,yaw,schoolId,offset,member){
 const size=catalog[kind][2]*ppm
 if(y<-size*.36||y>H+size*.36)return
 const z=ppm*(.11+(offset??.1*sin(beat*.32)))
 objects.push({kind,x,y,z,size,fish:true,beat,angle,yaw,schoolId,member})
}
function creature(kind,x,y,seed=0){
 // The folded octopus occupies less space than its fully extended span.
 const size=ppm*catalog[kind][2]*(kind==='octopus'?.72:1)
 if(y<-size*(kind==='nettle'?3.4:1.6)||y>H+size)return
 const z=kind==='octopus'?-.29*ppm:.14*ppm
 objects.push({kind,x,y,z,size,seed,roll:kind==='ray'?-.5+.29*cos(.37*clock):0,
  yaw:(kind==='octopus'?.18:.27)*sin(clock*.61+seed)})
}
function inhabitants(dt){
 const t=clock,w=W/ppm
 if(d<65){
  const x=W*(.514+.087*sin(.37*t)),y=Y(6.86)+.135*ppm*cos(t*.65)
  creature('ray',x,y)
  const base=Y(3.16)
  // A startle adds thrust in the direction of travel. Neighbours still
  // align and keep their distance using the same boid integration.
  for(const f of sardines.group){
   const local=advance('sardines',f.member,t)
   f.thrust=dt?max(0,(local-advance('sardines',f.member,t-dt))/dt-1):0
  }
  // Many small steps preserve separation as the frame rate changes.
  for(let left=dt;left>0;left-=1/90)sardines.swim(min(left,1/90),t,w*.74)
  const centre=sardines.group.reduce((sum,f)=>sum+f.x,0)/sardines.group.length
  for(const f of sardines.group){
   const angle=clamp(f.vy/(abs(f.vx)+.18),-.55,.55)*cos(f.yaw)
   fish('sardine',W/2+f.x*ppm,base+(f.y-.13*(f.x-centre)+.045*sin(2.7*f.x+t*.55))*ppm,f.beat,angle-.06,f.yaw,"sardines",.1*sin(f.beat*.11+f.y*9),f.member)
  }
  for(let i=0;i<3;i++)creature('nettle',W*([.33,.58,.72][i]+.062*sin(.34*t+i)),Y([19,24,17][i])+ppm*.065*sin(1.5*t+i),i)
 }
 // A lingcod holds a rocky ambush site. Brief lunges interrupt long rests.
 const lunge=exp(-(((t%15)-7)**2)/.32)
 fish('lingcod',W*.735-.24*ppm*lunge,Y(43)-ppm*(.105+.025*sin(t)+.12*lunge),t*1.2+3*lunge,.05,-.17)
 if(abs(Y(73)-.5*H)<H)octopusDen(t)
 fish('rockfish',W*.65+ppm*.09*sin(.56*t),Y(108)+.08*ppm*cos(.8*t),t*2.5,-.06+.05*sin(t),-.27+.24*sin(.7*t))
 for(const depth of [153,269])hakeSchool(depth,t)
 const s=patrol(t,0,w)
 fish('shark',W/2+s.x*ppm,Y(214)+s.y*ppm,s.beat,s.angle,s.yaw,null,s.z)
 for(const [i,m] of [226,315,419].entries())creature('squid',W*(.52+.18*sin(.45*t+i)),Y(m)+ppm*.12*cos(.7*t+i),i)
 for(const [i,m] of [344,459].entries()){
  fish('thornyhead',W*(i?.64:.74),Y(m)-ppm*(.06+.012*sin(t)),t*.94,-.025,-.19)
 }
 for(const [i,m] of [379,386,438,487].entries()){
  const p=cruise(t,.26+.019*i,m,w*.31,.145)
  fish('sablefish',W*.5+p.x*ppm,Y(m)+p.y*ppm,t*2.6+i+.76*p.stroke,p.angle,p.yaw,null,p.z)
 }
 for(let i=0;i<8;i++)creature('comb',W*(.18+.64*((i*.618+.45)%1))+.12*ppm*sin(t*.26+i),Y(400+i*12)+.08*ppm*cos(t*.5+i),i)
 creature('siphon',W*(.52+.065*sin(t*.28)),Y(500)+.045*ppm*sin(t*.64))
}
function habitat(o){objects.push(o)}
const caption=$('#caption')
let shown=new Set(),nextShown=new Set()
function label(group,pointer){
 if(caption.hidden===!!group)caption.hidden=!group
 if(!group)return
 const {kind}=group[0],name=zones[kind]?.name??catalog[kind][0]
 if(caption.textContent!==name)caption.textContent=name
 // Project the same world anchors as the camera. A single label follows
 // the school centre and stays clear of the highest visible animal.
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 for(const o of group){
  const x=o.x+pan*o.z,size=typeof o.size==='number'?o.size:o.size[1]
  const rooted=rootedKind(kind)
  const above=o.focusY!=null?o.focusY*2:rooted?1:({epiPlate:.36,mesoPlate:.5,bathyPlate:.5,ray:.46,mola:.69,octopus:.32,brooder:.61,seaotter:.52,seadevil:.69,kingcrab:.46,tanner:.42,phantom:.48,bigred:.49,egg:.21,nettle:.54,moon:.51,
    crown:1.12,purple:.43,squid:.65,star:.52,sunflower:.52,crab:.6,redcrab:.6,urchin:.61,anemone:.81,comb:.58,siphon:.58}[kind]||.24)
  left=min(left,x);right=max(right,x)
  top=min(top,o.y-size*above);bottom=max(bottom,o.y+(rooted||o.focusY!=null?0:size*above))
 }
 const w=caption.offsetWidth,h=caption.offsetHeight
 const x=clamp((left+right-w)/2,12,W-w-12)
 let y=bottom-top>H*.45?pointer[1]-h-28:top>bleed+h+26?top-h-14:bottom+h+26<bleed+viewHeight?bottom+14:pointer[1]-h-32
 // Keep the label clear of the shallow depth sign on narrow screens.
 if(kind==='sardine'&&bottom+h+24<bleed+viewHeight){
  const plate=objects.find(o=>o.kind==='epiPlate')
  if(plate&&y<plate.y+.22*plate.size&&y+h>plate.y-.22*plate.size&&
     x<plate.x+.51*plate.size&&x+w>plate.x-.51*plate.size)y=bottom+14
 }
 caption.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(clamp(y-bleed,12,viewHeight-h-12))+'px,0)'
}
const reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)')
let lastFrame=0,diveSpeed=0
// Native scroll sets the destination. A critically damped camera keeps
// the ruler, hit targets and scenery together without overshooting a stop.
function dive(target,dt,instant){
 const delta=target-travel
 if(instant||abs(delta)*H<.15){
  travel=target
  diveSpeed=0
  return
 }
 if(delta*diveSpeed<0)diveSpeed=0
 const rate=23,decay=exp(-rate*dt),v=diveSpeed-rate*delta
 const remaining=(delta-v*dt)*decay
 if(remaining*delta<=0){travel=target;diveSpeed=0;return}
 travel=target-remaining
 diveSpeed=(diveSpeed-rate*v*dt)*decay
}
function frame(ms){
 const t=ms/1000,elapsed=t-lastFrame
 const target=clamp(scrollY/routeLength,0,1)*routeSpan
 // A stationary phone need not shade the water at 120 Hz behind a
 // blurred sheet. Always resume immediately on input or a map jump.
 const idle=previous>=0&&target===travel&&destination===across&&!gesture&&!drag
 const covered=chart.open||card.hidden===false
 if(idle&&min(W,H)<=680&&elapsed<(chart.open?.060:covered?.030:.012)){
  requestAnimationFrame(frame)
  return
 }
 const dt=min(.075,elapsed);lastFrame=t;clock+=dt
 if(!covered)adaptBuffer(elapsed)
 dive(target,dt,previous<0||reducedMotion.matches)
 d=convert(travel+min(.38,travel*.55),1)
 if(previous!==d){ui();previous=d}
 steerFrame(dt,reducedMotion.matches)
 const aim=(mouse?(mouse[0]/W-.5)*.117:0)-.049*across
 pan+=(aim+.022*sin(clock*.23)-pan)*(1-exp(-dt*3))
 const pointer=chart.open||drag||abs(destination-across)>.012||abs(diveSpeed)>.55?null:gesture?.aiming?touchLight:mouse
 assemble(dt,pointer)
 updateGuide()
 aimLight(dt)
 const focus=clock<guideUntil&&card.hidden&&!chart.open&&guideTarget?.kind!=='bottomPlate'?guideTarget:null
 const hovered=renderer.draw({w:W,h:H,t:clock,depth:d,pan,travel,objects,pointer,spot,lamp,across,focus})
 const kind=hovered?.[0].kind
 if(kind&&kind!==previewKind&&abs(diveSpeed)<.45)loadPhoto(kind)
 previewKind=kind
 highlight=pointer?kind:null
 label(hovered,pointer||[W/2,H/2])
 const visible=nextShown
 visible.clear()
 for(const o of targets)visible.add(o.kind)
 for(const o of objects)if(zones[o.kind]&&o.x+o.size*.5>0&&o.x-o.size*.5<W&&o.y+o.size*.18>0&&o.y-o.size*.18<H)visible.add(o.kind)
 // Warm one visible thumbnail at a time instead of fetching the whole atlas.
 if(typeof Image!=='undefined'&&t>nextPhoto&&card.hidden&&abs(diveSpeed)<.45){
  nextPhoto=t+.9
  const candidate=objects.find(o=>zones[o.kind]&&visible.has(o.kind)&&!previews.has(o.kind))||
   targets.filter(o=>!previews.has(o.kind)).sort((a,b)=>abs(a.y-H/2)-abs(b.y-H/2))[0]
  if(candidate){previews.add(candidate.kind);loadPhoto(candidate.kind,true,'low')}
 }
 // Leave the accessible species list alone unless something enters or
 // leaves the frame. Do not read a DOM property for every atlas entry.
 for(const k of shown)if(!visible.has(k))buttons[k].hidden=true
 for(const k of visible)if(!shown.has(k))buttons[k].hidden=false
 nextShown=shown;shown=visible
 const cursor=drag?'grabbing':highlight?'pointer':'grab'
 if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor
 requestAnimationFrame(frame)
}
