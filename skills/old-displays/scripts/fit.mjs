#!/usr/bin/env node
// 這段字放得進哪種螢幕：node fit.mjs <kind|all> "文字" [--cols 12] [--rows 2] [--lang zh]
import { KINDS, fit } from '../assets/displays.js'

const args = process.argv.slice(2), take = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1] }
const cols = +take('--cols') || undefined, rows = +take('--rows') || undefined, zh = take('--lang') === 'zh'
const [kind, raw] = args
if (!raw || (kind !== 'all' && !KINDS[kind])) {
  console.error(`usage: node fit.mjs <${Object.keys(KINDS).join('|')}|all> "text" [--cols 12] [--rows 2] [--lang zh]`)
  process.exit(2)
}
const text = raw.replace(/\\n/g, '\n')
const SAY = zh ? { ok: '放得下', scroll: '太長，會捲動', pages: '太長，會分頁輪流', shrink: '太長，字會縮小', grow: '會變寬', no: '顯示不了', need: (c, r) => `需要 ${c} 欄 ${r} 列` }
  : { ok: 'fits', scroll: 'too long, it will scroll', pages: 'too long, it will turn pages', shrink: 'too long, the text will shrink', grow: 'it will grow wider', no: 'cannot show', need: (c, r) => `needs ${c} cols, ${r} rows` }
let bad = false
for (const k of kind === 'all' ? Object.keys(KINDS) : [kind]) {
  const need = fit(k, text), r = fit(k, text, cols ?? need.cols, rows ?? need.rows)
  if (r.missing.length) bad = true
  console.log(`${r.missing.length ? 'x' : r.fits ? ' ' : '!'} ${k.padEnd(8)} ${SAY.need(r.cols, r.rows)}  ${r.missing.length ? `${SAY.no}: ${r.missing.join(' ')}` : r.fits ? SAY.ok : SAY[r.overflow]}`)
}
process.exit(bad && kind !== 'all' ? 1 : 0)
