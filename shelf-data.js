// All lengths use metres. The three tables share keys so a habitat can
// change its layout without changing the identification or photo credit.
Object.assign(catalog,{
 ochre:['Охристая морская звезда','Pisaster ochraceus',0.23,'Размах лучей','Скалы у берега и на мелководье','Несмотря на название, эта звезда бывает и фиолетовой. Там, где звёзды поедают мидий, на скалах остаётся место для других обитателей.','https://www.aquariumofpacific.org/onlinelearningcenter/species/ochre-sea-star'],
 gumboot:['Гигантский криптохитон','Cryptochiton stelleri',0.275,'Длина','Каменистое дно у берега','Под толстой красной мантией спрятаны восемь пластинок раковины. Мускулистая нога прочно держит хитона на камне, с которого он соскабливает водоросли.','https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/gumboot-chiton'],
 seahare:['Калифорнийский морской заяц','Aplysia californica',0.33,'Длина','Мелководные заросли водорослей','Похожие на уши выросты на голове помогают моллюску чувствовать запахи. При опасности он выпускает фиолетовые чернила. Окраску им придают пигменты съеденных красных водорослей.','https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sea-hare'],
 kelpcrab:['Северный водорослевый краб','Pugettia producta',0.24,'Размах ног','Скалы и заросли макроцистиса','Длинные ноги помогают крабу цепляться за водоросли. Обычно он поедает их пластинки. Когда такой еды мало, в ход идут двустворчатые моллюски.','https://under-morro-bay.ucsd.edu/invertebrates/kelp-crab'],
 dollar:['Тихоокеанский песчаный доллар','Dendraster excentricus',0.087,'Диаметр','Песчаное дно на мелководье','Этот плоский морской ёж может вставать на ребро в песке. Крошечные иголки и реснички переправляют частицы пищи к ротовому отверстию на нижней стороне тела.','https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sand-dollar'],
 moonSnail:['Лунная улитка Льюиса','Neverita lewisii',0.207,'Длина с расправленной ногой','Песок и ил на шельфе','Ровное круглое отверстие в пустой раковине может выдать этого хищника. Улитка обхватывает моллюска ногой и сверлит его раковину радулой — лентой с мелкими зубцами.','https://ecology.wa.gov/blog/april-2017/eyes-under-puget-sound-critter-of-the-month-the'],
 redurchin:['Красный морской ёж','Mesocentrotus franciscanus',0.24,'Диаметр с иглами','Каменистые рифы и леса водорослей','Под длинными иглами взрослого ежа прячутся маленькие ежи, креветки и даже рыбки. Кусочки водорослей, оставшиеся от его обеда, подбирают соседи.','https://aquarium.org/animals/red-urchin/'],
 rose:['Рыбоядная актиния','Urticina piscivora',0.195,'Размах щупалец','Скалы и стенки рифов до 48 м','Красный столб актинии крепится к камню, а щупальца ловят добычу. Полосатая рыба Oxylebius pictus может держаться рядом с этой охотницей и оставаться невредимым.','https://sanctuarysimon.org/dbtools/species-database/id/5/urticina/piscivora/fish-eating-anemone/'],
 giantstar:['Гигантская шипастая звезда','Pisaster giganteus',0.39,'Размах лучей','Каменистые рифы и леса водорослей','Каждый крупный светлый шип окружён синим или фиолетовым кольцом. По этому узору звезду можно узнать среди родственных видов. Она питается в том числе улитками и морскими желудями.','https://seanet.stanford.edu/Asteroidea'],
 sheepcrab:['Калифорнийский краб-паук','Loxorhynchus grandis',0.61,'Размах ног','Скалы и песчаные участки шельфа','Грушевидный панцирь сужается спереди и заканчивается парой шипов. Длинные ноги позволяют переступать через камни. У самых крупных крабов расстояние между концами ног достигает метра.','https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sheep-crab'],
 pinkstar:['Розовая короткошипая звезда','Pisaster brevispinus',0.52,'Размах лучей','Песчаное и илистое дно до 110 м','Большие розовые лучи усеяны короткими светлыми шипами. На мягком дне звезда ищет двустворчатых моллюсков, червей и песчаных долларов.','https://www.georgiaaquarium.org/animal/pink-sea-star/'],
 seapen:['Оранжевое морское перо','Ptilosarcus gurneyi',0.402,'Высота колонии','Песок и ил на шельфе','Одно «перо» состоит из множества полипов. Одни ловят еду, другие помогают прогонять воду через колонию. При опасности всё перо может втянуться в мягкий грунт.','https://deepbay.viu.ca/orange-sea-pen-ptilosarcus-gurneyi'],
 ruby:['Красный тихоокеанский осьминог','Octopus rubescens',0.34,'Размах рук в этой позе','Камни, песчаное и илистое дно','Осьминог исследует расщелины в поисках крабов и креветок. Присосками на руках он может одновременно ощупать добычу и распознать её по химическим следам.','https://www.mbari.org/news/mbari-celebrates-cephalopod-week/'],
 glass:['Бокаловидная стеклянная губка','Heterochone calyx',0.61,'Высота','Склоны каньонов и подводных гор, 90–3000 м','Вода проходит через стенки губки, оставляя ей бактерии и планктон. На подводных скалах у Калифорнии целые сады таких губок растут рядом с кораллами.','https://www.mbari.org/animal/fingered-goblet-sponge/'],
 basket:['Ветвистая офиура','Gorgonocephalus eucnemis',0.63,'Размах ветвящихся лучей','Скалы и кораллы на склоне каньона','Офиура забирается на выступ и расправляет пять многократно ветвящихся лучей. Получается живая сеть, в которой застревают мелкие рачки и другие частицы пищи.','https://www.mbari.org/animal/basket-star/'],
 squat:['Четырёхшипая галатея','Grimothea quadrispina',0.08,'Длина с клешнями','Каменистые склоны и участки с тонким слоем ила','Между камнями галатея ходит на трёх парах ног. Вытянутые вперёд клешни захватывают пищу. Этот вид встречается даже там, где в воде мало кислорода.','https://inverts.wallawalla.edu/Arthropoda/Crustacea/Malacostraca/Eumalacostraca/Eucarida/Decapoda/Anomura/Family_Galatheidae/Munida_quadrispina.html'],
 whip:['Белое морское перо','Balticina willemoesi',1.2,'Высота колонии','Илистое дно, 36–1950 м','По бокам длинного стержня тянутся косые ряды полипов. Издалека они кажутся складками. На одной стороне стержня остаётся гладкая полоса без полипов.','https://repository.library.noaa.gov/view/noaa/56171/noaa_56171_DS1.pdf#page=48']
})

Object.assign(photos,{
 ochre:['https://inaturalist-open-data.s3.amazonaws.com/photos/248324436/medium.jpg','laiet17','cc0'],
 gumboot:['https://inaturalist-open-data.s3.amazonaws.com/photos/582439518/medium.jpg','© Jerry Kirkhart','cc-by'],
 seahare:['https://inaturalist-open-data.s3.amazonaws.com/photos/27139713/medium.jpeg','© sea-kangaroo','cc-by-nc-nd'],
 kelpcrab:['https://inaturalist-open-data.s3.amazonaws.com/photos/109877730/medium.jpg','© Kristi Monahan','cc-by-nc'],
 dollar:['https://inaturalist-open-data.s3.amazonaws.com/photos/174315455/medium.jpg','© EllieTrombone','cc-by-nc'],
 moonSnail:['https://inaturalist-open-data.s3.amazonaws.com/photos/254156033/medium.jpeg','© Charlotte Seid','cc-by-nc'],
 redurchin:['https://inaturalist-open-data.s3.amazonaws.com/photos/484400937/medium.jpeg','© Paul Norwood','cc-by-nc'],
 rose:['https://inaturalist-open-data.s3.amazonaws.com/photos/32397645/medium.png','© Marco Mazza','cc-by-nc'],
 giantstar:['https://inaturalist-open-data.s3.amazonaws.com/photos/2351050/medium.jpg','© eliza_browning','cc-by-nc'],
 sheepcrab:['https://inaturalist-open-data.s3.amazonaws.com/photos/24055/medium.jpg','© Klaus Stiefel','cc-by-nc'],
 pinkstar:['https://inaturalist-open-data.s3.amazonaws.com/photos/219000165/medium.jpeg','© Wendy Feltham','cc-by-nc'],
 seapen:['https://inaturalist-open-data.s3.amazonaws.com/photos/6391434/medium.jpg','© Brenna Green','cc-by-nc-nd'],
 ruby:['https://inaturalist-open-data.s3.amazonaws.com/photos/58160194/medium.jpg','© idlywildrose','cc-by-nc'],
 glass:['https://inaturalist-open-data.s3.amazonaws.com/photos/100457129/medium.jpg','© Jackson W.F. Chu','cc-by-nc-sa'],
 basket:['https://inaturalist-open-data.s3.amazonaws.com/photos/166133850/medium.jpeg','© Randall M','cc-by-nc'],
 squat:['https://inaturalist-open-data.s3.amazonaws.com/photos/11250437/medium.jpg','© Jackson W.F. Chu','cc-by-nc-sa'],
 whip:['https://inaturalist-open-data.s3.amazonaws.com/photos/113021357/medium.jpg','© Neil McDaniel','cc-by-nc']
})

// Side, suggested depth, behaviour, individuals, Wikipedia, ground offset.
// Only the last coordinate is in model units. It stays zero for flush roots.
const shelfSites={
 ochre:[-1,9,'bottom',2,'Pisaster_ochraceus',0],
 gumboot:[0,10,'crawl',1,'Gumboot_chiton',0],
 seahare:[-1,9,'crawl',1,'California_sea_hare',0],
 kelpcrab:[-1,14,'crawl',1,'Pugettia_producta',0],
 dollar:[0,12,'bottom',4,'Dendraster_excentricus',0],
 moonSnail:[-1,32,'crawl',1,'Neverita_lewisii',0],
 redurchin:[-1,32,'bottom',2,'Red_sea_urchin',0],
 rose:[0,43,'root',1,'Urticina_piscivora',0],
 giantstar:[-1,59,'bottom',1,'Pisaster_giganteus',0],
 sheepcrab:[0,73,'crawl',1,'Loxorhynchus_grandis',0],
 pinkstar:[-1,91,'bottom',1,'Pisaster_brevispinus',0],
 seapen:[0,56,'root',2,'Ptilosarcus_gurneyi',0],
 ruby:[-1,164,'crawl',1,'East_Pacific_red_octopus',0],
 glass:[0,244,'root',1,'Hexactinellid',0],
 basket:[-1,320,'bottom',1,'Gorgonocephalus_eucnemis',0],
 squat:[0,392,'crawl',2,'Munida_quadrispina',0],
 whip:[-1,479,'root',2,'Sea_pen',0]
}
