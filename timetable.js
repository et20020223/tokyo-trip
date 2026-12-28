// One boarding segment per search, except the airport itineraries, which include the connection.
const railDays = [
  ["arrival", "bakuro", "akiba", "akback", "asakusa", "tx", "asback", "txback"],
  ["shinjuku", "fuji", "fujiback", "shback"],
  ["yok", "mm", "mmback", "kam", "en", "enback", "kamhome"],
  ["meiji", "harajuku", "shibuya", "shiback", "yoback"],
  ["cat", "gotoku", "ginza", "metro", "tokyo", "ginback", "home"],
  ["departure", "toTokyo"],
];
// Line, time to start browsing, trip guide, advice, operator timetable (when different from data source).
const legs = {
  arrival: [
    "airportRapid",
    "07:40",
    "arrival",
    "JR 搭到馬喰町，京成搭到淺草橋。標示「押上轉乘」的羽田方向列車會通過淺草橋。",
  ],
  bakuro: [
    "JO",
    "09:20",
    "arrival",
    "從東京站轉總武線快速往千葉方向。馬喰町出站後步行至 APA 淺草橋站前。",
  ],
  akiba: [
    "JB",
    "09:30",
    "akiba",
    "淺草橋 1 號月台搭黃色各站停車，下一站就是秋葉原。",
  ],
  akback: [
    "JB",
    "14:30",
    "akback",
    "14:30 離開 Yodobashi，從 JR 秋葉原站 6 號月台搭一站到淺草橋。走東口回飯店，15:00 入住。",
  ],
  asakusa: [
    "A",
    "16:00",
    "asakusa",
    "淺草橋 2 號月台往押上方向。快特與機場快特不同，機場快特無法在淺草橋上車。",
  ],
  asback: [
    "A",
    "19:00",
    "asakusa",
    "機場快特（エアポート快特）會通過藏前及淺草橋。看清車種再上車。",
  ],
  tx: [
    "TX",
    "16:00",
    "asakusa",
    "到淺草 TX03 下車，走國際通前往淺草寺。和都營淺草站 A18 是不同車站。",
    "https://www.mir.co.jp/route_map/akihabara/",
  ],
  txback: [
    "TX",
    "19:00",
    "asakusa",
    "從淺草 TX03 搭回秋葉原，再轉 JR 各站停車到淺草橋。",
    "https://www.mir.co.jp/route_map/asakusa/",
  ],
  shinjuku: [
    "JB",
    "06:10",
    "fuji",
    "要搭 07:30 富士回遊，建議選 06:25 或 06:35 出發，留時間到新宿找月台。",
  ],
  fuji: [
    "JC",
    "07:00",
    "fuji",
    "建議搭 07:30 富士回遊 3 號，先買特急券，確認車廂標示「河口湖」。04:13 元旦臨時車無法用此處收錄的淺草橋早班車銜接。",
  ],
  fujiback: [
    "F",
    "14:00",
    "fuji",
    "回程也需特急券。到新宿後轉中央・總武線各站停車往千葉方向。",
  ],
  shback: [
    "JB",
    "16:00",
    "fuji",
    "新宿轉黃色各站停車，往千葉、津田沼或西船橋。",
  ],
  yok: [
    "JO",
    "09:20",
    "yok",
    "行程選 09:44 逗子行，約 10:20 到橫濱。經東京站後同一班車改行橫須賀線。",
  ],
  mm: [
    "MM",
    "10:25",
    "yok",
    "出 JR 閘門，往地下港未來線。急行、特急也停港未來，會跳過新高島。",
    "https://www.mm21railway.co.jp/station/yokohama/yokohama_wy.html",
  ],
  mmback: [
    "MM",
    "11:35",
    "kam",
    "預留步行和轉乘時間，目標是 JR 橫濱站 9 號月台 12:24 的逗子行。",
    "https://www.mm21railway.co.jp/station/minatomirai/minatomirai_wy.html",
  ],
  kam: [
    "Y",
    "12:05",
    "kam",
    "行程選 12:24 逗子行，約 12:54 到鎌倉。只列橫須賀線可到鎌倉的普通車。",
  ],
  en: [
    "EN",
    "15:15",
    "en",
    "15:24 或 15:38 往藤澤，稻村崎下車。預估 16:41 日落，記得留走到海邊的時間。",
  ],
  enback: ["EN", "16:55", "en", "日落後搭往鎌倉的車，出站轉 JR 橫須賀線。"],
  kamhome: [
    "Y",
    "17:25",
    "kam",
    "只列經東京直通馬喰町的班次。往新宿的湘南新宿線無法直達馬喰町。",
  ],
  meiji: [
    "JB",
    "08:20",
    "meiji",
    "搭黃色各站停車，到新宿前一站代代木（代々木）換山手線。",
  ],
  harajuku: [
    "JY",
    "08:50",
    "meiji",
    "代代木轉山手線內環，原宿下車往明治神宮。",
  ],
  shibuya: ["JY", "14:00", "shibuya", "原宿站搭內環，往澀谷・品川方向。"],
  shiback: [
    "JY",
    "19:30",
    "shibuya",
    "澀谷站搭外環，在代代木換乘中央・總武線各站停車。",
  ],
  yoback: [
    "JB",
    "19:45",
    "meiji",
    "從代代木搭往御茶之水、千葉方向的黃色電車。",
  ],
  cat: ["JB", "08:00", "cat", "搭到新宿，出 JR 閘門轉小田急。"],
  gotoku: [
    "OH",
    "08:40",
    "cat",
    "認明「各駅停車」。急行和快速急行會通過豪德寺，已上車可在下北澤換各站停車。",
    "https://www.odakyu.jp/station/shinjuku/timetable_down_weekday.pdf",
  ],
  ginza: [
    "OH",
    "11:30",
    "ginza",
    "先搭往新宿的各站停車。直通千代田線的列車不進新宿，已排除。",
    "https://www.odakyu.jp/station/gotokuji/timetable_up_weekday.pdf",
  ],
  metro: [
    "M",
    "12:00",
    "ginza",
    "新宿轉丸之內線往池袋方向，到銀座下車。",
    "https://www.tokyometro.jp/station/shinjuku/timetable/index.html",
  ],
  tokyo: [
    "M",
    "15:00",
    "tokyo",
    "丸之內線往池袋方向一站，到東京站後找丸之內出口。",
    "https://www.tokyometro.jp/station/ginza/timetable/index.html",
  ],
  ginback: [
    "M",
    "17:00",
    "tokyo",
    "若晚餐回銀座，從東京站往荻窪方向搭一站。",
    "https://www.tokyometro.jp/station/tokyo/timetable/index.html",
  ],
  home: [
    "JO",
    "19:00",
    "tokyo",
    "東京站往地下總武快速線月台，搭快速到馬喰町，再步行回飯店。",
  ],
  departure: [
    "airportRapid",
    "08:00",
    "departure",
    "從馬喰町搭 JR，或從淺草橋搭京成直通車。下車站是空港第２ビル，請預留步行時間，12:40 前到 T2 三樓出境大廳。",
  ],
  toTokyo: [
    "JO",
    "09:00",
    "departure",
    "轉 N’EX 請預留換月台及購票時間。在「飯店 → 成田 T2」可查看已配對的轉乘班次。",
  ],
};
const ttLabels = { arrival: "成田 T1 → 飯店", departure: "飯店 → 成田 T2" };
function legName(k) {
  return (
    ttLabels[k] ||
    departures[k].items[0][2]
      .split(" ")
      .filter((_, i, a) => !i || i === a.length - 1)
      .join(" → ")
  );
}
function timetableLink(day, key = "", all = false) {
  if (day < 0 || location.hash.startsWith("#timetable")) return "";
  const label = all
    ? "六天行程"
    : key
      ? legName(key)
      : days[day][0] + "・" + days[day][2];
  return `<a class="ttLink" href="#timetable-${day + 1}${key ? "-" + key : ""}">${icon("clock", 19)}<b>時刻表查詢</b><span>${label}</span>${icon("right", 16)}</a>`;
}
function timetablePage(hash) {
  const [, number, key] = hash.split("-");
  const day = /^[1-6]$/.test(number) ? +number - 1 : 0;
  const active = railDays[day].includes(key) ? key : railDays[day][0];
  return `<section class="tt"><div class="ttHead"><h2>列車時刻表</h2><a href="#rail">搭車攻略 ${icon("right", 15)}</a></div>
 <div class="ttDays">${days.map(([date, w, title], i) => `<a href="#timetable-${i + 1}" ${day === i ? 'aria-current="date"' : ""}><b>${date} <small>${w}</small></b>${title}</a>`).join("")}</div>
 <div class="ttPanel"><div class="ttFields">
 <label class="ttDate">出發日期<select id="ttDate">${days.map(([date, w], i) => `<option value="${i + 1}" ${day === i ? "selected" : ""}>${date}（${w}）</option>`).join("")}</select></label>
 <label class="ttRoute">搭乘路段<select id="ttLeg">${railDays.map((keys, i) => `<optgroup label="${days[i][0]}　${days[i][2]}">${keys.map((k) => `<option value="${k}" ${active === k ? "selected" : ""}>${legName(k)}</option>`).join("")}</optgroup>`).join("")}</select></label>
 <label class="ttDeparture">出發時間（日本）<input id="ttTime" type="time" value="${legs[active][1]}"></label>
 <label>車種<select id="ttType"></select></label>
 <label>停靠站<select id="ttStop"></select></label></div>
 <div class="ttTools"><button data-when="all">全天</button><button data-when="trip">行程時間</button><button data-when="now">日本現在</button><button data-when="reset">重設查詢</button></div>
 </div>${railLive.leg(active)}<div id="ttHint"></div><div id="ttResults"></div>
 <div class="ttFoot">以日本時間顯示，收錄行程相關班次，不含跨午夜列車。機場為行程選班，市區部分路段只列發車時間。誤點及停駛通報會另外顯示，表列時間仍為原訂時刻。請以車站看板為準。</div>
 </section>`;
}
const platformNames = {
  成田機場T1: "成田空港",
  成田機場T2: "空港第２ビル",
  淺草橋: "浅草橋",
  淺草: "浅草",
  藏前: "蔵前",
  港未來: "みなとみらい",
  橫濱: "横浜",
  稻村崎: "稲村ヶ崎",
  由比濱: "由比ヶ浜",
  極樂寺: "極楽寺",
  代代木: "代々木",
  澀谷: "渋谷",
  豪德寺: "豪徳寺",
  梅丘: "梅ヶ丘",
  參宮橋: "参宮橋",
  下北澤: "下北沢",
  東北澤: "東北沢",
  千駄谷: "千駄ケ谷",
  市谷: "市ケ谷",
  御茶之水: "御茶ノ水",
  四谷: "四ツ谷",
  保土谷: "保土ケ谷",
  東戶塚: "東戸塚",
  戶塚: "戸塚",
  武藏小杉: "武蔵小杉",
  霞關: "霞ケ関",
  國會議事堂前: "国会議事堂前",
  富士急樂園: "富士急ハイランド",
  都留文科大學前: "都留文科大学前",
  三峠: "三つ峠",
};
const ttClock = (s) => s.slice(0, 2) + ":" + s.slice(2);
function ttTrains(key) {
  return departures[key].items
    .flatMap(([type, end, path, times, extra]) => {
      const stops = path.split(" ");
      const change = stops.find((s) => s.startsWith("!"))?.slice(1);
      const pass = stops.at(-1).startsWith("-");
      const trip = Array.isArray(extra)
        ? airportTrains[key][extra[0]].trips[extra[1]]
        : null;
      const boarding = trip?.stops.filter((s) => s.info);
      return times.split(" ").map((token) => {
        const [pair, jr] = token.split("/");
        const [d, a] = pair.split("-");
        const line = boarding?.[0].line || legs[key][0];
        return {
          type,
          end,
          stops,
          pass,
          change,
          trip,
          boarding,
          extra,
          line,
          jr,
          dep: ttClock(d),
          arr: a ? ttClock(a) : "",
        };
      });
    })
    .sort((a, b) => a.dep.localeCompare(b.dep));
}
function ttColors(line) {
  return [line]
    .flat()
    .map((k) => `<i style="background:${rail[k][1]}"></i>`)
    .join("");
}
function ttSources(k) {
  const { url } = departures[k],
    operator = legs[k][4];
  if (!url) return "";
  return (
    ext(url, operator ? "班次資料" : "官方時刻表") +
    (operator ? ext(operator, "鐵路官網") : "")
  );
}

function ttAdvice(key, day, rows) {
  const [line, , guideKey, note] = legs[key];
  const caution = ttLabels[key] || line === "A";
  const info = ttLabels[key]
    ? "JR・京成・都營淺草線"
    : key.startsWith("fuji")
      ? "JR 中央線・富士急行線"
      : rail[line][0];
  const groups = new Map();
  for (const r of rows) {
    const tag =
      (r.trip && r.extra[0] === 2
        ? r.type.replace("N’EX", r.trip.train)
        : r.type) +
      (r.extra && !r.trip ? " " + r.extra : "") +
      (r.change ? "・" + r.change + "換車" : "");
    const id = r.type + "|" + r.stops.join();
    if (!groups.has(id)) groups.set(id, { tag, r });
    else if (!r.trip && r.extra) groups.get(id).tag += "、" + r.extra;
    else if (r.trip && r.extra[0] === 2)
      groups.get(id).tag = groups
        .get(id)
        .tag.replace(" 號", "、" + r.trip.train.match(/\d+/)[0] + " 號");
  }
  const patterns = [...groups.values()];
  return `<section class="ttAdvice">
 <div class="ttHead"><b>${icon("train", 18)}${info}</b><small>${days[day][0]}　${day < 4 ? "假日" : "平日"}班表</small></div><p>${note}</p>
 ${caution ? `<div class="ttWarn">京成、都營須確認復駛。請查 ${official("keisei")}、${official("toei")}，受影響時改搭 ${ttLabels[key] ? "JR" : "筑波快線"}。</div>` : ""}
 <div class="ttRefs"><button data-ttguide="${guideKey}">${icon("map", 16)}相關搭車攻略</button>${ttSources(key)}${["fuji", "fujiback"].includes(key) ? ext("https://www.fujikyu-railway.jp/news/info.php?no=1253", "元旦加班車") : ""}</div>
 </section>
 <details class="ttCompare"><summary>${icon("train", 17)}車種停靠對照 <small>${patterns.length} 種停法</small></summary>
 <div class="ttCompareBody">${patterns.map(({ tag, r }) => `<section><b>${tag}${r.change === "押上" ? "（原車通過淺草橋）" : ""}${r.pass ? "・通過目的站" : ""}</b><p>${r.stops.map((s) => (s.startsWith("-") ? `<del>${s.slice(1)}（通過）</del>` : s.startsWith("!") ? `<strong>${s.slice(1)}（轉乘）</strong>` : s)).join(" → ")}</p></section>`).join("")}</div></details>`;
}
function ttRow(k, r, filter) {
  const {
    line,
    stops,
    end,
    type,
    change,
    arr,
    dep,
    trip,
    extra,
    jr,
    boarding,
    pass,
  } = r;
  const isOshiage = change === "押上";
  const last = stops.at(-1).replace(/^-/, "");
  const direction = end.endsWith("方向") ? end : "往 " + end;
  const label =
    trip && extra[0] === 2
      ? type.replace("N’EX", trip.train)
      : type + (!trip && extra ? " " + extra : "");
  const count = stops.slice(1).filter((s) => !s.startsWith("-")).length;
  const wait = change ? boarding[1].note : "";
  const jrLink = jr
    ? "https://timetables.jreast.co.jp/2701/train/" +
      String(Math.floor(Number(jr) / 5000) * 5).padStart(3, "0") +
      "/" +
      jr +
      ".html"
    : "";
  const source = trip
    ? ext(trip.source, "首段班次") +
      (trip.connection ? ext(trip.connection, "接續班次") : "")
    : jr
      ? ext(jrLink, "JR 逐站時刻")
      : ttSources(k);
  let segment = line;
  const path = stops
    .map((s, i) => {
      const name = s.replace(/^[-!]/, "");
      const skip = s.startsWith("-");
      const transfer = s.startsWith("!");
      if (transfer) segment = boarding[1].line;
      if (Array.isArray(line)) {
        if (name === "押上") segment = k === "arrival" ? "A" : "KS";
        if (name === "京成高砂") segment = k === "arrival" ? "KS" : line.at(-1);
      }
      if (name === "大月") segment = k === "fuji" ? "F" : "JC";
      const status = transfer
        ? "轉乘"
        : skip
          ? "通過"
          : !i
            ? "上車"
            : i === stops.length - 1
              ? "下車"
              : "";
      const color = Array.isArray(segment) ? segment[0] : segment;
      return `<li style="--route:${rail[color][1]}" class="${skip ? "ttSkip" : ""} ${transfer ? "ttSwitch" : ""} ${name === filter ? "ttHighlight" : ""}"><b>${name}</b>${platformNames[name] ? ` <span class="ttJP" lang="ja">${platformNames[name]}</span>` : ""}${status ? `<small>${status}</small>` : ""}${transfer ? `<p>${boarding[1].dir}　·　${boarding[1].info.platform} 號月台<br>${wait}</p>` : ""}</li>`;
    })
    .join("");
  return `<details class="ttRow ${pass ? "ttPass" : ""}"><summary>
 <div class="ttAt"><strong>${dep}</strong>${arr ? `<small>→ ${arr}</small>` : ""}</div>
 <div class="ttService"><b><span class="ttStripe">${ttColors(line)}</span>${label}</b><span>${direction}${trip ? "<br>" + stops[0] + " → " + last : ""}</span></div>
 <div class="ttBadge">${pass ? `<em>通過${last}</em>` : change ? `<em>${change}轉乘</em>` : `<b>停${last}</b>`}${!pass ? `<small>${count} 站${arr ? " · " + (minutes(arr) - minutes(dep)) + " 分" : ""}</small>` : ""}</div>
 ${railLive.row(r)}
 </summary>
 <div class="ttDetail">
 ${pass ? `<p class="ttWarn">這班車不停${last}，請改搭${k === "gotoku" ? "各站停車" : "其他停靠淺草橋的列車"}。</p>` : ""}
 ${isOshiage ? '<p class="ttWarn">這班往羽田的車通過淺草橋。請在押上下車，改搭三崎口行。</p>' : ""}
 ${trip ? `<p>${boarding[0].dir}　·　${boarding[0].info.platform} 號月台</p>` : ""}
 ${timetablePhotos(r)}
 <ol>${path}</ol>
 <div class="ttRefs">${trip ? `<button data-airtrip="${extra.join("-")}">月台、票價與圖解 ${icon("right", 15)}</button>` : ""}${source}</div>
 </div></details>`;
}
function initTimetable() {
  const leg = $("#ttLeg"),
    time = $("#ttTime"),
    type = $("#ttType"),
    stop = $("#ttStop"),
    results = $("#ttResults");
  const key = leg.value,
    day = railDays.findIndex((list) => list.includes(key));
  const rows = ttTrains(key);
  const options = (names) =>
    [...new Set(names)].map((s) => `<option>${s}</option>`).join("");
  const canSkip = rows.some((r) => r.pass);
  type.innerHTML =
    `<option value="">${canSkip ? "可到目的站" : "全部車種"}</option>` +
    (canSkip ? '<option value="*">含通過列車</option>' : "") +
    options(rows.map((r) => r.type));
  const stations = rows.flatMap((r) =>
    r.stops.filter((s) => !s.startsWith("-")).map((s) => s.replace(/^!/, "")),
  );
  stop.innerHTML = '<option value="">不限站名</option>' + options(stations);
  $("#ttHint").innerHTML = ttAdvice(key, day, rows);
  $("#ttDate").onchange = (event) => {
    location.hash = "timetable-" + event.target.value;
  };
  leg.onchange = () => {
    const d = railDays.findIndex((list) => list.includes(leg.value));
    location.hash = "timetable-" + (d + 1) + "-" + leg.value;
  };
  let offset = 0;
  const size = 8;
  function show(start = 0, scroll = false) {
    offset = start;
    const matching = rows.filter(
      (r) =>
        (!time.value || r.dep >= time.value) &&
        (type.value === "*" ||
          (!type.value ? !r.pass : type.value === r.type)) &&
        (!stop.value ||
          r.stops.some((s) => s.replace(/^!/, "") === stop.value)),
    );
    const list = matching.slice(offset, offset + size);
    results.innerHTML =
      `<div class="ttHead ttCount" aria-live="polite"><b>${time.value ? time.value + " 起" : "全天"} · ${matching.length} 班</b><small>點班次看沿途停站</small></div>` +
      (list.length
        ? `<div class="ttList">${list.map((row) => ttRow(key, row, stop.value)).join("")}</div>`
        : `<div class="ttEmpty">目前條件下沒有收錄班次。<button data-when="all">查看全天</button><button data-when="reset">重設查詢</button></div>`) +
      (matching.length > size
        ? `<div class="ttPager"><button data-page="-1" ${offset ? "" : "disabled"}>← 上一頁</button><span>${offset + 1}–${offset + list.length} / ${matching.length}</span><button data-page="1" ${offset + size >= matching.length ? "disabled" : ""}>下一頁 →</button></div>`
        : "");
    railLive.render(results);
    if (scroll) results.scrollIntoView({ block: "start" });
  }
  for (const input of [time, type, stop]) input.onchange = () => show();
  $(".tt").onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const { page, when, airtrip, ttguide } = btn.dataset;
    if (ttguide)
      openGuide(
        ttguide,
        key === "tx" || key === "txback"
          ? 1
          : key === "bakuro" || key === "toTokyo"
            ? 2
            : 0,
      );
    if (page) show(offset + Number(page) * size, true);
    if (when) {
      if (when === "reset") {
        type.value = "";
        stop.value = "";
      }
      time.value =
        when === "all"
          ? ""
          : when === "now"
            ? new Intl.DateTimeFormat("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Tokyo",
              }).format(new Date())
            : legs[key][1];
      show();
    }
    if (airtrip) {
      const [variant, idx] = airtrip.split("-").map(Number);
      airportTrains[key][variant].selected = idx;
      openGuide(key, variant);
    }
  };
  show();
}
