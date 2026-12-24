import { setBoard } from './strings.mjs'

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const SITE = 'https://woodywoody40.github.io/old-displays/'
const COMMANDS = ['/plugin marketplace add woodywoody40/old-displays', '/plugin install old-displays@old-displays']

export const page = (t) => {
  const u = t.units, rows = setBoard(t.board, t.board.rows)
  const plate = (key, more = '') => `<div class="plate"><h2>${esc(u[key][0])}</h2><p>${esc(u[key][1])}</p>${more}</div>`
  return `<!doctype html>
<!-- 這個檔案由 npm run build 產生，請改 site/page.mjs 和 site/strings.mjs -->
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${SITE}assets/cover${t.lang === 'en' ? '-en' : ''}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${t.lang === 'en' ? 'en.html' : ''}">
<link rel="alternate" hreflang="zh-Hant" href="${SITE}"><link rel="alternate" hreflang="en" href="${SITE}en.html">
<link rel="icon" href="assets/icon.svg">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap">
<link rel="stylesheet" href="site/site.css">
<script type="module" src="site/site.js"></script>
</head>
<body>
<header class="hall">
  <h1 class="sr">${esc(t.h1)}</h1>
  <div class="hang" id="top">
    <old-display id="board" kind="flap" cols="${t.board.cols}" rows="${rows.length}">${rows.map(esc).join('\n')}</old-display>
    <nav aria-label="${esc(t.nav)}">${t.board.rows.map(([id]) => `<a href="#${id}" aria-label="${esc(t.names[id])}"></a>`).join('')}</nav>
  </div>
  <form class="desk" id="say">
    <label for="line">${esc(t.ask)}</label>
    <input id="line" name="line" maxlength="60" autocomplete="off" placeholder="${esc(t.sample)}">
    <button class="go">${esc(t.send)}</button>
    <button type="button" id="reset" hidden>${esc(t.reset)}</button>
    <button type="button" id="sound" aria-pressed="false">${esc(t.soundOn)}</button>
    <a href="${t.other[0]}" lang="${t.other[2]}" hreflang="${t.other[2]}">${t.other[1]}</a>
  </form>
</header>

<main class="dado">
  <section class="unit w7" id="flipdot">
    <div class="shell steel"><old-display id="dots" kind="flipdot" cols="16" rows="3" paint>${esc(u.flipdot[2])}</old-display></div>
    ${plate('flipdot', `<div class="keys"><button id="wipe">${esc(t.clear)}</button><button id="flipall">${esc(t.flipAll)}</button></div>`)}
  </section>

  <section class="unit w5" id="segment">
    <div class="shell queue">
      <old-display id="serving" kind="segment" label="023">023</old-display>
      <div class="slot"><div class="ticket" id="ticket" aria-live="polite"><b></b><span></span></div></div>
      <button id="take">${esc(u.segment[2])}</button>
    </div>
    ${plate('segment')}
  </section>

  <section class="unit w12" id="led">
    <div class="shell sign"><old-display id="ledsign" kind="led" cols="32" rows="1">${esc(u.led[2])}</old-display></div>
    ${plate('led', `<div class="keys lamps"><button data-lamp="amber" aria-pressed="true" aria-label="amber"></button><button data-lamp="red" aria-pressed="false" aria-label="red"></button><button data-lamp="green" aria-pressed="false" aria-label="green"></button></div>`)}
  </section>

  <section class="unit w7" id="vfd">
    <div class="shell stereo">
      <old-display id="deck" kind="vfd" cols="16" rows="2">${u.vfd[4].map(esc).join('\n').replace('{t}', '--:--')}</old-display>
      <div class="panel"><button id="play" aria-pressed="false" aria-label="${esc(u.vfd[2])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M8 5v14l11-7z"/><path class="s" d="M7 7h10v10H7z"/></svg></button><i></i><i></i><i></i></div>
    </div>
    ${plate('vfd')}
  </section>

  <section class="unit w5" id="nixie">
    <div class="shell tubes"><old-display id="clock" kind="nixie">00:00:00</old-display></div>
    ${plate('nixie')}
  </section>

  <section class="unit w5" id="epaper">
    <div class="shell tag"><old-display id="paper" kind="epaper" cols="16" rows="5" label="${esc(u.epaper[0])}"></old-display></div>
    ${plate('epaper', `<div class="keys"><label class="file">${esc(u.epaper[2])}<input type="file" accept="image/*" id="photo"></label></div>`)}
  </section>

  <section class="notice w7" id="pick">
    <h2>${esc(t.pickH)}</h2><p>${esc(t.pickP)}</p>
    <table><thead><tr>${t.pick[0].map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${t.pick.slice(1).map(([a, b, c]) => `<tr><td>${esc(a)}</td><th scope="row">${esc(b)}</th><td>${esc(c)}</td></tr>`).join('')}</tbody></table>
  </section>
</main>

<section class="hall setup made" id="made">
  <a href="examples/noodle.html"><img src="assets/ex-noodle.jpg" width="1100" height="700" loading="lazy" alt="${esc(t.madeA)}"></a>
  <div><h2>${esc(t.madeH)}</h2><p>${esc(t.madeP)}</p><blockquote>${esc(t.madeQ)}</blockquote><a class="more" href="examples/noodle.html">${esc(t.madeL)}</a></div>
</section>

<section class="hall setup" id="install">
  <div><h2>${esc(t.installH)}</h2><p>${esc(t.installP)}</p>
    ${COMMANDS.map((c) => `<div class="cmd"><code>${c}</code><button data-copy="${c}">${esc(t.copy)}</button></div>`).join('\n    ')}
  </div>
  <div><h2>${esc(t.tryH)}</h2>
    <ul>${t.tries.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  </div>
</section>

<footer class="floor">
  <p>${esc(t.foot)} <a href="https://github.com/woodywoody40/hanzi-dots">hanzi-dots</a>${t.lang === 'en' ? '' : ' '}${esc(t.footEnd)}</p>
  <p>${t.links.map(([h, s]) => `<a href="${h}">${esc(s)}</a>`).join('')}</p>
</footer>
<script type="application/json" id="t">${JSON.stringify({ board: { cols: t.board.cols, rows }, boardS: { cols: t.boardS.cols, rows: setBoard(t.boardS, t.board.rows) }, u: { segment: u.segment.slice(3), led: u.led[2], flipdot: u.flipdot[2], vfd: u.vfd.slice(2) }, soundOn: t.soundOn, soundOff: t.soundOff, copied: t.copied, sample: t.sample }).replace(/</g, '\\u003c')}</script>
</body>
</html>
`
}

/** 磨石子地板：固定種子，每次產生都一樣 */
export function terrazzo(size = 320, n = 150) {
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), tones = ['#8d9690', '#f4f5f1', '#5f6964', '#b7694f', '#3f6d5a', '#d8c9a4', '#ffffff']
  const chip = () => {
    const cx = rnd() * size, cy = rnd() * size, r = 2.5 + rnd() ** 2.4 * 12, k = 5 + Math.floor(rnd() * 3), a0 = rnd() * 6
    const pts = Array.from({ length: k }, (_, i) => { const a = a0 + (i / k) * Math.PI * 2, q = r * (0.6 + rnd() * 0.5); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.8] }), fill = tones[Math.floor(rnd() * tones.length)]
    return [-size, 0, size].flatMap((dx) => [-size, 0, size].map((dy) => [dx, dy])).filter(([dx, dy]) => cx + dx > -16 && cx + dx < size + 16 && cy + dy > -16 && cy + dy < size + 16)
      .map(([dx, dy]) => `<path fill="${fill}" d="M${pts.map(([x, y]) => `${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`).join('L')}Z"/>`).join('')
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><path fill="#c4cac3" d="M0 0h${size}v${size}H0z"/>${Array.from({ length: n }, chip).join('')}</svg>\n`
}
