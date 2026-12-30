const $ = (s) => document.querySelector(s);
const main = $("main"),
  dialog = $("dialog"),
  guide = $("#guide");
const num = (n) => String(n + 1).padStart(2, "0");
const tabs = [
  ["day", "calendar", "每日行程"],
  ["rail", "train", "搭車攻略"],
  ["ramen", "bowl", "拉麵攻略"],
  ["info", "bed", "航班住宿"],
  ["saved", "bookmark", "我的收藏"],
];
let current = 0,
  view = "day",
  activeRoute,
  timer;
let saved = wishlist.keys();
const ext = (href, label, cls = "") =>
  `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${label}${icon("up", 15)}</a>`;
const official = (k) => ext(sources[k][1], sources[k][0]);
const maps = (q) =>
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const mapLink = (q, l = "地圖") => ext(maps(q), icon("pin", 16) + l);
function pic(i) {
  const cols = i >= 16 ? 4 : 3,
    n = i >= 16 ? i - 16 : i;
  return `<div aria-hidden="true" class="pic"><span style="background-image:url(${cols === 4 ? "places" : "trains"}.jpg);background-size:${100 * cols}% 100%;width:100%;height:${100 * cols}%;background-position:${((n % cols) * 100) / (cols - 1)}% 0;top:-${Math.floor(n / cols) * 100}%"></span></div>`;
}
function notify(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => $("#toast").classList.remove("show"), 2000);
}
const guideButton = (key) =>
  `<button class="go" data-route="${key}">${icon("train", 17)}${airportTrains[key] ? "班次與攻略" : "搭車攻略"}${icon("right", 14)}</button>`;
function item(d, j) {
  const [time, title, desc, img, q, key, source, other] = days[d][4][j];
  return `<li class="event"><div class="when">${time.replace(/～(.+)$/, '<span class="until">～$1</span>')}</div><article>${pic(img)}
 <div class="place"><h3>${title}</h3><p>${desc}</p>${key ? railLive.event(key) : ""}
 <div class="actions">${key ? guideButton(key) : ""}${key === "asakusa" ? `<a class="go" href="#ramen">${icon("bowl", 17)}鴨to蔥菜單</a>` : ""}${q ? mapLink(q, other ? "淺草寺" : key === "asakusa" ? "雷門" : "地圖") : ""}${other ? mapLink(other, "花屋敷") : ""}${source === "beams" ? mapLink("浅草寺 本堂", "淺草寺") + official("beamsShop") : ""}${source ? official(source) : ""}</div></div></article></li>`;
}
function flights(back = false) {
  const codes = back
    ? ["NRT", "成田 T2", "TPE", "桃園"]
    : ["TPE", "桃園", "NRT", "成田 T1"];
  return `<div class="ticket"><div class="row"><strong>${back ? "星宇航空　JX803" : "樂桃航空　MM622"}</strong><small>${back ? "01/05（二）" : "12/31（四）"}</small></div>
 <div class="flight"><div><b>${codes[0]}</b>${codes[1]}</div><span>${icon("plane", 25)}</span><div><b>${codes[2]}</b>${codes[3]}</div></div>
 <div class="ticketFoot">${icon("clock", 16)}${back ? "15:40 起飛　·　18:45 抵台" : "06:50 抵達成田機場"}</div></div>`;
}
const stayCopies = {
  address: ["複製日文地址", lodging.addressJP],
  name: ["複製日文飯店名稱", lodging.japanese],
  full: [
    "複製完整住宿資訊",
    [
      lodging.japanese,
      "〒" + lodging.postal,
      lodging.addressJP,
      "TEL " + lodging.phone,
    ].join("\n"),
  ],
};
function stay() {
  return `<section class="side stay"><h3>${icon("bed", 22)}住宿資訊</h3>
 <div class="stayinfo">${pic(17)}<div><strong>${lodging.name}</strong><p>12/31 入住 · 1/5 退房</p></div></div>
 <div class="stay-contact" lang="ja">
 <strong>${lodging.japanese}</strong>
 <p class="stay-address"><span>〒${lodging.postal}</span> <span>${lodging.addressJP}</span></p>
 <p>TEL　<a href="tel:${lodging.phone}">${lodging.phone}</a></p>
 </div>
 <div class="stay-copy" role="group" aria-label="複製住宿資料">${Object.entries(
   stayCopies,
 )
   .map(
     ([key, [label]]) =>
       `<button type="button" data-copy="${key}">${icon("copy", 16)}${label}</button>`,
   )
   .join("")}</div>
 <label class="stay-manual" hidden>請長按下方文字複製<textarea lang="ja" rows="4" readonly></textarea></label>
 <p>${lodging.subway}・${lodging.walk}<br>${lodging.jr}・${lodging.walk}</p>
 <div class="actions">${mapLink(hotel, "飯店地圖")}${official("apa")}</div></section>`;
}
function routeList(keys) {
  return keys
    .map(
      (key) =>
        `<button class="routeLink" data-route="${key}">${icon("train", 19)}<span>${routes[key][0]}</span>${icon("right", 17)}</button>`,
    )
    .join("");
}
function sidebar() {
  const back = current >= 3;
  return `<aside><section class="side"><h3>${icon("plane", 21)}航班資訊<a href="#info">查看全部 ${icon("right", 14)}</a></h3>${flights(back)}</section>
 ${stay()}<section class="side"><h3>${icon("train", 21)}機場交通</h3>${routeList(["arrival", "departure"])}<p class="note">出發前請確認京成與淺草線是否恢復直通。${official("keisei")}</p></section></aside>`;
}
function itinerary() {
  const [, , , heading, items, keys] = days[current];
  const timeline = wishlist.timeline(current, items);
  const stops = timeline
    .map((entry) => entry.location)
    .filter((q) => q !== "桃園國際機場")
    .filter(Boolean)
    .filter((x, i, arr) => x !== arr[i - 1]);
  if (current > 0 && current < 5) stops.unshift(hotel);
  const url =
    "https://www.google.com/maps/dir/" +
    stops.map(encodeURIComponent).join("/") +
    "/";
  return `<div class="columns"><section><div class="dayheading"><span>DAY ${num(current)}</span><h2>${heading}</h2>${ext(url, icon("map", 17) + "當日地圖", "mapBtn")}</div>
 ${railLive.day(current)}
 ${timetableLink(current)}
 <a class="ttLink pocket-link" href="#pocket-${current + 1}">${icon("bowl")}<b>口袋名單</b><span>找附近吃喝、景點</span>${icon("right", 16)}</a>
 ${wishlist.nearby(current)}
 <ol>${timeline.map((entry) => entry.html).join("")}</ol>
 <div class="footnav">${current ? '<a href="#day-' + current + '">← 前一天</a>' : ""}${current < 5 ? '<a href="#day-' + (current + 2) + '">下一天　' + days[current + 1][2] + " →</a>" : ""}</div></section>${sidebar()}</div>`;
}
function transport() {
  return `<div class="columns"><section><div class="dayheading"><h2>搭車攻略</h2></div><p class="intro">選擇路段，查看圖解步驟、行車方向和轉乘站。虛線表示步行。</p>
 ${timetableLink(current, "", true)}
 ${days.map(([date, , title, , , keys], i) => `<section class="group"><h3><small>${date}</small>${title}</h3>${routeList(keys)}</section>`).join("")}</section>
 <aside><section class="side"><h3>${icon("info")}出發前確認</h3><p>京成與都營淺草線直通若未恢復，往返機場請改用 JR 備案。跨年期間請再次查詢假日時刻。</p><div class="actions">${official("keisei")}${official("toei")}</div></section>
 <section class="side"><h3>${icon("train")}路線顏色</h3>${Object.entries(rail)
   .filter(([key]) => key !== "W")
   .map(
     ([k, [label, color]]) =>
       `<div class="legend"><i style="background:${color}"></i>${label}</div>`,
   )
   .join(
     "",
   )}<p>特急 N’EX 用列車代表紅色。路線與車種請一併核對。</p>${official("jr")}</section></aside></div>`;
}
function travelInfo() {
  return `<div class="dayheading"><h2>航班與住宿</h2></div><div class="infoGrid">${[
    false,
    true,
  ]
    .map(
      (
        b,
      ) => `<section class="side"><h3>${icon("plane")}${b ? "回程・日本 → 台灣" : "去程・台灣 → 日本"}</h3>${flights(b)}
 <p>${b ? "1/3 15:40 起可手機報到。建議 1/5 最晚 12:40 到成田第二航廈 3 樓。若有托運行李，請至星宇櫃檯辦理。" : "領完行李到 B1。可搭 JR 快速直達馬喰町，或搭 N’EX 到東京站轉車。"}</p>
 <div class="actions">${guideButton(b ? "departure" : "arrival")}${official(b ? "jx" : "peach")}</div></section>`,
    )
    .join("")}${stay()}</div>`;
}
function render() {
  if ($("#wishDialog").open) $("#wishDialog").close();
  if ($("#trainZoom").open) $("#trainZoom").close();
  if (dialog.open) dialog.close();
  const hash = location.hash.slice(1);
  wishlist.route(hash);
  const timetable = /^timetable(?:-|$)/.test(hash);
  const keiseiLink = hash === "arrival-keisei";
  const oshiageLink = hash === "arrival-oshiage";
  const airportLink =
    oshiageLink || keiseiLink || ["arrival", "departure"].includes(hash);
  const ramen = shopList.find((shop) => shopLink(shop) === hash);
  view = ramen
    ? "ramen"
    : airportLink || timetable
      ? "rail"
      : wishlist.onMap() || wishlist.onPocket()
        ? "saved"
        : ["saved", "rail", "info"].includes(hash)
          ? hash
          : "day";
  if (view === "day")
    current = /^day-[1-6]$/.test(hash) ? +hash.slice(-1) - 1 : 0;
  document.body.dataset.view = view;
  $("nav").innerHTML = tabs
    .map(
      ([key, ic, txt]) =>
        `<a href="#${key === "day" ? "day-" + (current + 1) : key}" ${view === key ? 'aria-current="page"' : ""}>${icon(ic)}${txt}</a>`,
    )
    .join("");
  $("#days").innerHTML = days
    .map(
      ([date, week, title], i) =>
        `<a href="#day-${i + 1}" ${current === i ? 'aria-current="date"' : ""}>${sketch(i)}<span><small>${date} <em>${week}</em></small><b>${title}</b></span></a>`,
    )
    .join("");
  main.innerHTML = {
    day: itinerary,
    rail: timetable ? () => timetablePage(hash) : transport,
    ramen: () => ramenPage(ramen),
    info: travelInfo,
    saved: wishlist.page,
  }[view]();
  wishlist.mount();
  if (timetable) initTimetable();
  railLive.refresh();
  if (view === "saved") railLive.render();
  document.title = timetable
    ? "列車時刻表｜東京冬旅"
    : wishlist.onPocket()
      ? "口袋名單｜東京冬旅"
      : ramen
        ? ramen.name + "・" + ramen.area + "｜東京冬旅"
        : (view === "day"
            ? days[current][0] + " " + days[current][2]
            : tabs.find((t) => t[0] === view)[2]) + "｜東京冬旅";
  if (oshiageLink)
    openGuide("arrival", airportTrains.arrival.indexOf(oshiageOption));
  else if (keiseiLink) openGuide("arrival", 1);
  else if (airportLink) openGuide(hash);
}
function rideFacts({ platform, count, duration, fare }) {
  const price =
    typeof fare === "number" ? "¥" + fare.toLocaleString("en-US") : fare;
  return `<dl class="rideFacts">
   <div><dt>上車月台</dt><dd>${platform} 號</dd></div>
   <div><dt>搭乘站數</dt><dd>${count} 站</dd></div>
   <div><dt>車程</dt><dd>${duration}</dd></div>
   <div><dt>成人票價</dt><dd>${price}</dd></div>
   </dl>`;
}
function ride(line, dir, info) {
  const codes = [].concat(line);
  const colors = codes.map((k) => rail[k][1]);
  const stripe =
    colors.length === 1
      ? colors[0]
      : "linear-gradient(to bottom," +
        colors
          .map(
            (color, i) =>
              color +
              " " +
              (i * 100) / colors.length +
              "% " +
              ((i + 1) * 100) / colors.length +
              "%",
          )
          .join(",") +
        ")";
  return `<div class="leg ${line === "W" ? "dashed" : ""}" style="--stripe:${stripe}">${icon(line === "W" ? "walk" : "train", 21)}<span>${codes.map((k) => rail[k][0]).join(" → ")}<b>${dir}</b></span>${line === "W" ? "" : rideFacts(info)}</div>`;
}
function directions(from, to, mode) {
  return (
    "https://www.google.com/maps/dir/?" +
    new URLSearchParams({
      api: 1,
      origin: from,
      destination: to,
      travelmode: mode,
    })
  );
}
function diagram(stops, trip) {
  let trainIndex = 0;
  return stops
    .map(
      ({ name, action, note, line, dir, info, walkRoute }, i) =>
        `<div class="stop"><div><b>${i + 1}</b><strong>${name}</strong><small>${action}</small></div><p>${note}</p>${line ? ride(line, dir, info) : ""}${info && line !== "W" ? trainPanel(line, dir, trainIndex++ ? trip.connection : trip.source) : ""}${walkRoute ? `<p>${ext(directions(...walkRoute, "walking"), icon("map", 16) + "步行導航", "go")}</p>` : ""}</div>`,
    )
    .join("");
}
function hanedaStops(trips) {
  const stops = trips
    .filter((t) => t.end === "羽田空港")
    .map((t) => t.from)
    .join("、");
  return `<section class="haneda"><h4>往羽田機場，會停淺草橋嗎？</h4>
  <p><b>有停 A16</b><span>${stops}</span></p>
  <p><b>不停 A16</b><span>${oshiageOption.trips.map((t) => t.from).join("、")}</span></p>
  <small>以上皆為成田 T1 發車時間。不停淺草橋的四班車可在押上換車。</small>
  <button data-variant="${airportTrains.arrival.indexOf(oshiageOption)}">查看押上轉乘時刻 ${icon("right", 16)}</button></section>`;
}
function board(key, v) {
  const back = key === "departure",
    direct = v.label === "京成直通",
    oshiage = v === oshiageOption,
    ks = direct || oshiage,
    via = !!v.trips[0].connection;
  const town = ks ? "淺草橋" : "馬喰町";
  const t = v.trips[v.selected];
  const headers = [
    back ? town + "發" : "成田 T1 發",
    oshiage ? "押上到 → 發" : via ? "東京站轉乘" : "車種",
    back ? "成田 T2 到" : town + (ks ? "到" : "約到"),
    back ? "剩餘時間" : oshiage ? "全程時間" : via ? "特急終點" : "列車終點",
  ];
  const rows = v.trips
    .map((r, i) => {
      const slack = minutes("12:40") - minutes(r.to);
      const train = via
        ? `<span class="transfer">${r.arrive} → ${r.leave}<small>${r.train}</small></span>`
        : ks
          ? r.train
          : "JR 快速";
      const end = oshiage
        ? elapsed(r.from, r.to)
        : via
          ? r.nexEnd + "行"
          : ks
            ? r.end + "行"
            : r.train;
      return `<button class="trainRow" data-trip="${i}" aria-pressed="${i === v.selected}"><strong>${r.from}</strong><span>${train}</span><strong>${r.to}</strong><span class="${back && slack < 20 ? "tight" : ""}">${back ? slack + " 分" : end}</span></button>`;
    })
    .join("");
  const detail = oshiage
    ? `<p class="connection">${t.end}行 → 押上換乘${t.nextEnd}行<br>押上 ${t.arrive} 到、${t.leave} 發，預留 ${minutes(t.leave) - minutes(t.arrive)} 分鐘。全程含轉乘 ${elapsed(t.from, t.to)}，票價 ¥${t.stops
        .slice(0, 2)
        .reduce((sum, s) => sum + s.info.fare, 0)
        .toLocaleString("en-US")}。</p>`
    : via
      ? `<p class="connection">${back ? `快速・${t.rapidEnd}行 → ${t.train}・成田空港行` : `${t.train}・${t.nexEnd}行 → 快速・${t.rapidEnd}行`}<br>東京站 ${t.arrive} 到、${t.leave} 發，轉乘 ${minutes(t.leave) - minutes(t.arrive)} 分鐘。</p>`
      : back
        ? '<p class="connection">列車終點為成田空港，請在前一站「空港第2ビル」下車。</p>'
        : "";
  return `<section class="board">
 <div class="boardTitle"><strong>${back ? "1/5（二）平日" : "12/31（四）假日"}時刻</strong><small>點選班次更新下方攻略</small></div>
 <div class="trainTable ${via ? "hasTransfer" : ""}"><div class="trainRow">${headers.map((h) => "<span>" + h + "</span>").join("")}</div>${rows}</div>
 <small class="timing">${back ? "剩餘時間包含從月台走到 T2 三樓的時間，目標 12:40 到出境大廳。" : ks ? "MM622 預計 06:50 抵達，領完行李再選車次。" : "馬喰町以 JR 公布的發車時刻估算到站時間，下車後另需步行到飯店。"}</small>
 ${back && minutes("12:40") - minutes(t.to) < 20 ? '<div class="caution">時間緊迫，建議選前一班，避免誤點或電梯排隊。</div>' : ""}
 ${detail}
 ${direct && !back ? hanedaStops(v.trips) : ""}
 <div class="officialTimes">${ext(t.source, oshiage ? "成田 → 押上" : via ? "N’EX 時刻" : "官方停靠表")}${via ? ext(t.connection, oshiage ? "押上 → 淺草橋" : "快速時刻") : ""}</div>
 </section>`;
}
function phrases(say) {
  return `<div class="say"><small>可直接出示給店員或站務員</small>${say.map((s, i) => `<div><span lang="${i ? "en" : "ja"}">${s}</span><button data-copy>${icon("copy", 16)}複製</button></div>`).join("")}</div>`;
}
function openGuide(key, idx = 0, keepPosition = false) {
  activeRoute = key;
  const previousTop = dialog.scrollTop;
  const [title, from, to, variants] = routes[key],
    variant = variants[idx],
    r = variant.trips ? variant.trips[variant.selected] : variant;
  const isAirport = key === "arrival" || key === "departure";
  const link = directions(from, to, "transit");
  guide.innerHTML = `<div class="modalTop"><div><small>搭車攻略</small><h2 id="routeTitle">${title}</h2></div><button data-close aria-label="關閉攻略">${icon("x", 24)}</button></div>
 <div class="inside">
 ${variants.length > 1 ? `<div class="variants">${variants.map((v, i) => `<button data-variant="${i}" aria-pressed="${i === idx}">${v.label}</button>`).join("")}</div>` : ""}
 ${isAirport && (variant.label === "京成直通" || variant === oshiageOption) ? `<div class="caution">${icon("info", 18)}<span>${variant === oshiageOption ? "押上轉乘需兩段都通車。若京成無法到押上，或都營押上至淺草橋仍停駛，請改搭 JR。" : "僅適用於京成與都營恢復直通後。若仍停駛，請改搭 JR。"}${official("keisei")} ${official("toei")}</span></div>` : ""}
 ${timetableLink(
   days.findIndex((day) => day[5].includes(key)),
   key === "asakusa" && idx ? "tx" : key,
 )}
 ${isAirport ? board(key, variant) : ""}
 ${r.note ? `<p class="routeNote">${r.note}</p>` : ""}
 ${r.steps ? '<div class="jumps"><button data-jump=".steps">圖解步驟 ↓</button>' + (r.say ? '<button data-jump=".say">對話用語 ↓</button>' : "") + "</div>" : ""}<div class="linehead"><strong>${icon("map")}交通與行程詳情</strong>${ext(link, "地圖")}</div>
 <section class="diagram"><h3>怎麼搭・車種、方向與轉乘</h3>${diagram(r.stops, r)}</section>
 <div class="fareNotes">${r.fareNote ? `<p>${r.fareNote}</p>` : ""}<p>站數含下車站，不含上車站。車程不含候車、步行及轉乘。票價以成人單程紙票估算，IC 卡金額可能不同。月台以當日看板為準。</p></div>
 ${
   r.steps
     ? `<section class="steps"><h3>${key === "arrival" ? "抵達機場後怎麼搭" : key === "departure" ? "從飯店出發怎麼搭" : "圖解搭乘步驟"}</h3><small>圖片為 AI 示意，請依現場標示和手上的車票搭乘。</small>
 ${r.steps.map(([image, title, desc], i) => `<div class="step">${pic(image)}<div><h4>${i + 1}. ${title}</h4><p>${desc}</p></div></div>${r.say && i === 1 ? phrases(r.say) : ""}`).join("")}</section>`
     : ""
 }
 <div class="actions sources">${(r.links || []).map(official).join("")}</div>
 </div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = keepPosition ? previousTop : 0;
  if (variants.length > 1)
    guide
      .querySelector(
        keepPosition
          ? "[data-trip][aria-pressed=true]"
          : ".variants [aria-pressed=true]",
      )
      .focus({ preventScroll: true });
}
document.addEventListener("click", async (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const data = el.dataset;
  if (data.jump)
    guide.querySelector(data.jump).scrollIntoView({ block: "start" });
  if ("zoom" in data) {
    const zoom = el.getAttribute("aria-pressed") !== "true";
    const box = el.getBoundingClientRect();
    const scroll = el.parentElement;
    const x = e.detail ? e.clientX - box.left : box.width / 2;
    const y = e.detail ? e.clientY - box.top : box.height / 2;
    el.setAttribute("aria-pressed", zoom);
    el.setAttribute("aria-label", zoom ? "縮小照片" : "放大照片");
    scroll.scrollLeft = zoom ? 2 * x - scroll.clientWidth / 2 : 0;
    scroll.scrollTop = zoom ? 2 * y - scroll.clientHeight / 2 : 0;
  }
  if (data.route) openGuide(data.route);
  if (data.trip !== undefined) {
    const idx = Number(
      guide.querySelector("[data-variant][aria-pressed=true]").dataset.variant,
    );
    airportTrains[activeRoute][idx].selected = Number(data.trip);
    openGuide(activeRoute, idx, true);
  }
  if (data.variant !== undefined) openGuide(activeRoute, +data.variant);
  if ("close" in data) dialog.close();
  if (data.save) wishlist.toggle(data.save);
  if ("copy" in data) await copyText(el);
});

const copyTimers = new WeakMap();
async function copyText(button) {
  const entry = stayCopies[button.dataset.copy];
  const manual = button.closest(".stay")?.querySelector(".stay-manual");
  const line = button.previousElementSibling;
  const value = entry ? entry[1] : line.textContent;
  const label = entry ? entry[0] : "複製";
  clearTimeout(copyTimers.get(button));
  button.innerHTML = icon("copy", 16) + label;
  if (manual) manual.hidden = true;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    // Keep the selection inside the active sheet on older Safari.
    if (!button.isConnected) return;
    if (manual) {
      const field = manual.querySelector("textarea");
      field.value = value;
      manual.hidden = false;
      field.focus({ preventScroll: true });
      field.select();
      field.setSelectionRange(0, value.length);
    } else {
      const range = document.createRange();
      range.selectNodeContents(line);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {}
    if (!copied) {
      if (manual) {
        manual.scrollIntoView({ block: "nearest" });
        notify("請長按選取的文字複製");
      } else button.textContent = "請手動複製";
      return;
    }
    if (manual) {
      manual.hidden = true;
      button.focus({ preventScroll: true });
    }
    getSelection().removeAllRanges();
  }
  button.innerHTML = icon("check", 16) + "已複製";
  if (entry) notify("已" + label);
  copyTimers.set(
    button,
    setTimeout(() => {
      button.innerHTML = icon("copy", 16) + label;
    }, 1800),
  );
}
dialog.addEventListener("close", () => {
  if (
    !dialog.open &&
    ["#arrival", "#arrival-keisei", "#arrival-oshiage", "#departure"].includes(
      location.hash,
    )
  )
    history.replaceState(null, "", "#rail");
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});
render();
wishlist.start();

const tokyoClock = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Tokyo",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function tick() {
  $(".local").innerHTML =
    icon("clock", 15) + "東京 " + tokyoClock.format(new Date());
}
tick();
setInterval(tick, 15000);
