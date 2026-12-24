---
name: old-displays
description: Put text, numbers or data on realistic old display hardware in a web page - split-flap station boards, flip-dot signs, scrolling LED signs, vacuum fluorescent displays, Nixie tubes, 7-segment digits and e-paper. Ships one dependency-free web component that also draws Chinese, Japanese and Korean. Use this whenever the user wants a departure board, flap or Solari board, LED ticker or marquee, retro clock, countdown, scoreboard, queue-number screen, bus-stop sign, e-ink price tag or any "old screen", "retro display" or "station sign" look, even if they do not name the hardware. Also for「翻牌」「翻頁時鐘」「跑馬燈」「LED 字幕」「輝光管」「七段顯示器」「螢光管」「電子紙」「叫號機」「站牌」「老螢幕」, or /old-displays. Not for chart libraries, for controlling physical display hardware, or for plain dot-matrix SVG images in a README.
---

# Old displays

One component, `<old-display>`, draws seven kinds of real display on canvas. Your job is to pick the right kind for the content, give it real data, and build a believable object around it.

Answer the user in their own language, and write the display text in the language of the product.

## Steps

1. **Decide what the screen has to say.** Write the exact text for each state: normal, changed, empty. Displays are small, so cut words until each line is something you would read out loud.

2. **Pick the display by content.** The reason matters more than the look, because each machine is only good at one job.

   | Content | Kind | Why |
   | --- | --- | --- |
   | Several rows that change together | `flap` | Movement makes people look up, then it holds still to be read |
   | A long sentence that changes | `led` | Stays put if it fits, scrolls if it does not |
   | A name that rarely changes, or something to draw on | `flipdot` | Reflects light instead of giving it |
   | Song title, status, short text, level bars | `vfd` | Clear at small sizes on dark interfaces |
   | One number to read from far away | `segment` | Seven bars, high contrast |
   | A clock or number seen up close | `nixie` | Depth and warmth, digits only |
   | Photos, prices, things that stay for hours | `epaper` | Looks printed |

   Use one or two kinds on a page. A wall of every kind is a demo, not a design.

3. **Check that the text fits** before writing markup. This prints the columns and rows needed, and any character the display cannot show:

   ```sh
   node <this skill's folder>/scripts/fit.mjs flap "17:04 花蓮 準點" --cols 14
   ```

4. **Copy the kit.** Put `assets/displays.global.js` next to the page and start from `assets/starter.html`, or add the script to an existing page. It needs no build step and also works when the user opens the file by double-clicking it. In a project with a bundler or a dev server, import `assets/displays.js` instead; browsers block module files on `file://`. Copy the file as it is rather than pasting parts of it into the page, so that it can be updated later.

   ```html
   <script src="displays.global.js" defer></script>
   <old-display kind="led" cols="12" color="amber">307 即將進站</old-display>
   ```

   All attributes, methods and per-kind limits: `references/displays.md`. Read it before using `epaper` photos, `put()` for custom dots, or sound.

5. **Connect real data.** Set `el.value = '…'` when the data changes; the component animates only what changed. Never invent live data. If the user has no source yet, use sample data and say so on the page.

6. **Build the object around it.** The component draws the display, and you draw what holds it: a steel frame, a stereo front, a ticket machine, a price tag. Take the colours from where that machine really hung. Keep the housing plain so the display stays the brightest thing.

7. **Look at it** at 390 px and 1440 px wide if you have a browser tool. Give phones fewer `cols` instead of shrinking the dots: below about 3 px per dot, Chinese is unreadable. If you cannot open a browser, tell the user it has not been viewed.

## Rules, and the reasons for them

- **Respect the hardware.** Nixie tubes have digits only, and 7-segment adds just a few letters. A flap board is upper case, one character per flap. E-paper is black and white. People notice when a machine does something it could not do.
- **Update at the speed of the machine.** Do not change a flap board more than once every few seconds, or e-paper more than once a minute. Use `nixie`, `segment` or `vfd` for seconds.
- **Sound stays off until the user presses something.** Browsers block it anyway, and clicking boards are loud. Call `sound(true)` from a button.
- **Keep a text version.** The component sets `role="img"` and an `aria-label` from its text. For a queue number or an alert, also put the text in an `aria-live` element.
- **Reduced motion is handled.** With that setting on, displays jump to the final state and long LED text is not scrolled, so do not hide the only copy of a message in a scrolling sign.
- **No real company marks.** Do not copy a railway's logo, a ticket or an official sign closely enough to be mistaken for one.

## Chinese, Japanese and Korean

Dot displays use 16×16 GNU Unifont glyphs, downloaded page by page from jsDelivr (about 8 KB each). One Chinese character takes two columns. Offline, the component falls back to the system font, which is rougher. On `flap`, one Chinese character takes one flap.
