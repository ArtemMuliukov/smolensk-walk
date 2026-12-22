# Прогулка по Смоленску · Smolensk Walk

**[Играть онлайн · Play online](https://walk.2-31-92-64.sslip.io/CityWalk/)** — в браузере, без установки / in the browser, nothing to install

[Русский](#ru) · [English](#en)

![Громовая башня Смоленской крепости / Gromovaya Tower of the Smolensk Fortress](docs/gromovaya.jpg)

<a id="ru"></a>
## Русский

<a id="run-ru"></a>
### Быстрый запуск

[Скачайте проект в ZIP](https://github.com/ArtemMuliukov/smolensk-walk/archive/refs/heads/main.zip), распакуйте архив и установите [Node.js 24](https://nodejs.org/). Нужен браузер с WebGL 2.

**В Windows** запустите `Build-Smolensk.cmd`, дождитесь окончания сборки и откройте `Smolensk.cmd`. Игра откроется в браузере. Нажмите **Enter**, чтобы начать прогулку.

**На любой системе** можно выполнить две команды из папки проекта.

```sh
node build.cjs smolensk
node live.cjs
```

Откройте [игру](http://127.0.0.1:18756/smolensk.html) или [карту](http://127.0.0.1:18756/smolensk-map.html). Чтобы остановить сервер, нажмите Ctrl+C. После правок повторите сборку.

### Об игре

**Авторы — Артем Мулюков и Анфиса Филиппова.**

Прогулка по Смоленску от первого лица в браузере. Начните на площади Ленина, загляните в сад Блонье, пройдите через Лопатинский сад или поднимитесь по улице Нахимова. Можно выбрать точку на карте, сменить время суток или включить зимний режим.

Модель города объединяет картографические данные, рельеф и архитектурные детали, воссозданные по фотографиям. Фасады, вывески и планировка дворов местами приблизительны. За оградой видны соседние улицы, но пройти туда нельзя.

### Давайте строить Смоленск вместе

[Правила детализации](docs/CITY-LAYERS.md) · [Карта детализации](docs/district-preview.svg) · [Инструкции для ИИ](AGENTS.md)

В `docs/district-map.html` можно найти свой дом и включить слой «Детали». Цвет показывает, где в игре уже много местных деталей. Добавлять свои можно везде.

Добавьте в игру свой двор, знакомую улицу или целый район. **Можно вайбкодить.** Модели и данные города лежат в [`locations/smolensk`](locations/smolensk), код движения, карты и отрисовки — в [`engine`](engine).

Можно сразу прислать [Pull Request](https://github.com/ArtemMuliukov/smolensk-walk/pulls), даже если вы добавили всего одну лавку. Напишите, где её найти. Скриншот или замеры скорости пригодятся, если они у вас есть.

В [Issues](https://github.com/ArtemMuliukov/smolensk-walk/issues) можно обсудить планы с другими смолянами или сообщить об ошибке.

### Управление

| Действие | Клавиши |
| --- | --- |
| Начать прогулку / открыть меню | Enter / Esc |
| Идти / бежать / прыгать | WASD / Shift / Пробел |
| Осмотреться | Мышь, Q и E или стрелки влево и вправо |
| Открыть карту | M |
| Перенестись / поставить отметку | Щелчок / Shift + щелчок по карте |
| День и вечер / зима и лето | T / J |
| Метки / качество графики / частота кадров | H / G / F |

### Условия использования

Оригинальный код и авторские материалы можно использовать, изменять и распространять **некоммерчески с указанием авторов**. Для коммерческого использования нужно отдельное разрешение правообладателей. Сохраните сведения об авторах, ссылку на проект и условия лицензии. Укажите внесённые изменения.

Пример подписи — «Прогулка по Смоленску» © 2026 Артем Мулюков и Анфиса Филиппова, [исходный проект](https://github.com/ArtemMuliukov/smolensk-walk).

[Лицензия](LICENSE.md) · [Сторонние материалы и источники](SOURCES.md). У Three.js, картографических данных и сторонних ресурсов собственные условия.

---

<a id="en"></a>
## English

<a id="run-en"></a>
### Quick start

[Download the project ZIP](https://github.com/ArtemMuliukov/smolensk-walk/archive/refs/heads/main.zip), unzip it and install [Node.js 24](https://nodejs.org/). You’ll need a browser with WebGL 2.

**On Windows**, run `Build-Smolensk.cmd`, wait for the build to finish, then run `Smolensk.cmd`. The game opens in your browser. Press **Enter** to start walking.

**On any platform**, you can run these two commands from the project folder.

```sh
node build.cjs smolensk
node live.cjs
```

Open the [game](http://127.0.0.1:18756/smolensk.html) or the [map](http://127.0.0.1:18756/smolensk-map.html). Press Ctrl+C to stop the server. Rebuild after editing the source files. The game interface is in Russian.

### About the game

**Created by Artem Muliukov and Anfisa Filippova.**

Explore Smolensk on foot in a first-person 3D browser experience. Start on Lenin Square, visit Blonye Garden, walk through Lopatinsky Garden or climb Nakhimova Street. Pick a location on the map, switch to evening light or explore the city in winter.

The city combines map data, terrain and architecture reconstructed from photographs. Some facades, signs and courtyards are approximate. Streets beyond the fence are visible scenery outside the playable area.

### Help build Smolensk with us

[Detail guide](docs/CITY-LAYERS.md#english) · [Detail map](docs/district-preview.svg) · [AI agent instructions](AGENTS.md)

Open `docs/district-map.html` to find your home and toggle the detail overlay. Colours show how widely local details are spread. Contributions are welcome anywhere.

Add your courtyard, a street you know or a whole neighbourhood. **Vibe coding is welcome.** City models and data live in [`locations/smolensk`](locations/smolensk). Movement, map and rendering code live in [`engine`](engine).

Send a [pull request](https://github.com/ArtemMuliukov/smolensk-walk/pulls) right away, even if you only added one bench. Tell us where to look. Screenshots or performance numbers are welcome if you have them.

Use [Issues](https://github.com/ArtemMuliukov/smolensk-walk/issues) to coordinate with other contributors or report a bug.

### Controls

| Action | Input |
| --- | --- |
| Start / menu | Enter / Esc |
| Move / sprint / jump | WASD / Shift / Space |
| Look around | Mouse, Q and E or left and right arrow keys |
| Map | M |
| Travel / place a marker | Click / Shift + click on the map |
| Day and evening / winter and summer | T / J |
| Labels / graphics quality / frame rate | H / G / F |

### Usage

You may use, modify and share the original code and artwork **for noncommercial purposes with credit to the authors**. Commercial use requires separate permission from the rights holders. Keep the credits, project link and license terms, and identify any changes you make.

Suggested credit — Smolensk Walk © 2026 Artem Muliukov and Anfisa Filippova, [original project](https://github.com/ArtemMuliukov/smolensk-walk).

[License](LICENSE.md) · [Third-party notices and sources](SOURCES.md). Three.js, map data and third-party assets retain their own licenses.
