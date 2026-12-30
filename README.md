# 東京冬旅

[開啟旅遊手帖](https://et20020223.github.io/tokyo-trip/) · [列車時刻表](https://et20020223.github.io/tokyo-trip/#timetable) · [搭車攻略](https://et20020223.github.io/tokyo-trip/#rail) · [12/31 成田到飯店](https://et20020223.github.io/tokyo-trip/#arrival) · [1/5 飯店到成田](https://et20020223.github.io/tokyo-trip/#departure) · [拉麵攻略](https://et20020223.github.io/tokyo-trip/#ramen) · [航班住宿](https://et20020223.github.io/tokyo-trip/#info)

2026 年 12 月 31 日至 2027 年 1 月 5 日的個人跨年行程。行程與班表為原訂時間，路線運行通報會另外更新。搭車前請查 [京成](https://www.keisei.co.jp/)、[都營淺草線](https://www.kotsu.metro.tokyo.jp/subway/schedule/asakusa_log.html) 與 [JR 東日本](https://timetables.jreast.co.jp/) 的運行狀態。各路段另附相關官方資料。

## 運行提醒與列車實拍

每日行程列出當天可能搭乘的路線，列車時刻表只顯示選定路段。提醒反映查詢當下的運行通報，行程在未來時請於當日再看一次。班表不會自動加上誤點分鐘數。

- 都營淺草線直接讀取[東京都交通局運行資訊／公共交通開放資料中心](https://ckan.odpt.org/dataset/r_train_status-toei)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，擷取異常類型與區間並轉為中文）。其餘路線和都營備援讀取 [Yahoo! 路線情報關東地區](https://transit.yahoo.co.jp/diainfo/area/4)，只保留路線編號、異常類別、區間和更新時間。點路線可查看原文。
- [Rail service updates](https://github.com/et20020223/tokyo-trip/actions/workflows/rail-status.yml) 在旅程期間每 5 分鐘安排一次更新，至日本時間 2027/01/05 結束。GitHub Actions 可能排隊。公開路況放在獨立的 [rail-live 分支](https://github.com/et20020223/tokyo-trip/tree/rail-live)，網頁開啟時每分鐘檢查。區域資料逾 15 分鐘或都營資料過有效期便不採用。資料缺失時可直接點路線查詢。
- 在班次或搭車攻略點照片可放大並查看授權。機場班表依[運用代碼](https://www.tetsudo.com/column/1448/)區分京急 H、京成 K 和都營 T。只能推定原訂車輛所屬公司，無法保證實際車型。請再看車次、車種、目的地與停靠站。
- `rolling-stock.js` 對照 [Wikimedia Commons](https://commons.wikimedia.org/) 原始檔名。照片使用未修改的 960px 縮圖，江之電由 Nagara373 拍攝，其餘由 MaedaAkihiko 拍攝。E259 採 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)，其餘使用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。每張圖片的出處列在放大視窗。
- `node tests/rail-live.cjs` 可驗證路線對應、車型照片、資料過期、來源中斷與恢復。

## 列車時刻表

在每日行程或搭車攻略點「時刻表查詢」。選日期、搭乘路段、出發時間、車種或停靠站，再點開班次查看逐站順序。「全天」列出該路段所有收錄班次。可直接開啟[鎌倉往稻村崎](https://et20020223.github.io/tokyo-trip/#timetable-3-en)或[新宿往豪德寺](https://et20020223.github.io/tokyo-trip/#timetable-5-gotoku)。

- 依 2026/12/31 至 2027/01/05 的行程整理 33 個路段。12/31 至 1/3 採假日時刻，1/4 及 1/5 採平日時刻。收錄範圍限行程內的列車與部分通過目的站的對照班次。機場沿用搭車攻略的選班，含東京、押上轉乘。未收錄跨午夜、部分臨時或需另核對運轉日的列車。
- 資料整理於 2026/12/26。來源包含 [JR 東日本](https://timetables.jreast.co.jp/)、[富士急行](https://www.fujikyu-railway.jp/fujikaiyuu/)、[都營](https://www.kotsu.metro.tokyo.jp/subway/timetable/asakusa/A18SH.html)、[江之電](https://enoden.co.jp/train/station/kamakura/time-table/)及[Yahoo! 路線情報](https://transit.yahoo.co.jp/timetable)等。各段附原班表或鐵路官網。JR 以同一列車的兩站時刻配對，部分站只公布發車時刻，到站時間僅供參考。沒有可靠到站資料的班次只顯示發車時間。
- `departures.js` 依車種、終點與停站順序分組，`-` 標示通過站，`!` 標示換車站。`timetable.js` 管理日期、路段、預設查詢時間與篩選。若調整 `trip.js` 的機場班次順序，需一併調整索引。從專案根目錄執行 `node tests/timetable.cjs` 檢查資料與行程銜接。

## 搭車資料

每段列車標明上車月台、搭乘站數、車程與成人單程紙票估價。站數只算實際停靠站，含下車站。成田 T1 的 JR 及京成本線等月台可能隨班次調整，請看當日發車看板。市區未指定班次的車程為估計值，富士回遊以 [3 號](https://timetables.jreast.co.jp/2701/train/050/054642.html) 為例，尚未訂位。

[12/31 往羽田的停靠表](https://et20020223.github.io/tokyo-trip/#arrival-keisei) 採用[京成年末年始公告](https://www.keisei.co.jp/cms/files/keisei/MASTER/0110/7NnSa6eV.pdf)的土曜、休日班表。僅在京成與都營恢復直通時適用。請核對站名「浅草橋」與車次。

- 停淺草橋的班次有 [08:20](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=940110-981-852K&sf=2692&date=20261231&time=820&dw=1)、[10:15](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=940110-1034-1062K&sf=2692&date=20261231&time=1015&dw=1)、[10:34](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=940110-1042-1000T&sf=2692&date=20261231&time=1034&dw=1)、[10:54](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=940110-1051-1064K&sf=2692&date=20261231&time=1054&dw=1)。
- 通過淺草橋的班次有 [08:39](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=5730110-125-800K&sf=2692&date=20261231&time=839&dw=1)、[09:09](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=5730110-129-902K&sf=2692&date=20261231&time=909&dw=1)、[09:46](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=5730110-133-904K&sf=2692&date=20261231&time=946&dw=1)、[10:25](https://keisei.ekitan.com/naritaacs/timetable/onetraintimetable?tx=5730110-136-1006K&sf=2692&date=20261231&time=1025&dw=1)。

[押上轉乘](https://et20020223.github.io/tokyo-trip/#arrival-oshiage) 收錄上述四班通過淺草橋的 Access 特急。在[押上站](https://www.kotsu.metro.tokyo.jp/subway/timetable/asakusa/A20SH.html)下車，改搭往三崎口的特急到淺草橋。京成及都營兩段都要正常通車才能使用。班表列出實際抵達時間，可能比都營的發車時刻早一分鐘。

## 維護

網站為靜態 HTML、CSS、JavaScript，從 main 根目錄部署至 GitHub Pages。可用 `python3 -m http.server 8000 --bind 127.0.0.1` 啟動本機預覽。

- `trip.js` 管理景點、車站、線色、圖解和出處。步行用虛線，鐵路按路線標誌配色，N’EX 採特急品牌紅。
- `ramen.js`、`ramen.css`、`ramen-photos.js`、`ramen-shops.js` 提供六店的中日菜單、交通、餐券機步驟和日文小抄。照片連回原作者，機台標記按原圖百分比定位。上選鴨汁沾麵使用淺草店菜單實拍。更換照片時請同步核對分店、餐名、來源及框選區域。菜單中的機台或菜單翻拍另標示，部分照片為過往版本。外部圖片載入失敗可開啟圖源。各店數量分別暫存在目前分頁，沒有送單功能。更新時請核對[店家公告](https://www.kamotonegi.com/news/)和[菜單](https://tabelog.com/tokyo/A1311/A131102/13313487/dtlmenu/)，未核實的價格保留 null。
- [鴨 to 蔥](https://et20020223.github.io/tokyo-trip/#ramen)、[入鹿 TOKYO](https://et20020223.github.io/tokyo-trip/#ramen-iruca)、[AFURI](https://et20020223.github.io/tokyo-trip/#ramen-afuri)、[鳳仙花](https://et20020223.github.io/tokyo-trip/#ramen-hosenka)、[金色不如歸](https://et20020223.github.io/tokyo-trip/#ramen-konjiki)、[柴崎亭](https://et20020223.github.io/tokyo-trip/#ramen-shibasaki) 都有獨立網址及收藏。
- `app.js` 管理導航、時間軸、搭車攻略與收藏入口。
- `art.js`、`fuji.svg` 和 `style.css` 提供圖示及版面。封面、行程與交通圖皆為 AI 示意，不能用於核對現場標誌、票價或車次。
- 標題使用 [Yuji Boku](https://github.com/Kinutafontfactory/Yuji) 字型子集，授權見 [OFL.txt](OFL.txt)。

## 口袋名單

[口袋名單](https://et20020223.github.io/tokyo-trip/#pocket)提供公開查詢。從每日行程點入時優先列出該日同區與相鄰街區，從收藏頁直接開啟則在旅行期間使用日本當日。地區選單將街區合併為九個大區，連鎖店另列「多家分店」。切換區域時保留類型和搜尋字詞，卡片、搜尋和行程排序仍使用原街區。重新選擇日期或「行程優先」即可回到行程排序。

- 「只看營業中」使用日本當下時間，每分鐘及回到前景時更新，與行程日期無關。可搭配搜尋、類型、地區及距離排序。只列目前在營業時段內的店家，排除景點及時段待確認的項目。未連接即時接客或售完資料。
- `pocket-hours.js` 保存每間分店的每週時段及特定日期例外，離線也能判斷。星期日是 0，跨日關店以 25:00 等表示，日期例外空字串代表整日休業。資料依卡片所連結的店家、商場公告及 Yahoo! 地圖等公開資訊整理。沒有特別公告的日期採一般週表，假期出發前請再確認。執行 `node tests/pocket-hours.cjs` 檢查資料、午夜與跨年時段。
- `pocket-places.js` 依分店分開建檔，同一家拉麵店的攻略與口袋名單共用收藏 ID。Google Maps 以分店名稱和地區搜尋。連鎖品牌未指定分店、店名有疑義或當日例休時，均不列入附近推薦。
- `pocket.js` 依行程及個人已安排地點的地區排序，預設不啟用定位。點「離我最近」會取得一次定位，依直線距離排列目前篩選結果。若原本為行程優先，會先改查全部地區。定位座標不寫入儲存空間或上傳，關閉或離開頁面後清除距離。早餐菜單和早開店家分別標註，時段以來源連結及跨年公告為準。執行 `node tests/pocket.cjs` 檢查類型、日期、分店和連結。
- `pocket-info.js` 以地點 ID 保存店家參考座標與外站代表圖來源。以實際分店的門面、暖簾和招牌為主，也保留可辨識的特色餐點和商品。點縮圖可在站內看完整照片，再點一次可放大對照。照片僅在線上載入，圖源連結可另開原頁。無固定分店及位置待確認的地點顯示品牌或街區參考圖，排在有距離的地點後面。標為園區、商場的距離採設施參考點，江乃華使用江之島同名店。

## 我的收藏

[想去清單](https://et20020223.github.io/tokyo-trip/#saved)以 Google 帳號區分。所有公開行程和攻略都可直接看。啟用後，按下收藏或儲存新地點才會要求登入。第一次登入可選是否把這台裝置先前的拉麵店書籤匯入該帳號。

- `wishlist.js` 管理地點、照片、篩選及每日安排。每個地點可排入一天，改日期可移動，移出行程仍保留收藏。不改原訂班次。早上、上午、白天、中午、下午、返程、傍晚、晚餐、晚上依序以 08、10、11、12、14、17、17、18、19 點作為排序參考。
- `wish-store.js` 在登入、回到分頁、恢復連線、儲存後與前景每分鐘重新同步。更新和刪除會先比對版本，若其他裝置已存檔可重新同步再編輯。
- 在有網路時開啟網站並確認同步完成，才可在同一裝置和瀏覽器離線查看。`sw.js` 只快取本站靜態檔，更新靜態檔時請調整快取版本。私人地點與已下載的上傳照片存於 IndexedDB。登出清除該帳號的離線副本。離線無法儲存、查即時路況或開外部地圖，外站餐點照片也可能無法顯示。請只在信任的裝置保留登入。
- GitHub Pages 同一網域的不同專案共用瀏覽器儲存空間。請確保同來源網站都受信任。若要隔離，使用獨立網域並同步更新登入網址。

### 收藏地圖和順路推薦

- [全部收藏](https://et20020223.github.io/tokyo-trip/#saved-map)可依狀態篩選。切換日期可對照每天的原訂行程和自己加入的地點，例如 [1 月 3 日原宿・澀谷](https://et20020223.github.io/tokyo-trip/#saved-map-4)。每日行程先列出一公里內最近三筆未去過、未安排的收藏，地圖可切換 500 公尺、1 公里和 2 公里。各站採代表位置，直線距離供初步篩選，步行需另看實際道路、入口和營業時間。
- 新資料把經緯度以 `details.point` 儲存為 [緯度, 經度]。舊收藏可比對旅帖、地點連結或 OpenStreetMap 編號。待定位的地點可自行查詢或移動地圖後儲存，已標記的店家也能修正位置。離線可讀已同步資料及本機距離。舊短連結、底圖、位置搜尋及同步需要網路。
- 底圖與部分地點來自 [© OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)，另參考[日本國土地理院](https://maps.gsi.go.jp/)和行程內的店家資料。[Leaflet](https://leafletjs.com/) 1.9.4 隨站提供[授權](vendor/leaflet/LICENSE.txt)。依[圖磚使用規則](https://operations.osmfoundation.org/policies/tiles/)僅載入目前視窗需要的底圖，服務工作執行緒不預抓地圖。
- 執行 `node tests/trip-map.cjs` 檢查座標、六日行程與推薦篩選。變更 `trip.js` 的行程順序時也需更新 `trip-map.js` 的 `tripStops`。

- 新地點手動填寫。缺少座標時，可在收藏地圖搜尋店名與地址、輸入經緯度或移動圖釘。舊收藏保留原連結、照片及圖源，仍可透過唯讀的短連結解析服務還原位置。

### 啟用 Supabase

1. 在專用 Supabase 專案執行 [SQL 遷移](supabase/migrations/202612270001_tokyo_wishes.sql)。包含[資料列權限](https://supabase.com/docs/guides/database/postgres/row-level-security)及[私有照片儲存桶](https://supabase.com/docs/guides/storage/security/access-control)。使用既有專案前先確認沒有其他允許公開存取的 Storage 政策。
2. 在 Supabase Authentication 的 URL Configuration 設定 Site URL 及 Redirect URLs 為 `https://et20020223.github.io/tokyo-trip/`。在 Google Auth Platform 建立 Web 用戶端，JavaScript 來源用 `https://et20020223.github.io`，重新導向 URI 使用 Supabase Google provider 顯示的 `https://<project-ref>.supabase.co/auth/v1/callback`。把用戶端 ID 和密鑰填在 Supabase 後台，啟用 [Google 登入](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)。若 OAuth 應用程式仍在測試中，須加入實際旅客的測試帳號。
3. 在 `supabase-config.js` 只填專案 URL 與[可公開的 publishable key](https://supabase.com/docs/guides/api/api-keys)。請勿把 Google 用戶端密鑰、service_role 或資料庫密碼放進網站。設定留白時訪客可正常瀏覽，收藏不寫入。前端使用 `@supabase/supabase-js` 2.121.0 的 UMD 檔案與 [MIT 授權](vendor/supabase.LICENSE.txt)，登入採 [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow)。
4. 本機測試資料隔離可安裝 `npm install --no-save --package-lock=false @electric-sql/pglite@0.6.4`，執行 `node tests/wishlist-rls.mjs`。測試在記憶體建立替代的 auth、storage 結構並套用同一份遷移。正式啟用後，請再用兩個瀏覽器檢查 Google 回跳、同步、私人照片及離線重開。
