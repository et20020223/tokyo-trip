# 東京冬旅

[開啟旅遊手帖](https://et20020223.github.io/tokyo-trip/) · [搭車攻略](https://et20020223.github.io/tokyo-trip/#rail) · [12/31 成田到飯店](https://et20020223.github.io/tokyo-trip/#arrival) · [1/5 飯店到成田](https://et20020223.github.io/tokyo-trip/#departure) · [航班住宿](https://et20020223.github.io/tokyo-trip/#info)

2026 年 12 月 31 日至 2027 年 1 月 5 日的個人跨年行程。行程與時刻為規劃資料，不會即時更新。搭車前請查 [京成](https://www.keisei.co.jp/)、[都營淺草線](https://www.kotsu.metro.tokyo.jp/subway/schedule/asakusa_log.html) 與 [JR 東日本](https://timetables.jreast.co.jp/) 的運行狀態。各路段另附相關官方資料。

## 維護

網站為靜態 HTML、CSS、JavaScript，從 main 根目錄部署至 GitHub Pages。可用 `python3 -m http.server 8000 --bind 127.0.0.1` 啟動本機預覽。

- `trip.js` 管理景點、車站、線色、圖解和出處。步行用虛線，鐵路按路線標誌配色，N’EX 採特急品牌紅。
- `app.js` 管理導航、時間軸、搭車攻略與收藏。收藏只存在目前瀏覽器的 localStorage。
- `art.js`、`fuji.svg` 和 `style.css` 提供圖示及版面。封面、行程與交通圖皆為 AI 示意，不能用於核對現場標誌、票價或車次。
- 標題使用 [Yuji Boku](https://github.com/Kinutafontfactory/Yuji) 字型子集，授權見 [OFL.txt](OFL.txt)。
