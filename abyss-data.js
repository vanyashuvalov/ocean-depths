// Use genus-level names when the video evidence does not distinguish species.
// The whipnose's lure is excluded from body length, squid threads are included.
Object.assign(catalog,{
 whiplash:['Удильщик с длинной приманкой','Gigantactis sp.',0.32,'Длина тела самки','У дна на глубине нескольких километров','Эта самка плывёт брюхом вверх. В таком положении она ведёт светящуюся приманку над самым грунтом. Возможно, так ей легче подманить донную добычу.','https://www.nhm.ac.uk/discover/news/2023/december/upside-down-deep-sea-anglerfish-might-be-hunting-prey.html'],
 tripod:['Рыба-тренога','Bathypterois grallator',0.31,'Длина тела','Над грунтом, 900–4 700 м','Рыба стоит против течения на трёх длинных лучах плавников. Два луча растут на брюхе, третий — на хвосте. Грудными плавниками она чувствует проплывающих мимо рачков и направляет их ко рту.','https://www.aquariumofpacific.org/onlinelearningcenter/species/tripod_fish'],
 harp:['Губка-арфа','Chondrocladia lyra',0.54,'Размах ветвей','Илистое дно у Калифорнии, 3 300–3 500 м','На тонких «струнах» сидят крошечные крючки. За них цепляются рачки, которых несёт течение. Губка обволакивает добычу своими клетками и постепенно переваривает её.','https://www.mbari.org/animal/harp-sponge/'],
 dumbo:['Ушастый осьминог','Grimpoteuthis sp.',0.31,'Длина','Обычно над дном на глубине 3 000–4 000 м','Пара «ушей» на мантии — это плавники. Взмахивая ими, осьминог зависает над дном. Вдоль рук вьются тонкие выросты. Они помогают чувствовать мелкую добычу и направлять её ко рту.','https://www.aquariumofpacific.org/onlinelearningcenter/species/dumbo_octopus'],
 bigfin:['Большепёрый кальмар','Magnapinna sp.',3.45,'Длина с нитями','Глубокие воды вплоть до 6 212 м','За коротким телом тянутся десять длинных нитей. Восемь рук и два щупальца изгибаются почти под прямым углом. Возможно, этими нитями кальмар ловит добычу. Что именно он ест, пока неизвестно.','https://www.mbari.org/animal/bigfin-squid/'],
 lizard:['Высокопёрый батизавр','Bathysaurus mollis',0.64,'Длина','Холодное дно, обычно глубже 2 000 м','Батизавр лежит на дне, опираясь на парные плавники. Его пасть так велика, что края челюстей заходят далеко за глаза. Несколько рядов острых зубов помогают удерживать скользкую добычу.','https://fishesofaustralia.net.au/home/species/5326'],
 pelagothuria:['Парящая голотурия','Pelagothuria natatrix',0.155,'Диаметр перепонки','В толще воды вдали от дна','Эта родственница морских звёзд всю жизнь проводит в открытой воде. Перепонка между щупальцами служит ей парусом. Рот направлен вверх, навстречу оседающим частицам пищи.','https://www.mbari.org/news/new-research-reveals-surprising-link-in-ocean-carbon-cycle-swimming-sea-cucumbers/'],
 sailPig:['Длиннохвостый психропот','Psychropotes longicauda',0.37,'Длина тела','Илистые равнины на глубине нескольких километров','То, что похоже на хвост, растёт на спине голотурии. Рот находится на другом конце тела. Там короткие щупальца собирают ил с питательными органическими частицами.','https://naturecanada.ca/news/blog/deepsea-meet-the-gummy-squirrel/'],
 abyssRat:['Абиссальный макрурус','Coryphaenoides yaquinae',0.7,'Длина','У дна Тихого океана, 3 400–6 450 м и глубже','Макрурус обследует дно, плавно изгибая длинный хвост. В Японском жёлобе учёные поставили камеру с приманкой на глубине почти семи километров. В её поле зрения попал и этот вид.','https://repository.library.noaa.gov/view/noaa/5354/noaa_5354_DS1.pdf#page=47']
})
Object.assign(photos,{
 whiplash:['https://inaturalist-open-data.s3.amazonaws.com/photos/169688568/medium.jpg','© Ken Graham','cc-by-nc'],
 tripod:['https://inaturalist-open-data.s3.amazonaws.com/photos/453627823/medium.jpg','© Ifremer / BIOZAÏRE 2','cc-by'],
 harp:['https://inaturalist-open-data.s3.amazonaws.com/photos/111288488/medium.jpg','© NOAA Photo Library','cc-by'],
 dumbo:['https://inaturalist-open-data.s3.amazonaws.com/photos/14194593/medium.jpg','NOAA Okeanos Explorer','pd'],
 bigfin:['https://inaturalist-open-data.s3.amazonaws.com/photos/94656193/medium.jpg','NOAA','pd'],
 lizard:['https://inaturalist-open-data.s3.amazonaws.com/photos/182499699/medium.jpg','NOAA / MBARI','pd'],
 pelagothuria:['https://inaturalist-open-data.s3.amazonaws.com/photos/477143595/medium.jpg','NOAA Okeanos Explorer','pd'],
 sailPig:['https://inaturalist-open-data.s3.amazonaws.com/photos/236888490/medium.jpg','NOAA Okeanos Explorer','pd'],
 abyssRat:['https://inaturalist-open-data.s3.amazonaws.com/photos/601595286/medium.jpg','NOAA Ocean Exploration and Research','pd']
})
// Vertical offsets are fractions of the dimension on the card. The tripod
// starts on the tips of its three fin rays, the sponge on its stalk.
const abyssSites={
 whiplash:[0,2340,'hover',1,'Gigantactis',-0.9],
 tripod:[0,3050,'bottom',1,'Bathypterois_grallator',0],
 harp:[0,3410,'bottom',1,'Chondrocladia_lyra',0],
 dumbo:[0,3650,'hover',1,'Grimpoteuthis',-0.83],
 bigfin:[1,3950,'drift',1,'Bigfin_squid',0],
 lizard:[0,4300,'bottom',1,'Bathysaurus_mollis',-0.11],
 pelagothuria:[1,4750,'drift',1,'Pelagothuria_natatrix',0],
 sailPig:[0,5230,'crawl',1,'Psychropotes_longicauda',0],
 abyssRat:[0,5650,'hover',1,'Coryphaenoides_yaquinae',-0.56]
}
// Placement bounds, not a claim of uniform occurrence throughout that interval.
const abyssRanges={
 whiplash:[2100,5866],
 tripod:[900,4700],
 harp:[3300,3500],
 dumbo:[3000,6000],
 bigfin:[2200,6212],
 lizard:[2000,4903],
 pelagothuria:[1000,5500],
 sailPig:[3000,5719],
 abyssRat:[3400,6450]
}
