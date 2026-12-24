// site/page.mjs + site/strings.mjs → index.html（中文）和 en.html（英文）
import { readFile, writeFile } from 'node:fs/promises'
import { toGlobal } from './global.mjs'
import { page, terrazzo } from '../site/page.mjs'
import { zh, en } from '../site/strings.mjs'

const out = (name) => new URL(`../${name}`, import.meta.url)
await Promise.all([...[zh, en].map((t) => writeFile(out(t.file), page(t))), writeFile(out('site/terrazzo.svg'), terrazzo()), writeFile(out('skills/old-displays/assets/displays.global.js'), toGlobal(await readFile(out('skills/old-displays/assets/displays.js'), 'utf8'), 'OldDisplays'))])
console.log('index.html, en.html, displays.global.js')
