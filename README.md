<a href="https://woodywoody40.github.io/old-displays/"><img src="assets/cover.jpg" width="100%" alt="車站翻牌板，列出七種老螢幕：七段、輝光管、翻牌、磁翻點、螢光管、LED、電子紙"></a>

# old-displays 老螢幕

給 Claude Code 的 skill。說一句「做一個車站翻牌」，它就把你的文字和資料放進老顯示器裡。中文也能顯示。

**[打開示範頁](https://woodywoody40.github.io/old-displays/)**　[English](README.en.md)

## 安裝

在 Claude Code 裡依序貼上：

```
/plugin marketplace add woodywoody40/old-displays
```

```
/plugin install old-displays@old-displays
```

然後說你要什麼，例如「用 LED 跑馬燈播我的店今天幾點關」。

## 七種螢幕

<img src="assets/machines.jpg" width="100%" alt="磁翻點、七段叫號機、LED 看板、螢光管音響和輝光管時鐘">

| | 適合放 | 放不下時 |
| --- | --- | --- |
| **翻牌** `flap` | 好幾列一起更新，像時刻表 | 分頁輪流 |
| **磁翻點** `flipdot` | 很少變的站名，也能讓人畫畫 | 分頁輪流 |
| **LED** `led` | 會變的長句子 | 捲動 |
| **真空螢光管** `vfd` | 曲名、狀態、頻譜 | 捲動 |
| **輝光管** `nixie` | 近看的時鐘，只有數字 | 變寬 |
| **七段** `segment` | 遠看的一組數字 | 變寬 |
| **電子紙** `epaper` | 照片、價格 | 字縮小 |

動作照真的機器做：翻牌只往前翻，會經過中間每一片；磁翻點一片轉 65 毫秒；電子紙換畫面會先閃兩次。[年代和規則的出處](skills/old-displays/references/evidence.md)

## 一段話做出來的

[<img src="assets/ex-noodle.jpg" width="100%" alt="麵線店網頁：LED 看板寫著營業中、剩幾小時幾分，下面是營業時間表">](https://woodywoody40.github.io/old-displays/examples/noodle.html)

全新的 Claude Code 裝上這個 skill，只收到這段話：

> 幫我做一個小吃店的網頁 index.html，店名「阿海麵線」，每天 11:00 到 20:00，週一公休。我想要門口那種 LED 跑馬燈，讓客人一打開就知道現在有沒有開、還剩多久。資料夾是空的，直接做好就好。

大約兩分鐘做完。之後我只加了最下面的「示範頁」那行和分頁圖示。店家是虛構的。

## 不用 Claude 也能用

一個檔案，沒有相依套件。把 [`displays.global.js`](skills/old-displays/assets/displays.global.js) 放在網頁旁邊，點兩下打開也能用。有打包工具的專案改用 [`displays.js`](skills/old-displays/assets/displays.js)。

```html
<script src="displays.global.js" defer></script>

<old-display kind="flap" cols="14" rows="2">17:04 花蓮 準點
17:30 基隆 晚5分</old-display>

<old-display kind="led" cols="12" color="amber">307 即將進站</old-display>
```

```js
document.querySelector('old-display').value = '17:12 台中 準點'
```

[全部屬性和做法](skills/old-displays/references/displays.md)

## 開發

需要 Node 20 以上。

```sh
npm start       # 打開 http://127.0.0.1:3420
npm run build   # 改過 site/ 之後，重新產生中文和英文頁面
npm test
```

在 Edge 測過電腦、平板和手機的寬度。還沒在 Safari、Firefox 和實體手機上測。

## 授權

MIT。點陣字形來自 GNU Unifont（SIL OFL 1.1），使用時從 [hanzi-dots](https://github.com/woodywoody40/hanzi-dots) 下載；沒有網路時改用系統字型。
