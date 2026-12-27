// Each shortcut goes to a real encounter in the continuous scene. Metres
// use the same nonlinear depth conversion as the ruler, including its lead-in.
const chart=$('#chart'),depthButton=$('#depth')
const regions=['Слева','По центру','Справа']
const routes=[
 ['Калан',3,'seaotter','Понаблюдайте за каланом. За чем он ныряет и как несёт добычу?'],
 ['Сардины',3,'shoal','Быстро проведите по краю стаи. Первые сардины ускорятся, за ними потянутся соседи.'],
 ['Дельфины',4,'dolphin','Следите за краем стаи анчоусов, когда дельфины заходят с двух сторон.'],
 ['Зубатка',32,'eel','У зубатки из расщелины выглядывает голова. Найдите её среди камней.'],
 ['Осьминог',73,'octopus','Присмотритесь к расщелине. Когда осьминог выходит, его окраска меняется.'],
 ['Морская лисица',29,'thresher','Проследите за кончиком хвоста, когда акула настигнет анчоусов.'],
 ['Терпуг',91,'wrasse','Понаблюдайте, как терпуг бросается вперёд из засады.','lingcod'],
 ['Два краба',114,'crab','Посмотрите, как крабы поднимают клешни. Кто уступит дорогу?'],
 ['Морской лев',78,'lion','Проследите за кальмарами, когда к ним приближается морской лев.'],
 ['Актинии',164,'anemone','На концах ветвей актинии видны пучки щупалец.'],
 ['Синяя акула',214,'shark','Длинные грудные плавники помогают акуле планировать.'],
 ['Погоня',232,'jet','Следите за кальмарами. В какую сторону они уходят от акулы после выброса чернил?','market'],
 ['Креветка',278,'shrimp','Найдите длинные усы креветки прямо над камнями.'],
 ['Криль',312,'krill','Рассмотрите рой. Длина каждого рачка здесь всего 2,2 см.'],
 ['Рыбы-фонари',359,'lantern','Отведите луч в сторону. На боках рыб останутся видны светящиеся точки.'],
 ['Медуза-шлем',496,'helmet','В свете фонарика можно разглядеть красный купол медузы.'],
 ['Сифонофора',500,'chain','Перед вами целая колония. Понаблюдайте, как согласованно она движется.'],
 ['Хаулиод',478,'viper','За большой пастью тянется ряд крошечных световых органов.'],
 ['Макропинна',650,'barreleye','Зелёные линзы под куполом головы — глаза. А что за две точки над ртом?'],
 ['Удильщик',580,'seadevil','Отведите луч в сторону. Над пастью останется светиться крошечная приманка.'],
 ['Вампир',762,'vampire','Найдите тонкую ловчую нить. На неё налипают хлопья морского снега.'],
 ['Коралл',1060,'bamboo','Присмотритесь к сочленениям ветвей. Они похожи на стебель бамбука.'],
 ['Батипелагиаль',1000,'plate','Нажмите на табличку, чтобы узнать, как живут в полной темноте.','bathyPlate'],
 ['Фейерверк',1020,'firework','Посмотрите, как под куполом медузы ветвятся каналы.'],
 ['Кладка',1397,'octopus','Найдите икринки под руками осьминога. Сколько лет самка охраняла кладку?','brooder'],
 ['Крабоид',1450,'crab','Рассмотрите шипы на панцире и посчитайте ходильные ноги.','kingcrab'],
 ['Фантом',1670,'phantom','Проследите за лентами под куполом. Это четыре ротовые лопасти медузы.'],
 ['Червь-пузырёк',1870,'balloon','Рассмотрите полупрозрачное тело червя. Его длина всего 3,4 см.'],
 ['Морские свинки',1920,'seaPig','Проследите за ножками голотурий, пока они перебирают осадок.'],
 ['Красная медуза',2000,'bigred','У этой медузы нет длинных щупалец. Посмотрите, что видно под куполом.'],
 ['Удильщик',2340,'seadevil','Понаблюдайте за приманкой перевёрнутого удильщика.','whiplash',0],
 ['Курильщик',2500,'smoker','Восточно-Тихоокеанское поднятие. Нажмите на минеральную трубу, чтобы узнать, откуда берётся чёрное облако.','smoker',0],
 ['Скелет кита',2891,'whaleFall','Каньон Монтерей. Рассмотрите красные пучки на костях кита.','whaleFall',0],
 ['Тренога',3050,'tripod','Найдите три длинных луча плавников, на которых рыба стоит над илом.','tripod',0],
 ['Губка-арфа',3410,'bamboo','Рассмотрите ветви хищной губки. Как она ловит рачков?','harp',0],
 ['Дамбо',3650,'dumbo','Понаблюдайте за парой плавников на мантии осьминога.','dumbo',0],
 ['Магнапинна',3950,'jet','Проследите за нитями, свисающими с рук кальмара.','bigfin',1],
 ['Абиссаль',4000,'plate','Абиссопелагиаль. Нажмите на табличку, чтобы узнать о жизни над равнинами.','abyssPlate',0],
 ['Ящероглав',4300,'eel',null,'lizard',0],
 ['Голотурия',4750,'firework',null,'pelagothuria',1],
 ['Психропот',5230,'seaPig',null,'sailPig',0],
 ['Долгохвост',5650,'eel',null,'abyssRat',0],
 ['Гадаль',6000,'plate','Входим в зону глубоководных желобов.','hadalPlate',0],
 ['Бокоплав',6200,'amphipod','Жёлоб Кермадек. Сравните гигантского рачка с масштабной линейкой.','alicella',1],
 ['Морской слизень',7400,'snail','Марианский жёлоб. Посмотрите, как работают большие грудные плавники.','marianaFish',-1],
 ['Рекорд рыб',8336,'snail','Жёлоб Идзу–Огасавара. Глубже этой отметки рыбу в природе пока не снимали.','hadalFish',0],
 ['Хищный рачок',8740,'amphipod',null,'princaxelia',1],
 ['Эльпидии',9330,'seaPig',null,'elpidia',-1],
 ['Полип',9463,'anemone',null,'trenchAnemone',-1],
 ['Трубчатые черви',9532,'bamboo','Курило-Камчатский жёлоб. Эти животные получают питание от бактерий.','seepWorm',0],
 ['Станция',9700,'lander','Как станция вернётся на корабль? Нажмите на раму с приборами.','lander',1],
 ['Голотурия',10812,'seaPig',null,'trenchCucumber',1],
 ['Бокоплавы',10897,'amphipod','Бездна Челленджера. Длина каждого бокоплава на экране соответствует трём сантиметрам.','hirondellea',-1],
 ['Полихеты',10901,'chain',null,'trenchWorm',1],
 ['«Триест»',10935,'trieste','Историческая реконструкция. Нажмите на батискаф, чтобы узнать о первом спуске.','trieste',0],
 ['Дно океана',10935,'plate','Нажмите на табличку, чтобы узнать о глубине и рассмотреть пробу воды.','bottomPlate',0]
]
// Hand-drawn silhouettes stay readable without loading the atlas photographs.
const shapes={
 seaotter:'M2 11Q3 3 11 6Q17 0 23 9L30 13Q31 4 35 6L37 13L49 14Q60 6 61 10L57 17L71 26Q59 26 49 22Q29 27 17 18L5 15Z M12 9a1.6 1.6 0 1 0 .1 0',
 crab:'M18 13Q24 4 48 10L54 14L59 9L56 1L63 6L70 1Q70 13 61 13L53 18L65 15L71 26L64 19L49 21L58 23L60 31L55 25L44 24Q36 28 28 24L17 25L12 31L14 23L23 21L8 19L1 26L7 15L19 18L11 13Q2 13 2 1L9 6L16 1L13 9Z',
 jet:'M1 29Q20 21 22 16Q11 13 5 6Q18 11 26 11Q31 7 35 11Q49 9 56 4L70 16L56 24Q45 20 35 20Q30 23 25 19Q16 28 1 29 M29 14a2 2 0 1 0 .1 0',
 barreleye:'M5 18Q8 1 22 5L41 9L50 4L52 12L60 15L70 7L69 26L60 19Q27 29 5 20Z M14 12a4 4 0 1 0 .1 0',
 seadevil:'M18 19L13 10L28 8Q24 -2 15 4Q14 10 10 6Q10 1 14 2Q24 -4 31 8Q45 6 53 16L64 11L63 25L53 20Q33 38 11 23L8 16Z M21 12a2 2 0 1 0 .1 0',
 vampire:'M4 26Q20 20 23 9L29 11Q36 5 46 8Q54 -1 58 5L54 11Q66 16 54 22Q62 32 49 25L31 22Q22 27 16 29L20 23Z M30 15a3 3 0 1 0 .1 0',
 bamboo:'M34 32L32 20L20 14L15 4L22 12L27 2L25 12L33 16L36 9L31 3L38 6L43 0L38 13L46 11L51 3L50 10L59 5L48 15L38 17L38 23L50 21L55 15L53 23L38 27L38 32Z',
 plate:'M13 5H59V25H13Z M17 9H55V21H17Z M22 14H50V16H22Z',
 firework:'M15 18Q18 -3 36 2Q54 -3 57 18L62 25L54 19L54 29L49 18L45 31L43 20L36 32L33 20L25 31L25 19L17 29L20 18L9 24Z M19 15Q21 6 31 5L25 14Z M32 16L36 5L40 16Z M42 5Q52 9 53 16L47 15Z',
 phantom:'M16 13Q17 0 36 1T56 13C37 11 68 23 49 31C58 23 38 18 43 12C33 15 56 28 36 32C44 26 31 21 35 13C24 21 45 24 24 30C36 22 19 22 29 12C21 15 27 27 11 28C20 25 15 18 21 12Z',
 balloon:'M12 16L2 10L12 12Q14 3 27 7L48 8Q70 12 61 21Q56 27 21 24L9 29L16 21L2 22Z',
 seaPig:'M12 16Q15 6 25 9L18 1L31 8L46 9L54 1L51 10Q63 12 59 19L66 27L55 22L51 30L47 23L39 31L37 24L29 31L27 23L17 30L17 22L7 25Z',
 bigred:'M13 20C13 -4 59 -4 59 20L53 19Q50 28 44 26Q37 36 31 27Q23 29 19 20Z',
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
// Older stops were written in three-column order. Resolve their area
// before ordering all the field sites by depth.
routes.forEach((route,i)=>route[5]??=i%3-1)
routes.push(['Архитеутис',900,'jet','Острова Огасавара. Посмотрите, насколько длиннее рук два ловчих щупальца.','architeuthis',1])
const microRoute=['Микроскоп',scopeDepth,'microbe','Проба воды у дна Марианского жёлоба. Нажмите на клетку.','microbe',0]
routes.push(microRoute)
routes.sort((a,b)=>a[1]-b[1])
const areaAt=i=>routes[i][5]
Object.assign(shapes,{
 microbe:'M7 17L23 5C29 1 36 8 30 14L14 26C7 30 2 21 7 17ZM31 9Q45 3 55 13L68 16 56 16Q44 6 31 11ZM32 13Q44 10 49 21L63 28 48 24Q39 13 32 15Z',
 smoker:'M8 30L12 24 19 22 19 13 23 12 25 22 29 19 30 8 37 8 40 22 44 21 45 14 49 13 51 23 61 28 66 30Z M31 6Q22 0 30 1Q36 -2 44 3Q35 2 36 6Z',
 whaleFall:'M2 21L15 10 24 12 28 16 30 12 63 12 72 10 66 15 60 16 56 22 54 16 50 17 49 24 47 16 44 17 42 26 40 16 37 17 34 26 33 17 27 19 20 17 6 24 22 21 19 24H3L5 21Z',
 tripod:'M8 11Q19 5 34 9L59 11 68 6 67 15 59 13 39 12 60 30 34 13 26 15 32 30 23 15 14 30 19 15Q9 15 8 11',
 dumbo:'M23 14Q4 -1 14 14L20 20 9 26Q19 29 24 25Q29 31 35 26Q41 32 46 26L61 28 51 19Q66 0 50 11L48 14C46 -3 26 -3 23 14',
 snail:'M6 14Q5 1 24 4Q34 4 39 13Q49 21 69 11Q60 23 34 21Q22 35 15 19Q7 19 6 14M12 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 amphipod:'M8 18L0 4 14 14Q27 -2 46 6Q62 10 55 25L67 23 57 29 48 26Q53 16 38 18L45 29 36 20 34 28 31 20 26 30 27 19 20 26 21 20 12 24 16 18Z',
 lander:'M12 28L21 13 23 13 16 28M19 29L24 14H48L55 29H51L46 17H26L23 29ZM16 11a6 6 0 1 1 12 0a6 6 0 1 1 -12 0M29 9a6 6 0 1 1 12 0a6 6 0 1 1 -12 0M42 11a6 6 0 1 1 12 0a6 6 0 1 1 -12 0M31 19H41V26H31Z',
 trieste:'M5 10H28V3H40V10H62C72 10 72 22 62 22H46V26H38A7 7 0 0 1 24 26H19V22H6Q-2 16 5 10'
})
let noteTimer,tracking,guideTarget,guideUntil=0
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
  const px=o.x+o.z*pan,py=boundY(o)-(o.focusY!=null?o.size*o.focusY:rootedKind(kind)&&kind!=='kelp'?o.size*.55:0)
  if(px<0||px>W||py<bleed||py>bleed+viewHeight)continue
  if(o.schoolId){x+=px;y+=py;n++;guideTarget=o}
  else if(abs(py-center)<closest){guideTarget=o;x=px;y=py;n=1;closest=abs(py-center)}
 }
 // The terminal sign is retroreflective. Leave the ship in the light.
 if(kind==='bottomPlate'&&n)return [W*.53,center]
 return n?[x/n,y/n]:null
}
function notice(text,duration){
 clearTimeout(noteTimer)
 hint.textContent=text;hint.hidden=false
 noteTimer=setTimeout(()=>hint.hidden=true,duration)
}
function updateGuide(){
 if(routeNote&&abs(d-routeNote[1])<1&&abs(across-destination)<.04){
  tracking=routeNote
  guideUntil=clock+3.6
  if(routeNote[3])notice(routeNote[3],6000)
  routeNote=null
 }
}
const sites=$('#sites')
const sectionsOnMap=new Map([[3,'Залив Монтерей и шельф'],[650,'Тихий океан · толща воды'],[2340,'Склоны и подводные хребты'],[4000,'Абиссальные равнины'],[6000,'Глубоководные желоба'],[10812,'Бездна Челленджера']])
const stopsOnMap=routes.map((route,index)=>{
 const [name,m,icon]=route,area=areaAt(index)
 if(sectionsOnMap.has(m)&&routes[index-1]?.[1]!==m){
  const label=document.createElement('b')
  label.textContent=sectionsOnMap.get(m);sites.append(label)
 }
 const button=document.createElement('button')
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 72 32"><path fill-rule="evenodd" d="'+shapes[icon]+'"/></svg>'+name+'<span>'+m+' м</span>'
 button.onclick=()=>visit(area,route)
 sites.append(button)
 return button
})
function visit(area,route){
 chart.close()
 mouse=touchLight=tracking=null
 steer(area)
 const kind=route[4]||focusSpecies[route[2]]||route[2]
 // A long map jump gives the selected photo time to load before a tap.
 if(typeof Image!=='undefined')loadPhoto(kind,true,'low')
 const progress=progressAt(route[1])
 // A trans-Pacific jump skips thousands of metres of intermediate mesh
 // uploads. Nearby visits retain natural scrolling. Native swipes are unchanged.
 const jump=abs(progress*routeSpan-travel)>3.3||route===microRoute||microscope
 setScope(route===microRoute)
 routeNote=route
 if(jump){
  renderer?.prepare?.(route[1])
  previous=-1;across=destination
  if(!reducedMotion.matches)canvas.animate?.([{opacity:.12},{opacity:1}],{duration:310,easing:'ease-out'})
 }
 scrollTo({top:routeLength*progress,behavior:jump||reducedMotion.matches?'instant':'smooth'})
}
// A repeat visitor can look for any species, even one too small to
// recognize in the water. Retain direct access to each original habitat.
const atlasStops={...newSites,...deepSites,...surveySites}
for(const [area,depths] of [
 [-1,{sheephead:8,bluefish:4,wolfeel:32,nudibranch:14,crown:496}],
 [0,{star:10,lace:10,grass:10,kelp:5,urchin:12,anemone:12,sardine:3,ray:7,nettle:19,lingcod:43,
  octopus:73,rockfish:108,coral:114,hake:153,shark:214,squid:226,thornyhead:344,sablefish:379,
  comb:400,siphon:500,anchovy:22,mackerel:61,salmon:86,leopard:15,tuna:129,mola:236,barracuda:34,
  moon:27,egg:194,market:174,krill:312,seal:50,lion:99,crab:114,redcrab:12,abalone:10,cucumber:43,
  sunflower:43,plumose:150,prawn:244}],
 [1,{dolphin:4,thresher:29,purple:15,lantern:359,viper:478}]
])for(const [kind,m] of Object.entries(depths))atlasStops[kind]=[area,m]
// Measure look-ahead in view heights because the route compresses metres
// at depth. Include repeated sightings and the substrate under each habitat.
function nearbyModels(m){
 const at=convert(m,0),distance=new Map()
 function add(kind,depth){
  const gap=Math.abs(convert(depth,0)-at)
  if(gap<2.4&&!fishKinds.includes(kind)&&gap<(distance.get(kind)??Infinity))distance.set(kind,gap)
 }
 for(const [kind,[,depth]] of Object.entries(atlasStops))add(kind,depth)
 for(const [depth,kind] of zoneStops)add(kind,depth)
 if(m>340)for(const lane of [...diveLanes,...profiles]){
  for(let i=lowerBound(lane,at-2.4);i<lane.length&&lane[i].y<at+2.4;i++)add(lane[i].kind,lane[i].m)
 }
 if(m>10500)add('microbe',scopeDepth)
 if(m>1520)for(const kind of ['silt','stone0','stone1','stone2','stone3','wall'])add(kind,m)
 for(const [kind,depth] of [['market',78],['market',232],['anchovy',4],['stoneShelfL',10],['stoneShelfR',12],['bank',56]])add(kind,depth)
 return [...distance.keys()].sort((a,b)=>distance.get(a)-distance.get(b))
}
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
// The existing depth reading opens the atlas without covering the water.
depthButton.onclick=()=>{
 if(!card.hidden)closeCard()
 const currentArea=Math.round(across)+1
 mouse=touchLight=null
 hint.hidden=true
 routeNote=null
 const closest=routes.reduce((best,row,i)=>areaAt(i)+1===currentArea&&(best<0||abs(d-row[1])<abs(d-routes[best][1]))?i:best,-1)
 stopsOnMap.forEach((b,i)=>b.setAttribute('aria-current',i===closest&&abs(d-routes[i][1])<9?'location':'false'))
 mapMode(false)
 chart.showModal()
 // Scroll only the map, leaving the dive at its current metre.
 sites.scrollTop=Math.max(0,stopsOnMap[closest].offsetTop-sites.clientHeight*.42)
}
$('#leaveMap').onclick=()=>chart.close()
chart.onclick=e=>{
 if(e.target!==chart)return
 const r=chart.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)chart.close()
}
// Start after the map and its guide are initialized.
if(renderer)requestAnimationFrame(frame)
else $('#unsupported').hidden=false
