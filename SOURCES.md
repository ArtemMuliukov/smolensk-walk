# Third-party notices

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived map database, including the street and building data in locations/smolensk, is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Three.js r170 is included under the [MIT license](THREE-LICENSE.txt).
- Material textures and sky images from [Poly Haven](https://polyhaven.com/license) are CC0. Source datasets for terrain and vegetation, attribution and modifications are listed below. Links to photographs are references only.
- Legacy acknowledgements are preserved at the end of this file.

# Источники Смоленска

Сборка использует готовые данные из locations/smolensk. Материалы для визуальной сверки в репозиторий не входят.

План © [участники OpenStreetMap](https://www.openstreetmap.org/copyright). [Исходный XML](https://api.openstreetmap.org/api/0.6/map?bbox=32.038,54.770,32.060,54.788) использован для центральной части города. Производные картографические данные в district.json, city.json, obstacles.json и масках ground.png, streets.png доступны по [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). В сборке их можно найти также в window.city.data и window.city.resources. Данные выгружены 12 декабря 2026 года. Даты редактирования отдельных объектов отличаются.

Текстуры материалов и панорамы неба из оригинального проекта — [Poly Haven, CC0](https://polyhaven.com/license). Небо Kloofendal 38d Partly Cloudy Pure Sky и Qwantani Dusk 1 Pure Sky. Материалы Asphalt 02 и 04, Worn Asphalt, White Bricks, Concrete Wall 004, Red Brick 03, Worn Plaster Wall, Gravel Road, Sparse Grass, Aerial Mud 1, Concrete Pavement и Leaf Scattered Gravel. Атласы commercial.png, fronts.png и windows.png созданы ImageGen специально для этой сцены. Они не воспроизводят фактические витрины по адресам. Рендерер Three.js r170, [лицензия MIT](THREE-LICENSE.txt).

## Ориентиры

Фотографии и описания использованы для визуальной сверки. Файлы панорам Яндекса в игру не встроены. Кнопка на карте открывает внешнюю страницу с соответствующей точкой.

* [Площадь Ленина](https://www.openstreetmap.org/relation/1420748), [администрация](https://www.openstreetmap.org/relation/1408050), [драмтеатр](https://www.rewizor.ru/theatre/news/smolenskiy-oblastnoy-dramteatr-imeni-griboedova-stal-akademicheskim/), [памятник Ленину](https://www.smoladmin.ru/o-smolenske/turizm/dostoprimechatelnosti/pamyatniki/pamyatnik-v-i-leninu/).
* [Сад Блонье и скульптуры](https://travel.yandex.ru/journal/amp/chto-posmotret-v-smolenske-samostoyatelno-za-den/), [мультимедийный фонтан](https://rabochy-put.ru/news/190032-v-smolenske-otkryli-multimediynyy-fontan-na-blone.html).
* [Сквер Памяти Героев](https://smolensk.navse360.ru/kultura/skver-pamyati-geroev-monuments), [Вечный огонь](https://rossaprimavera.ru/article/3b069cf4).
* [Площадь Победы](https://www.smoladmin.ru/o-smolenske/turizm/dostoprimechatelnosti/ulicy-goroda-smolenska/ploschad-pobedy/), [вид памятника](https://panevin.ru/photo/smolensk/pamyatnik_zashitnikam_smolenska.html).
* [Костёл](https://smolgid.ru/map/kostel), [вид со стороны кладбища](https://necropolsociety.ru/cemetery-smolensk-polskoe.html), [контур](https://www.openstreetmap.org/way/87246027).

* [Подъём на Большой Советской](https://www.smoladmin.ru/o-smolenske/turizm/dostoprimechatelnosti/ulicy-goroda-smolenska/ulica-bolshaya-sovetskaya/), [световой навес на улице Ленина](https://smolgazeta.ru/daylynews/128574-v-centre-smolenska-zavershili-ustanovku.html).
* [Скульптуры в Блонье](https://smolgazeta.ru/habitat/121228-segodnya-v-smolenske-iz-sada-blone.html), [львы](https://dslov.ru/geo/213/g213_12.htm), [кладбище «Клинок»](https://necropolsociety.ru/cemetery-klinok.html).
* [Тенишевой, 4](https://commons.wikimedia.org/wiki/File:Smolensk,_Tenishevoy_Street_4_-_01.jpg), [памятная табличка](https://commons.wikimedia.org/wiki/File:Smolensk,_Tenishevoy_Street_4_-_00.jpg), [памятник М. О. Микешину](https://www.smoladmin.ru/o-smolenske/turizm/dostoprimechatelnosti/pamyatniki/pamyatnik-m-mikeshinu/), [вид постамента](https://www.tripadvisor.ca/Attraction_Review-g672719-d24178036-Reviews-Monument_to_M_O_Mikeshin-Smolensk_Smolensky_District_Smolensk_Oblast_Central_Rus.html). Координаты памятника и часть вывесок по OSM, точное расположение витрин условно.

## Рельеф

Использована [GEDTM30 v1.2](https://portal.opentopography.org/datasetMetadata?otCollectionID=OT.082025.4326.1), Ho et al., OpenGeoHub, [публикация](https://doi.org/10.7717/peerj.19673), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Исходный растр](https://s3.opengeohub.org/global/dtm/v1.2/gedtm_rf_m_30m_s_20060101_20151231_go_epsg.4326.3855_v1.2.tif) прочитан 13 декабря 2026 г. Изменения включают фильтрацию по контурам, интерполяцию, сглаживание дорог и выравнивание площадок. Сетка height.json хранит смещения в метрах относительно reference. Горизонтали рассчитаны по ней же.

Для проверки использована [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), Mapzen, тайл N54E032, получен 13 декабря 2026 г. В игру этот тайл не входит.

В предыдущей сборке использовалась [Copernicus DEM GLO-30 Public](https://registry.opendata.aws/copernicus-dem/), тайл N54_00_E032_00. [Описание набора и лицензия](https://copernicus-dem-30m.s3.amazonaws.com/readme.html). 

Contains modified Copernicus DEM data (2021). © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA, all rights reserved.

## Сад Блонье и деревья

Для положения оленя использована [отметка OSM](https://www.openstreetmap.org/node/1136509971). Для пропорций и поз использованы [описание администрации](https://www.smoladmin.ru/o-smolenske/turizm/dostoprimechatelnosti/pamyatniki/skulptura-olen/), [снимки скульптур](https://www.etovidel.net/sights/olen-i-lvy/), [общий ракурс после реставрации](https://sn-gazeta.ru/society/administratsiya-smolenska-oprovergla-sluhi-o-lzhelvah-v-blone/) и фотография, предоставленная для проекта. Фото не встроены в сцену. Положение львов восстановлено приблизительно.

[Meta and World Resources Institute, 2026. Version 2 High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forestsv2/). Source imagery for CHM © 2016 Vantor. Accessed 13 December 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Тайл 1203011211](https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/1203011211.tif), вырезка по bbox в EPSG:3857. Изменения включают сглаживание, оценку центров крон и высот, заполнение плотных групп и исключение пересечений с основными объектами.

[Публикация 2012 года о числе деревьев до санитарной вырубки](https://journal.smolensk-i.ru/064/08/) не использовалась как актуальная перепись.


## Улица Ленина, Глинки и перекрёсток с Большой Советской

Контуры зданий и привязка адресов взяты из базового слоя OSM. Уличные фасады заданы по идентификаторам зданий в locations/smolensk/facades.js. По фотографиям восстановлены основные членения, формы завершений, цветовые сочетания и характерные детали. Высоты, интервалы окон, часть орнамента, витрины и обстановка арочных проездов приближённые. Снимки относятся к разным годам. Названия заведений из shops.json. Фотографии фасадов использованы только для визуальной сверки и не входят в игру.

Подборки Wikimedia Commons по адресам

- [Ленина, 6/1](https://commons.wikimedia.org/wiki/Category:Lenin_Street_6/1,_Smolensk)
- [Ленина, 7/2](https://commons.wikimedia.org/wiki/Category:Lenin_Street_7/2,_Smolensk)
- [Ленина, 8](https://commons.wikimedia.org/wiki/Category:Lenin_Street_8,_Smolensk)
- [Ленина, 9](https://commons.wikimedia.org/wiki/Category:Lenin_Street_9,_Smolensk)
- [Ленина, 10](https://commons.wikimedia.org/wiki/Category:Lenin_Street_10,_Smolensk)
- [Ленина, 11](https://commons.wikimedia.org/wiki/Category:Lenin_Street_11,_Smolensk)
- [Ленина, 13](https://commons.wikimedia.org/wiki/Category:Lenin_Street_13,_Smolensk)
- [Ленина, 14](https://commons.wikimedia.org/wiki/Category:Lenin_Street_14,_Smolensk)
- [Ленина, 15](https://commons.wikimedia.org/wiki/Category:Lenin_Street_15,_Smolensk)
- [Ленина, 16](https://commons.wikimedia.org/wiki/Category:Lenin_Street_16,_Smolensk)
- [Большая Советская, 16/17](https://commons.wikimedia.org/wiki/Category:Bolshaya_Sovetskaya_Street_16_/_Lenin_Street_17,_Smolensk)
- [Большая Советская, 18/18](https://commons.wikimedia.org/wiki/Category:Bolshaya_Sovetskaya_Street_18/18,_Smolensk)
- [Большая Советская, 25/19](https://commons.wikimedia.org/wiki/Category:Bolshaya_Sovetskaya_Street_25,_Smolensk)
- [Большая Советская, 27/20](https://commons.wikimedia.org/wiki/Category:Bolshaya_Sovetskaya_Street_27_/_Lenin_Street_20,_Smolensk)
- [Глинки, 1](https://commons.wikimedia.org/wiki/Category:Glinka_Street_1,_Smolensk)
- [Глинки, 3](https://commons.wikimedia.org/wiki/Category:Gentry_Assembly_Building,_Smolensk)


## Западная часть города и парк

Дома, дороги, трамвайные пути и площадки западнее центра основаны на [данных участников OpenStreetMap](https://www.openstreetmap.org/copyright). Геометрия упрощена для игры. Секции, дворы и оформление зданий частично реконструированы. Для сверки использовались панорамы Яндекса и Google. Материалы панорам не включены.

## Благодарности за прежние версии

- Тело, волосы, свитер, джинсы, обувь: [MakeHuman / MPFB2](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html), CC0.
- Пальто: «Winter Coat», автор punkduck, [MakeHuman community assets](https://static.makehumancommunity.org/assets/assetpacks/dress03.html), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Перекрашено в бежевый, добавлены сумка и очки.
- Движения: [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu/), записи 137_29 и 09_01.
