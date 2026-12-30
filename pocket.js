// Rank by itinerary districts, including places the traveler has personally scheduled.
// Neighboring districts are suggestions, never measurements from the user's phone.
function createPocket({ areas, places, planned, esc, dateOptions }) {
  const mainTypes = [
    "全部",
    "燒肉",
    "咖啡廳",
    "早餐",
    "拉麵",
    "甜點",
    "居酒屋",
  ];
  const moreTypes = [...new Set(pocketPlaces.flatMap((p) => p.tags))].filter(
    (t) => !mainTypes.includes(t),
  );
  // Only the dropdown groups districts. Keep exact neighborhoods for the itinerary and bookmarks.
  const regionGroups = [
    ["淺草・兩國", ["淺草", "田原町", "東駒形", "三之輪", "錦糸町", "兩國"]],
    ["上野・秋葉原", ["上野", "御徒町", "谷中", "日暮里", "秋葉原", "淺草橋"]],
    ["澀谷・原宿", ["澀谷", "原宿", "表參道", "青山", "惠比壽", "中目黑"]],
    [
      "銀座・東京站",
      ["銀座", "東京車站", "丸之內", "日本橋", "有樂町", "六本木", "東麻布"],
    ],
    [
      "新宿・池袋",
      [
        "新宿",
        "新宿御苑",
        "新大久保",
        "池袋",
        "高田馬場",
        "落合",
        "東高圓寺",
        "荻窪",
      ],
    ],
    ["御茶水・市谷", ["御茶之水", "神保町", "後樂園", "市谷"]],
    ["世田谷", ["豪德寺"]],
    ["橫濱・鎌倉", ["橫濱", "港未來", "鎌倉", "長谷", "江之島"]],
    ["富士山周邊", ["富士宮"]],
    ["多家分店", ["多家分店"]],
  ];
  const regions = new Map();
  const ungrouped = new Set(pocketPlaces.map((p) => p.area));
  for (const [name, districts] of regionGroups) {
    const listed = districts.filter((d) => ungrouped.has(d));
    if (listed.length) regions.set(name, listed);
    for (const district of listed) ungrouped.delete(district);
  }
  if (ungrouped.size) regions.set("其他地區", [...ungrouped]);
  const neighbors = {
    淺草: ["田原町", "東駒形"],
    淺草橋: ["秋葉原", "兩國"],
    秋葉原: ["御徒町", "御茶之水", "淺草橋"],
    原宿: ["表參道"],
    澀谷: ["表參道"],
    東京車站: ["銀座", "丸之內", "日本橋", "有樂町"],
    銀座: ["東京車站", "有樂町"],
    橫濱: ["港未來"],
    鎌倉: ["長谷"],
    稻村崎: ["長谷"],
  };
  const norm = (s) =>
    mapImport
      .norm(s)
      .replaceAll("焼", "燒")
      .replaceAll("涉谷", "渋谷")
      .replaceAll("黒", "黑")
      .replaceAll("烤肉", "燒肉")
      .replaceAll("豬扒", "豬排")
      .replaceAll("拉麺", "拉麵")
      .replaceAll("咖啡聽", "咖啡廳");
  const index = new Map(
    pocketPlaces.map((p) => [
      p.id,
      norm(
        [
          p.name,
          p.area,
          ...p.tags,
          p.note,
          p.query,
          p.aliases,
          (p.breakfast || p.morning) && "早餐",
          p.breakfast,
          p.morning,
        ]
          .filter(Boolean)
          .join(" "),
      ),
    ]),
  );
  let day = 0,
    active = false,
    scope = "trip",
    type = "全部",
    query = "",
    onlyOpen = false,
    expanded = false;
  let clock, clockTimer;
  const statuses = new Map();
  function updateClock(redrawPage = true) {
    window.clearTimeout(clockTimer);
    if (!active || (redrawPage && document.hidden)) return;
    const now = new Date();
    const next = pocketClock(now);
    const changed = clock?.text !== next.text || clock.today !== next.today;
    clock = next;
    if (changed) {
      let redraw = false;
      for (const p of pocketPlaces) {
        const status = pocketStatus(p, clock);
        const previous = statuses.get(p.id);
        if (
          previous?.label !== status.label ||
          previous?.detail !== status.detail ||
          previous?.special !== status.special
        )
          redraw = true;
        statuses.set(p.id, status);
      }
      if (redrawPage) {
        const time = $("#pocketClock");
        if (time) time.textContent = clock.text;
        if (redraw && $("#pocketResults"))
          $("#pocketResults").innerHTML = results();
      }
    }
    if (!document.hidden)
      clockTimer = window.setTimeout(
        updateClock,
        60000 - (now.getTime() % 60000),
      );
  }
  // Keep only calculated distances in memory. No continuous tracking or location storage.
  let distances = null,
    locating = false,
    geoMessage = "",
    requestId = 0,
    previousScope = "trip";
  function distanceMeters(latitude, longitude, [lat, lon]) {
    const rad = Math.PI / 180;
    const a =
      Math.sin(((lat - latitude) * rad) / 2) ** 2 +
      Math.cos(latitude * rad) *
        Math.cos(lat * rad) *
        Math.sin(((lon - longitude) * rad) / 2) ** 2;
    return 12742000 * Math.asin(Math.sqrt(Math.min(1, a)));
  }
  function metersText(m) {
    if (m < 10) return "10 公尺內";
    if (m < 995) return "約 " + Math.round(m / 10) * 10 + " 公尺";
    return "約 " + (m / 1000).toFixed(m < 100000 ? 1 : 0) + " 公里";
  }
  function clearLocation() {
    requestId++;
    distances = null;
    locating = false;
    geoMessage = "";
  }
  function locationControls() {
    return `<div class="pocket-locate">
      <button type="button" data-pocket="locate" class="go" ${locating ? "disabled" : ""}>${icon("pin", 17)}${locating ? "定位中…" : distances ? "更新定位" : "離我最近"}</button>
      ${distances || locating ? `<button type="button" data-pocket="stop">${locating ? "取消定位" : "關閉距離排序"}</button>` : ""}
      <span role="status">${esc(geoMessage || "定位一次，依直線距離排序")}</span>
    </div>`;
  }
  function locate() {
    if (locating) return;
    const ticket = ++requestId;
    const fail = (error) => {
      if (!active || ticket !== requestId) return;
      locating = false;
      geoMessage =
        {
          1: "未取得定位權限，請在瀏覽器或裝置設定中允許定位。",
          3: "定位逾時，請移到訊號較好的地方再試。",
        }[error?.code] || "無法取得位置，請確認定位服務已開啟。";
      if (distances) geoMessage += "目前仍顯示上次的距離。";
      refresh();
    };
    locating = true;
    geoMessage = "正在取得目前位置…";
    $("#pocketLocation").innerHTML = locationControls();
    try {
      if (!navigator.geolocation) return fail();
      navigator.geolocation.getCurrentPosition(
        ({ coords, timestamp }) => {
          if (!active || ticket !== requestId) return;
          const { latitude, longitude, accuracy } = coords;
          if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180
          )
            return fail();
          if (!distances) previousScope = scope;
          if (scope === "trip") scope = "all";
          distances = new Map();
          for (const [id, place] of Object.entries(pocketInfo)) {
            if (place.point)
              distances.set(
                id,
                distanceMeters(latitude, longitude, place.point),
              );
          }
          locating = false;
          const time = new Date(timestamp || Date.now()).toLocaleTimeString(
            "zh-TW",
            {
              timeZone: "Asia/Tokyo",
              hourCycle: "h23",
              hour: "2-digit",
              minute: "2-digit",
            },
          );
          geoMessage =
            "東京 " +
            time +
            " 定位 · 直線距離" +
            (Number.isFinite(accuracy)
              ? " · 精度約 " + Math.ceil(accuracy) + " 公尺"
              : "");
          refresh();
        },
        fail,
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      );
    } catch (error) {
      fail(error);
    }
  }
  function defaultDay(now = new Date()) {
    const date = new Date(now.getTime() + 9 * 3600000)
      .toISOString()
      .slice(0, 10);
    const today = days.findIndex(
      ([d]) =>
        (d.startsWith("12") ? "2026-" : "2027-") + d.replace("/", "-") === date,
    );
    return today >= 0 ? today : current;
  }
  function route(hash) {
    clearLocation();
    window.clearTimeout(clockTimer);
    active = /^pocket(?:-[1-6])?$/.test(hash);
    if (!active) return;
    day = hash === "pocket" ? defaultDay() : Number(hash.slice(-1)) - 1;
    scope = "trip";
  }
  function preset(id) {
    const p = pocketPlaces.find((x) => x.id === id);
    if (!p) return;
    const category =
      p.tags.find((t) => ["景點", "購物", "拉麵"].includes(t)) ||
      (p.tags.some((t) => ["咖啡廳", "甜點", "麵包"].includes(t))
        ? "咖啡甜點"
        : "餐廳");
    return {
      name: p.name,
      area: p.area,
      category,
      map: maps(p.query),
      ...(pocketInfo[id]?.point && !p.uncertain && !pocketInfo[id].approx
        ? { point: pocketInfo[id].point }
        : {}),
      notes: [p.note, p.breakfast || p.morning].filter(Boolean).join(" "),
      source: p.source || "",
    };
  }
  function filter(rows) {
    const districts = new Set(areas[day].map(norm));
    for (const { details: d } of rows)
      if (planned(d) && day === d.plan.day && d.area && d.area !== "多家分店")
        districts.add(norm(d.area));
    const adjacent = new Set(
      Object.entries(neighbors).flatMap(([key, nearby]) =>
        districts.has(norm(key)) ? nearby.map(norm) : [],
      ),
    );
    const words = query.trim().split(/\s+/).map(norm);
    const groups = [[], [], [], []];
    const region = regions.get(scope);
    for (const p of pocketPlaces) {
      if (onlyOpen && (!statuses.get(p.id).open || p.tags.includes("景點")))
        continue;
      if (region && !region.includes(p.area)) continue;
      if (
        type === "早餐"
          ? !(p.breakfast || p.morning)
          : type !== "全部" && !p.tags.includes(type)
      )
        continue;
      if (!words.every((word) => index.get(p.id).includes(word))) continue;
      if (distances) {
        groups[distances.has(p.id) ? 0 : 3].push(p);
        continue;
      }
      const area = norm(p.area);
      const checkFirst =
        p.uncertain ||
        (scope === "trip" && p.closedDates?.includes(days[day][0]));
      const rank = checkFirst
        ? 3
        : scope !== "trip"
          ? 2
          : districts.has(area)
            ? 0
            : adjacent.has(area)
              ? 1
              : 2;
      groups[rank].push(p);
    }
    if (distances)
      groups[0].sort((a, b) => distances.get(a.id) - distances.get(b.id));
    else if (type === "早餐")
      for (const group of groups)
        group.sort((a, b) => Number(!!b.breakfast) - Number(!!a.breakfast));
    return groups;
  }
  function thumbnail(p) {
    const info = pocketInfo[p.id];
    if (!info?.photo) return "";
    const label = info.kind || info.subject;
    const caption = esc(info.credit);
    return `<figure class="pocket-figure"><button type="button" class="pocket-photo" data-pocket-photo="${p.id}" aria-haspopup="dialog" aria-label="查看${esc(p.name)}的${esc(label)}大圖">
      <span>查看照片</span>
      <img src="${esc(info.photo)}" alt="${esc(p.name)}・${esc(label)}" width="128" height="112" loading="lazy" decoding="async" referrerpolicy="no-referrer">
      ${info.kind ? `<strong>${info.kind}</strong>` : `<i>${icon("enlarge", 15)}</i>`}
    </button><figcaption>${ext(esc(info.source), caption)}</figcaption></figure>`;
  }
  function openPocketPhoto(id) {
    const p = pocketPlaces.find((entry) => entry.id === id);
    const info = pocketInfo[id];
    if (!p || !info?.photo) return;
    const label = esc(info.kind || info.subject);
    guide.innerHTML = `<div class="modalTop"><div><small>${esc(p.area)}・${label}</small>
      <h2 id="routeTitle">${esc(p.name)}</h2></div><button data-close aria-label="關閉照片">${icon("x", 24)}</button></div>
      <div class="inside photoViewer pocket-viewer">
        <div class="photoScroll"><button type="button" class="photoStage" aria-label="放大照片" aria-pressed="false" data-zoom>
          <img src="${esc(info.photo)}" alt="${esc(p.name)}・${label}" referrerpolicy="no-referrer">
        </button></div>
        <div class="photoCredit"><span>點照片縮放</span>${ext(esc(info.source), "圖源・" + esc(info.credit))}</div>
      </div>`;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function distanceLabel(p) {
    if (!distances) return "";
    if (!distances.has(p.id))
      return `<span>${p.area === "多家分店" ? "請先選分店" : "位置待確認"}</span>`;
    const ref = pocketInfo[p.id].approx || (p.uncertain ? "同名店" : "");
    return `<span class="pocket-distance">${icon("pin", 14)}${ref ? ref + " " : ""}${metersText(distances.get(p.id))}</span>`;
  }
  function statusLine(p) {
    const { open, label, detail, prefix, special, source } = statuses.get(p.id);
    return `<p class="pocket-status${open ? " is-open" : ""}">
      <strong>${prefix ? esc(prefix) + " " : ""}${esc(label)}</strong>
      ${detail ? `<span>${esc(detail)}</span>` : ""}
      ${source ? ext(esc(source), special ? "特別時段" : "一般時段") : ""}
    </p>`;
  }
  function card(p, savedRow) {
    const d = savedRow?.details;
    const badge =
      d && planned(d)
        ? days[d.plan.day][0] + " 已安排"
        : d?.visited
          ? "已去過"
          : d?.priority
            ? "必去"
            : savedRow
              ? "已收藏"
              : "";
    const morning = p.breakfast || p.morning;
    const bookmark = savedRow
      ? '<a class="pocket-saved" href="#saved">' +
        icon("check", 15) +
        badge +
        "</a>"
      : '<button type="button" data-save="' +
        p.id +
        '" aria-label="收藏' +
        esc(p.name) +
        '">' +
        icon("bookmark", 16) +
        "收藏</button>";
    return `<div class="pocket-card">
      ${thumbnail(p)}<div class="pocket-details">
      <div class="wish-tags">${distanceLabel(p)}<span class="pocket-area">${esc(p.area)}</span>${p.tags.map((tag) => `<span>${tag}</span>`).join("")}
        ${p.uncertain ? '<span class="pocket-am">待確認</span>' : ""}
        ${morning ? `<span class="pocket-am">${p.breakfast ? "有早餐" : "早上可吃"}</span>` : ""}</div>
      <h4>${esc(p.name)}</h4>${statusLine(p)}<p>${esc(p.note)}</p>
      ${morning ? `<p class="pocket-hours">${icon("clock", 15)}${esc(morning)} ${ext(p.source, "查看來源")}</p>` : ""}
      </div><div class="actions">${ext(maps(p.query), icon("pin", 16) + "Google Maps", "go")}
      ${p.id.startsWith("ramen-") ? `<a href="#${p.id}">拉麵攻略</a>` : ""}${bookmark}</div>
    </div>`;
  }
  function results() {
    const rows = places();
    const byId = new Map(rows.map((r) => [r.id, r]));
    const groups = filter(rows);
    const matches = groups.flat();
    const count = matches.length;
    const region = regions.get(scope);
    const regionLabel = region ? esc(scope) : "";
    const coverage =
      region && (region.length > 1 || region[0] !== scope)
        ? `<p class="pocket-notice">範圍含${esc(region.join("、"))}</p>`
        : "";
    if (!count)
      return `<div class="empty"><h3 role="status">${regionLabel}${onlyOpen ? "目前沒有符合的營業中店家" : "找不到符合的地點"}</h3>${coverage}<div class="actions">${onlyOpen ? '<button class="go" data-pocket="anyTime">不限營業狀態</button>' : ""}${region ? '<button class="go" data-pocket="widen">改看全部地區</button>' : ""}<button class="go" data-pocket="reset">清除篩選</button></div></div>`;
    const scopeLabel = regionLabel || "全部地區";
    const titles = distances
      ? ["離我最近", "", "", "尚無法計算距離"]
      : [
          "當天行程同區",
          "鄰近街區",
          scope === "trip" ? "其他地區與分店" : scopeLabel,
          "出發前先核對",
        ];
    const nearby = groups[0].length + groups[1].length;
    const summary = distances
      ? scopeLabel + " · 由近到遠"
      : scope !== "trip"
        ? scopeLabel
        : nearby
          ? `行程同區與鄰近街區 · ${nearby} 筆`
          : "附近沒有符合的推薦，以下列出可查詢的地點";
    return `<p class="pocket-count" role="status">${summary}　${onlyOpen ? "營業中 " : "共 "}${count} 筆</p>${coverage}
      ${
        type === "早餐" || matches.some((p) => p.breakfast || p.morning)
          ? '<p class="pocket-notice">「有早餐」提供早餐菜單，「早上可吃」是早開的店。</p>'
          : ""
      }
      ${groups
        .map((group, i) =>
          group.length
            ? `<section class="pocket-section"><h3>${titles[i]} <small>${group.length}</small></h3>
        ${group.map((p) => card(p, byId.get(p.id))).join("")}</section>`
            : "",
        )
        .join("")}`;
  }
  const chip = (t) =>
    `<button type="button" data-pocket="type" aria-pressed="${type === t}" data-kind="${t}">${t}</button>`;
  function moreLabel() {
    return (
      (expanded ? "收合" : mainTypes.includes(type) ? "更多" : type) +
      icon("down", 14)
    );
  }
  function areaOptions() {
    return [
      ["trip", "行程優先"],
      ["all", "全部地區"],
      ...Array.from(regions.keys(), (name) => [name, name]),
    ]
      .map(
        ([value, label]) =>
          `<option value="${esc(value)}" ${scope === value ? "selected" : ""}>${esc(label)}</option>`,
      )
      .join("");
  }
  function page() {
    updateClock(false);
    return `<div id="pocket">
      <div class="pocket-scope">
        <label>行程日期<select id="pocketDay" aria-label="選擇優先顯示的行程日期"><option disabled hidden value="" ${scope === "trip" ? "" : "selected"}>選擇行程日期</option>${dateOptions(scope === "trip" ? day : -1)}</select></label>
        <label>地區<select id="pocketArea" aria-label="篩選口袋名單地區">${areaOptions()}</select></label>
      </div>
      <div id="pocketLocation">${locationControls()}</div>
      <div class="pocket-types" role="group" aria-label="快速篩選">
        ${mainTypes.map(chip).join("")}<button class="${!expanded && !mainTypes.includes(type) ? "pocket-selected" : ""}" data-pocket="more" aria-expanded="${expanded}" aria-controls="pocketMore">${moreLabel()}</button>
      </div>
      <div class="pocket-types" id="pocketMore" ${expanded ? "" : "hidden"}>${moreTypes.map(chip).join("")}</div>
      <input id="pocketSearch" type="search" aria-label="搜尋口袋名單" placeholder="搜尋店名、地區或想吃的料理" value="${esc(query)}">
      <div class="pocket-now">
        <button type="button" data-pocket="open" aria-pressed="${onlyOpen}" aria-controls="pocketResults">只看營業中</button>
        <span>日本時間 <span id="pocketClock">${clock.text}</span></span>
      </div>
      <p class="pocket-notice">依日本時間推算。未查到跨年公告時採一般時段，店休、最後點餐與售完情形請再確認。</p>
      <div id="pocketResults">${results()}</div>
    </div>`;
  }
  function refresh() {
    $('[data-pocket="open"]').setAttribute("aria-pressed", onlyOpen);
    $("#pocketLocation").innerHTML = locationControls();
    $("#pocketResults").innerHTML = results();
    $("#pocketDay").value = scope === "trip" ? day : "";
    $("#pocketArea").value = scope;
    $('[data-pocket="more"]').innerHTML = moreLabel();
    $('[data-pocket="more"]').classList.toggle(
      "pocket-selected",
      !expanded && !mainTypes.includes(type),
    );
    document
      .querySelectorAll("[data-kind]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === type));
  }
  function start() {
    document.addEventListener("visibilitychange", updateClock);
    window.addEventListener("pageshow", updateClock);
    main.addEventListener(
      "error",
      ({ target }) => {
        if (target.matches?.(".pocket-photo img")) target.hidden = true;
      },
      true,
    );
    main.addEventListener("input", ({ target }) => {
      if (target.id !== "pocketSearch") return;
      query = target.value;
      $("#pocketResults").innerHTML = results();
    });
    main.addEventListener("change", ({ target }) => {
      if (target.id === "pocketArea") {
        scope = target.value;
        if (scope === "trip") clearLocation();
        else if (distances) previousScope = scope;
        refresh();
        return;
      }
      if (target.id !== "pocketDay") return;
      clearLocation();
      scope = "trip";
      day = Number(target.value);
      history.replaceState(null, "", "#pocket-" + (day + 1));
      refresh();
    });
    main.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pocket], [data-pocket-photo]");
      if (!b) return;
      if (b.dataset.pocketPhoto) return openPocketPhoto(b.dataset.pocketPhoto);
      switch (b.dataset.pocket) {
        case "open":
          onlyOpen = !onlyOpen;
          break;
        case "anyTime":
          onlyOpen = false;
          break;
        case "locate":
          return locate();
        case "stop":
          if (distances) scope = previousScope;
          clearLocation();
          break;
        case "type":
          type = b.dataset.kind;
          break;
        case "widen":
          scope = "all";
          if (distances) previousScope = scope;
          break;
        case "reset":
          onlyOpen = false;
          clearLocation();
          scope = "trip";
          type = "全部";
          query = $("#pocketSearch").value = "";
          break;
        case "more":
          expanded = !expanded;
          $("#pocketMore").hidden = !expanded;
          b.setAttribute("aria-expanded", expanded);
          break;
      }
      refresh();
    });
  }
  return {
    get active() {
      return active;
    },
    start,
    route,
    page,
    preset,
  };
}
