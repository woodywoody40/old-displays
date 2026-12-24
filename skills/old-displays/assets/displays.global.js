// 由 npm run build 產生，請改原本的 .js。用法：<script src="…" defer></script>，函式在 window.OldDisplays
(() => {
// old-displays：七種老顯示器，一個檔案，不用安裝套件
// <old-display kind="flap | flipdot | led | vfd | nixie | segment | epaper">文字</old-display>
// 用法和每一種的限制：references/displays.md

const GLYPHS = 'https://cdn.jsdelivr.net/gh/woodywoody40/hanzi-dots@7d29c70/glyphs/'
const TAU = Math.PI * 2
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const chars = (s) => [...s]
const isWide = (c) => c.codePointAt(0) > 0x2e7f

// ---------- 16×16 點陣字（GNU Unifont，從 hanzi-dots 逐頁下載，一頁 8 KB） ----------

const pages = new Map(), waiting = new Map()

async function loadGlyphs(text, base = GLYPHS) {
  const need = new Set(chars(text + ' ').map((c) => c.codePointAt(0) >> 8).filter((p) => p <= 0xff && !pages.has(p)))
  await Promise.all([...need].map((p) => {
    if (!waiting.has(p)) waiting.set(p, fetch(new URL(p.toString(16).padStart(2, '0') + '.bin', base))
      .then(async (r) => { if (r.ok) pages.set(p, new Uint8Array(await r.arrayBuffer())) })
      .catch(() => {}).finally(() => waiting.delete(p)))
    return waiting.get(p)
  }))
}

let rasterCtx
/** 沒有網路或字型沒收這個字時，用系統字型畫成 16 點高 */
function rasterGlyph(char) {
  const width = isWide(char) ? 16 : 8
  if (typeof document === 'undefined') return { width, rows: Array(16).fill(0) }
  rasterCtx ??= Object.assign(document.createElement('canvas'), { width: 16, height: 16 }).getContext('2d', { willReadFrequently: true })
  const c = rasterCtx
  c.clearRect(0, 0, 16, 16); c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.font = `${width === 16 ? 16 : 13}px sans-serif`; c.fillText(char, width / 2, 8.5)
  const px = c.getImageData(0, 0, 16, 16).data
  return { width, rows: Array.from({ length: 16 }, (_, y) => { let bits = 0; for (let x = 0; x < width; x++) if (px[(y * 16 + x) * 4 + 3] > 110) bits |= 0x8000 >> x; return bits }) }
}

function glyph(char) {
  const cp = char.codePointAt(0), i = cp & 255, buf = cp <= 0xffff ? pages.get(cp >> 8) : null
  if (!buf || !((buf[i >> 3] >> (i & 7)) & 1)) return char === ' ' ? { width: 8, rows: Array(16).fill(0) } : rasterGlyph(char)
  const wide = (buf[32 + (i >> 3)] >> (i & 7)) & 1, at = 64 + i * 32
  return { width: wide ? 16 : 8, rows: Array.from({ length: 16 }, (_, r) => (buf[at + r * 2] << 8) | buf[at + r * 2 + 1]) }
}

/** 一行字有幾點寬 */
const lineDots = (line) => chars(line).reduce((n, c) => n + (isWide(c) ? 16 : 8), 0)

/** 文字 → 點。回傳 w × h 的 0/1 陣列 */
function bitmap(text, w, h, { align = 'center', dx = 0 } = {}) {
  const on = new Uint8Array(w * h), lines = text.split('\n'), top = Math.max(0, (h - lines.length * 16) >> 1)
  lines.forEach((line, row) => {
    const width = lineDots(line)
    let x = dx + (align === 'left' || width > w ? 0 : align === 'right' ? w - width : (w - width) >> 1)
    for (const c of line) {
      const g = glyph(c)
      if (x + g.width > 0 && x < w) g.rows.forEach((bits, y) => {
        const Y = top + row * 16 + y
        if (Y < h) for (let i = 0; i < g.width; i++) if (bits & (0x8000 >> i) && x + i >= 0 && x + i < w) on[Y * w + x + i] = 1
      })
      x += g.width
    }
  })
  return on
}

/** 放不下時分頁：先照換行，再照寬度切。unit 是一個字佔的寬 */
function paginate(text, cols, rows, unit = (c) => (isWide(c) ? 2 : 1)) {
  const lines = []
  for (const raw of text.split('\n')) {
    let line = '', used = 0
    for (const c of raw) {
      const u = unit(c)
      if (used + u > cols && line) { lines.push(line); line = ''; used = 0; if (c === ' ') continue }
      line += c; used += u
    }
    lines.push(line)
  }
  const out = []
  for (let i = 0; i < lines.length; i += rows) out.push(lines.slice(i, i + rows).join('\n'))
  return out
}

// ---------- 聲音：預設關閉，要使用者按了才開 ----------

let audio, noise
function sound(on = true) {
  if (!on) { audio?.suspend(); return }
  audio ??= new AudioContext()
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate * 0.05, audio.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audio.sampleRate * 0.0035))
  }
  return audio.resume()
}
function click(freq, gain, count = 1) {
  if (audio?.state !== 'running') return
  for (let i = 0; i < Math.min(count, 5); i++) {
    const src = audio.createBufferSource(), band = audio.createBiquadFilter(), vol = audio.createGain()
    src.buffer = noise; src.playbackRate.value = 0.8 + Math.random() * 0.5
    band.type = 'bandpass'; band.frequency.value = freq * (0.8 + Math.random() * 0.4); band.Q.value = 1.2
    vol.gain.value = gain * (0.6 + Math.random() * 0.4)
    src.connect(band).connect(vol).connect(audio.destination)
    src.start(audio.currentTime + Math.random() * 0.016)
  }
}
/** 叫號機的叮咚 */
function chime() {
  if (audio?.state !== 'running') return
  ;[[784, 0], [622, 0.42]].forEach(([f, t]) => {
    const at = audio.currentTime + t, o = audio.createOscillator(), v = audio.createGain()
    o.type = 'sine'; o.frequency.value = f
    v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(0.16, at + 0.01); v.gain.exponentialRampToValueAtTime(0.001, at + 0.9)
    o.connect(v).connect(audio.destination); o.start(at); o.stop(at + 1)
  })
}

// ---------- 共用工具 ----------

const offscreen = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) })
const LAMPS = { amber: ['#ffb02e', '#ffe9b8'], red: ['#ff3b28', '#ffc9ba'], green: ['#4ee56a', '#dcffd9'], white: ['#e8eefc', '#ffffff'] }
const lamp = (name, fallback) => LAMPS[name] ?? (name ? [name, '#ffffff'] : LAMPS[fallback])

/** 發光的點先畫好一張，之後重複貼 */
function glowDot(s, [tint, core], { r, square = false, halo = 1.5, strength = 0.4 }) {
  const size = s * halo * 2, c = offscreen(size, size), x = c.getContext('2d'), m = c.width / 2
  const g = x.createRadialGradient(m, m, r * 0.5, m, m, s * halo)
  g.addColorStop(0, tint); g.addColorStop(1, 'transparent')
  x.globalAlpha = strength; x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1
  const f = x.createRadialGradient(m, m, 0, m, m, r * 1.15)
  f.addColorStop(0, core); f.addColorStop(0.55, tint); f.addColorStop(1, tint)
  x.fillStyle = f; x.beginPath()
  if (square) x.rect(m - r, m - r, r * 2, r * 2); else x.arc(m, m, r, 0, TAU)
  x.fill()
  return c
}

// ---------- 翻牌 ----------
// 一片一個字，只往一個方向翻，中間的字都會經過

const DIGITS = ' 0123456789:.-/', ALNUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/&+!?'
function flapPath(from, to, pool) {
  if (from === to) return []
  for (const reel of [DIGITS, ALNUM]) {
    const a = reel.indexOf(from), b = reel.indexOf(to)
    if (a >= 0 && b >= 0) return Array.from({ length: (b - a + reel.length) % reel.length }, (_, i) => reel[(a + i + 1) % reel.length])
  }
  // 中文牌組沒有固定順序，用這塊板子出現過的字
  const reel = [...pool].filter((c) => c !== to && c !== from), n = Math.min(reel.length, 7 + (to.codePointAt(0) % 9)), at = to.codePointAt(0) % (reel.length || 1)
  return [...Array.from({ length: n }, (_, i) => reel[(at + i) % reel.length]), to]
}

const flap = {
  cols: 12, rows: 1,
  measure: (d) => ({ w: d.cols + (d.cols - 1) * 0.09, h: d.rows * 1.46 + (d.rows - 1) * 0.2 }),
  init(d) { d.cells = Array.from({ length: d.cols * d.rows }, () => ({ now: ' ', next: null, path: [], at: 0, dur: 0 })); d.pool = new Set(chars(' 站時開往')); d.faces = new Map() },
  resize(d) { d.faces = new Map() },
  set(d, text, now) {
    const lines = text.toUpperCase().split('\n')
    chars(lines.join('')).forEach((c) => !ALNUM.includes(c) && d.pool.add(c))
    lines.length = d.rows
    for (let r = 0; r < d.rows; r++) {
      const line = chars(lines[r] ?? ''), pad = d.align === 'right' ? d.cols - line.length : d.align === 'center' ? (d.cols - line.length) >> 1 : 0
      for (let c = 0; c < d.cols; c++) {
        const cell = d.cells[r * d.cols + c], to = line[c - pad] ?? ' '
        if (d.still) { cell.now = to; cell.next = null; cell.path = []; continue }
        const from = cell.next ?? cell.now
        if ((cell.path.at(-1) ?? from) === to) continue
        cell.path = flapPath(from, to, d.pool)
        if (!cell.next) { cell.next = cell.path.shift() ?? null; cell.at = now + c * 14 + r * 40; cell.dur = 58 }
      }
    }
  },
  face(d, ch, w, h) {
    if (d.faces.has(ch)) return d.faces.get(ch)
    const c = offscreen(w, h), x = c.getContext('2d'), wide = isWide(ch)
    const g = x.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#2b2c2e'); g.addColorStop(0.49, '#222325'); g.addColorStop(0.51, '#1c1d1f'); g.addColorStop(1, '#232426')
    x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, w, h, w * 0.07); x.fill()
    x.fillStyle = d.color || '#f4f1e8'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'
    let size = wide ? w * 0.92 : h * 0.74
    x.font = `${wide ? 700 : 600} ${size}px ${d.font}`
    const m = x.measureText(ch), over = m.width / (w * 0.9)
    if (over > 1) { size /= over; x.font = `${wide ? 700 : 600} ${size}px ${d.font}` }
    const b = x.measureText(wide ? '國' : 'H')
    x.fillText(ch, w / 2, h / 2 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2)
    d.faces.set(ch, c)
    return c
  },
  frame(d, now, x) {
    const u = d.u, w = u, h = u * 1.46
    let busy = false, landed = 0
    d.cells.forEach((cell, i) => {
      const X = (i % d.cols) * u * 1.09, Y = Math.floor(i / d.cols) * u * 1.66
      while (cell.next !== null && now - cell.at >= cell.dur) {
        cell.now = cell.next; landed++; cell.at += cell.dur; cell.next = cell.path.shift() ?? null; cell.dur = cell.path.length ? 46 + (i * 7) % 9 : 120
      }
      if (cell.next === null && cell.drawn === cell.now) return
      const a = flap.face(d, cell.now, w, h), half = h / 2
      x.fillStyle = '#0b0b0c'; x.fillRect(X - u * 0.045, Y - u * 0.03, w * 1.09, h * 1.05)
      x.fillStyle = '#2f3032'; x.beginPath(); x.roundRect(X + w * 0.03, Y + h * 0.9, w * 0.94, h * 0.125, w * 0.06); x.fill()
      if (cell.next === null) { x.drawImage(a, X, Y, w, h); cell.drawn = cell.now } else {
        busy = true; cell.drawn = null
        const b = flap.face(d, cell.next, w, h), p = clamp((now - cell.at) / cell.dur), k = Math.cos(p ** 1.35 * Math.PI)
        x.drawImage(b, 0, 0, a.width, a.height / 2, X, Y, w, half)
        x.drawImage(a, 0, a.height / 2, a.width, a.height / 2, X, Y + half, w, half)
        if (k > 0) {
          x.drawImage(a, 0, 0, a.width, a.height / 2, X, Y + half - half * k, w, half * k)
          x.fillStyle = `rgba(0,0,0,${0.5 * (1 - k)})`; x.fillRect(X, Y + half - half * k, w, half * k)
        } else {
          x.drawImage(b, 0, a.height / 2, a.width, a.height / 2, X, Y + half, w, half * -k)
          x.fillStyle = `rgba(255,255,255,${0.12 * (1 + k)})`; x.fillRect(X, Y + half, w, half * -k)
        }
      }
      x.fillStyle = '#060606'; x.fillRect(X, Y + half - Math.max(0.75, h * 0.008), w, Math.max(1.5, h * 0.016))
      x.fillStyle = '#3b3c3e'; x.fillRect(X, Y + half - h * 0.045, w * 0.045, h * 0.09); x.fillRect(X + w * 0.955, Y + half - h * 0.045, w * 0.045, h * 0.09)
    })
    if (landed) click(2300, 0.09, landed)
    return busy
  },
  pages: (d, text) => paginate(text, d.cols, d.rows, () => 1),
}

// ---------- 點陣類共用：磁翻點、LED、螢光管 ----------

const dotGrid = {
  cols: 12, rows: 1,
  measure: (d) => ({ w: d.cols * 8 + 2, h: d.rows * 16 + 2 }),
  init(d) { d.W = d.cols * 8; d.H = d.rows * 16; d.want = new Uint8Array(d.W * d.H); d.seen = new Uint8Array(d.W * d.H).fill(2) },
  resize(d) { d.seen.fill(2) },
}

// ---------- 磁翻點 ----------
// 圓片一面黑、一面螢光黃，磁鐵吸著翻。一欄一欄更新，斷電也會留著

const FLIP_MS = 65, COL_MS = 8
const flipdot = {
  ...dotGrid,
  init(d) { dotGrid.init(d); d.at = new Float64Array(d.W * d.H).fill(-1e9) },
  resize(d) {
    const s = d.u, tint = d.color || '#e4e32f'
    d.discs = Array.from({ length: 9 }, (_, k) => {
      const c = offscreen(s, s), x = c.getContext('2d'), turn = Math.cos((k / 8) * Math.PI), m = c.width / 2
      x.fillStyle = '#0c0c0b'; x.fillRect(0, 0, c.width, c.height)
      x.translate(m, m); x.rotate(-Math.PI / 4)
      x.save(); x.scale(1, Math.max(0.1, Math.abs(turn)))
      x.fillStyle = turn < 0 ? tint : '#1f1f1d'; x.beginPath(); x.arc(0, 0, s * 0.45, 0, TAU); x.fill()
      if (turn > 0) { x.strokeStyle = '#2b2b28'; x.lineWidth = s * 0.04; x.stroke() }
      x.restore()
      x.fillStyle = '#0c0c0b'; x.beginPath(); x.arc(-s * 0.47, 0, s * 0.13, 0, TAU); x.arc(s * 0.47, 0, s * 0.13, 0, TAU); x.fill() // 磁芯穿過的缺角
      return c
    })
    d.seen.fill(255)
  },
  set(d, text, now) { flipdot.put(d, bitmap(text, d.W, d.H, { align: d.align }), now) },
  put(d, next, now) {
    for (let i = 0; i < next.length; i++) if (next[i] !== d.want[i]) { d.want[i] = next[i]; d.at[i] = d.still ? -1e9 : now + (i % d.W) * COL_MS + (i / d.W | 0) * 0.4 }
  },
  frame(d, now, x) {
    let busy = false, moved = 0
    for (let i = 0; i < d.want.length; i++) {
      const p = (now - d.at[i]) / FLIP_MS, k = p >= 1 ? 8 : p <= 0 ? 0 : Math.round(p * 8), face = d.want[i] ? k : 8 - k
      if (p < 1) busy = true
      if (d.seen[i] === face) continue
      if (k === 8 && d.seen[i] !== 255) moved++
      d.seen[i] = face
      x.drawImage(d.discs[face], (1 + i % d.W) * d.u, (1 + (i / d.W | 0)) * d.u, d.u, d.u)
    }
    if (moved) click(3600, 0.05, 1 + (moved >> 2))
    return busy
  },
  pages: (d, text) => paginate(text, d.cols, d.rows),
}

// ---------- LED 看板 ----------
// 放不下就捲動，一次走一整點，不會走半點

const led = {
  ...dotGrid,
  step: 34, halo: 1.7, r: 0.36, square: false, base: 'amber', off: '#221d18', strength: 0.34,
  resize(d) {
    const k = KINDS[d.kind], s = d.u, tones = (d.color || k.base).split(',').map((c) => lamp(c.trim(), k.base))
    d.lit = tones.map((t) => glowDot(s, t, { r: s * k.r, square: k.square, halo: k.halo, strength: k.strength }))
    d.back = offscreen(d.W * s, d.H * s)
    const x = d.back.getContext('2d'); x.fillStyle = k.off
    for (let y = 0; y < d.H; y++) for (let c = 0; c < d.W; c++) { x.beginPath(); if (k.square) x.rect((c + 0.5 - k.r) * s, (y + 0.5 - k.r) * s, k.r * 2 * s, k.r * 2 * s); else x.arc((c + 0.5) * s, (y + 0.5) * s, s * k.r, 0, TAU); x.fill() }
    d.dirty = true
  },
  set(d, text, now) {
    d.custom = null; d.text = text; d.from = now
    d.run = Math.max(...text.split('\n').map(lineDots))
    d.rolls = d.run > d.W && !d.still
    d.shift = null; d.dirty = true
  },
  frame(d, now, x) {
    const k = KINDS[d.kind]
    let dx = 0
    if (d.rolls) {
      const loop = d.run + d.W, hold = 900, t = Math.max(0, now - d.from - hold) / 1000
      dx = -(Math.floor(t * k.step) % loop); if (dx < -d.run) dx += loop
    }
    if (d.custom) { if (d.dirty) { d.dirty = false; led.paint(d, d.custom, x); k.glass?.(d, x) } return false }
    if (dx !== d.shift || d.dirty) {
      d.shift = dx; d.dirty = false
      const on = bitmap(d.text ?? '', d.W, d.H, { align: d.rolls ? 'left' : d.align, dx })
      k.paint(d, on, x, now)
    }
    return d.rolls
  },
  paint(d, on, x) {
    const s = d.u, big = d.lit[0].width, o = s - (big - s) / 2
    x.clearRect(0, 0, d.canvas.width, d.canvas.height); x.drawImage(d.back, s, s)
    x.globalCompositeOperation = 'lighter'
    for (let i = 0; i < on.length; i++) if (on[i]) { const row = i / d.W | 0; x.drawImage(d.lit[(row >> 4) % d.lit.length], (i % d.W) * s + o, row * s + o) }
    x.globalCompositeOperation = 'source-over'
  },
}

// ---------- 真空螢光管 ----------
// 藍綠光，前面有細金屬網和燈絲。一個字一個字亮起來

const vfd = {
  ...led, step: 26, halo: 2.1, r: 0.37, square: true, base: 'vfd', off: 'rgba(150,255,235,.045)', strength: 0.3,
  set(d, text, now) { led.set(d, text, now); d.typed = d.still ? 1e9 : 0 },
  frame(d, now, x) {
    const total = chars(d.text ?? '').length, n = d.still ? total : Math.floor((now - d.from) / 38)
    if (d.typed < total && n !== d.typed) { d.typed = Math.min(n, total); d.dirty = true }
    const rolling = led.frame(d, now, x)
    return rolling || d.typed < total
  },
  paint(d, on, x) {
    if (d.typed < chars(d.text ?? '').length && !d.rolls) {
      const lines = d.text.split('\n'); let left = d.typed
      const masked = lines.map((l) => { const c = chars(l), keep = clamp(left, 0, c.length); left -= c.length; return c.map((ch, i) => (i < keep ? ch : isWide(ch) ? '　' : ' ')).join('') })
      on = bitmap(masked.join('\n'), d.W, d.H, { align: d.align })
    }
    led.paint(d, on, x); vfd.glass(d, x)
  },
  glass(d, x) {
    const w = d.canvas.width, h = d.canvas.height, n = Math.max(3, d.rows * 2 + 1)
    x.fillStyle = d.mesh ??= meshPattern(x, d.dpr); x.fillRect(0, 0, w, h)
    for (let i = 0; i < n; i++) { const y = h * (i + 0.5) / n; x.fillStyle = 'rgba(255,150,96,.16)'; x.fillRect(0, y, w, Math.max(1, d.dpr * 0.6)) }
  },
}
LAMPS.vfd = ['#3fe6cb', '#d8fff6']
function meshPattern(x, dpr) {
  const s = Math.round(5 * dpr), c = offscreen(s, s), g = c.getContext('2d')
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = Math.max(0.6, dpr * 0.5)
  g.beginPath(); g.moveTo(0, 0); g.lineTo(s, s); g.moveTo(s, 0); g.lineTo(0, s); g.stroke()
  return x.createPattern(c, 'repeat')
}

// ---------- 輝光管 ----------
// 十個金屬絲數字前後疊在一起，亮哪個就看到哪個。只有數字

const NIXIE = {
  0: 'M30 6C14 6 8 26 8 50s6 44 22 44 22-20 22-44S46 6 30 6Z', 1: 'M20 20 32 6V94', 2: 'M10 26C10 12 18 6 30 6s20 8 20 22c0 22-40 40-40 66h42',
  3: 'M12 8h36L28 40c14 0 23 10 23 26 0 18-9 28-22 28-11 0-19-7-20-18', 4: 'M38 94V6L8 66h44', 5: 'M46 6H16l-3 38c4-5 10-8 17-8 14 0 22 12 22 28S43 94 29 94c-10 0-18-6-20-16',
  6: 'M44 8C20 14 8 40 8 64c0 20 9 30 22 30s22-11 22-28-9-27-21-27S9 48 8 64', 7: 'M8 6h44C36 34 26 62 24 94', 8: 'M30 6c-11 0-18 8-18 20s7 20 18 20 18-8 18-20S41 6 30 6Zm0 40C17 46 8 56 8 70s9 24 22 24 22-10 22-24-9-24-22-24Z', 9: 'M52 36c0 16-9 25-21 25S9 52 9 34 18 6 30 6s22 10 22 30c0 26-12 50-36 56',
}
const STACK = '1 0 2 9 3 8 4 7 5 6'.split(' ')
const nixieWide = (c) => (c === ':' || c === '.' ? 0.42 : 1)
const nixie = {
  cols: 4, rows: 1, allow: /[0-9:. ]/,
  measure(d) { const t = chars(d.text || '0'.repeat(d.cols)); return { w: t.reduce((n, c) => n + nixieWide(c), 0) + (t.length - 1) * 0.08, h: 1.86 } },
  init(d) { d.was = []; d.on = []; d.paths ??= Object.fromEntries(Object.entries(NIXIE).map(([k, v]) => [k, new Path2D(v)])) },
  resize(d) { d.dirty = true },
  set(d, text, now) {
    const next = chars(text), old = d.on
    if (next.map(nixieWide).join() !== old.map((c) => nixieWide(c.ch)).join()) d.relayout = true
    d.on = next.map((ch, i) => (old[i]?.ch === ch ? old[i] : { ch, was: old[i]?.ch, at: d.still ? -1e9 : now })); d.text = text; d.dirty = true
  },
  frame(d, now, x) {
    if (!d.dirty && !d.on.some((c) => now - c.at < 220)) return false
    d.dirty = false
    const u = d.u, h = u * 1.86
    x.clearRect(0, 0, d.canvas.width, d.canvas.height)
    let X = 0
    for (const c of d.on) {
      const w = nixieWide(c.ch) * u, p = clamp((now - c.at) / 160)
      if (w < u) nixie.bulbs(x, X, w, u, h, c.ch); else nixie.tube(d, x, X, w, h, c, p)
      X += w + u * 0.08
    }
    return d.on.some((c) => now - c.at < 220)
  },
  tube(d, x, X, w, h, c, p) {
    const top = h * 0.07, foot = h * 0.9, r = w * 0.44
    x.save(); x.translate(X, 0)
    const body = new Path2D(); body.roundRect(w * 0.03, top, w * 0.94, foot - top, [r, r, w * 0.1, w * 0.1])
    x.fillStyle = '#2a2421'; x.beginPath(); x.moveTo(w * 0.44, top + 2); x.quadraticCurveTo(w * 0.49, top - h * 0.01, w * 0.5, h * 0.012); x.quadraticCurveTo(w * 0.51, top - h * 0.01, w * 0.56, top + 2); x.fill()
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#2b2320'); g.addColorStop(0.18, '#110c0a'); g.addColorStop(0.82, '#0d0908'); g.addColorStop(1, '#251d1a')
    x.fillStyle = g; x.fill(body)
    x.save(); x.clip(body)
    const lit = d.paths[c.ch], old = d.paths[c.was]
    if (lit) { const a = x.createRadialGradient(w / 2, h * 0.48, 0, w / 2, h * 0.48, w * 0.85); a.addColorStop(0, `rgba(255,98,24,${0.34 * p})`); a.addColorStop(1, 'rgba(255,80,10,0)'); x.fillStyle = a; x.fillRect(0, 0, w, h) }
    const s = (h * 0.56) / 100, put = (depth) => { x.save(); x.translate(w / 2 + (depth - 4.5) * w * 0.006, h * 0.49 + (depth - 4.5) * w * 0.004); x.scale(s, s); x.translate(-30, -50); x.lineCap = x.lineJoin = 'round' }
    STACK.forEach((n, depth) => { put(depth); x.strokeStyle = 'rgba(190,150,125,.13)'; x.lineWidth = 1.5; x.stroke(d.paths[n]); x.restore() })
    const glow = (path, depth, a) => { if (!path || a <= 0) return; put(depth); x.globalCompositeOperation = 'lighter'; for (const [lw, col, al] of [[24, '#ff4a08', 0.07], [15, '#ff5a10', 0.13], [8.5, '#ff7420', 0.34], [4.6, '#ff9a48', 0.9], [2, '#ffe6c4', 1]]) { x.globalAlpha = al * a; x.strokeStyle = col; x.lineWidth = lw; x.stroke(path) } x.restore() }
    glow(old, STACK.indexOf(c.was), 1 - p); glow(lit, STACK.indexOf(c.ch), p)
    x.globalAlpha = 1; x.strokeStyle = 'rgba(0,0,0,.34)'; x.lineWidth = Math.max(0.6, w * 0.006) // 前方的陽極網
    x.beginPath(); for (let i = -h; i < w + h; i += w * 0.075) { x.moveTo(i, 0); x.lineTo(i + h * 0.58, h); x.moveTo(i, h); x.lineTo(i + h * 0.58, 0) } x.stroke()
    const shine = x.createLinearGradient(w * 0.06, 0, w * 0.3, 0); shine.addColorStop(0, 'rgba(255,255,255,0)'); shine.addColorStop(0.45, 'rgba(255,240,230,.2)'); shine.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = shine; x.fillRect(w * 0.06, top + r * 0.6, w * 0.24, foot - top - r)
    x.restore()
    x.strokeStyle = 'rgba(255,225,205,.2)'; x.lineWidth = Math.max(1, w * 0.012); x.stroke(body)
    x.fillStyle = '#332a25'; x.beginPath(); x.roundRect(w * 0.0, foot - h * 0.012, w, h * 0.112, w * 0.05); x.fill()
    x.fillStyle = '#5c4b41'; x.fillRect(w * 0.03, foot, w * 0.94, Math.max(1, h * 0.008))
    x.restore()
  },
  bulbs(x, X, w, u, h, ch) {
    for (const y of ch === ':' ? [0.38, 0.6] : [0.74]) {
      const cx = X + w / 2, cy = h * y, g = x.createRadialGradient(cx, cy, 0, cx, cy, u * 0.2)
      g.addColorStop(0, '#ffe6c4'); g.addColorStop(0.22, '#ff8a36'); g.addColorStop(0.36, 'rgba(255,90,20,.42)'); g.addColorStop(1, 'rgba(255,80,10,0)')
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, u * 0.2, 0, TAU); x.fill()
    }
  },
}

// ---------- 七段 ----------

const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', _: 'd', A: 'abcefg', B: 'cdefg', C: 'adef', D: 'bcdeg', E: 'adefg', F: 'aefg', H: 'bcefg', L: 'def', N: 'ceg', O: 'cdeg', P: 'abefg', R: 'eg', U: 'bcdef', ' ': '' }
const segWide = (c) => (c === ':' || c === '.' ? 0.34 : 1)
const segment = {
  cols: 4, rows: 1, allow: /[0-9A-FHLNOPRU:.\-_ ]/i,
  measure(d) { const t = chars(d.text || '8'.repeat(d.cols)); return { w: t.reduce((n, c) => n + segWide(c), 0) + (t.length - 1) * 0.16 + 0.7, h: 2.24 } },
  init() {},
  resize(d) { d.dirty = true },
  set(d, text) { const t = text.toUpperCase(); if (chars(t).map(segWide).join() !== chars(d.text ?? '').map(segWide).join()) d.relayout = true; d.text = t; d.dirty = true },
  frame(d, now, x) {
    if (!d.dirty) return false
    d.dirty = false
    const u = d.u, [tint, core] = lamp(d.color, 'red'), W = u, H = u * 1.84, t = u * 0.17, pad = u * 0.08, g = u * 0.022
    x.clearRect(0, 0, d.canvas.width, d.canvas.height); x.setTransform(1, 0, -0.12, 1, u * 0.47, u * 0.2)
    const L = pad, R = W - pad, T = pad, B = H - pad, M = H / 2
    const hor = (y) => [[L + g + t / 2, y], [L + g + t, y - t / 2], [R - g - t, y - t / 2], [R - g - t / 2, y], [R - g - t, y + t / 2], [L + g + t, y + t / 2]]
    const ver = (X, a, b) => [[X, a + g], [X + t / 2, a + g + t / 2], [X + t / 2, b - g - t / 2], [X, b - g], [X - t / 2, b - g - t / 2], [X - t / 2, a + g + t / 2]]
    const S = { a: hor(T + t / 2), g: hor(M), d: hor(B - t / 2), f: ver(L + t / 2, T + t / 2, M), b: ver(R - t / 2, T + t / 2, M), e: ver(L + t / 2, M, B - t / 2), c: ver(R - t / 2, M, B - t / 2) }
    const poly = (pts, X) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(X + a, b) : x.moveTo(X + a, b))); x.closePath() }
    const light = (draw) => { x.save(); x.shadowColor = tint; x.shadowBlur = u * 0.2; x.fillStyle = tint; draw(); x.fill(); x.shadowBlur = 0; x.globalAlpha = 0.35; x.fillStyle = core; x.fill(); x.restore() }
    let X = 0
    for (const ch of d.text ?? '') {
      const w = segWide(ch) * u
      if (w < u) for (const y of ch === ':' ? [0.36, 0.64] : [0.93]) light(() => { x.beginPath(); x.arc(X + w / 2, H * y, t * 0.55, 0, TAU) })
      else for (const [name, pts] of Object.entries(S)) { if ((SEG[ch] ?? '').includes(name)) light(() => poly(pts, X)); else { poly(pts, X); x.globalAlpha = 0.07; x.fillStyle = tint; x.fill(); x.globalAlpha = 1 } }
      X += w + u * 0.16
    }
    x.setTransform(1, 0, 0, 1, 0, 0)
    return false
  },
}

// ---------- 電子紙 ----------
// 只有黑白兩色，灰階靠網點。換畫面時整片反白兩次，每秒不超過三次

/** 灰階 → 黑白網點（Atkinson） */
function dither(gray, w, h) {
  const g = Float32Array.from(gray), out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, v = g[i] < 128 ? 0 : 255, e = (g[i] - v) / 8
    out[i] = v ? 0 : 1
    if (x + 1 < w) g[i + 1] += e; if (x + 2 < w) g[i + 2] += e
    if (y + 1 < h) { if (x) g[i + w - 1] += e; g[i + w] += e; if (x + 1 < w) g[i + w + 1] += e }
    if (y + 2 < h) g[i + 2 * w] += e
  }
  return out
}
const INK = [44, 45, 44], PAPER = [220, 221, 214]
const epaper = {
  cols: 16, rows: 4,
  measure: (d) => ({ w: d.cols, h: d.rows * 2 }),
  init(d) { d.W = d.cols * 22; d.H = d.rows * 44; d.ink = new Uint8Array(d.W * d.H); d.old = d.ink; d.at = -1e9; d.grain = Uint8Array.from({ length: d.W * d.H }, () => Math.random() * 5) },
  resize(d) { d.dirty = true },
  async set(d, text, now) {
    const c = offscreen(d.W, d.H), x = c.getContext('2d', { willReadFrequently: true })
    x.fillStyle = '#fff'; x.fillRect(0, 0, d.W, d.H); x.fillStyle = '#000'
    let photo = false
    if (d.draw) photo = d.draw(x, d.W, d.H) === 'photo'
    else if (d.src) {
      const img = new Image(); img.crossOrigin = 'anonymous'; img.src = d.src
      try { await img.decode(); const k = Math.max(d.W / img.width, d.H / img.height); x.drawImage(img, (d.W - img.width * k) / 2, (d.H - img.height * k) / 2, img.width * k, img.height * k); photo = true } catch { text ||= '圖片讀不到' }
    }
    if (!d.draw && !photo) {
      const lines = text.split('\n'), size = (d.H / Math.max(d.rows, lines.length)) * 0.72
      x.textBaseline = 'middle'; x.textAlign = d.align === 'left' ? 'left' : d.align === 'right' ? 'right' : 'center'
      lines.forEach((l, i) => {
        x.font = `700 ${size}px ${d.font}`
        const over = x.measureText(l).width / (d.W * 0.92); if (over > 1) x.font = `700 ${size / over}px ${d.font}`
        x.fillText(l, d.align === 'left' ? d.W * 0.04 : d.align === 'right' ? d.W * 0.96 : d.W / 2, (d.H * (i + 0.5)) / lines.length)
      })
    }
    const px = x.getImageData(0, 0, d.W, d.H).data, gray = new Float32Array(d.W * d.H)
    for (let i = 0; i < gray.length; i++) gray[i] = px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114
    d.old = d.ink; d.ink = photo ? dither(gray, d.W, d.H) : Uint8Array.from(gray, (v) => (v < 140 ? 1 : 0))
    d.at = d.still ? -1e9 : now; d.dirty = true; d.wake()
  },
  frame(d, now, x) {
    const t = now - d.at, stage = t < 380 ? 0 : t < 760 ? 1 : t < 1140 ? 2 : 3
    if (stage === d.stage && !d.dirty) return stage < 3
    d.stage = stage; d.dirty = false
    const img = new ImageData(d.W, d.H)
    for (let i = 0; i < d.ink.length; i++) {
      const v = stage === 0 ? 1 - d.old[i] : stage === 1 ? 1 : stage === 2 ? 1 - d.ink[i] : d.ink[i], ghost = stage === 3 && !v && d.old[i] ? 7 : 0
      const c = v ? INK : PAPER, n = d.grain[i]
      img.data.set([c[0] + n - ghost, c[1] + n - ghost, c[2] + n - ghost, 255], i * 4)
    }
    d.buf ??= offscreen(d.W, d.H); d.buf.width = d.W; d.buf.height = d.H; d.buf.getContext('2d').putImageData(img, 0, 0)
    x.imageSmoothingEnabled = d.canvas.width < d.W * 1.5; x.drawImage(d.buf, 0, 0, d.canvas.width, d.canvas.height)
    return stage < 3
  },
}

const KINDS = { flap, flipdot, led, vfd, nixie, segment, epaper }

/** 這段文字在這種螢幕上放得下嗎、有沒有顯示不了的字 */
function fit(kind, text, cols = KINDS[kind].cols, rows = KINDS[kind].rows) {
  const k = KINDS[kind], lines = text.split('\n')
  const unit = kind === 'flap' || k.allow ? () => 1 : (c) => (isWide(c) ? 2 : 1)
  const need = Math.max(...lines.map((l) => chars(l).reduce((n, c) => n + unit(c), 0)))
  const missing = [...new Set(chars(lines.join('')).filter((c) => (k.allow ? !k.allow.test(c) : c.codePointAt(0) > 0xffff)))]
  const over = need > cols || lines.length > rows
  return { cols: need, rows: lines.length, missing, fits: !over && !missing.length, overflow: !over ? null : kind === 'led' || kind === 'vfd' ? 'scroll' : kind === 'epaper' ? 'shrink' : k.allow ? 'grow' : 'pages' }
}

// ---------- 元件 ----------

const STYLE = `:host{display:block;position:relative;box-sizing:border-box;contain:layout paint}:host([hidden]){display:none}
canvas{display:block;width:100%}
:host([kind=flap]){background:#111213;padding:var(--pad,2.4%);border-radius:var(--case-r,6px)}
:host([kind=flipdot]){background:#0c0c0b;border-radius:var(--case-r,4px)}
:host([kind=led]){background:#0a0908;border-radius:var(--case-r,4px)}
:host([kind=vfd]){background:linear-gradient(#0a1614,#06100e);border-radius:var(--case-r,4px)}
:host([kind=vfd])::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(105deg,transparent 22%,#ffffff0c 22.2%,#ffffff0c 34%,transparent 34.2%)}
:host([kind=segment]){background:#120605;border-radius:var(--case-r,4px)}
:host([kind=epaper]){background:#dcddd6;border-radius:var(--case-r,3px)}
:host([kind=flipdot][paint]) canvas{cursor:crosshair;touch-action:none}`

const Base = typeof HTMLElement === 'undefined' ? class {} : HTMLElement
const live = new Set()
let ticking = false
function tick(now) {
  for (const d of live) if (!d.seenOnScreen || !d.step(now)) live.delete(d)
  ticking = live.size > 0
  if (ticking) requestAnimationFrame(tick)
}

class OldDisplay extends Base {
  static observedAttributes = ['kind', 'value', 'cols', 'rows', 'color', 'align', 'src', 'hold']

  connectedCallback() {
    if (!this.canvas) {
      const root = this.attachShadow({ mode: 'open' })
      root.innerHTML = `<style>${STYLE}</style><canvas aria-hidden="true"></canvas>`
      this.canvas = root.querySelector('canvas'); this.x = this.canvas.getContext('2d')
      this.words = new MutationObserver(() => this.show())
      this.box = new ResizeObserver(() => this.size())
      this.eye = new IntersectionObserver(([e]) => { this.seenOnScreen = e.isIntersecting; if (e.isIntersecting) this.wake() }, { rootMargin: '80px' })
      this.calm = matchMedia('(prefers-reduced-motion: reduce)')
      this.shadowRoot.addEventListener('pointerdown', (e) => this.brush(e)); this.shadowRoot.addEventListener('pointermove', (e) => e.buttons && this.brush(e))
    }
    if (!this.hasAttribute('role')) this.setAttribute('role', 'img')
    this.words.observe(this, { childList: true, characterData: true, subtree: true })
    this.box.observe(this); this.eye.observe(this)
    this.build()
  }
  disconnectedCallback() { this.words.disconnect(); this.box.disconnect(); this.eye.disconnect(); clearInterval(this.turner); live.delete(this) }
  attributeChangedCallback(name, was, is) { if (this.canvas && was !== is) name === 'value' || name === 'src' ? this.show() : this.build() }

  get value() { return this.getAttribute('value') ?? this.textContent.replace(/[ \t]*\n[ \t]*/g, '\n').trim() }
  set value(v) { const same = this.custom && this.getAttribute('value') === String(v); this.setAttribute('value', v); if (same) this.show() } // 自己畫過點之後，設回同一句也要重畫
  /** 電子紙專用：自己畫。fn(ctx, 寬, 高)，回傳 'photo' 就用網點 */
  set draw(fn) { this._draw = fn; if (this.canvas) this.show() }
  get draw() { return this._draw }
  get still() { return this.calm.matches }

  build() {
    this.kind = KINDS[this.getAttribute('kind')] ? this.getAttribute('kind') : 'led'
    const k = this.k = KINDS[this.kind], text = this.value, need = fit(this.kind, text)
    this.cols = +this.getAttribute('cols') || Math.max(need.cols, 1); this.rows = +this.getAttribute('rows') || Math.max(need.rows, 1)
    this.color = this.getAttribute('color') ?? ''; this.align = this.getAttribute('align') ?? (this.kind === 'flap' ? 'left' : 'center')
    this.src = this.getAttribute('src'); this.font = getComputedStyle(this).getPropertyValue('--display-font').trim() || '"Helvetica Neue",Arial,"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'
    this.text = undefined; this.mesh = null
    k.init(this); this.size(true); this.show()
  }
  size(force) {
    const cs = getComputedStyle(this), wide = this.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    if (wide <= 0) return
    const dpr = Math.min(devicePixelRatio || 1, 2), m = this.k.measure(this), key = `${wide}|${dpr}|${m.w}|${m.h}`
    if (key === this.sized && !force) return
    this.sized = key; this.dpr = dpr; this.u = (wide * dpr) / m.w
    this.canvas.width = Math.round(wide * dpr); this.canvas.height = Math.round(this.u * m.h)
    this.cells?.forEach((c) => { c.drawn = null })
    this.k.resize(this); this.relayout = false; this.wake()
  }
  async show() {
    const text = this.value, need = fit(this.kind, text)
    // 沒有指定大小時，文字變了就跟著換大小
    if ((!+this.getAttribute('cols') && Math.max(need.cols, 1) !== this.cols) || (!+this.getAttribute('rows') && Math.max(need.rows, 1) !== this.rows)) return this.build()
    const turn = (this.turn = (this.turn ?? 0) + 1)
    this.src = this.getAttribute('src'); this.setAttribute('aria-label', this.getAttribute('label') ?? text.replace(/\n/g, ' '))
    if (['flipdot', 'led', 'vfd'].includes(this.kind)) await loadGlyphs(text)
    else if (this.kind === 'flap' || this.kind === 'epaper') await document.fonts?.load(`700 40px ${this.font}`, text).catch(() => {})
    if (turn !== this.turn || !this.isConnected) return
    clearInterval(this.turner)
    const pages = this.k.pages?.(this, text) ?? [text]
    let n = 0
    const put = () => { this.k.set(this, pages[n++ % pages.length], performance.now()); if (this.relayout) this.size(true); this.wake() }
    put()
    if (pages.length > 1) this.turner = setInterval(put, (+this.getAttribute('hold') || 4) * 1000)
  }
  /** 自己畫點：磁翻點、LED、螢光管。bits 是 dots.w × dots.h 的 0/1 陣列 */
  get dots() { return { w: this.W, h: this.H } }
  put(bits) {
    clearInterval(this.turner); this.turn++
    if (this.kind === 'flipdot') flipdot.put(this, bits, performance.now()); else { this.custom = bits; this.dirty = true }
    this.wake()
  }
  brush(e) {
    if (this.kind !== 'flipdot' || !this.hasAttribute('paint')) return
    const b = this.canvas.getBoundingClientRect(), m = this.k.measure(this), x = Math.floor(((e.clientX - b.left) / b.width) * m.w) - 1, y = Math.floor(((e.clientY - b.top) / b.height) * m.h) - 1
    if (x < 0 || y < 0 || x >= this.W || y >= this.H) return
    clearInterval(this.turner)
    if (e.type === 'pointerdown') this.ink = this.want[y * this.W + x] ? 0 : 1
    for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = (y + c) * this.W + x + a; if (x + a < this.W && y + c < this.H && this.want[i] !== this.ink) { this.want[i] = this.ink; this.at[i] = this.still ? -1e9 : performance.now() } }
    this.wake()
  }
  wake() { live.add(this); if (!ticking) { ticking = true; requestAnimationFrame(tick) } }
  step(now) { return this.u ? this.k.frame(this, now, this.x) : false }
}

if (typeof customElements !== 'undefined' && !customElements.get('old-display')) customElements.define('old-display', OldDisplay)

window.OldDisplays = { loadGlyphs, glyph, lineDots, bitmap, paginate, sound, chime, flapPath, dither, KINDS, fit, OldDisplay }
})()
