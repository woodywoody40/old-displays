import { chime, sound } from '../skills/old-displays/assets/displays.js'

const $ = (s) => document.querySelector(s), t = JSON.parse($('#t').textContent), two = (n) => String(n).padStart(2, '0')
const board = $('#board'), led = $('#ledsign'), dots = $('#dots'), deck = $('#deck'), paper = $('#paper'), hall = $('.hall')
const small = matchMedia('(max-width: 640px)')
let said = ''

// ---------- 大板子：手機用窄版 ----------
function hang() {
  const b = small.matches ? t.boardS : t.board, { rows } = b
  board.setAttribute('cols', b.cols); board.setAttribute('rows', rows.length); board.value = said || rows.join('\n')
  board.setAttribute('align', said ? 'center' : 'left')
  const n = rows.length, h = n * 1.46 + (n - 1) * 0.2
  hall.style.setProperty('--first', `${(1.66 / h) * board.offsetHeight}px`)
  led.setAttribute('cols', small.matches ? 12 : 32); dots.setAttribute('cols', small.matches ? 10 : 16)
}
small.addEventListener('change', hang); hang(); new ResizeObserver(hang).observe(document.body)

// ---------- 打一句話，全部一起播 ----------
$('#say').addEventListener('submit', (e) => {
  e.preventDefault()
  said = $('#line').value.trim() || t.sample
  hall.classList.add('said'); $('#reset').hidden = false; stop()
  hang(); led.value = said; dots.value = said; deck.value = said; paper.draw = null; paper.value = said
})
$('#reset').addEventListener('click', () => {
  said = ''; $('#line').value = ''; hall.classList.remove('said'); $('#reset').hidden = true
  hang(); led.value = t.u.led; dots.value = t.u.flipdot; paper.removeAttribute('src'); paper.draw = harbour; idle()
})
$('#sound').addEventListener('click', (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'
  e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? t.soundOff : t.soundOn; sound(on)
})

// ---------- 磁翻點 ----------
const blank = () => new Uint8Array(dots.dots.w * dots.dots.h)
$('#wipe').addEventListener('click', () => dots.put(blank()))
$('#flipall').addEventListener('click', () => dots.put(Uint8Array.from(dots.want, (v) => 1 - v)))

// ---------- LED 換燈色 ----------
document.querySelectorAll('[data-lamp]').forEach((b) => b.addEventListener('click', () => {
  led.setAttribute('color', b.dataset.lamp); document.querySelectorAll('[data-lamp]').forEach((o) => o.setAttribute('aria-pressed', o === b))
}))

// ---------- 叫號機：抽號碼，輪到你會叮咚 ----------
const serving = $('#serving'), ticket = $('#ticket'), three = (n) => String(n % 1000).padStart(3, '0')
let now = 23, last = 26, mine = 0, calling
const waiting = () => { ticket.querySelector('span').textContent = mine > now ? t.u.segment[0].replace('{n}', mine - now) : t.u.segment[1] }
$('#take').addEventListener('click', () => {
  mine = ++last; ticket.classList.remove('out')
  setTimeout(() => { ticket.querySelector('b').textContent = three(mine); waiting(); ticket.classList.add('out') }, ticket.textContent ? 450 : 0)
  calling ??= setInterval(() => {
    now++; serving.value = three(now); serving.setAttribute('label', three(now)); chime(); waiting()
    if (now >= last) { clearInterval(calling); calling = null }
  }, 2600)
})

// ---------- 音響：現場用程式譜的曲子，螢光管跟著頻率跳 ----------
let ctx, bus, fft, playing = null
const idle = () => { if (!playing) { const d = new Date(); deck.value = said || t.u.vfd[2].join('\n').replace('{t}', `${two(d.getHours())}:${two(d.getMinutes())}`) } }
function note(freq, at, len, gain, type) {
  const o = ctx.createOscillator(), v = ctx.createGain()
  o.type = type; o.frequency.value = freq
  v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(gain, at + 0.012); v.gain.exponentialRampToValueAtTime(0.0008, at + len)
  o.connect(v).connect(bus); o.start(at); o.stop(at + len + 0.05)
}
function play() {
  if (!ctx) {
    ctx = new AudioContext(); bus = ctx.createGain(); bus.gain.value = 0.5; fft = ctx.createAnalyser(); fft.fftSize = 2048; fft.smoothingTimeConstant = 0.72
    const echo = ctx.createDelay(1), back = ctx.createGain(); echo.delayTime.value = 0.33; back.gain.value = 0.34
    bus.connect(fft); bus.connect(echo); echo.connect(back).connect(echo); back.connect(fft); fft.connect(ctx.destination)
  }
  ctx.resume()
  const chords = [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], hz = (n) => 261.63 * 2 ** (n / 12), beat = 0.165
  let step = 0, next = ctx.currentTime + 0.06
  const peak = new Float32Array(32), bins = new Uint8Array(fft.frequencyBinCount)
  const compose = () => {
    while (next < ctx.currentTime + 0.35) {
      const c = chords[(step >> 4) % 4], i = step % 16
      if (i % 8 === 0) note(hz(c[0] - 24), next, 1.1, 0.5, 'triangle')
      if ([0, 3, 6, 8, 11, 14].includes(i)) note(hz(c[(i * 3 + (step >> 5)) % 4] + (i % 3 === 0 ? 12 : 0)), next, 0.7, 0.2, 'triangle')
      if (i % 4 === 2) note(hz(c[(i >> 2) % 4] + 24), next, 0.4, 0.05, 'square')
      step++; next += beat
    }
    fft.getByteFrequencyData(bins)
    const { w, h } = deck.dots, bits = new Uint8Array(w * h), n = w >> 2
    for (let b = 0; b < n; b++) {
      const a = Math.floor(3 * 1.155 ** b), z = Math.max(a + 1, Math.floor(3 * 1.155 ** (b + 1))); let m = 0
      for (let k = a; k < z && k < bins.length; k++) m = Math.max(m, bins[k])
      const v = Math.round((m / 255) * (h - 2)); peak[b] = Math.max(v, peak[b] - 0.7)
      for (let y = 0; y < h; y++) if ((y < v && y % 2 === 0) || y === Math.round(peak[b]) + 1 || y === 0) for (let x = 0; x < 3; x++) bits[(h - 1 - y) * w + b * 4 + x] = 1
    }
    deck.put(bits)
  }
  playing = setInterval(compose, 50); compose(); $('#play').setAttribute('aria-pressed', 'true')
}
function stop() { if (!playing) return; clearInterval(playing); playing = null; ctx.suspend(); $('#play').setAttribute('aria-pressed', 'false'); idle() }
$('#play').addEventListener('click', () => (playing ? stop() : play()))

// ---------- 輝光管：你現在的時間 ----------
const clock = $('#clock')
function beat() {
  const d = new Date(); clock.value = `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`
  if (d.getSeconds() === 0) idle()
  setTimeout(beat, 1000 - d.getMilliseconds() + 4)
}
beat(); idle()

// ---------- 電子紙：先畫一張港口，再換成你的照片 ----------
function harbour(x, w, h) {
  const wash = (stops, y0, y1) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g }
  x.fillStyle = wash(['#777', '#ccc', '#fff'], 0, h * 0.62); x.fillRect(0, 0, w, h)
  x.fillStyle = '#fff'; x.beginPath(); x.arc(w * 0.68, h * 0.36, h * 0.13, 0, 7); x.fill()
  const ridge = (base, amp, tone, k) => { x.fillStyle = tone; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 2) x.lineTo(i, h * base - (Math.sin(i / 31 + k) + Math.sin(i / 13 + k * 2) * 0.35 + Math.sin(i / 67 + k * 3)) * h * amp); x.lineTo(w, h); x.fill() }
  ridge(0.52, 0.055, '#b4b4b4', 1.2); ridge(0.58, 0.04, '#7c7c7c', 3.1)
  x.fillStyle = wash(['#eee', '#8c8c8c', '#4a4a4a'], h * 0.62, h); x.fillRect(0, h * 0.62, w, h)
  x.fillStyle = '#fff'; for (let i = 0; i < 12; i++) x.fillRect(w * 0.68 - (5 + i * 2.4) + Math.sin(i * 2.2) * 5, h * (0.65 + i * 0.028), 10 + i * 4.8, 1.4)
  x.fillStyle = '#111'; x.beginPath(); x.moveTo(w * 0.12, h * 0.69); x.lineTo(w * 0.52, h * 0.69); x.lineTo(w * 0.48, h * 0.79); x.lineTo(w * 0.16, h * 0.79); x.fill()
  x.fillRect(w * 0.19, h * 0.6, w * 0.09, h * 0.1); x.fillRect(w * 0.215, h * 0.52, w * 0.028, h * 0.09)
  ;['#fff', '#555', '#bbb', '#333', '#ddd'].forEach((c, i) => { x.fillStyle = c; x.fillRect(w * (0.3 + i * 0.038), h * (i % 2 ? 0.6 : 0.64), w * 0.034, h * (i % 2 ? 0.09 : 0.05)) })
  return 'photo'
}
paper.draw = harbour
let url
const show = (file) => { if (!file?.type.startsWith('image/')) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(file); paper.draw = null; paper.setAttribute('src', url) }
$('#photo').addEventListener('change', (e) => show(e.target.files[0]))
paper.addEventListener('dragover', (e) => e.preventDefault()); paper.addEventListener('drop', (e) => { e.preventDefault(); show(e.dataTransfer.files[0]) })

// ---------- 複製 ----------
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  const was = b.textContent
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = t.copied } catch { getSelection().selectAllChildren(b.previousElementSibling) }
  setTimeout(() => { b.textContent = was }, 1400)
}))
