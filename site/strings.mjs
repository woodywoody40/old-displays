// 示範頁的中文和英文。版面只有一份，在 page.mjs
export const zh = {
  lang: 'zh-Hant', file: 'index.html', other: ['en.html', 'English', 'en'],
  title: '老螢幕：給 Claude Code 的顯示器 skill', desc: '說一句話，Claude 就把文字和資料放進車站翻牌、公車 LED、輝光管這些老顯示器裡。中文也能顯示。',
  h1: '老螢幕，給 Claude Code 的 skill',
  // 每列：年代、名稱、用在哪、能顯示什麼。widths 是每欄佔幾片
  board: { cols: 24, widths: [6, 4, 10, 4], head: '老螢幕 給CLAUDE CODE的SKILL', rows: [['segment', '1910', '七段', '叫號機 計算機', '只有數字'], ['nixie', '1955', '輝光管', '儀器 時鐘', '只有數字'], ['top', '1956', '翻牌', '車站 機場', '中文可以'], ['flipdot', '1961', '磁翻點', '股市 公車', '中文可以'], ['vfd', '1967', '螢光管', '音響 錄影機', '中文可以'], ['led', '1968', 'LED', '站牌 路口', '中文可以'], ['epaper', '1970S', '電子紙', '書 價格牌', '中文照片']] },
  boardS: { cols: 10, widths: [6, 4], head: '老螢幕 SKILL' },
  names: { segment: '七段', nixie: '輝光管', top: '翻牌', flipdot: '磁翻點', vfd: '真空螢光管', led: 'LED', epaper: '電子紙' },
  ask: '打一句話，每台機器都會播', sample: '開往春天的地下鐵', send: '播出去', reset: '還原', soundOn: '開聲音', soundOff: '關聲音',
  nav: '這塊板子列出七種螢幕，點一列就過去',
  units: {
    flipdot: ['磁翻點', '圓片一面黑、一面黃，磁鐵吸著翻。停電也會留著原來的字。', '可以畫畫'],
    segment: ['七段', '七根燈管排成所有數字。遠遠就看得到，所以叫號機都用它。', '抽號碼', '前面還有 {n} 位', '請到櫃檯'],
    led: ['LED 看板', '字太長就捲過去。三種燈色，超過五萬個字都有。', '下一站，你的網頁。打字試試看，中文、English、にほんご、한글都能跑。'],
    vfd: ['真空螢光管', '老音響上的藍綠光，前面有一層細金屬網。', '放音樂', '停', ['按下播放', '現在 {t}']],
    nixie: ['輝光管', '十個金屬絲數字前後疊著，哪個通電哪個亮。只能顯示數字。'],
    epaper: ['電子紙', '只有黑和白，灰色靠網點。你的照片只在這個瀏覽器裡處理，不會上傳。', '換成你的照片'],
  },
  clear: '擦掉', flipAll: '全部翻面',
  pickH: '挑哪一種', pickP: 'skill 會照你要放的內容選螢幕，不是看哪個比較帥。',
  pick: [['內容', '用這個', '原因'], ['好幾列一起更新，像時刻表', '翻牌', '翻動時會讓人抬頭，停下來很好讀'], ['會變的長句子', 'LED', '放得下就停住，放不下就捲'], ['很少變的站名、店名', '磁翻點', '沒有光，白天也清楚'], ['曲名、狀態、小段文字', '真空螢光管', '字小也清楚，適合放在深色介面'], ['只有一組數字', '七段或輝光管', '遠看用七段，近看用輝光管'], ['照片、價格、長時間不變的內容', '電子紙', '像印刷品，換一次就停很久']],
  madeH: '一段話做出來的', madeP: '全新的 Claude Code 裝上這個 skill，只收到這段話，大約兩分鐘做完。店家是虛構的。', madeQ: '幫我做一個小吃店的網頁 index.html，店名「阿海麵線」，每天 11:00 到 20:00，週一公休。我想要門口那種 LED 跑馬燈，讓客人一打開就知道現在有沒有開、還剩多久。資料夾是空的，直接做好就好。', madeA: '麵線店網頁：LED 看板寫著營業中和剩下的時間', madeL: '打開這一頁',
  installH: '裝起來', installP: '在 Claude Code 依序貼上這兩行。', copy: '複製', copied: '好了',
  tryH: '然後說', tries: ['做一個車站翻牌，顯示今天的會議', '用 LED 跑馬燈播我的店今天幾點關', '幫診所做叫號畫面，按空白鍵叫下一號'],
  foot: '螢幕都是用 Canvas 畫的，沒有圖檔。點陣字來自 GNU Unifont，由', footEnd: '提供。', links: [['https://github.com/woodywoody40/old-displays', 'GitHub'], ['https://github.com/woodywoody40/old-displays/blob/main/skills/old-displays/references/evidence.md', '年代和規則的出處'], ['https://xn--hrrs16bo6z.com/', '吳東謙']],
}
export const en = {
  lang: 'en', file: 'en.html', other: ['index.html', '中文', 'zh-Hant'],
  title: 'Old displays: a skill for Claude Code', desc: 'Ask for it, and Claude puts your text and data on a station flap board, a bus LED sign or a row of Nixie tubes. Chinese works too.',
  h1: 'Old displays, a skill for Claude Code',
  board: { cols: 32, widths: [6, 11, 9, 6], head: 'OLD DISPLAYS FOR CLAUDE CODE', rows: [['segment', '1910', '7-SEGMENT', 'QUEUES', 'DIGITS'], ['nixie', '1955', 'NIXIE TUBE', 'CLOCKS', 'DIGITS'], ['top', '1956', 'SPLIT-FLAP', 'STATIONS', 'TEXT'], ['flipdot', '1961', 'FLIP-DOT', 'BUSES', 'TEXT'], ['vfd', '1967', 'VFD', 'STEREOS', 'TEXT'], ['led', '1968', 'LED', 'SIGNS', 'TEXT'], ['epaper', '1970S', 'E-PAPER', 'PRICES', 'PHOTOS']] },
  boardS: { cols: 16, widths: [6, 10], head: 'OLD DISPLAYS' },
  names: { segment: '7-segment', nixie: 'Nixie tube', top: 'Split-flap', flipdot: 'Flip-dot', vfd: 'Vacuum fluorescent display', led: 'LED', epaper: 'E-paper' },
  ask: 'Type a line and every machine shows it', sample: 'Mind the gap', send: 'Send', reset: 'Reset', soundOn: 'Sound on', soundOff: 'Sound off',
  nav: 'The board lists seven kinds of display. Select a row to go there',
  units: {
    flipdot: ['Flip-dot', 'Discs, black on one side and yellow on the other, turned by magnets. The text stays when the power goes.', 'DRAW ON ME'],
    segment: ['7-segment', 'Seven bars make every digit. You can read it from across a room, so queue machines use it.', 'Take a number', '{n} ahead of you', 'Please go to the desk'],
    led: ['LED sign', 'Text that is too long scrolls past. Three lamp colours, and over 50,000 characters.', 'Next stop: your web page. Type something. English, 中文, にほんご and 한글 all run.'],
    vfd: ['Vacuum fluorescent', 'The blue-green glow of old stereos, behind a fine metal mesh.', 'Play music', 'Stop', ['PRESS PLAY', 'TIME {t}']],
    nixie: ['Nixie tube', 'Ten wire digits stacked front to back. The one with power glows. Digits only.'],
    epaper: ['E-paper', 'Black and white only, so grey is made of dots. Your photo stays in this browser and is not uploaded.', 'Use your photo'],
  },
  clear: 'Clear', flipAll: 'Flip all',
  pickH: 'Which one to use', pickP: 'The skill picks a display by what you need to show, not by which looks coolest.',
  pick: [['What you show', 'Use', 'Why'], ['Several rows that change together, like departures', 'Split-flap', 'The movement makes people look up, then it holds still to be read'], ['Long sentences that change', 'LED', 'Stays put if it fits, scrolls if it does not'], ['Names that rarely change', 'Flip-dot', 'It gives no light, so it is clear in daylight'], ['Song titles, status, short text', 'Vacuum fluorescent', 'Clear at small sizes, at home in a dark interface'], ['A single number', '7-segment or Nixie', '7-segment from far away, Nixie up close'], ['Photos, prices, things that stay for hours', 'E-paper', 'Looks printed, and changes rarely']],
  madeH: 'Made from one request', madeP: 'A fresh Claude Code session with this skill got this message in Chinese and finished in about two minutes. The shop is made up.', madeQ: 'Make a page, index.html, for a small eatery called A-Hai Noodles. Open 11:00 to 20:00 every day, closed on Mondays. I want an LED sign like the ones by the door, so customers see at once whether we are open and how long is left. The folder is empty. Just build it.', madeA: 'A noodle shop page. The LED sign says it is open and how long is left', madeL: 'Open the page (in Chinese)',
  installH: 'Install', installP: 'Paste these two lines into Claude Code, one after the other.', copy: 'Copy', copied: 'Done',
  tryH: 'Then ask', tries: ['Make a station flap board with my meetings today', 'Show when my shop closes on a scrolling LED sign', 'Build a queue screen for a clinic. Space calls the next number'],
  foot: 'Every display is drawn on canvas, with no image files. Dot characters are GNU Unifont, served by', footEnd: '.', links: [['https://github.com/woodywoody40/old-displays', 'GitHub'], ['https://github.com/woodywoody40/old-displays/blob/main/skills/old-displays/references/evidence.md', 'Sources for the years and rules'], ['https://xn--hrrs16bo6z.com/', 'Woody Wu']],
}

/** 欄位 → 一列一列的字，用空白對齊 */
export const setBoard = ({ widths, head }, rows) => [head, ...rows.map(([, ...cells]) => widths.map((w, i) => [...cells[i]].concat(Array(w).fill(' ')).slice(0, w).join('')).join('').trimEnd())]
