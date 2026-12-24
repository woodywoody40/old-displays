# `<old-display>` reference

Contents: [attributes](#attributes) · [kinds](#kinds) · [methods](#methods) · [recipes](#recipes) · [styling](#styling)

## Attributes

| Attribute | Applies to | Meaning |
| --- | --- | --- |
| `kind` | all | `flap` `flipdot` `led` `vfd` `nixie` `segment` `epaper` |
| `value` | all | The text. Without it, the element's own text is used. A line break starts a new row |
| `cols` `rows` | flap, flipdot, led, vfd, epaper | Size in characters. Leave out to fit the text. On dot displays a Latin letter is 1 column (8 dots) and a Chinese character is 2 |
| `color` | flap, flipdot, led, vfd, segment | `amber` `red` `green` `white` for led and segment, or any CSS colour. For led and vfd, separate row colours with commas: `amber,green` |
| `align` | flap, flipdot, led, vfd, epaper | `left` `center` `right`. Flap starts at `left`, the others at `center` |
| `hold` | flap, flipdot | Seconds per page when the text is longer than the board. Default 4 |
| `src` | epaper | A picture, shown in black and white dots. Must allow cross-origin reading |
| `paint` | flipdot | Lets the reader draw with a mouse or finger |
| `label` | all | Text for screen readers when the display text alone is not clear |

## Kinds

| Kind | If the text does not fit | Cannot show | Movement |
| --- | --- | --- | --- |
| `flap` | turns pages | lower case (shown as capitals) | Steps forward through every flap in between, about 20 a second. For Chinese it passes through characters already used on this board |
| `flipdot` | turns pages | — | Column by column, 65 ms per disc |
| `led` | scrolls | — | 34 whole dots a second |
| `vfd` | scrolls | — | Characters light up one at a time |
| `nixie` | grows wider | anything but `0-9 : .` | The old digit fades while the new one lights |
| `segment` | grows wider | most letters. `0-9 A-F H L N O P R U - _ : .` work | Instant |
| `epaper` | shrinks the text | grey and colour | Two flashes over about 1.1 seconds, which stays under the limit of three a second |

## Methods

```js
import { sound, chime, fit, loadGlyphs, bitmap } from './displays.js'
// with displays.global.js: const { sound, chime, fit } = window.OldDisplays

el.value = '17:05 台北'          // change the text
el.dots                           // { w, h } in dots: flipdot, led, vfd
el.put(bits)                      // your own dots: Uint8Array of w × h, 0 or 1
el.draw = (ctx, w, h) => 'photo'  // epaper only: draw it yourself. Return 'photo' for grey as dots
sound(true)                       // from a click. sound(false) turns it off
chime()                           // two-tone call for queue numbers
fit('led', '307 即將進站', 12)     // { cols, rows, missing, fits, overflow }
```

After `put()`, setting `value` brings the text back.

## Recipes

**Departure board.** Pad each field so the columns line up; one flap is one character.

```js
const cell = (s, w) => [...s].concat(Array(w).fill(' ')).slice(0, w).join('')
board.value = trains.map((t) => cell(t.time, 6) + cell(t.to, 5) + cell(t.status, 4)).join('\n')
```

**Clock.** Line the timer up with the second, so it does not drift.

```js
const tick = () => {
  clock.value = new Date().toTimeString().slice(0, 8)
  setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
}
```

**Queue number.** The display is for the eyes and the live region is for screen readers.

```html
<old-display id="now" kind="segment">023</old-display>
<p aria-live="polite" id="say"></p>
```

**Fewer columns on phones.**

```js
const phone = matchMedia('(max-width: 640px)')
const size = () => sign.setAttribute('cols', phone.matches ? 12 : 32)
phone.addEventListener('change', size); size()
```

**Level bars on a VFD.** Fill a `Uint8Array` from an `AnalyserNode` and call `el.put(bits)` every 50 ms. Row 0 is the top.

## Styling

The element is `display: block`, fills its container's width and sets its own height. Set the width on a wrapper. CSS variables: `--display-font` (flap and epaper), `--case-r` (corner radius), `--pad` (flap frame).
