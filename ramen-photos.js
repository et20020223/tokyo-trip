// Public Asakusa photo embeds. Keep the photographer and original article with each image.
const duckCredits = {
  men: ["麺好い", "https://ikemen3.blog.jp/archives/1082987501.html"],
  jolio: ["ジョリオ", "https://note.com/jolios_life/n/nd689041e4672"],
  tsuke: [
    "つけ麺食べ歩き",
    "https://ameblo.jp/17389422/entry-12954952973.html",
  ],
  fei: ["加小菲愛碎碎唸", "https://feitravel.tw/asakusa-kamo-to-negi-ramen/"],
  frog: ["東蛙池塘", "https://dongwa.tw/kamotonegi-asakusa/"],
};
const duckPhotos = {
  front: [
    "https://stat.ameba.jp/user_images/20260129/11/17389422/dd/49/j/o0899108015745632350.jpg?caw=800",
    "tsuke",
  ],
  machine: [
    "https://live.staticflickr.com/65535/55566526355_104998e78d_b.jpg",
    "fei",
  ],
  language: [
    "https://livedoor.blogimg.jp/ikemen7373/imgs/6/e/6e8a2b1b.jpg",
    "men",
  ],
  soup: ["https://livedoor.blogimg.jp/ikemen7373/imgs/e/6/e67505cc.jpg", "men"],
  dip: ["https://livedoor.blogimg.jp/ikemen7373/imgs/0/1/01c5d7db.jpg", "men"],
  leeks: [
    "https://livedoor.blogimg.jp/ikemen7373/imgs/9/5/9507a32b.jpg",
    "men",
  ],
  board: [
    "https://livedoor.blogimg.jp/ikemen7373/imgs/5/8/5883813c.jpg",
    "men",
  ],
  classic: [
    "https://livedoor.blogimg.jp/ikemen7373/imgs/a/e/ae13b4ea.jpg",
    "men",
  ],
  deluxe: [
    "https://live.staticflickr.com/65535/55566119206_a982fee62e_b.jpg",
    "fei",
  ],
  special: [
    "https://assets.st-note.com/img/1763257193-dUimVe7v0korJghuEzcFOTRN.jpg?width=1200",
    "jolio",
  ],
  confit: [
    "https://dongwa.tw/wp-content/uploads/2026/04/nEO_IMG_DSC03486.jpg",
    "frog",
  ],
  dipping: [
    "https://assets.st-note.com/img/1763258507-bkAQWqjefwuU1LBJYyH9hZ7x.jpg?width=1200",
    "jolio",
  ],
  dipSpecial: [
    "https://stat.ameba.jp/user_images/20260129/11/17389422/cd/87/j/o1080081715745632344.jpg?caw=800",
    "tsuke",
  ],
  rice: [
    "https://assets.st-note.com/img/1763259425-tPReshTpVQuw3dLCMI6Sa2jD.jpg?width=1200",
    "jolio",
  ],
  wonton: [
    "https://assets.st-note.com/img/1763257904-eidMgC5bsUl38XfRzwtIqcLa.jpg?width=1200",
    "jolio",
  ],
  duck: [
    "https://assets.st-note.com/img/1763257412-8qGjTwZDtp51dWzLQc7fhsON.jpg?width=1200",
    "jolio",
  ],
  bamboo: [
    "https://assets.st-note.com/img/1763257274-F6b92L1I3Z7yerokR0DzidqB.jpg?width=1200",
    "jolio",
  ],
  egg: [
    "https://assets.st-note.com/img/1763257994-gwiYMJQmq8tDXzT4fNvV5FkA.jpg?width=1200",
    "jolio",
  ],
};

const duckViews = {
  front: ["淺草店門口", "找深藍底的「鴨 to 葱」招牌，白色餐券機就在入口左側。"],
  machine: ["點餐機", "先看螢幕選餐，付款後記得取餐券和找零。"],
  language: [
    "切換中文",
    "首頁左下方有三個語言鍵，按中間的「中文」。",
    [29, 72, 19, 18],
  ],
  soup: [
    "湯拉麵",
    "上排是「特上」和油封鴨肉，下排是「上」和基本款。加料在最下方。",
  ],
  dip: [
    "沾麵",
    "選「つけそば」後，上排是「特上」，下排左邊是「上」，右邊是基本款。",
  ],
  leeks: ["選兩種蔥", "對照當月看板選蔥，每排選一個號碼，再按「決定」。"],
};
// Indices follow noodleItems. Rectangles use percentages of the full source photo.
const duckShots = [
  ["classic", "soup", [37, 43, 28, 21], "中排右側"],
  ["deluxe", "soup", [6, 41, 30, 20], "中排左側", "右邊的親子丼需另點。"],
  ["special", "soup", [8, 22, 30, 20], "上排左側"],
  ["confit", "soup", [38, 23, 28, 21], "上排右側"],
  ["dipping", "dip", [40, 39, 33, 27], "中排右側"],
  [
    "board",
    "dip",
    [7, 37, 34, 24],
    "中排左側",
    "淺草店菜單左下角是「上」沾麵，附三盒配料。",
    [1, 69, 37, 23],
  ],
  ["dipSpecial", "dip", [8, 17, 66, 22], "最上排"],
  ["rice", "soup", [5, 58, 22, 20], "底排最左側"],
  ["wonton", "soup", [42, 63, 11, 20], "底排右起第二個"],
  ["duck", "soup", [26, 60, 9, 19], "底排左起第二個"],
  [
    "bamboo",
    null,
    null,
    null,
    "最右邊一盒是筍乾。機台照片未見單點按鈕，可問店員「メンマだけ追加できますか？」",
    [64, 30, 34, 41],
  ],
  ["egg", "soup", [34, 61, 9, 20], "底排中間"],
];
function photoButton(id) {
  const key = dishShots[id]?.[0] ?? id;
  const label = shopViews[id]?.[0] ?? noodleItems[id][1];
  const [, , , , , crop, type] = dishShots[id] ?? [];
  const badge =
    type === "機台實拍"
      ? "機台"
      : type === "菜單實拍" || key === "board"
        ? "菜單"
        : "";
  let style = "";
  if (crop && currentShop !== duck) {
    const [x, y, w, h] = crop;
    style = `style="width:${10000 / w}%;height:${10000 / h}%;left:${(-100 * x) / w}%;top:${(-100 * y) / h}%;object-fit:fill"`;
  }
  return `<button type="button" class="foodShot" data-photo="${id}" aria-label="放大查看${label}" aria-haspopup="dialog">
    <span class="foodFrame"><img ${style} src="${ramenPhotos[key][0]}" alt="${label}" loading="lazy" referrerpolicy="no-referrer">
    ${badge ? `<span class="picBadge">${badge}</span>` : ""}<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="M10 7v6M7 10h6M14.5 14.5l5 5"/></svg></span>
    ${shopViews[id] ? `<span>${label}</span>` : ""}</button>`;
}
function openRamenPhoto(id, kiosk = false) {
  const item = noodleItems[id];
  const [foodKey, screen, buttonRect, position, caption, foodRect, type] =
    dishShots[id] ?? [id];
  const [title, hint, rect] = shopViews[id] ?? [];
  const key = kiosk ? screen : foodKey;
  const [src, credit] = ramenPhotos[key];
  const [author, link] = ramenCredits[credit];
  const [x, y, w, h] =
    (kiosk || screen === foodKey ? buttonRect : (rect ?? foodRect)) ?? [];
  const label =
    type ??
    (foodKey === "board" ? "菜單實拍" : id >= 8 ? "配料特寫" : "餐點實拍");
  const fallback = type === "機台實拍" || type === "菜單實拍";
  const tabLabel =
    screen === "old"
      ? "舊機品名"
      : screen === "machine" &&
          currentShop.key === "afuri" &&
          position?.endsWith("分類")
        ? "機台分類"
        : "機台位置";
  const note =
    kiosk && currentShop !== duck
      ? screen === "old"
        ? "這是舊機台，僅供核對日文品名。現場觸控機請選「简体中文」，售價看官網或現場。"
        : `找「${position}」的框選位置，依現場品名及價格確認。`
      : null;
  const text =
    note ??
    (kiosk
      ? `在「${screen === "soup" ? "らーめん" : "つけそば"}」頁${position}，點選「押」。請以現場機台為準。`
      : (hint ?? caption ?? item[3]));
  guide.innerHTML = `<div class="modalTop"><div><small>${item ? item[1] + (item[2] ? " ・ " + yen(item[2]) : "") : currentShop.name + "・" + currentShop.station}</small>
  <h2 id="routeTitle" ${item ? 'lang="ja"' : ""}>${title ?? item[0]}</h2></div><button data-close aria-label="關閉照片">${icon("x", 24)}</button></div>
  <div class="inside photoViewer">
  ${screen && foodKey !== screen ? `<div class="flavors" role="group" aria-label="對照照片">${[label, tabLabel].map((s, i) => `<button data-photo="${id}" data-kiosk="${i}" aria-pressed="${kiosk === !!i}">${s}</button>`).join("")}</div>` : ""}
  <div class="photoScroll"><button class="photoStage" aria-label="放大照片" aria-pressed="false" data-zoom>
    <img src="${src}" alt="${title ?? item[1]}・${kiosk ? "機台位置" : title ? currentShop.station + "實拍" : label}" referrerpolicy="no-referrer">
    ${w ? `<span class="photoMark" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>` : ""}
  </button></div>
  <p>${!kiosk && fallback ? `<b>${label}・</b>` : ""}${text}${!kiosk && foodKey === screen ? ` 這是「${position}」的機台照片，框線標出品項，請以當天機台為準。` : ""}</p><div class="photoCredit"><span>${!screen && item ? label + "・" : ""}點照片縮放</span>${ext(link, "圖源・" + author)}</div></div>`;
  if (!dialog.open) dialog.showModal();
  else
    guide
      .querySelector('.photoViewer [aria-pressed="true"]')
      ?.focus({ preventScroll: true });
  dialog.scrollTop = 0;
}
document.addEventListener(
  "error",
  (e) => {
    const frame = e.target.closest?.(".foodFrame, .photoStage");
    if (e.target.tagName !== "IMG") return;
    if (e.target.closest(".shopPicker")) e.target.hidden = true;
    if (!frame || !frame.isConnected) return;
    if (frame.classList.contains("photoStage")) {
      frame.parentElement.textContent =
        "照片暫時無法載入，請點下方攝影來源查看原文。";
      guide.querySelector(".photoCredit span").textContent = "照片來源";
    } else frame.textContent = "查看來源";
  },
  true,
);
