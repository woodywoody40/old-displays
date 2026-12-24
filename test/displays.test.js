import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { KINDS, bitmap, dither, fit, flapPath, lineDots, paginate } from '../skills/old-displays/assets/displays.js'
import { page } from '../site/page.mjs'
import { toGlobal } from '../scripts/global.mjs'
import { en, setBoard, zh } from '../site/strings.mjs'

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')

test('在 Node 裡載入不會出錯，七種都在', () => assert.deepEqual(Object.keys(KINDS), ['flap', 'flipdot', 'led', 'vfd', 'nixie', 'segment', 'epaper']))
test('翻牌只往前翻，會經過中間的字', () => {
  assert.deepEqual(flapPath('A', 'D', []), ['B', 'C', 'D'])
  assert.equal(flapPath('9', '1', []).at(-1), '1')
  assert.deepEqual(flapPath('5', '5', []), [])
})
test('翻到中文時，中間只用板子上有過的字，最後停在目標', () => {
  const pool = new Set('花蓮台中基隆'), path = flapPath(' ', '隆', pool)
  assert.equal(path.at(-1), '隆'); assert.ok(path.slice(0, -1).every((c) => pool.has(c) && c !== '隆'))
})
test('中文算兩欄', () => { assert.equal(lineDots('307 站'), 48); assert.equal(fit('led', '307 站').cols, 6); assert.equal(fit('flap', '307 站').cols, 5) })
test('放不下時知道會怎樣', () => {
  assert.equal(fit('led', '這一句很長很長', 6, 1).overflow, 'scroll')
  assert.equal(fit('flap', 'ABCDEF', 3, 1).overflow, 'pages')
  assert.deepEqual(fit('nixie', '12:花').missing, ['花'])
  assert.deepEqual(fit('segment', '-08.5').missing, [])
})
test('分頁不會掉字', () => { assert.deepEqual(paginate('下一站海洋廣場', 6, 1), ['下一站', '海洋廣', '場']); assert.deepEqual(paginate('AB\nCD\nEF', 4, 2), ['AB\nCD', 'EF']) })
test('空字串是一片全暗', () => assert.equal(bitmap('', 32, 16).reduce((a, b) => a + b, 0), 0))
test('網點：黑變墨、白留白、灰大約一半', () => {
  const n = (v) => dither(new Float32Array(1024).fill(v), 32, 32).reduce((a, b) => a + b, 0) / 1024
  assert.equal(n(0), 1); assert.equal(n(255), 0); assert.ok(Math.abs(n(128) - 0.5) < 0.12)
})
test('中文和英文的欄位一樣多，頁面是最新產生的', () => {
  const shape = (o) => (Array.isArray(o) ? o.map(shape) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o)
  assert.deepEqual(shape(zh), shape(en))
  for (const t of [zh, en]) assert.equal(read(t.file).replace(/\r/g, ''), page(t))
})
test('板子每一列都放得下', () => { for (const t of [zh, en]) for (const b of [t.board, t.boardS]) for (const row of setBoard(b, t.board.rows)) assert.ok([...row].length <= b.cols, row) })
test('fit 指令：顯示不了就回報', () => {
  const run = (...a) => { try { return [0, execFileSync('node', ['skills/old-displays/scripts/fit.mjs', ...a], { cwd: new URL('..', import.meta.url), encoding: 'utf8' })] } catch (e) { return [e.status, e.stdout] } }
  assert.equal(run('led', '你好')[0], 0); assert.equal(run('nixie', '你好')[0], 1); assert.equal(run('tv', 'x')[0], 2)
})
test('說明裡提到的屬性，元件都有', () => {
  const doc = read('skills/old-displays/references/displays.md'), src = read('skills/old-displays/assets/displays.js')
  for (const [, row] of doc.matchAll(/^\| ((?:`[a-z]+` ?)+)\|/gm)) for (const [, a] of row.matchAll(/`([a-z]+)`/g)) assert.ok(src.includes(`'${a}'`) || a in KINDS, a)
})
test('displays.global.js 是最新的', () => assert.equal(read('skills/old-displays/assets/displays.global.js').replace(/\r/g, ''), toGlobal(read('skills/old-displays/assets/displays.js'), 'OldDisplays'), '請跑 npm run build'))
