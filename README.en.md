<a href="https://woodywoody40.github.io/old-displays/en.html"><img src="assets/cover-en.jpg" width="100%" alt="A station flap board listing seven old displays: 7-segment, Nixie tube, split-flap, flip-dot, VFD, LED and e-paper"></a>

# old-displays

A Claude Code skill. Say "make a station flap board" and it puts your text and data on old display hardware. Chinese, Japanese and Korean work too.

**[Open the demo](https://woodywoody40.github.io/old-displays/en.html)**　[中文](README.md)

## Install

Paste these into Claude Code, one after the other:

```
/plugin marketplace add woodywoody40/old-displays
```

```
/plugin install old-displays@old-displays
```

Then ask for what you need: "Show when my shop closes on a scrolling LED sign."

## Seven displays

<img src="assets/machines-en.jpg" width="100%" alt="A flip-dot sign, a 7-segment queue machine, an LED sign, a stereo with a VFD and a Nixie clock">

| | Good for | If the text does not fit |
| --- | --- | --- |
| **Split-flap** `flap` | Rows that change together, like departures | Turns pages |
| **Flip-dot** `flipdot` | Names that rarely change, or drawing | Turns pages |
| **LED** `led` | Long sentences that change | Scrolls |
| **Vacuum fluorescent** `vfd` | Song titles, status, level bars | Scrolls |
| **Nixie tube** `nixie` | A clock seen up close, digits only | Grows wider |
| **7-segment** `segment` | One number seen from far away | Grows wider |
| **E-paper** `epaper` | Photos and prices | Shrinks the text |

They move like the real machines. A flap board only turns forward and passes every flap on the way. A flip-dot disc takes 65 ms to turn. E-paper flashes twice when the picture changes. [Sources for the years and rules](skills/old-displays/references/evidence.md)

## Made from one request

[<img src="assets/ex-noodle.jpg" width="100%" alt="A noodle shop page: the LED sign says it is open and how long is left, above a table of opening hours">](https://woodywoody40.github.io/old-displays/examples/noodle.html)

A fresh Claude Code session with this skill got one message, in Chinese:

> Make a page, index.html, for a small eatery called A-Hai Noodles. Open 11:00 to 20:00 every day, closed on Mondays. I want an LED sign like the ones by the door, so customers see at once whether we are open and how long is left. The folder is empty. Just build it.

It took about two minutes. The sign reads “Open, 2 h 28 min left”. Only the “sample page” note at the bottom and the tab icon were added afterwards. The shop is made up.

## Without Claude

One file, no dependencies. Put [`displays.global.js`](skills/old-displays/assets/displays.global.js) next to your page. It works even when you open the page by double-clicking. In a project with a bundler, import [`displays.js`](skills/old-displays/assets/displays.js) instead.

```html
<script src="displays.global.js" defer></script>

<old-display kind="flap" cols="20" rows="2">17:04 HUALIEN ON TIME
17:30 KEELUNG LATE</old-display>

<old-display kind="led" cols="16" color="amber">Next stop: Harbour</old-display>
```

```js
document.querySelector('old-display').value = '17:12 TAICHUNG'
```

[All attributes and recipes](skills/old-displays/references/displays.md)

## Development

Needs Node 20 or newer.

```sh
npm start       # opens on http://127.0.0.1:3420
npm run build   # rebuilds the Chinese and English pages after editing site/
npm test
```

Tested in Edge at desktop, tablet and phone widths. Not yet tested in Safari, Firefox or on a real phone.

## Licence

MIT. Dot characters are GNU Unifont (SIL OFL 1.1), downloaded from [hanzi-dots](https://github.com/woodywoody40/hanzi-dots) when needed. Offline, the system font is used instead.
