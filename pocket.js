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
    all = false,
    type = "全部",
    query = "",
    expanded = false;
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
    active = /^pocket(?:-[1-6])?$/.test(hash);
    if (!active) return;
    day = hash === "pocket" ? defaultDay() : Number(hash.slice(-1)) - 1;
    all = false;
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
    for (const p of pocketPlaces) {
      if (
        type === "早餐"
          ? !(p.breakfast || p.morning)
          : type !== "全部" && !p.tags.includes(type)
      )
        continue;
      if (!words.every((word) => index.get(p.id).includes(word))) continue;
      const area = norm(p.area);
      const checkFirst =
        p.uncertain || (!all && p.closedDates?.includes(days[day][0]));
      const rank = checkFirst
        ? 3
        : all
          ? 2
          : districts.has(area)
            ? 0
            : adjacent.has(area)
              ? 1
              : 2;
      groups[rank].push(p);
    }
    if (type === "早餐")
      for (const group of groups)
        group.sort((a, b) => Number(!!b.breakfast) - Number(!!a.breakfast));
    return groups;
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
      <div class="wish-tags"><span class="pocket-area">${esc(p.area)}</span>${p.tags.map((tag) => `<span>${tag}</span>`).join("")}
        ${p.uncertain ? '<span class="pocket-am">待確認</span>' : ""}
        ${morning ? `<span class="pocket-am">${p.breakfast ? "有早餐" : "早上可吃"}</span>` : ""}</div>
      <h4>${esc(p.name)}</h4><p>${esc(p.note)}</p>
      ${morning ? `<p class="pocket-hours">${icon("clock", 15)}${esc(morning)} ${ext(p.source, "查看來源")}</p>` : ""}
      <div class="actions">${ext(maps(p.query), icon("pin", 16) + "Google Maps", "go")}
      ${p.id.startsWith("ramen-") ? `<a href="#${p.id}">拉麵攻略</a>` : ""}${bookmark}</div>
    </div>`;
  }
  function results() {
    const rows = places();
    const byId = new Map(rows.map((r) => [r.id, r]));
    const groups = filter(rows);
    const matches = groups.flat();
    const count = matches.length;
    if (!count)
      return `<div class="empty"><h3>找不到符合的地點</h3><button class="go" data-pocket="reset">清除篩選</button></div>`;
    const titles = [
      "當天行程同區",
      "鄰近街區",
      all ? "全部地區" : "其他地區與分店",
      "出發前先核對",
    ];
    const nearby = groups[0].length + groups[1].length;
    const summary = all
      ? "全部地區"
      : nearby
        ? `行程同區與鄰近街區 · ${nearby} 筆`
        : "附近沒有符合的推薦，以下列出可查詢的地點";
    return `<p class="pocket-count" role="status">${summary}　共 ${count} 筆</p>
      ${
        type === "早餐" || matches.some((p) => p.breakfast || p.morning)
          ? '<p class="pocket-notice">「有早餐」提供早餐菜單，「早上可吃」是早開的店。跨年營業時間請再確認。</p>'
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
  function page() {
    return `<div id="pocket">
      <div class="pocket-scope">
        <select id="pocketDay" aria-label="選擇優先顯示的行程日期"><option disabled hidden value="" ${all ? "selected" : ""}>選擇行程日期</option>${dateOptions(all ? -1 : day)}</select>
        <button data-pocket="scope" aria-pressed="${all}">全部地區</button>
      </div>
      <div class="pocket-types" role="group" aria-label="快速篩選">
        ${mainTypes.map(chip).join("")}<button class="${!expanded && !mainTypes.includes(type) ? "pocket-selected" : ""}" data-pocket="more" aria-expanded="${expanded}" aria-controls="pocketMore">${moreLabel()}</button>
      </div>
      <div class="pocket-types" id="pocketMore" ${expanded ? "" : "hidden"}>${moreTypes.map(chip).join("")}</div>
      <input id="pocketSearch" type="search" aria-label="搜尋口袋名單" placeholder="搜尋店名、地區或想吃的料理" value="${esc(query)}">
      <div id="pocketResults">${results()}</div>
    </div>`;
  }
  function refresh() {
    $("#pocketResults").innerHTML = results();
    $("#pocketDay").value = all ? "" : day;
    $('[data-pocket="more"]').innerHTML = moreLabel();
    $('[data-pocket="more"]').classList.toggle(
      "pocket-selected",
      !expanded && !mainTypes.includes(type),
    );
    $('[data-pocket="scope"]').setAttribute("aria-pressed", all);
    document
      .querySelectorAll("[data-kind]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === type));
  }
  function start() {
    main.addEventListener("input", ({ target }) => {
      if (target.id !== "pocketSearch") return;
      query = target.value;
      $("#pocketResults").innerHTML = results();
    });
    main.addEventListener("change", ({ target }) => {
      if (target.id !== "pocketDay") return;
      all = false;
      day = Number(target.value);
      history.replaceState(null, "", "#pocket-" + (day + 1));
      refresh();
    });
    main.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pocket]");
      if (!b) return;
      switch (b.dataset.pocket) {
        case "type":
          type = b.dataset.kind;
          break;
        case "scope":
          all = !all;
          break;
        case "reset":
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
