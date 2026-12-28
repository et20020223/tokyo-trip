// Fixed stops follow trip.js. Keep flight check-in (an online task) off the map.
const tripStops = [
  [
    [35.7652, 140.386],
    [35.698079, 139.784982],
    [35.69889, 139.77472],
    [35.698079, 139.784982],
    [35.71111, 139.79639],
    [35.71472, 139.79675],
  ],
  [
    [35.49802, 138.76908],
    [35.523271, 138.746542],
    [35.49802, 138.76908],
  ],
  [
    [35.69318, 139.78173],
    [35.456944, 139.631556],
    [35.46619, 139.62214],
    [35.32092, 139.55222],
    [35.31829, 139.55014],
    [35.30184, 139.5254],
  ],
  [
    [35.67611, 139.69917],
    [35.67091, 139.70486],
    [35.6595, 139.70055],
    null,
    [35.658919, 139.697283],
  ],
  [
    [35.64878, 139.64742],
    [35.6712, 139.765],
    [35.6811, 139.7654],
    [35.670883, 139.764465],
  ],
  [
    [35.698079, 139.784982],
    [35.7728, 140.3871],
    [35.7728, 140.3871],
    [25.0777, 121.2328],
  ],
];
function createTripMap({
  rows,
  originals,
  planned,
  esc,
  store,
  action,
  areas,
  sortTime = (s) => s,
}) {
  const valid = (p) =>
    Array.isArray(p) &&
    p.length === 2 &&
    p.every(Number.isFinite) &&
    Math.abs(p[0]) <= 85 &&
    Math.abs(p[1]) <= 180;
  const recovered = new Map();
  let day = -1,
    radius = 1000,
    filter = "all",
    destroy = () => {},
    generation = 0;
  const { distance, norm } = mapImport;
  const meters = (m) =>
    m < 10
      ? "10 公尺內"
      : m < 995
        ? "約 " + Math.round(m / 10) * 10 + " 公尺"
        : "約 " + (m / 1000).toFixed(1) + " 公里";
  function key(row) {
    return JSON.stringify([row.id, row.details.map, row.details.source]);
  }
  // Mall location from OSM node 13012902081. The shop listing confirms the South building, 2F.
  const jumpShop = {
    point: [35.6611547, 139.7017118],
    label: "MIYASHITA PARK South 2F · 南棟參考位置",
    source:
      "https://mitsui-shopping-park.com/urban/miyashita/store/3321255.html",
  };
  function buildingLocation(d) {
    return [d.name, d.jp].some((name) =>
      ["rofjbyjumpshopshibuya", "rofjbyjumpshoppopupshopinshibuya"].includes(
        norm(name),
      ),
    )
      ? jumpShop
      : null;
  }
  function googleMap(x) {
    const d = x.row?.details;
    const saved = d?.map?.trim();
    const link =
      saved && /^https?:\/\//i.test(saved) && mapImport.parse(saved)
        ? esc(new URL(saved).href)
        : "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent(
            [d?.jp || x.name, d?.address || x.location || d?.area]
              .filter(Boolean)
              .join(" "),
          );
    return ext(link, icon("pin", 15) + "Google Maps");
  }
  function point(row) {
    const d = row.details;
    if (valid(d.point)) return d.point;
    const link = mapImport.parse(d.map || "");
    if (valid(link?.coords)) return link.coords;
    if (valid(recovered.get(key(row)))) return recovered.get(key(row));
    for (const name of [d.jp, d.mapPhoto?.guide, link?.name, d.name]) {
      if (!name) continue;
      const guide = mapImport
        .inGuide({ name })
        .find((x) => !x.confirm || x.address === d.address);
      if (valid(guide?.point)) return guide.point;
    }
    return buildingLocation(d)?.point || null;
  }
  // Start the pin editor near the selected district. Never save this fallback automatically.
  function districtCenter(area) {
    const district = {
      淺草橋: [0, 1],
      秋葉原: [0, 2],
      淺草: [0, 4],
      河口湖: [1, 0],
      橫濱: [2, 2],
      鎌倉: [2, 3],
      稻村崎: [2, 5],
      明治神宮: [3, 0],
      原宿: [3, 1],
      澀谷: [3, 2],
      豪德寺: [4, 0],
      銀座: [4, 1],
      東京車站: [4, 2],
      成田: [5, 1],
    };
    const name = Object.keys(district).find((k) => norm(k) === norm(area));
    if (!name) return null;
    const [d, i] = district[name];
    return tripStops[d][i];
  }
  function stop(d, i, row = null) {
    const [time, name, , , location] = days[d][4][i];
    return {
      id: eventId(d, i),
      name,
      time,
      location,
      point: tripStops[d][i],
      kind: "stop",
      d,
      row,
    };
  }
  function entries() {
    return rows().map((row) => {
      const { details: a, id } = row;
      if (originals.has(id)) {
        const d = Number(id.split("-")[0]);
        const i = days[d][4].indexOf(originals.get(id));
        return stop(d, i, row);
      }
      const d = planned(a) ? a.plan.day : null;
      const location = point(row);
      const building = buildingLocation(a);
      return {
        id,
        name: a.name,
        point: location,
        building: location === building?.point ? building : null,
        row,
        d,
        time: d === null ? "" : a.plan.time,
        kind: a.visited ? "visited" : d !== null ? "planned" : "wish",
      };
    });
  }
  function anchors(d, all) {
    const stops = days[d][4].map((_, i) => stop(d, i)).filter((x) => x.point);
    for (const x of all)
      if (x.kind !== "stop" && x.d === d && x.point) stops.push(x);
    return stops.sort((a, b) =>
      sortTime(a.time).localeCompare(sortTime(b.time)),
    );
  }
  function recommendations(d, limit = 1000, all = entries()) {
    const base = anchors(d, all);
    return all
      .flatMap((x) => {
        if (x.kind !== "wish" || !x.point) return [];
        let near = null,
          metres = Infinity;
        for (const s of base) {
          const delta = distance(s.point, x.point);
          if (delta < metres) {
            metres = delta;
            near = s;
          }
        }
        if (!near || metres > limit) return [];
        const labels = [x.name, x.row.details.jp].filter(Boolean).map(norm);
        if (
          base.some(
            (s) =>
              distance(s.point, x.point) < 60 &&
              [s.name, s.location, s.row?.details.jp].some(
                (v) => v && labels.some((l) => l && norm(v).includes(l)),
              ),
          )
        )
          return [];
        return [{ ...x, near, metres }];
      })
      .sort(
        (a, b) =>
          a.metres - b.metres ||
          Number(!!b.row.details.priority) - Number(!!a.row.details.priority),
      );
  }
  function bestDay(row) {
    const pt = point(row);
    if (!pt) return;
    const all = entries();
    let best,
      min = 2001;
    days.forEach((_, d) =>
      anchors(d, all).forEach((s) => {
        const delta = distance(s.point, pt);
        if (s.id !== row.id && delta < min) {
          min = delta;
          best = d;
        }
      }),
    );
    return best;
  }
  const walk = (x) =>
    ext(
      "https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=" +
        x.near.point.join(",") +
        "&destination=" +
        x.point.join(","),
      icon("walk", 16) + "步行路線",
    );
  const nearText = (x) => esc(x.near.name) + " · 直線" + meters(x.metres);
  function nearby(d) {
    const all = entries(),
      matches = recommendations(d, 1000, all);
    const fallback = all.filter(
      (x) =>
        !x.point && x.kind === "wish" && areas[d].includes(x.row.details.area),
    );
    const link = `<a href="#saved-map-${d + 1}">${icon("map", 17)}收藏地圖 ${icon("right", 14)}</a>`;
    if (!matches.length && !fallback.length)
      return `<div class="route-map-link">${link}</div>`;
    return `<section class="route-picks"><div class="route-head"><h3>順路去看看</h3>${link}</div>
      ${matches
        .slice(0, 3)
        .map(
          (x) =>
            `<div class="route-pick"><div><b>${esc(x.name)}</b><small>${nearText(x)}</small></div><div>${walk(x)}${store.user ? action("today", "排進今天", x.id, "go") : ""}</div></div>`,
        )
        .join("")}
      ${matches.length > 3 ? `<a href="#saved-map-${d + 1}">還有 ${matches.length - 3} 個順路地點 →</a>` : ""}
      ${fallback.length ? `<p>同區待定位 · ${fallback.map((x) => esc(x.name)).join("、")} <a href="#saved-map">補上位置</a></p>` : ""}
    </section>`;
  }
  const labels = {
    wish: "想去",
    planned: "已安排",
    visited: "已去過",
    stop: "原訂行程",
  };
  function page() {
    return `<section id="atlas" aria-label="收藏地圖">
      <div class="atlas-controls">
        <label>${icon("calendar", 18)}<select aria-label="查看日期" id="mapDay"><option value="-1">全部收藏</option>${days.map(([date, , title], i) => `<option value="${i}" ${i === day ? "selected" : ""}>${date} · ${esc(title)}</option>`).join("")}</select></label>
        ${
          day < 0
            ? `<label><select id="mapFilter" aria-label="收藏狀態">${Object.entries(
                { all: "全部狀態", ...labels },
              )
                .map(
                  ([k, v]) =>
                    `<option value="${k}" ${k === filter ? "selected" : ""}>${v}</option>`,
                )
                .join("")}</select></label>`
            : `<label><select id="mapRadius" aria-label="推薦範圍">${[500, 1000, 2000].map((r) => `<option value="${r}" ${r === radius ? "selected" : ""}>${r === 500 ? "500 公尺" : r / 1000 + " 公里"}內</option>`).join("")}</select></label><a href="#day-${day + 1}">當日行程 ${icon("right", 14)}</a>`
        }
        <span class="atlas-legend">${Object.entries(labels)
          .map(([k, v]) => `<span><i class="dot-${k}"></i>${v}</span>`)
          .join("")}</span>
      </div>
      <div class="atlas-layout">
        <div class="atlas-left">
          <div class="atlas-frame"><div id="tripTiles" role="region" aria-label="可縮放的旅遊地圖"></div>
          <button id="fitPins" type="button">${icon("map", 16)}顯示全部</button>
          <div class="map-target" hidden></div>
          <div id="tileNotice" role="status" hidden>底圖暫時無法載入，仍可查看地點與距離。</div></div>
          <div id="pinPanel" hidden></div>
          <p class="atlas-note">${day < 0 ? "點選標記或清單查看地點，數字表示重疊的地點數。" : "依各站直線距離推薦未安排、未去過的收藏。點「顯示全部」查看整天行程。"}</p>
        </div>
        <div class="atlas-index" id="mapIndex"></div>
      </div>
    </section>`;
  }
  function mount() {
    const root = document.getElementById("atlas");
    if (!root) return;
    const token = ++generation;
    const get = (sel) => root.querySelector(sel);
    const panel = get("#pinPanel"),
      index = get("#mapIndex"),
      frame = get(".atlas-frame"),
      notice = get("#tileNotice");
    const canvas = get("#tripTiles");
    const map = window.L
      ? L.map(canvas, {
          scrollWheelZoom: false,
          minZoom: 2,
          maxZoom: 19,
          attributionControl: false,
        }).setView([35.684, 139.762], 12)
      : null;
    let selected = [],
      byId = new Map(),
      editing = null,
      lookup = 0,
      resize;
    const pins = map && L.layerGroup().addTo(map);
    let tiles;
    function offline() {
      notice.hidden = navigator.onLine && !!map;
    }
    offline();
    window.addEventListener("offline", offline);
    window.addEventListener("online", offline);
    if (map) {
      L.control
        .attribution({ prefix: false })
        .addTo(map)
        .addAttribution(
          '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>',
        );
      tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        referrerPolicy: "strict-origin",
      });
      let ok = false;
      tiles.on("loading", () => (ok = false));
      tiles.on("tileload", () => {
        ok = true;
        notice.hidden = true;
      });
      tiles.on("load", () => {
        if (!ok && !canvas.querySelector(".leaflet-tile-loaded"))
          notice.hidden = false;
      });

      if (window.ResizeObserver) {
        resize = new ResizeObserver(() => map.invalidateSize({ pan: false }));
        resize.observe(canvas);
      }
    }
    const status = (x) =>
      x.near
        ? nearText(x)
        : [
            labels[x.kind],
            x.d !== null ? days[x.d][0] + " " + x.time : x.row?.details.area,
          ]
            .filter(Boolean)
            .map(esc)
            .join(" · ");
    const button = (cmd, label, id, cls = "") =>
      `<button type="button" class="${cls}" data-geo="${cmd}" data-key="${esc(id)}">${label}</button>`;
    const adjust = (x) =>
      store.user && x.kind !== "stop"
        ? button("locate", x.point ? "修正位置" : "補上位置", x.id, "pin-fix")
        : "";
    function detail(x) {
      const d = x.row?.details;
      const nav = googleMap(x) + (x.near ? walk(x) : "");
      const building = x.building
        ? ext(x.building.source, esc(x.building.label))
        : "";
      return `<div class="pin-details"><b>${esc(x.name)}</b><small>${status(x)}</small>
      ${d?.address ? `<small>${esc(d.address)}</small>` : ""}${d?.hours ? `<small>${esc(d.hours)}</small>` : ""}
      ${building ? `<small>${building}</small>` : ""}
      <div class="actions">${nav}${
        x.kind === "stop"
          ? `<a href="#day-${x.d + 1}">當日行程</a>`
          : store.user
            ? action(
                x.near ? "today" : "plan",
                x.near ? "排進今天" : x.d === null ? "加入行程" : "調整行程",
                x.id,
                "go",
              ) + adjust(x)
            : ""
      }</div></div>`;
    }
    function openPin(list) {
      if (!map || editing) return;
      L.popup({
        maxWidth: 265,
        minWidth: 180,
        maxHeight: Math.min(245, canvas.clientHeight - 90),
        autoPanPadding: [24, 26],
        offset: [0, -18],
      })
        .setLatLng(list[0].point)
        .setContent(list.map(detail).join(""))
        .openOn(map);
    }
    function drawPins() {
      if (!map) return;
      pins.clearLayers();
      const groups = [];
      for (const x of selected) {
        const px = map.latLngToLayerPoint(x.point);
        const group = groups.find((g) => g.px.distanceTo(px) < 35);
        if (group) group.items.push(x);
        else groups.push({ px, items: [x] });
      }
      for (const { items } of groups) {
        const x = items[0],
          many = items.length > 1;
        const title = items.map((p) => p.name).join("、");
        const marker = L.marker(x.point, {
          title,
          icon: L.divIcon({
            className: "geo-marker",
            iconSize: [34, 34],
            html: `<span class="dot-${many ? "cluster" : x.kind}">${many ? items.length : icon({ stop: "calendar", wish: "bookmark", visited: "check", planned: "pin" }[x.kind], 17)}</span>`,
          }),
        }).addTo(pins);
        marker.getElement().setAttribute("aria-label", title);
        marker.on("click", () => {
          if (editing) return;
          if (
            many &&
            map.getZoom() < 18 &&
            items.some((y) => distance(x.point, y.point) > 10)
          ) {
            map.fitBounds(
              items.map((p) => p.point),
              {
                paddingTopLeft: [46, 92],
                paddingBottomRight: [46, 48],
                maxZoom: 18,
              },
            );
          } else openPin(items);
        });
      }
    }
    function fit(points = selected) {
      if (!map) return;
      map.closePopup();
      if (points.length)
        map.fitBounds(
          points.map((x) => x.point),
          {
            paddingTopLeft: [46, 92],
            paddingBottomRight: [46, 48],
            maxZoom: 16,
            animate: false,
          },
        );
      else map.setView([35.684, 139.762], 12, { animate: false });
    }
    function item(x) {
      const mark = `<i class="dot-${x.kind}"></i>`;
      const title = `${mark}<span><b>${esc(x.name)}</b><small>${status(x)}</small></span>`;
      return `<div class="pin-row">${x.point ? button("focus", title, x.id, "pin-focus") : `<div class="pin-focus">${title}</div>`}
      ${!x.point ? `<div class="pin-actions">${googleMap(x)}${adjust(x)}</div>` : x.near && store.user ? action("today", "排進今天", x.id, "go") : `<span class="pin-more" aria-hidden="true">${icon("right", 17)}</span>`}</div>`;
    }
    function refresh() {
      const all = entries();
      const daily = day !== -1;
      const base = daily ? anchors(day, all) : [];
      const list = daily
        ? recommendations(day, radius, all)
        : all.filter((x) => filter === "all" || x.kind === filter);
      selected = [...list, ...base].filter((x) => x.point);
      byId = new Map([...all, ...selected].map((x) => [x.id, x]));
      const missing = (daily ? all : list).filter(
        (x) => !x.point && x.kind !== "stop",
      );
      const onlineOnly = list.filter((x) => !x.point && x.kind === "stop");
      const heading = (s, n) => `<h3>${s}<span>${n}</span></h3>`;
      index.innerHTML =
        heading(
          daily ? "順路推薦" : "已定位收藏",
          list.filter((x) => x.point).length,
        ) +
        (list.some((x) => x.point)
          ? list
              .filter((x) => x.point)
              .map(item)
              .join("")
          : `<p>${daily ? "附近沒有待安排的收藏，可放大推薦範圍。" : all.length ? "目前篩選下沒有已定位的收藏。" : "收藏店家或景點，就能在這裡查看。選擇日期，也可以直接探索原訂行程。"}</p>`) +
        (base.length
          ? heading("當日行程", base.length) + base.map(item).join("")
          : "") +
        (missing.length
          ? heading("待定位", missing.length) +
            "<p>這些收藏缺少座標。點「補上位置」可從 Google Maps 帶入位置，或在地圖上標記。</p>" +
            missing.map(item).join("")
          : "") +
        (onlineOnly.length
          ? heading("無實體地點", onlineOnly.length) +
            onlineOnly.map(item).join("")
          : "");
      // A distant airport can otherwise collapse all local recommendations into one pin.
      const focus =
        daily && list.length ? list.flatMap((x) => [x, x.near]) : selected;
      fit(focus);
      drawPins();
      if (map && !map.hasLayer(tiles)) tiles.addTo(map);
    }

    const centerFrame = () => frame.scrollIntoView({ block: "center" });
    let options = [];
    function locate(x) {
      if (!store.user || !map || !x.row || x.kind === "stop") return;
      lookup++;
      editing = x;
      map.closePopup();
      pins.clearLayers();
      get(".map-target").hidden = false;
      get("#fitPins").disabled = true;
      panel.hidden = false;
      const local = districtCenter(x.row.details.area);
      map.setView(
        x.point || local || [35.684, 139.762],
        x.point ? 17 : local ? 15 : 12,
        { animate: false },
      );
      panel.innerHTML = `<b>定位「${esc(x.name)}」</b><p>點一下地圖或拖曳，讓十字對準店家或景點。</p>
        <div class="geo-pin-input">
          <input id="pinInput" type="text" aria-label="Google Maps 連結或座標" placeholder="貼上 Google Maps 連結或座標">
          ${button("from-map", "帶入座標", x.id, "go")}
        </div>
        <div class="actions">${button("save", "儲存位置", x.id, "go")}${googleMap(x)}${button("find", "搜尋店名與地址", x.id)}${button("cancel", "取消", x.id)}</div>
        <div class="geo-results" role="status"></div>`;
      get('[data-geo="save"]').disabled = !x.point;
      centerFrame();
    }
    function cancel() {
      lookup++;
      editing = null;
      panel.hidden = true;
      get(".map-target").hidden = true;
      get("#fitPins").disabled = false;
      refresh();
    }
    async function find() {
      const current = ++lookup;
      const el = get(".geo-results"),
        d = editing.row.details;
      el.textContent = "正在查詢 OpenStreetMap…";
      try {
        const name = d.jp || d.name;
        let found = await mapImport.geocode({
          name,
          address: d.address || d.area,
        });
        if (!found.length && (d.address || d.area))
          found = await mapImport.geocode({ name });
        if (current !== lookup || generation !== token) return;
        options = found.filter((x) => valid(x.point));
        el.innerHTML = options.length
          ? "點選候選位置，再確認十字位置並儲存。" +
            options
              .map((x, i) =>
                button(
                  "candidate",
                  esc([x.name, x.address].filter(Boolean).join(" · ")),
                  i,
                ),
              )
              .join("")
          : "查無結果，請直接移動地圖定位。";
      } catch {
        if (current === lookup)
          el.textContent = "暫時無法查詢，請直接移動地圖定位。";
      }
    }
    async function fromMap() {
      const current = ++lookup;
      const value = get("#pinInput").value.trim();
      const output = get(".geo-results");
      output.textContent = "正在讀取座標…";
      try {
        const point =
          mapImport.coordinates(value) ||
          (await mapImport.resolve(value)).coords;
        if (current !== lookup || generation !== token) return;
        if (!valid(point)) throw Error();
        map.setView(point, 18, { animate: false });
        get('[data-geo="save"]').disabled = false;
        output.textContent = "已帶入座標。確認十字位置後，按「儲存位置」。";
      } catch {
        if (current !== lookup || generation !== token) return;
        output.textContent =
          "這個連結沒有可用的座標。可在 Google Maps 長按地點釘選，複製經緯度貼上，或拖曳本站地圖定位。";
      }
    }
    function enableSave() {
      if (editing) get('[data-geo="save"]').disabled = false;
    }
    map?.on("dragend", enableSave);
    map?.on("zoomend", () => {
      if (!editing) drawPins();
    });
    map?.on("click", (e) => {
      if (editing) {
        map.panTo(e.latlng, { animate: false });
        enableSave();
      }
    });
    get("#fitPins").onclick = () => fit();
    get("#mapDay").onchange = (e) => {
      const d = Number(e.target.value);
      location.hash = d < 0 ? "saved-map" : "saved-map-" + (d + 1);
    };
    get("#mapFilter, #mapRadius").onchange = (e) => {
      if (day < 0) filter = e.target.value;
      else radius = Number(e.target.value);
      cancel();
    };
    root.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-geo]");
      if (!btn) return;
      if (!map) return notify("地圖載入失敗，請重新整理。");
      const { geo, key } = btn.dataset;
      const x = byId.get(key);
      if (geo === "focus" && x?.point) {
        if (editing) cancel();
        map.setView(x.point, Math.max(map.getZoom(), 16), { animate: false });
        openPin([x]);
        centerFrame();
      } else if (geo === "locate" && x) locate(x);
      else if (editing) {
        if (geo === "cancel") cancel();
        if (geo === "find") find();
        if (geo === "from-map") fromMap();
        if (geo === "candidate" && options[key]) {
          map.setView(options[key].point, 18, { animate: false });
          enableSave();
          centerFrame();
        }
        if (geo === "save" && store.user) {
          const row = editing.row,
            pt = map.getCenter().wrap();
          const point = [pt.lat, pt.lng].map((n) => Number(n.toFixed(6)));
          if (!valid(point)) return notify("請調整位置後再儲存");
          btn.disabled = true;
          try {
            await store.commit(row.id, row, { ...row.details, point });
            if (token === generation) cancel();
            notify("已儲存地點位置");
          } catch (err) {
            notify(err.message || "儲存失敗，請稍後再試。");
          } finally {
            btn.disabled = false;
          }
        }
      }
    });
    refresh();
    // Recover only explicit references. Do not send names or addresses in the background.
    async function recover() {
      for (const x of entries()) {
        if (token !== generation || !navigator.onLine) return;
        if (x.point || x.kind === "stop" || recovered.has(key(x.row))) continue;
        const d = x.row.details;
        if (
          !mapImport.parse(d.map || "")?.short &&
          !String(d.source).startsWith("https://www.openstreetmap.org/")
        )
          continue;
        const pt = await mapImport.savedPoint(d).catch(() => null);
        if (token !== generation) return;
        if (valid(pt)) {
          recovered.set(key(x.row), pt);
          if (!editing) refresh();
        }
      }
    }
    function connected() {
      tiles?.redraw();
      recover();
    }
    window.addEventListener("online", connected);
    recover();
    destroy = () => {
      generation++;
      lookup++;
      resize?.disconnect();
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", offline);
      window.removeEventListener("online", connected);
      map?.remove();
      destroy = () => {};
    };
  }
  return {
    mount,
    page,
    nearby,
    bestDay,
    districtCenter,
    entries,
    recommendations,
    anchors,
    point,
    destroy() {
      destroy();
    },
    reset() {
      recovered.clear();
      radius = 1000;
      filter = "all";
    },
    get day() {
      return day;
    },
    set day(v) {
      day = v;
    },
  };
}
