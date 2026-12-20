// Each shortcut goes to a real encounter in the continuous scene. Metres
// use the same nonlinear depth conversion as the ruler, including its lead-in.
const chart=$('#chart'),compass=$('#compass'),placeName=$('#place'),rail=$('.rail i')
const west=$('#west'),east=$('#east'),torchButton=$('#lamp'),locationButton=$('#location')
const regions=['Скалы','Каньон','Открытая вода']
const routes=[
 ['Губан',8,'wrasse','Проследите, как губан опускает голову к морским ежам.'],
 ['Сардины',3,'shoal','Быстро проведите по краю стаи. Первые сардины ускорятся, за ними потянутся соседи.'],
 ['Дельфины',4,'dolphin','Следите за краем стаи анчоусов, когда дельфины заходят с двух сторон.'],
 ['Зубатка',32,'eel','У зубатки из расщелины выглядывает голова. Найдите её среди камней.'],
 ['Осьминог',73,'octopus','Быстро проведите над осьминогом и проследите за изменением окраски.'],
 ['Морская лисица',29,'thresher','Посмотрите, какую часть тела этой акулы занимает хвост.'],
 ['Актинии',164,'anemone','Рассмотрите белую крону актинии. На концах её ветвей видны пучки щупалец.'],
 ['Синяя акула',214,'shark','Длинные грудные плавники помогают акуле планировать.'],
 ['Морской лев',78,'lion','Проследите за кальмарами, когда к ним приближается морской лев.'],
 ['Креветка',278,'shrimp','Найдите длинные усы креветки прямо над камнями.'],
 ['Криль',312,'krill','Рассмотрите рой. Длина каждого рачка здесь всего 2,2 см.'],
 ['Рыбы-фонари',359,'lantern','Выключите фонарик справа. Светлые точки на рыбах останутся видны.'],
 ['Медуза-шлем',496,'helmet','В свете фонарика можно разглядеть красный купол медузы.'],
 ['Сифонофора',500,'chain','Перед вами целая колония. Понаблюдайте, как согласованно она движется.'],
 ['Хаулиод',478,'viper','За большой пастью тянется ряд крошечных световых органов.']
]
// Hand-drawn silhouettes stay readable without loading the atlas photographs.
const shapes={
 wrasse:'M5 16Q9 4 22 6L26 2 43 5 49 11 57 12 69 6 68 27 57 21 46 22 41 26 34 24Q13 29 5 19L10 17Z M15 12a1.7 1.7 0 1 0 .1 0',
 shoal:'M2 16Q10 10 22 15L27 12 27 19 22 16Q10 21 2 16M20 6Q29 1 40 5L46 2 46 10 40 7Q27 11 20 6M23 25Q33 19 43 24L49 21 49 29 43 26Q30 30 23 25M42 15Q54 10 64 14L70 11 70 19 64 16Q53 20 42 15',
 dolphin:'M2 21L9 17Q12 8 33 8Q39 1 45 3Q40 6 41 10Q53 12 62 21L71 19 65 24 66 30 61 24Q48 18 32 19L38 26Q30 26 23 20Q14 19 2 23Z',
 eel:'M4 17Q3 4 16 6L25 5Q44 1 49 16T71 16Q62 33 46 21T26 22Q3 29 4 17 M10 13a2 2 0 1 0 .1 0',
 octopus:'M30 17C13 -4 57 -4 42 17Q52 17 58 24T69 22Q66 33 55 26T43 21Q54 33 59 29Q51 35 40 22Q41 28 48 31Q39 33 36 23Q31 33 24 31Q31 27 32 22Q22 34 13 28Q20 32 29 21Q26 18 16 25T3 20Q8 28 14 22T30 17',
 thresher:'M1 23Q9 15 19 15L25 8 26 15 40 19Q56 8 71 4Q58 13 44 21L49 26 40 22 24 23 30 29 18 24Z',
 anemone:'M24 30Q31 28 30 16C12 15 17 7 22 9Q16 1 28 6Q27 0 34 4Q42 -2 43 6Q56 0 50 10C60 7 51 18 42 16Q39 28 49 30Z',
 shark:'M0 16Q11 10 29 10L38 1 39 11 59 15 71 5 65 17 68 24 59 18 47 19 45 22 42 20 29 21 40 30 23 22 9 21Z',
 lion:'M2 6Q3 1 10 4Q21 11 36 10T60 19L71 18 65 22 69 26 57 24Q41 24 32 21L42 30Q32 31 22 20Q12 20 8 10Z',
 shrimp:'M1 13L22 10Q63 -4 55 23L63 28 49 27Q53 10 34 17L30 25 31 17 23 26 27 17 14 23 22 16 12 12Z M24 11Q15 -1 6 4Q14 -2 28 9Z',
 krill:'M2 6L13 8Q28 4 32 14L38 14 32 17 22 12 17 16 18 12 9 15 13 11ZM18 23Q29 14 45 23L52 21 46 27 33 24 27 30 29 24 23 27 25 23ZM44 8Q51 1 65 9L71 8 66 13 55 11 49 15 51 10Z',
 lantern:'M3 16Q8 5 21 9L31 10 38 4 42 11 57 15 69 8 67 16 69 24 57 18 43 21 36 26 33 22Q12 26 3 16 M14 12a3 3 0 1 0 .1 0M20 19h3v2h-3ZM26 19h3v2h-3ZM32 18h3v2h-3ZM38 17h3v2h-3Z',
 helmet:'M22 16Q24 3 35 2T50 16L46 18 52 28 43 19 44 31 38 19 35 30 33 19 27 31 29 18 20 27 25 17Z',
 chain:'M8 11Q4 20 12 24Q2 22 8 11M14 8Q7 14 16 23Q25 14 14 8M22 6Q16 12 24 21Q33 12 22 6M31 4Q25 10 33 20Q41 10 31 4M40 6Q33 11 42 21Q50 12 40 6M49 8Q43 14 51 24Q60 15 49 8M56 16Q75 31 69 12Q76 35 53 18',
 viper:'M2 11L11 14 12 10Q18 5 28 11Q43 5 56 6Q41 7 35 13L62 17 71 12 69 24 62 19 36 19Q18 27 8 24L3 16 13 20Z M17 12a2 2 0 1 0 .1 0'
}
let currentArea=-1,lastRail=null,noteTimer,routeNote,tracking,guideTarget,guideUntil=0
const focusSpecies={wrasse:'sheephead',shoal:'sardine',eel:'wolfeel',anemone:'plumose',lion:'lion',
 shrimp:'prawn',helmet:'crown',chain:'siphon'}
// A guided dive hands the beam back immediately on manual aim or departure.
// Track a shoal as a whole, but only the nearest solitary specimen.
function guidedLight(){
 guideTarget=null
 if(!tracking)return null
 const [,depth,icon]=tracking
 if(mouse||touchLight||drag||abs(d-depth)>2||abs(destination-across)>.05){
  tracking=null;return null
 }
 const kind=tracking[4]||focusSpecies[icon]||icon,center=bleed+viewHeight*.5
 let x=0,y=0,n=0,closest=Infinity
 for(const o of objects){
  if(o.kind!==kind)continue
  const px=o.x+o.z*pan,py=boundY(o)-(rootedKind(kind)&&kind!=='kelp'?o.size*.55:0)
  if(px<0||px>W||py<bleed||py>bleed+viewHeight)continue
  if(o.schoolId){x+=px;y+=py;n++;guideTarget=o}
  else if(abs(py-center)<closest){guideTarget=o;x=px;y=py;n=1;closest=abs(py-center)}
 }
 return n?[x/n,y/n]:null
}
function notice(text,duration){
 clearTimeout(noteTimer)
 hint.textContent=text;hint.hidden=false
 noteTimer=setTimeout(()=>hint.hidden=true,duration)
}
function updateCompass(){
 const at=Math.round(across)+1
 if(currentArea!==at){
  currentArea=at
  placeName.textContent=regions[at]
  locationButton.setAttribute('aria-label','Карта погружения · '+regions[at])
 }
 const pos=Math.round(across*20)
 if(pos!==lastRail){
  rail.style.transform='translateX('+pos+'px)'
  lastRail=pos
 }
 if(west.disabled!==(destination<=-1))west.disabled=destination<=-1
 if(east.disabled!==(destination>=1))east.disabled=destination>=1
 if(!lit&&d<80)setLamp(true)
 if(torchButton.hidden!==(d<80))torchButton.hidden=d<80
 if(routeNote&&abs(d-routeNote[1])<1&&abs(across-destination)<.04){
  tracking=routeNote
  guideUntil=clock+3.6
  if(routeNote[3])notice(routeNote[3],6000)
  routeNote=null
 }
}
const sites=$('#sites')
for(const region of regions){
 const label=document.createElement('b')
 label.textContent=region;sites.append(label)
}
const stopsOnMap=routes.map((route,index)=>{
 const [name,m,icon]=route,area=index%3-1
 const button=document.createElement('button')
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 72 32"><path fill-rule="evenodd" d="'+shapes[icon]+'"/></svg>'+name+'<span>'+m+' м</span>'
 button.onclick=()=>visit(area,route)
 sites.append(button)
 return button
})
function visit(area,route){
 chart.close()
 mouse=touchLight=tracking=null
 setLamp(true)
 steer(area)
 const depth=convert(route[1],0),progress=depth-min(.38,depth*.55/1.55)
 scrollTo({top:routeLength*progress/10.47,behavior:reducedMotion.matches?'instant':'smooth'})
 routeNote=route
}
// A repeat visitor can look for any species, even one too small to
// recognize in the water. Keep shortcuts to the original 15 encounters.
const atlasStops={...newSites}
for(const [area,depths] of [
 [-1,{sheephead:8,bluefish:4,wolfeel:32,nudibranch:14,crown:496}],
 [0,{star:10,lace:10,grass:10,kelp:5,urchin:12,anemone:12,sardine:3,ray:7,nettle:19,lingcod:43,
  octopus:73,rockfish:108,coral:114,hake:153,shark:214,squid:226,thornyhead:344,sablefish:379,
  comb:400,siphon:500,anchovy:22,mackerel:61,salmon:86,leopard:15,tuna:129,mola:236,barracuda:34,
  moon:27,egg:194,market:174,krill:312,seal:50,lion:99,crab:114,redcrab:12,abalone:10,cucumber:43,
  sunflower:43,plumose:150,prawn:244}],
 [1,{dolphin:4,thresher:29,purple:15,lantern:359,viper:478}]
])for(const [kind,m] of Object.entries(depths))atlasStops[kind]=[area,m]
const results=$('#results'),search=$('#search'),directory=$('#directory'),entries=[]
const mapTab=$('#mapTab'),listTab=$('#listTab')
$('#total').textContent=Object.keys(catalog).length
const normalizeName=text=>text.toLowerCase().replaceAll('ё','е').trim()
function buildDirectory(){
 for(const [kind,[area,m]] of Object.entries(atlasStops).sort((a,b)=>a[1][1]-b[1][1])){
  const [name,latin]=catalog[kind],place=regions[area+1]
  const button=document.createElement('button')
  button.innerHTML='<span>'+name+'<i>'+latin+'</i></span><span>'+m+' м<small>'+place+'</small></span>'
  button.onclick=()=>visit(area,[name,m,kind,null,kind])
  entries.push({button,match:normalizeName([name,latin,place,m].join(' '))})
  results.append(button)
 }
}
search.oninput=()=>{
 const query=normalizeName(search.value)
 let count=0
 for(const entry of entries){
  entry.button.hidden=!entry.match.includes(query)
  if(!entry.button.hidden)count++
 }
 $('#empty').hidden=count>0
 results.scrollTop=0
}
function mapMode(list){
 if(list&&!entries.length)buildDirectory()
 directory.hidden=!list
 sites.hidden=$('#help').hidden=list
 listTab.setAttribute('aria-pressed',String(list))
 mapTab.setAttribute('aria-pressed',String(!list))
 if(list&&!matchMedia('(pointer:coarse)').matches)search.focus()
}
listTab.onclick=()=>mapMode(true)
mapTab.onclick=()=>mapMode(false)
locationButton.onclick=()=>{
 mouse=touchLight=null
 hint.hidden=true
 routeNote=null
 const closest=routes.reduce((best,row,i)=>i%3===currentArea&&abs(d-row[1])<abs(d-routes[best][1])?i:best,currentArea)
 stopsOnMap.forEach((b,i)=>b.setAttribute('aria-current',i===closest&&abs(d-routes[i][1])<9?'location':'false'))
 mapMode(false)
 chart.showModal()
}
$('#leaveMap').onclick=()=>chart.close()
chart.onclick=e=>{
 if(e.target!==chart)return
 const r=chart.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)chart.close()
}
west.onclick=()=>moveSide(-1)
east.onclick=()=>moveSide(1)
torchButton.onclick=()=>setLamp(!lit)
function setLamp(value){
 lit=value
 torchButton.setAttribute('aria-pressed',String(lit))
 hint.hidden=true
}
// The first frame reads the map controls, so start only after both scripts loaded.
if(renderer)requestAnimationFrame(frame)
else $('#unsupported').hidden=false
