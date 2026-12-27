// The itinerary combines different Pacific trenches. Sizes reconstruct the
// pictured body type, never a measurement inferred from the 8,336 m video.
const hadalSurvey='https://pmc.ncbi.nlm.nih.gov/articles/PMC8454626/#fig5'
const hadalSeeps='https://www.nature.com/articles/s41586-025-09317-z'
Object.assign(catalog,{
 alicella:['Гигантский бокоплав','Alicella gigantea',.24,'Длина тела','Жёлоб Кермадек, глубже 6 000 м','В ловушку на дне попал рачок размером с ладонь взрослого человека и даже крупнее. Бокоплавы этого вида приплывают на запах падали. На глубине 6 979 м в одном месте удалось различить около девяти таких гигантов.','https://www.sciencedirect.com/science/article/pii/S0967064512001932'],
 marianaFish:['Марианский морской слизень','Pseudoliparis swirei',.18,'Длина тела','Марианский жёлоб, около 7–8 км','Сквозь бледную кожу просвечивают мышцы. За круглыми грудными плавниками тело резко сужается, почти как у головастика. У самого дна рыба охотится на бокоплавов и всасывает их вместе с водой.','https://doi.org/10.11646/zootaxa.4358.1.7'],
 hadalFish:['Самая глубокая встреча с рыбой','Pseudoliparis sp.',.08,'Условная длина модели','Идзу-Огасаварский жёлоб, 8 336 м','В 2022 году камера возле приманки сняла одного молодого морского слизня. Учёные не поймали рыбу, поэтому точный вид остался под вопросом. На фото для сравнения показан родственник из того же рода — Pseudoliparis belyaevi.','https://www.sciencedirect.com/science/article/pii/S0967063723001711'],
 princaxelia:['Хищный бокоплав','Princaxelia kahat',.059,'Длина тела','Марианский жёлоб, 8 000–8 964 м','Передние ноги этого рачка похожи на складные захваты. У представителей рода Princaxelia наблюдали охоту на других бокоплавов. Длинные усики помогают обследовать воду перед собой.','https://doi.org/10.3897/zookeys.1289.204655'],
 elpidia:['Эльпидия Хансена','Elpidia hanseni',.032,'Длина тела','Курило-Камчатский жёлоб, глубже 8 600 м','Вглядитесь в заросли тонких трубок на фотографии. Светлые создания с короткими ножками между ними — маленькие голотурии. На глубине 9 532 м аппарат снял их рядом с червями, живущими у выхода метана.',hadalSeeps],
 trenchAnemone:['Полип на длинной ножке','Cnidaria',.45,'Примерная высота','Марианский жёлоб, около 9 463 м','На снимке A видна длинная светлая ножка с венчиком щупалец наверху. Свет подводного аппарата отбросил на дно огромную тень. В отчёте полип отнесли к стрекающим без уточнения вида.',hadalSurvey],
 seepWorm:['Трубчатые черви','Siboglinidae',.24,'Длина трубки','Холодные выходы газа, до 9 532 м','Издали их можно принять за подводную траву. В каждой тонкой трубке живёт червь. Питание взрослому червю дают бактерии внутри его тела, которые получают энергию из химических реакций. На снимке a трубки толщиной около миллиметра.',hadalSeeps],
 trenchCucumber:['Голотурия из бездны','Holothuroidea',.09,'Примерная длина тела','Марианский жёлоб, вплоть до 10 812 м','Рассмотрите полупрозрачную голотурию на снимке E. Сквозь её стенку видны внутренние органы. Родственники морских звёзд ползают по мягкому дну, собирая щупальцами частицы пищи. На снимках G и H видны другие голотурии с меньших глубин.',hadalSurvey],
 hirondellea:['Бокоплав из Бездны Челленджера','Hirondellea gigas',.03,'Длина тела','Тихоокеанские желоба, глубже 8 км','В Бездне Челленджера этих рачков поймали на глубине 10 897 м. Учёные обнаружили у них фермент, который расщепляет целлюлозу. Так даже кусок дерева, упавший с поверхности, может стать источником пищи.','https://doi.org/10.1371/journal.pone.0042727'],
 trenchWorm:['Многощетинковый червь','Polychaeta',.024,'Примерная длина тела','Марианский жёлоб, вплоть до 10 901 м','На снимке B виден червь, которого аппарат «Фэньдоучжэ» встретил почти на самом дне Бездны Челленджера. Вдоль тела идут парные выросты со щетинками. С их помощью червь отталкивается от ила. На снимках C и F видны другие представители этой группы.',hadalSurvey]
})
// Keep survey plates intact under CC BY-NC-ND. Point to the right panel
// in both the caption and the description instead of cropping a derivative.
const trenchPlate='https://cdn.ncbi.nlm.nih.gov/pmc/blobs/8274/8454626/9cfb517e2642/gr5.jpg'
Object.assign(photos,{
 alicella:['https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Alicella_gigantea_from_6200m.jpg/960px-Alicella_gigantea_from_6200m.jpg','Alan Jamieson','cc-by-sa'],
 marianaFish:['https://upload.wikimedia.org/wikipedia/commons/0/0b/Pseudoliparis_swirei.png','M. E. Gerringer и соавт.','cc-by'],
 hadalFish:['https://upload.wikimedia.org/wikipedia/commons/0/0a/Psbel_u2_creative_commons_license.jpg','P. belyaevi · Alan Jamieson / UWA','cc-by'],
 princaxelia:['https://binary.pensoft.net/fig/1745920/oo/file.jpg','G. A. Duffy и соавт.','cc-by'],
 elpidia:['https://cdn.ncbi.nlm.nih.gov/pmc/blobs/eafb/12443634/23efa7d36bbb/41586_2025_9317_Fig11_ESM.jpg','X. Peng и соавт.','cc-by-nc-nd'],
 trenchAnemone:[trenchPlate,'A · M. Du и соавт.','cc-by-nc-nd'],
 seepWorm:['https://cdn.ncbi.nlm.nih.gov/pmc/blobs/eafb/12443634/5351e88ff55d/41586_2025_9317_Fig2_HTML.jpg','a · X. Peng и соавт.','cc-by-nc-nd'],
 trenchCucumber:[trenchPlate,'E · M. Du и соавт.','cc-by-nc-nd'],
 hirondellea:['https://upload.wikimedia.org/wikipedia/commons/e/e2/Hirondellea_gigas.jpg','OpenCage / Lycaon','cc-by-sa'],
 trenchWorm:[trenchPlate,'B · M. Du и соавт.','cc-by-nc-nd']
})
const trenchSites={
 alicella:[1,6200,'hover',1,'Alicella',0],
 marianaFish:[-1,7400,'hover',2,'Pseudoliparis_swirei',0],
 hadalFish:[0,8336,'hover',1,'Pseudoliparis',0],
 princaxelia:[1,8740,'hover',1,'Amphipoda',0],
 elpidia:[-1,9330,'crawl',3,'Elpidia',0],
 trenchAnemone:[-1,9463,'bottom',1,'Cnidaria',0],
 seepWorm:[0,9532,'bottom',1,'Siboglinidae',0],
 trenchCucumber:[1,10812,'crawl',1,'Sea_cucumber',0],
 hirondellea:[-1,10897,'hover',4,'Hirondellea_gigas',0],
 trenchWorm:[1,10901,'crawl',2,'Polychaete',0]
}
// Single observations have equal endpoints. The two broadest bottom
// entries represent groups recorded at multiple sites, not a single species.
const trenchRanges={
 alicella:[6000,6979],marianaFish:[6900,7950],hadalFish:[8336,8336],
 princaxelia:[8000,8964],elpidia:[8610,9735],trenchAnemone:[9463,9463],
 seepWorm:[6700,9532],trenchCucumber:[7112,10812],hirondellea:[8172,10897],trenchWorm:[7112,10901]
}
