Object.assign(catalog,{
 seaotter:['Калан','Enhydra lutris',1.12,'Длина','Мелководье и леса макроцистиса','Калан ныряет за морскими ежами. Там, где каланы держат численность ежей под контролем, у подводного леса больше шансов вырасти. Ведь ежи подгрызают водоросли у самого основания.',mba+'sea-otter'],
 dalls:['Белокрылая морская свинья','Phocoenoides dalli',1.86,'Длина','Открытые воды севера Тихого океана','Узнать её можно по белым бокам и короткой морде. Морские свиньи Далля часто путешествуют маленькими группами. За косяками анчоусов и хека они ныряют на сотни метров.',noaa+'dalls-porpoise'],
 elephant:['Северный морской слон','Mirounga angustirostris',2.55,'Длина самки','Открытый океан, кормовые погружения','У самки нет большого хобота, который дал морским слонам их имя. В поисках пищи эти тюлени регулярно погружаются на 300–760 м. На поверхности они проводят лишь несколько минут между нырками.',noaa+'northern-elephant-seal'],
 white:['Большая белая акула','Carcharodon carcharias',2.16,'Длина молодой акулы','Прибрежные воды и открытый океан','У молодых белых акул в меню преобладают рыбы и скаты. Подрастая, акулы начинают охотиться и на морских млекопитающих. В тёплые годы молодь всё чаще замечают у побережья Монтерея.',mba+'white-shark'],
 sevengill:['Широкоголовая семижаберная акула','Notorynchus cepedianus',1.67,'Длина','Прибрежные воды и заливы','Посчитайте жаберные щели за головой. У большинства акул их по пять с каждой стороны, а здесь семь. Ещё одна примета этого вида — единственный спинной плавник, сдвинутый к хвосту.',mba+'broadnose-sevengill-shark'],
 dogfish:['Тихоокеанский катран','Squalus suckleyi',.79,'Длина','Над дном континентального шельфа и склона','Перед каждым спинным плавником у катрана есть острый шип. Эти акулы путешествуют стаями и по пути охотятся на сельдь. Некоторые катраны живут больше 80 лет.',noaa+'pacific-spiny-dogfish'],
 horn:['Калифорнийская рогатая акула','Heterodontus francisci',.72,'Длина','Мелководные рифы и заросли водорослей','Днём акула прячется под уступами, а ночью ищет добычу у дна. Передними острыми зубами она хватает жертву, а плоскими задними дробит твёрдый панцирь.',mba+'horn-shark'],
 angel:['Калифорнийский морской ангел','Squatina californica',1.02,'Длина','Песчаные участки у скал','Плоское тело помогает акуле зарыться в песок. Там она подкарауливает добычу. Дышать в укрытии ей помогают брызгальца — отверстия за глазами, через которые поступает вода.',mba+'pacific-angel-shark'],
 electric:['Тихоокеанский электрический скат','Tetronarce californica',.87,'Длина','Песок, каменистые рифы и леса водорослей, 3–274 м','Ночью скат скользит чуть выше дна. Оказавшись над рыбой, он оглушает её электрическим разрядом и обхватывает краями своих широких плавников.',mba+'pacific-electric-ray'],
 bigskate:['Большой калифорнийский скат','Beringraja binoculata',1.14,'Длина','Морское дно, чаще на глубине 3–110 м','На крыльях ската видны два тёмных пятна. Они похожи на огромные глаза и, возможно, заставляют хищника переоценить размер добычи. Настоящие глаза расположены у самого носа.',mba+'big-skate'],
 silky:['Шёлковая медуза','Colobonema sericeum',.043,'Диаметр зонтика','Толща воды на глубине 200–700 м','Спасаясь от хищника, эта крошечная медуза резко сокращает зонтик и уносится прочь. Часть липких щупалец может остаться у преследователя. Позже медуза отрастит их заново.',mbari+'silky-jelly/'],
 atolla:['Медуза атолла','Atolla wyvillei',.117,'Диаметр зонтика','Глубокие воды, обычно от 500 м','При нападении по краю красного зонтика пробегает кольцо света. Учёные предполагают, что вспышки могут привлечь более крупного хищника, который схватит самого нападающего.',mbari+'deep-sea-crown-jelly/'],
 salp:['Гигантская сальпа','Thetys vagina',.238,'Длина одиночной особи','Планктон открытого океана','Прозрачный бочонок с двумя отверстиями прокачивает через себя воду и отфильтровывает мельчайшие водоросли. У этого вида одиночное поколение сменяется поколением сальп, соединённых в цепочки.','https://sio-legacy.ucsd.edu/zooplanktonguide/species/thetys-vagina'],
 girdle:['Венерин пояс','Cestum veneris',.94,'Длина','Верхние слои открытого океана','Эта длинная лента — один гребневик. По краям тянутся ряды мельчайших ресничек. Когда по ним проходит волна движений, падающий свет рассыпается на радужные полосы.','https://sio-legacy.ucsd.edu/zooplanktonguide/species/cestum-veneris'],
 solmissus:['Медуза-тарелка','Solmissus marshalli',.123,'Диаметр зонтика','Водная толща над подводным каньоном','Во время охоты медуза выставляет щупальца вперёд. Они касаются жертвы раньше, чем та успевает почувствовать толчки воды от зонтика. Затем щупальца подгибаются ко рту.',mbari+'dinner-plate-jelly/'],
 gooseberry:['Морской крыжовник','Pleurobrachia bachei',.022,'Диаметр тела','Планктон прибрежных вод','За крошечным гребневиком тянутся две липкие ловчие нити. Когда к ним приклеивается рачок, гребневик втягивает щупальце и кувыркается, поднося рот к добыче.',mba+'sea-gooseberry']
})

Object.assign(photos,{
 seaotter:["https://inaturalist-open-data.s3.amazonaws.com/photos/311432614/medium.jpg", "© Marshal Hedin", "cc-by-sa"],
 dalls:["https://inaturalist-open-data.s3.amazonaws.com/photos/2109872/medium.jpg", "© Robin Gwen Agarwal", "cc-by-nc"],
 elephant:["https://inaturalist-open-data.s3.amazonaws.com/photos/360606570/medium.jpg", "© John Sullivan", "cc-by-nc"],
 white:["https://inaturalist-open-data.s3.amazonaws.com/photos/145303/medium.jpg", "© Ken Bondy", "cc-by-nc-sa"],
 sevengill:["https://inaturalist-open-data.s3.amazonaws.com/photos/93739798/medium.jpg", "© Erik Schlögl", "cc-by-nc"],
 dogfish:["https://inaturalist-open-data.s3.amazonaws.com/photos/258284796/medium.jpg", "© ilovenudis", "cc-by-nc"],
 horn:["https://inaturalist-open-data.s3.amazonaws.com/photos/89423513/medium.jpg", "Chad King / SIMoN NOAA", "pd"],
 angel:["https://inaturalist-open-data.s3.amazonaws.com/photos/9720229/medium.jpg", "© Nicholas Hess", "cc-by-nc"],
 electric:["https://inaturalist-open-data.s3.amazonaws.com/photos/10256813/medium.jpg", "© Steven Sennikoff", "cc-by-nc"],
 bigskate:["https://inaturalist-open-data.s3.amazonaws.com/photos/146714953/medium.jpeg", "© canaryrockfish", "cc-by-nc"],
 silky:["https://inaturalist-open-data.s3.amazonaws.com/photos/308702589/medium.jpeg", "© Warren R. Francis", "cc-by-nc"],
 atolla:["https://inaturalist-open-data.s3.amazonaws.com/photos/5865593/medium.jpg", "© NOAA Ocean Explorer from USA", "cc-by-sa"],
 salp:["https://inaturalist-open-data.s3.amazonaws.com/photos/617042441/medium.jpg", "© Jeremy_Jodoin", "cc-by-nc"],
 girdle:["https://inaturalist-open-data.s3.amazonaws.com/photos/99276625/medium.jpg", "© lcolmer", "cc-by-nc"],
 solmissus:["https://inaturalist-open-data.s3.amazonaws.com/photos/101209383/medium.jpg", "© empoulin", "cc-by-nc"],
 gooseberry:["https://inaturalist-open-data.s3.amazonaws.com/photos/60602574/medium.jpeg", "© Damon Tighe", "cc-by-nc"],
})

// [transect, encounter depth in metres, motion, count, wiki title, optional lift].
// Negative y moves the body above the ledge. Lift scales with total length.
const pelagiaSites={
 seaotter:[-1,3,"swim",1,"Sea_otter"],
 dalls:[1,58,"school",2,"Dall's_porpoise"],
 elephant:[1,344,"swim",1,"Northern_elephant_seal"],
 white:[1,90,"swim",1,"Great_white_shark"],
 sevengill:[0,64,"swim",1,"Broadnose_sevengill_shark"],
 dogfish:[1,236,"school",3,"Pacific_spiny_dogfish"],
 horn:[-1,9,"bottom",1,"Horn_shark",-.136],
 angel:[-1,59,"bottom",1,"Pacific_angelshark",-.028],
 electric:[-1,126,"bottom",1,"Pacific_electric_ray",-.036],
 bigskate:[-1,91,"bottom",1,"Big_skate",-.028],
 silky:[1,290,"drift",3,"Colobonema_sericeum"],
 atolla:[0,500,"drift",1,"Atolla_jellyfish"],
 salp:[1,134,"drift",2,"Thetys_vagina"],
 girdle:[1,23,"drift",1,"Venus_girdle"],
 solmissus:[0,381,"drift",2,"Solmissus"],
 gooseberry:[0,38,"drift",4,"Pleurobrachia_bachei"],
}
