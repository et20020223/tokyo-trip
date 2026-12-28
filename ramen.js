// The Asakusa branch's published food menu. null means no verified price.
const duckItems = [
  [
    "鴨らーめん",
    "鴨肉拉麵",
    1080,
    "初訪推薦。湯底用鴨、蔥和水熬煮，先喝一口原湯再拌蔥。",
  ],
  [
    "上鴨らーめん",
    "上選鴨肉拉麵",
    1480,
    "比基本款多配料，內容請看機台上的「上」。",
  ],
  [
    "特上鴨らーめん",
    "特上鴨肉拉麵",
    1580,
    "想一次吃到鴨肉、餛飩、筍乾和滷蛋，選這碗。",
  ],
  ["鴨コンフィ麺", "油封鴨肉拉麵", 1360, "想多吃鴨肉，找「コンフィ」。"],
  ["鴨汁つけそば", "鴨汁沾麵", 1100, "麵和熱沾汁分開上桌，夾一小口麵沾著吃。"],
  [
    "上鴨汁つけそば",
    "上選鴨汁沾麵",
    1500,
    "附滷蛋、油封鴨肉和筍乾。圖為淺草店菜單實拍。",
  ],
  [
    "特上鴨汁つけそば",
    "特上鴨汁沾麵",
    1600,
    "比「上」多鴨肉餛飩，照片中有四盒配料。",
  ],
  ["親子丼", "滑蛋親子丼", 420, "也叫「飲める親子丼」，蛋液偏流動。"],
  ["鴨肉ワンタン", "鴨肉餛飩", 320, "薄皮包鴨肉餡。"],
  ["鴨コンフィ", "油封鴨肉", 280, "單加鴨肉，不含麵。"],
  ["メンマ", "筍乾", null, "照片右側的調味竹筍，單點供應請先詢問。"],
  ["煮卵", "滷蛋", 150, "也可能標示「味玉」。"],
];
const duckSections = [
  ["湯拉麵", 0, 4],
  ["沾麵", 4, 7],
  ["飯與加料", 7, 12],
];
const duckPhrases = [
  ["請問要先買餐券嗎？", "先に食券を買いますか？"],
  ["我們有兩位。", "二人です。"],
  ["請問今天的三種蔥各是什麼？", "今日のねぎは、それぞれ何ですか？"],
  ["請問可以刷卡嗎？", "カードは使えますか？"],
  ["請問可以給我稀釋沾汁的高湯嗎？", "スープ割りをお願いします。"],
  ["請問可以看過敏原資訊嗎？", "アレルギー表示を見せていただけますか？"],
];
const duckAddress = "らーめん 鴨to葱 浅草店 東京都台東区雷門2-17-9";
const noodleSources = {
  shop: "https://www.kamotonegi.com/shoprisuto/asakusa/",
  holiday: "https://www.kamotonegi.com/news/",
  store: "https://tabelog.com/tokyo/A1311/A131102/13313487/",
  menu: "https://tabelog.com/tokyo/A1311/A131102/13313487/dtlmenu/",
  prices: "https://ramenzubatto.livedoor.blog/archives/28471000.html",
  onion: "https://ikemen3.blog.jp/archives/1082987501.html",
  booking: "https://www.tablecheck.com/kamotonegi-asakusa/reserve/message",
};
const yen = (n) => "¥" + n.toLocaleString("en-US");
const duck = {
  key: "asakusa",
  name: "鴨 to 蔥",
  jp: "らーめん 鴨to葱 浅草店",
  area: "淺草",
  station: "淺草店",
  hours: "24 小時營業",
  walk: "雷門步行約 30 秒",
  day: 1,
  views: duckViews,
  cover: "classic",
  photos: duckPhotos,
};
const shopList = [duck, ...Object.values(ramenShops)];
const shopLink = (shop) => (shop === duck ? "ramen" : "ramen-" + shop.key);
const ramenCredits = { ...duckCredits, ...shopCredits };
let currentShop,
  noodleItems,
  noodleSections,
  noodleTab,
  bowlCounts,
  dishShots,
  shopViews,
  ramenPhotos;
const orderKey = () => "tokyo:ramen-" + currentShop.key;
function selectShop(shop) {
  currentShop = shop;
  shopViews = shop.views;
  ramenPhotos = shop.photos;
  noodleTab = 0;
  if (shop === duck) {
    noodleItems = duckItems;
    noodleSections = duckSections;
    dishShots = duckShots;
  } else {
    noodleItems = [];
    noodleSections = [];
    dishShots = [];
    for (const [group, items] of Object.entries(shop.groups)) {
      const start = noodleItems.length;
      for (const [
        jp,
        zh,
        price,
        note,
        pic,
        screen,
        rect,
        place,
        crop,
        tag,
      ] of items) {
        noodleItems.push([jp, zh, price, note]);
        dishShots.push([pic, screen, rect, place, null, crop, tag]);
      }
      noodleSections.push([group, start, noodleItems.length]);
    }
  }
  bowlCounts = noodleItems.map(() => 0);
  try {
    const values = JSON.parse(sessionStorage.getItem(orderKey()));
    bowlCounts.forEach((_, i) => {
      const n = values?.[i];
      if (Number.isInteger(n) && n > 0 && n <= 99) bowlCounts[i] = n;
    });
  } catch {}
}
function shopPicker() {
  return `<div id="shopPicker" class="shopPicker" role="group" aria-label="選擇拉麵店">${shopList
    .map((shop) => {
      const image = shop.photos[shop.cover][0];
      return `<a href="#${shopLink(shop)}" ${shop === currentShop ? 'aria-current="page"' : ""}><img src="${image}" alt="" referrerpolicy="no-referrer"><span><small>${shop.area}</small>${shop.name}</span></a>`;
    })
    .join("")}</div>`;
}
function visitNotes(shop, q) {
  return `<p class="newYear"><b>${shop.advice[0]}</b>${shop.advice[1]}</p>
 <dl class="shopNotes"><dt>地址與交通</dt><dd lang="ja">${shop.address}</dd><dd>${shop.walk}</dd>
 <dd class="actions">${ext(directions(shop.origin, q, "walking"), "從車站步行")}${ext(directions(hotel, q, "transit"), "從飯店出發")}</dd>
 <dt>營業時間</dt><dd>${shop.hours}（日本時間）</dd>
 <dt>第一次吃怎麼點</dt><dd>${shop.tip}</dd>
 <dt>付款與候位</dt><dd>${shop.pay}</dd></dl>
 <div class="actions shopLinks">${shop.refs
   .slice(0, 2)
   .map(([label, url]) => ext(url, label))
   .join("")}</div>`;
}
function menuRows() {
  const [, start, end] = noodleSections[noodleTab];
  return noodleItems
    .slice(start, end)
    .map(([jp, zh, price, note], j) => {
      const i = j + start,
        n = bowlCounts[i];
      return `<li class="dish" data-selected="${n > 0}">${photoButton(i)}<div class="dishName"><strong lang="ja">${jp}</strong><b>${zh}</b><p>${note}</p></div>
 <div class="dishPrice">${price === null ? "<small>現場價</small>" : yen(price)}
 <div class="servings">${n ? `<button aria-label="減少一份${zh}" data-count="${i}" data-step="-1">−</button><span>${n}</span>` : ""}<button aria-label="加一份${zh}" data-count="${i}" data-step="1" ${n >= 99 ? "disabled" : ""}>＋</button></div></div></li>`;
    })
    .join("");
}
function ticketTotal() {
  const n = bowlCounts.reduce((a, b) => a + b, 0);
  const amount = bowlCounts.reduce(
    (a, b, i) => a + b * (noodleItems[i][2] ?? 0),
    0,
  );
  const unknown = bowlCounts.some((b, i) => b && noodleItems[i][2] === null);
  if (!n)
    return "<span>按「＋」加入點餐小抄</span><small>僅供對照，不會送出訂單</small>";
  return `<div><b>${n} 份 ・ ${amount ? "約 " + yen(amount) : "現場計價"}</b>${unknown && amount ? "<small>另加現場價品項</small>" : ""}</div><button class="inkBtn" data-ticket>出示日文 ${icon("right", 15)}</button>`;
}
function showTicket() {
  const rows = noodleItems
    .map(([jp], i) =>
      bowlCounts[i]
        ? `<li><span>${jp}</span><b>× ${bowlCounts[i]}</b></li>`
        : "",
    )
    .join("");
  guide.innerHTML = `<div class="modalTop"><div><small>點餐小抄・${currentShop.name} ${currentShop.station}</small><h2 id="routeTitle" lang="ja">食券を買いたいです</h2></div><button data-close aria-label="關閉小抄">${icon("x", 24)}</button></div>
 <div class="inside ramenSlip"><p lang="ja">券売機でどのボタンを押せばいいですか？</p>
 <ul lang="ja">${rows}</ul><p>請店員協助找出餐券機上的按鈕。還需要在機台付款、取票。</p>
 <div class="actions"><button class="inkBtn" data-close>繼續選餐</button><button data-clear-menu>清空小抄</button></div></div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function ramenPage(shop) {
  selectShop(shop);
  const original = shop === duck;
  const noodleShop = original ? duckAddress : shop.jp + " " + shop.address;
  const noodlePhrases = original
    ? duckPhrases
    : [
        ...shop.phrases,
        duckPhrases[1],
        ["請問哪個是這道菜的按鈕？", "この料理はどのボタンですか？"],
        duckPhrases[5],
      ];
  const key = shopLink(shop);
  return `<div class="ramenPage" data-shop="${shop.key}">${shopPicker()}
 <section class="ramenCover">
 <div class="ramenIntro">
 <div class="eyebrow">RAMEN　/　${shop.area}</div>
 <h2>${original ? "鴨<span>to</span>蔥" : shop.name} <small>${shop.station}</small></h2>
 <p lang="ja">${shop.jp}</p>
 <div class="ramenFacts"><span>${icon("clock", 17)}${shop.hours}</span><span>${icon("walk", 18)}${shop.walk}</span></div>
 ${shop.reminder ? `<button class="shopReminder" data-section="visit">${shop.reminder}${icon("down", 14)}</button>` : ""}
 <div class="actions">${ext(maps(noodleShop), icon("pin", 17) + "店家地圖", "inkBtn")}<button data-save="${key}" aria-pressed="${saved.has(key)}" class="saveShop">${icon("bookmark", 17)}收藏店家</button></div>
 </div><div class="shopShots">${photoButton("front")}${photoButton("machine")}</div>
 </section>
 <div class="ramenNav">${[
   ["menu", "中日菜單"],
   ["how", "怎麼點餐"],
   ["visit", "到店資訊"],
   ["talk", "日文小抄"],
 ]
   .map(
     ([id, t]) =>
       `<button data-section="${id}">${t}${icon("down", 14)}</button>`,
   )
   .join("")}</div>
 <div class="noodleGrid">
 <div>
 <section class="noodlePanel" id="menu">
 <div class="row"><h3>${icon("bowl", 23)}中日對照菜單</h3><small>點照片放大</small></div>
 <div class="flavors" role="group" aria-label="餐點分類">${noodleSections.map(([label], i) => `<button data-flavor="${i}" aria-pressed="${noodleTab === i}">${label}</button>`).join("")}</div>
 <ul class="dishList">${menuRows()}</ul>
 <div class="ticketSum" aria-live="polite">${ticketTotal()}</div>
 <p class="ramenFine">點圖可放大並查看來源。標示「機台」或「菜單」的照片取自店內實拍。舊照片價格僅供參考，請以現場售價和供應為準。</p>
 </section>
 <section class="noodlePanel" id="how">
 <h3>${icon("list", 21)}餐券機怎麼用</h3>
 <div class="kioskShots">${Object.keys(shopViews).slice(2).map(photoButton).join("")}</div>
 <ol class="kiosk">${
   !original
     ? shop.steps
         .map(([t, body]) => `<li><strong>${t}</strong><p>${body}</p></li>`)
         .join("")
     : `
 <li><strong>先看排隊方向，再買餐券</strong><p>在店門口找「券売機」。有人排隊時先找「最後尾」隊尾，依店員指示上前操作。在首頁下方按「中文」切換語言。</p></li>
 <li><strong>選主餐和加料</strong><p>湯麵找「らーめん」，沾麵找「つけそば」。想加蛋找「煮卵」。標示「売切」代表已售完。</p></li>
 <li><strong>選蔥・今月の葱</strong><p>點鴨拉麵時，若出現 1、2、3 號蔥，對照當月看板選兩種，再按「決定」。每月會換，別只記號碼。</p>
 <dl class="negi"><div><dt lang="ja">丸太白葱</dt><dd>粗切白蔥，烤過帶甜味</dd></div><div><dt lang="ja">白髪ねぎ</dt><dd>細絲白蔥，口感清脆</dd></div><div><dt lang="ja">九条葱</dt><dd>九條蔥，青蔥香氣明顯</dd></div></dl></li>
 <li><strong>付款、取票，再交給店員</strong><p>確認品項、數量與合計金額後付款，取走「食券」及「お釣り」找零。把餐券交給店員，依指示入座。</p></li>
 `
 }</ol></section>
 </div>
 <div>
 <section class="noodlePanel" id="visit"><h3>${icon("pin", 21)}到店資訊</h3>
 ${
   !original
     ? visitNotes(shop, noodleShop)
     : `<p class="newYear"><b>12/31 至 1/2 照常營業</b>淺草店跨年期間維持 24 小時營業。${ext(noodleSources.holiday, "跨年公告")}</p>
 <dl class="shopNotes">
 <dt>地址與交通</dt><dd lang="ja">東京都台東区雷門 2-17-9</dd>
 <dd>銀座線淺草站 1 號出口約 1 分鐘，都營淺草站 A4 出口約 2 分鐘。若從秋葉原搭筑波快線，請先走到雷門。跨年人潮多，依現場動線繞行。</dd>
 <dd class="actions">${ext(directions("浅草寺 雷門", noodleShop, "walking"), "雷門走到店裡")}${ext(directions(hotel, noodleShop, "transit"), "從飯店出發")}</dd>
 <dd class="actions">${guideButton("asakusa")}從淺草橋站前飯店到淺草</dd>
 <dt>付款與預算</dt><dd>基本款加親子丼約 ¥1,500，建議每人備 ¥2,000 現金。官網標示不收信用卡和電子支付，食べログ則列有刷卡和掃碼選項。請看機台標誌，別只帶交通卡。</dd>
 <dt>預約與座位</dt><dd>1～4 人可直接到店排隊。官網提供週一至週五 11:00～22:00、每小時一梯的 5～12 人團體預約。全店禁菸。</dd>
 <dd class="actions">${ext(noodleSources.booking, "團體預約")}<a href="tel:+81358306706">03-5830-6706</a></dd></dl>`
 }
 </section>
 <section class="noodlePanel" id="talk"><h3>${icon("copy", 20)}日文小抄</h3>
 ${noodlePhrases.map(([zh, jp]) => `<div class="shopPhrase"><small>${zh}</small><div><span lang="ja">${jp}</span><button data-copy aria-label="複製日文，${zh}">${icon("copy", 15)}複製</button></div></div>`).join("")}
 </section></div>
 </div>
 <div class="actions sources noodleRefs"><strong>資料來源</strong>
 ${
   !original
     ? shop.refs.map(([label, url]) => ext(url, label)).join("")
     : [
         ["shop", "淺草店官網"],
         ["menu", "店家菜單"],
         ["store", "交通與付款"],
         ["prices", "價目參考"],
         ["onion", "選蔥方式"],
       ]
         .map(([key, label]) => ext(noodleSources[key], label))
         .join("")
 }
 </div>
 <div class="footnav"><a href="#day-${shop.day}">← ${days[shop.day - 1][0]} 行程</a><button data-section="shopPicker">換一家店 ↑</button></div>
 </div>`;
}
document.addEventListener("click", (e) => {
  if (view !== "ramen") return;
  const button = e.target.closest("button");
  if (!button) return;
  const d = button.dataset;
  if (d.photo !== undefined) openRamenPhoto(d.photo, d.kiosk === "1");
  if ("zoom" in d) {
    const zoom = button.getAttribute("aria-pressed") !== "true";
    const box = button.getBoundingClientRect();
    const scroll = button.parentElement;
    const x = e.detail ? e.clientX - box.left : box.width / 2;
    const y = e.detail ? e.clientY - box.top : box.height / 2;
    button.setAttribute("aria-pressed", zoom);
    button.setAttribute("aria-label", zoom ? "縮小照片" : "放大照片");
    scroll.scrollLeft = zoom ? 2 * x - scroll.clientWidth / 2 : 0;
    scroll.scrollTop = zoom ? 2 * y - scroll.clientHeight / 2 : 0;
  }
  if (d.section)
    document.getElementById(d.section).scrollIntoView({ block: "start" });
  if ("ticket" in d) showTicket();
  if (d.flavor !== undefined) {
    noodleTab = Number(d.flavor);
    document
      .querySelectorAll("[data-flavor]")
      .forEach((b) => b.setAttribute("aria-pressed", b === button));
    $(".dishList").innerHTML = menuRows();
  }
  if (d.count !== undefined || "clearMenu" in d) {
    if ("clearMenu" in d) {
      bowlCounts.fill(0);
      dialog.close();
    } else bowlCounts[d.count] += Number(d.step);
    try {
      sessionStorage.setItem(orderKey(), JSON.stringify(bowlCounts));
    } catch {}
    $(".dishList").innerHTML = menuRows();
    $(".ticketSum").innerHTML = ticketTotal();
    if (d.count !== undefined) {
      const key = `[data-count="${d.count}"]`;
      ($(key + `[data-step="${d.step}"]:enabled`) || $(key + ":enabled")).focus(
        { preventScroll: true },
      );
    } else $(".flavors [aria-pressed=true]").focus({ preventScroll: true });
  }
});
