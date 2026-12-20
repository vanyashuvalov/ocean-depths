// Family numbers are shared by the mesh factory and the vertex shader.
const families={
 4:['anchovy','mackerel','salmon','leopard','tuna','mola','barracuda'],
 5:['moon','egg','market','krill','seal','lion'],
 6:['crab','redcrab','abalone','cucumber','sunflower','plumose','prawn'],
 8:['dolphin','thresher','bluefish','lantern','viper'],
 9:['sheephead','wolfeel','nudibranch','crown','purple']
}
const familyOf=Object.fromEntries(Object.entries(families).flatMap(([id,list])=>list.map(k=>[k,Number(id)])))
const canada='https://www.dfo-mpo.gc.ca/species-especes/profiles-profils/'
Object.assign(catalog,{
 anchovy:['Северный анчоус','Engraulis mordax',.135,'Длина','Прибрежные воды, верхние слои','Держится плотными косяками. Большой рот и частые жаберные тычинки помогают отцеживать из воды планктон. Анчоусами кормятся морские львы и крупные рыбы.',noaa+'northern-anchovy'],
 mackerel:['Японская скумбрия','Scomber japonicus',.33,'Длина','Верхние слои у побережья и в открытом океане','Тёмные волнистые полосы идут поперёк спины. Скумбрии охотятся на мелкую рыбу и рачков, нередко собираются в смешанные косяки с сардинами.',noaa+'pacific-mackerel'],
 salmon:['Чавыча','Oncorhynchus tshawytscha',.82,'Длина','Прибрежные воды и реки','Молодь уходит из реки в море. В океане чавыча набирает массу на рыбе и ракообразных, а для нереста возвращается в пресную воду. Узнать её можно по пятнам на обеих лопастях хвоста.',noaa+'chinook-salmon'],
 leopard:['Леопардовая акула','Triakis semifasciata',1.22,'Длина','Мелководные бухты, у дна','Поперечные седловидные пятна разбивают силуэт над грунтом. Акула патрулирует дно и всасывает червей, крабов и выступающие из песка сифоны моллюсков.',mba+'leopard-shark'],
 tuna:['Тихоокеанский голубой тунец','Thunnus orientalis',.96,'Длина молодой рыбы','Открытый океан, верхние сотни метров','Молодые тунцы пересекают Тихий океан и кормятся у берегов Северной Америки. При быстром ходе плавники прижимаются к телу, а тягу создаёт серповидный хвост.',mba+'pacific-bluefin-tuna'],
 mola:['Обыкновенная луна-рыба','Mola mola',1.04,'Длина','От поверхности до нескольких сотен метров','Обычного хвостового плавника нет. Рыба гребёт высокими спинным и анальным плавниками. После глубоких погружений её можно увидеть у поверхности лежащей на боку.',mba+'ocean-sunfish'],
 barracuda:['Калифорнийская барракуда','Sphyraena argentea',.68,'Длина','У побережья, в верхней толще воды','Узкое тело и плавники, сдвинутые к хвосту, помогают резко ускоряться. Барракуды собираются в стаи и преследуют анчоусов и другую мелкую рыбу. В Монтерее чаще встречаются в тёплые годы.','https://www.aquariumofpacific.org/onlinelearningcenter/species/california_barracuda'],
 moon:['Тихоокеанская аурелия','Aurelia labiata',.265,'Диаметр зонтика','Толща воды в прибрежных бухтах','Сквозь зонтик видны четыре подковообразные половые железы. Сокращая зонтик, медуза создаёт поток, который подносит планктон к коротким щупальцам.',mba+'moon-jelly'],
 egg:['Медуза-яичница','Phacellophora camtschatica',.41,'Диаметр зонтика','Открытые и прибрежные воды','Среди прозрачных тканей выделяется жёлтая масса в центре. Длинные тонкие щупальца ловят других медуз. Между ними могут прятаться мелкие ракообразные.',mba+'egg-yolk-jelly'],
 market:['Калифорнийский кальмар','Doryteuthis opalescens',.16,'Длина мантии','Шельф, нерест на мелководье','В толще воды кальмары держатся группами. Для рывка они выбрасывают воду через воронку. На нерест собираются над песчаным дном и оставляют там капсулы с яйцами.',mba+'common-market-squid'],
 krill:['Тихоокеанский криль','Euphausia pacifica',.022,'Длина тела','Днём часто около 300 м, ночью ближе к поверхности','К вечеру скопления рачков поднимаются к богатым планктоном слоям. Утром криль уходит глубже. Даже небольшой рой состоит из множества отдельных животных.','https://euphausiids.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?cat=TAB_DESCRIPTION&epi=3&id=176905'],
 seal:['Обыкновенный тюлень','Phoca vitulina',1.42,'Длина','Заливы и прибрежный шельф','При плавании тюлень работает задними ластами, а передними направляет тело. Чувствительные вибриссы помогают улавливать колебания воды за уплывающей рыбой. За воздухом он возвращается к поверхности.',noaa+'harbor-seal'],
 lion:['Калифорнийский морской лев','Zalophus californianus',1.61,'Длина','Прибрежные воды, кормовые погружения','Длинными передними ластами морской лев словно летит под водой. Охотится на кальмаров и стайную рыбу. На голове заметны небольшие наружные уши.',noaa+'california-sea-lion'],
 crab:['Дандженесский краб','Metacarcinus magister',.185,'Ширина панциря','Песчаное и илистое дно шельфа','Краб частично зарывается в рыхлый грунт. Клешнями он вскрывает раковины моллюсков и разрывает добычу. После линьки мягкий панцирь особенно уязвим.','https://www.adfg.alaska.gov/static/education/wns/dungeness_crab.pdf'],
 redcrab:['Красный скальный краб','Cancer productus',.155,'Ширина панциря','Каменистые участки и заросли водорослей','Массивные клешни с чёрными кончиками позволяют раскалывать раковины. Краб перемещается между камнями и прячется в щелях.',canada+'red-rock-crab-tourteau-rouge-pac-eng.html'],
 abalone:['Красное морское ушко','Haliotis rufescens',.195,'Длина раковины','Скалы в лесах макроцистиса','Мускулистая нога плотно прижимает моллюска к камню. Через ряд отверстий в раковине выходит вода, прошедшая через жабры. В пищу идут в том числе обрывки бурых водорослей.',mba+'abalone'],
 cucumber:['Калифорнийский морской огурец','Apostichopus californicus',.365,'Длина','Дно северо-восточной части Тихого океана','Медленно ползёт с помощью трубчатых ножек. Ротовые щупальца подбирают органические частицы вместе с осадком. После переваривания пищи очищенный осадок возвращается на дно.',canada+'giant-red-sea-cucumber-holothurie-pac-eng.html'],
 sunflower:['Морская звезда-подсолнух','Pycnopodia helianthoides',.48,'Диаметр','Скалистое и песчаное дно','У взрослой звезды бывает до 24 лучей. Тысячи трубчатых ножек помогают догонять морских ежей. После массовой гибели морских звёзд этот хищник стал крайне редок у Калифорнии.',noaa+'sunflower-sea-star'],
 plumose:['Гигантская перистая актиния','Metridium farcimen',.36,'Высота','Скалы и другие твёрдые поверхности','Похожие на перья пучки тонких щупалец ловят мелкую добычу из течения. При беспокойстве актиния втягивает крону и сжимает столб тела.','https://repository.library.noaa.gov/view/noaa/56171/noaa_56171_DS1.pdf#page=26'],
 prawn:['Пятнистая креветка','Pandalus platyceros',.204,'Длина тела','Скалистые склоны и уступы шельфа','На красноватом брюшке заметны светлые пятна. Креветка исследует дно длинными усиками. Сначала она созревает как самец, а позднее становится самкой.','https://www.adfg.alaska.gov/index.cfm?adfg=spotshrimp.main']
})

// Distinct depth bands keep schools separate even where their ranges overlap.
// A turning wave travels down each formation instead of flipping all fish at once.
function encounters(t){
 function add(kind,x,y,yaw,roll,seed,schoolId,offset,member,stroke=0){
  const size=ppm*catalog[kind][2]
  if(y<-size*2.6||y>H+size)return
  const z=ppm*(.11+(offset??.062*sin(seed+timePhase)))
  objects.push({kind,x,y,z,yaw,roll,seed,size,schoolId,member,stroke})
 }
 const timePhase=t*.42
 for(const [kind,m,count,spacing,speed] of [
  ['anchovy',22,26,.17,.49],['barracuda',34,4,.75,.42],['mackerel',61,11,.42,.53],
  ['tuna',129,3,1.12,.64],['market',174,13,.31,.37],['krill',312,64,.063,.19]
 ]){
  if(abs(Y(m)-H/2)>H)continue
  if(kind==='krill'){
   // Keep tiny individuals at real scale and distribute them through a swarm.
   for(let i=0;i<count;i++){
    const time=advance(kind+m,i,t),r=Math.sqrt((i+.5)/count),a=2.4*i+.14*sin(time*.53+i)
    const x=W*(.54+.126*sin(time*speed))+ppm*(.64*r*cos(a)+.046*cos(t+i))
    const y=Y(m)+ppm*(.176*r*sin(a)-.09*r*cos(a)+.054*sin(t*.9+i*.31))
    add(kind,x,y,.45*sin(a+t),.24*cos(t+i),i,kind+m,undefined,i,time-t)
   }
   continue
  }
  const step=spacing*ppm,cols=min(Math.ceil(count/2),max(2,Math.floor(W*.61/step)))
  for(let i=0;i<count;i++){
   const j=i%cols-(cols-1)/2,row=Math.floor(i/cols)-(Math.ceil(count/cols)-1)/2
   const time=advance(kind+m,i,t),p=formation(time,speed,m,W/ppm*.196,spacing,j,row,i)
   add(kind,W*.5+ppm*p.x,Y(m)+ppm*p.y,p.yaw,p.angle,i*2.3+.85*p.stroke,kind+m,p.z,i,time-t)
  }
 }
 for(const [kind,m,pace] of [['leopard',15,.42],['seal',50,.37],['salmon',86,.54],['lion',99,.47],['mola',236,.21]]){
  const diving=kind==='seal'||kind==='lion'
  const p=cruise(t,pace,m,W/ppm*.32,diving?.54:kind==='mola'?.22:.155)
  add(kind,W*.5+ppm*p.x,Y(m)+ppm*p.y,p.yaw,p.angle,m+.83*p.stroke,null,p.z)
 }
 for(const [kind,m,i] of [['moon',27,1],['moon',29,2],['moon',25,3],['egg',194,1],['egg',213,2]]){
  // Leave the suspended 200 m marker clear of the long trailing arms.
  const x=m===194?Math.max(W*.38,Math.min(W*.77,325))+.05*W*sin(t*.22+i):W*(.22*i+.093*sin(t*.22+i))
  add(kind,x,Y(m)+ppm*.059*cos(t*1.8+i),.23*cos(t*.31+i),.16*sin(i+t*.48),i)
 }
}
