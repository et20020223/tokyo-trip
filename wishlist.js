const wishlist = (() => {
  const store = wishStore;
  const modal = document.getElementById("wishDialog");
  const shops = new Map(shopList.map((s) => [shopLink(s), s]));
  const originals = new Map();
  days.forEach((day, d) =>
    day[4].forEach((entry, i) => originals.set(eventId(d, i), entry)),
  );
  const categories = ["景點", "拉麵", "餐廳", "咖啡甜點", "購物", "其他"];
  const areas = [
    ["淺草橋", "淺草", "秋葉原"],
    ["河口湖"],
    ["橫濱", "鎌倉", "稻村崎"],
    ["明治神宮", "原宿", "澀谷"],
    ["豪德寺", "銀座", "東京車站"],
    ["成田", "淺草橋"],
  ];
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const url = (str) => {
    try {
      const u = new URL(str);
      if (/^https?:$/.test(u.protocol)) return esc(u.href);
    } catch {}
    return "";
  };
  let legacy = [];
  try {
    legacy = [
      ...new Set(JSON.parse(localStorage.getItem("tokyo:saved") || "[]")),
    ].filter((k) => shops.has(k) || originals.has(k));
  } catch {}
  function preset(id) {
    const s = shops.get(id);
    if (s)
      return {
        name: s.name,
        jp: s.jp,
        area: s.area,
        category: "拉麵",
        address: s.address || duckAddress,
        hours: s.hours,
      };
    if (originals.has(id)) return { name: originals.get(id)[1] };
  }
  const rows = () =>
    store.user ? store.rows : legacy.map((id) => ({ id, details: preset(id) }));
  const keys = () => new Set(rows().map((r) => r.id));
  const places = () => rows().filter((r) => !originals.has(r.id));
  const blobUrls = new Map();
  let tab = "places",
    query = "",
    filter = "",
    category = "",
    area = "",
    pending,
    working = false;
  const action = (type, label, id = "", style = "") =>
    `<button type="button" class="${style}" data-w="${type}" data-id="${esc(id)}">${label}</button>`;
  const option = (val, label, selected) =>
    `<option value="${esc(val)}" ${String(val) === String(selected) ? "selected" : ""}>${esc(label)}</option>`;
  const dateOptions = (day) =>
    days
      .map(([date, , title], i) => option(i, date + " " + title, day))
      .join("");
  const resetFilters = () => {
    query = filter = category = area = "";
  };
  // Leaflet owns the map DOM. Keep the viewport and any pin edit on an unchanged sync.
  let mountedRevision;
  function revision() {
    return JSON.stringify([
      store.user?.id,
      legacy,
      store.rows.map((r) => [r.id, r.revision]),
    ]);
  }
  function update(reset = false) {
    if (reset) {
      modal.close();
      pending = null;
      resetFilters();
      geo.reset();
      if (!onMap()) tab = "places";
    }
    for (const [path, src] of blobUrls)
      if (!store.photos.has(path)) {
        URL.revokeObjectURL(src);
        blobUrls.delete(path);
      }
    saved = keys();
    main
      .querySelectorAll("[data-save]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", saved.has(b.dataset.save)),
      );
    if (area && !places().some((r) => r.details.area === area)) area = "";
    if (
      !reset &&
      view === "saved" &&
      onMap() &&
      mountedRevision === revision() &&
      main.querySelector("#atlas")
    ) {
      const state = document.getElementById("wishSync");
      if (state) state.textContent = store.status;
      return;
    }
    if (view === "saved" || view === "day") {
      const active = document.activeElement,
        focus = main.contains(active) && active.id,
        pos = active.selectionStart;
      const html = view === "saved" ? page() : itinerary();
      if (main.innerHTML !== html) {
        geo.destroy();
        main.innerHTML = html;
        mount();
      }
      railLive.render();
      const next = focus && document.getElementById(focus);
      if (next) {
        next.focus({ preventScroll: true });
        if (pos != null) next.setSelectionRange(pos, pos);
      }
    }
  }
  function photo(row) {
    const { photo_path: path, id } = row;
    const shop = shops.get(id);
    if (store.photos.has(path) && !blobUrls.has(path))
      blobUrls.set(path, URL.createObjectURL(store.photos.get(path)));
    const src =
      blobUrls.get(path) ||
      (!path && mapImport.photoData(row.details.mapPhoto)?.[0]) ||
      shop?.photos[shop.cover][0];
    return src
      ? `<img class="wish-photo" src="${esc(src)}" alt="" referrerpolicy="no-referrer" />`
      : "";
  }
  function planned(d) {
    return (
      d.plan &&
      Number.isInteger(d.plan.day) &&
      days[d.plan.day] &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(d.plan.time)
    );
  }
  function card(row, inDay = false) {
    const { id, details: d } = row,
      plan = planned(d) ? d.plan : null;
    const imported = !row.photo_path && mapImport.photoData(d.mapPhoto);
    const tags = [
      d.area,
      d.category,
      d.priority ? "必去" : "",
      d.visited ? "已去過" : "",
    ].filter(Boolean);
    const unknownName =
      !!mapImport.parse(d.map || "") && mapImport.isAddress(d.name);
    const name = unknownName ? "待確認店名" : d.name;
    const address = inDay
      ? mapImport.cleanAddress(d.address, unknownName ? d.jp : d.name) ||
        (unknownName ? d.name : "")
      : "";
    const details = [
      [d.hours, d.closed && "公休 " + d.closed].filter(Boolean).join(" · "),
      d.budget && "預算 " + d.budget,
      d.menu && "想點 " + d.menu,
      d.notes,
    ].filter(Boolean);
    const map =
      url(d.map) ||
      esc(
        maps([d.jp || d.name, d.address || d.area].filter(Boolean).join(" ")),
      );
    const stamp = plan
      ? `<a class="wish-plan" href="#day-${plan.day + 1}">${icon("calendar", 15)}${inDay ? "我的安排" : esc(days[plan.day][0]) + " " + esc(plan.time)} · ${esc(plan.duration)} 分鐘</a>`
      : "";
    const removeButton =
      store.user && !inDay
        ? `<button type="button" class="wish-trash" data-w="remove" data-id="${esc(id)}" aria-label="移除收藏：${esc(name)}" title="移除收藏">${icon("trash", 19)}</button>`
        : "";
    return `<div class="wish-card">${removeButton}${photo(row)}<div class="wish-text">
      <div class="wish-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}${stamp}</div>
      <h3>${esc(name)}</h3>
      ${!unknownName && d.jp && mapImport.norm(d.jp) !== mapImport.norm(d.name) ? `<small lang="ja">${esc(d.jp)}</small>` : ""}
      ${address ? `<p class="wish-address">${icon("pin", 16)}<span>${esc(address)}</span></p>` : ""}
      ${details.map((line) => `<p>${esc(line)}</p>`).join("")}
      <div class="actions">${store.user ? action("plan", plan ? "調整行程" : "加入每日行程", id, "go") : ""}
      ${ext(map, icon("pin", 15) + "Google Maps")}${shops.has(id) ? `<a href="#${id}">拉麵攻略</a>` : ""}
      ${url(d.source) ? ext(url(d.source), d.fromOSM ? "© OpenStreetMap 貢獻者" : "來源") : ""}
      ${imported ? ext(esc(imported[1]), "照片 · " + esc(imported[2])) : ""}
      ${store.user ? action("edit", "編輯", id) + action("visit", d.visited ? "改為想去" : "標記已去", id) : ""}</div>
    </div></div>`;
  }
  // Approximate slots are only sort keys. Preserve the original labels on screen.
  const slots = {
    早上: "08:00",
    上午: "10:00",
    白天: "11:00",
    中午: "12:00",
    下午: "14:00",
    返程: "17:00",
    傍晚: "17:00",
    晚餐: "18:00",
    晚上: "19:00",
  };
  function sortTime(label) {
    const start = label.split("～")[0];
    return slots[start] || start;
  }
  function timeline(day, items) {
    const list = items.map(([at, , , , location], i) => ({
      at: sortTime(at),
      location,
      html: item(day, i),
    }));
    for (const r of places()) {
      const d = r.details;
      if (!planned(d) || d.plan.day !== day) continue;
      list.push({
        at: d.plan.time,
        location: [d.jp || d.name, d.address || d.area]
          .filter(Boolean)
          .join(" "),
        html: `<li class="event"><div class="when">${esc(d.plan.time)}</div>${card(r, true)}</li>`,
      });
    }
    return list.sort((a, b) => a.at.localeCompare(b.at));
  }
  function nearby(day) {
    return geo.nearby(day);
  }
  function onMap() {
    return tab === "map";
  }
  function route(hash) {
    geo.destroy();
    if (/^saved-map(?:-[1-6])?$/.test(hash)) {
      tab = "map";
      geo.day = hash === "saved-map" ? -1 : Number(hash.slice(-1)) - 1;
    } else if (onMap()) tab = "places";
  }
  function mount() {
    if (view === "saved" && onMap()) {
      mountedRevision = revision();
      geo.mount();
    }
  }
  const empty = (title, desc, link = "") =>
    `<div class="empty">${icon("bookmark", 30)}<h3>${title}</h3><p>${desc}</p>${link}</div>`;
  function list() {
    if (tab === "events") {
      const sections = days
        .map(([date, , name, , items], d) => {
          const cards = items
            .map((_, i) => (saved.has(eventId(d, i)) ? item(d, i) : ""))
            .join("");
          return cards
            ? `<div class="dayheading"><a href="#day-${d + 1}">${date}　${name}${icon("right")}</a></div><ol>${cards}</ol>`
            : "";
        })
        .join("");
      return (
        sections ||
        empty(
          "還沒有收藏的行程",
          "點每日行程右上角的書籤，就能快速找到這一站。",
          '<a href="#day-1">看每日行程 →</a>',
        )
      );
    }
    const all = places();
    if (!all.length)
      return empty(
        "下一站，想去哪裡？",
        "記下想吃的店、想逛的街區，選好時間就能排進每日行程。",
        '<a href="#ramen">從拉麵攻略找一家店 →</a>',
      );
    const search = query.trim().toLowerCase();
    return (
      all
        .filter(
          ({ details: d }) =>
            (!category || category === d.category) &&
            (!area || area === d.area) &&
            (!filter ||
              (filter === "plan"
                ? planned(d)
                : filter === "free"
                  ? !planned(d)
                  : filter === "new"
                    ? !d.visited
                    : d[filter])) &&
            Object.values(d).some((v) =>
              String(v).toLowerCase().includes(search),
            ),
        )
        .sort(
          (a, b) => Number(!!b.details.priority) - Number(!!a.details.priority),
        )
        .map((row) => card(row))
        .join("") ||
      empty(
        "沒有符合的地點",
        "試試其他關鍵字或地區。",
        action("clear", "清除篩選", "", "go"),
      )
    );
  }
  function page() {
    const user = store.user,
      all = places(),
      districts = [...new Set(all.map((r) => r.details.area).filter(Boolean))];
    const select = (id, title, opts, val) =>
      `<select id="${id}" aria-label="${title}">${option("", title, val)}${opts.map((o) => option(o, o, val)).join("")}</select>`;
    const status = user
      ? `<span>${esc(user.email)} · <span id="wishSync">${store.status}</span></span>${action("sync", "重新同步")}${action("logout", "登出")}`
      : `<span>自由瀏覽，收藏時才需要登入。</span>${store.enabled ? action("login", "使用 Google 登入", "", "go") : ""}`;
    return `<div class="${onMap() ? "wish-atlas" : "columns"}"><section class="wish-main">
      <div class="wish-heading"><h2>我的收藏</h2>${action("new", "＋ 新增地點", "", "wish-primary")}</div>
      <div class="wish-account">${status}</div>
      ${!user && !store.enabled ? '<p class="wish-hint">雲端收藏尚未啟用，原有書籤仍可在這台裝置查看。</p>' : ""}
      ${legacy.length ? `<div class="wish-hint">此裝置有 ${legacy.length} 筆舊書籤。${user ? action("import", "匯入此帳號", "", "go") : "登入後可選擇匯入。"}</div>` : ""}
      <div class="wish-tabs">${action("places", "想去清單 · " + all.length, "", tab === "places" ? "selected" : "")}${action("events", "已收藏行程 · " + (saved.size - all.length), "", tab === "events" ? "selected" : "")}<a class="${onMap() ? "selected" : ""}" href="#saved-map">${icon("map", 16)}地圖</a></div>
      ${
        tab === "places" && all.length
          ? `<div class="wish-filters"><input type="search" id="wishQuery" placeholder="搜尋店名、地址、筆記" aria-label="搜尋收藏" value="${esc(query)}">
      ${select("wishArea", "全部地區", districts, area)}${select("wishCategory", "全部分類", categories, category)}
      <select id="wishFilter" aria-label="狀態">${Object.entries({
        "": "全部狀態",
        new: "想去",
        priority: "必去",
        plan: "已安排",
        free: "未安排",
        visited: "已去過",
      })
        .map(([k, v]) => option(k, v, filter))
        .join("")}</select></div>`
          : ""
      }
      ${onMap() ? geo.page() : `<div id="wishList">${list()}</div>`}</section>${onMap() ? "" : sidebar()}</div>`;
  }

  function show(title, body, submit, callback, extra = "") {
    pending = callback;
    modal.innerHTML = `<form id="wishForm">
    <div class="wish-heading"><h2 id="wishTitle">${esc(title)}</h2>${action("cancel", icon("x") + "<span>關閉</span>")}</div>
    ${body}<p id="wishError" role="alert"></p>
    <div class="wish-footer">${extra}<button class="wish-primary">${submit}</button></div></form>`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function signin(intent = {}) {
    if (!store.enabled)
      return show(
        "雲端收藏尚未啟用",
        "<p>網站還在設定 Google 登入。你可以繼續查看每日行程、時刻表和拉麵攻略。</p>",
        "繼續瀏覽",
        () => {},
      );
    show(
      "登入我的收藏",
      "<p>登入後可在手機和電腦同步想去清單與每日安排。這台裝置會保留離線副本，使用公用裝置時請記得登出。<a href='privacy.html' target='_blank' rel='noopener'>隱私權政策 ↗</a></p>",
      "使用 Google 登入",
      () => store.login(intent),
    );
  }
  function editor(row, draft = {}) {
    const savedDetails = row?.details || draft;
    const repaired = mapImport.repairSaved(savedDetails);
    const needsName =
      mapImport.parse(savedDetails.map || "") &&
      mapImport.isAddress(savedDetails.name);
    const d =
      repaired ||
      (needsName
        ? {
            ...savedDetails,
            name: "",
            address: savedDetails.address || savedDetails.name,
          }
        : savedDetails);
    let selection;
    const field = (key, label, attrs = "") =>
      `<label>${label}<input name="${key}" value="${esc(d[key])}" maxlength="${key === "name" ? 120 : 500}" ${attrs}></label>`;
    const check = (key, label) =>
      `<label class="wish-check"><input type="checkbox" name="${key}" ${d[key] ? "checked" : ""}>${label}</label>`;
    show(
      row ? "編輯地點" : "新增地點",
      `${store.enabled ? "" : '<p class="wish-hint">現在可預覽欄位。雲端尚未啟用，填寫內容無法儲存。</p>'}<section class="map-box">
      <label for="wishMap">${icon("pin", 17)} 從 Google Maps 帶入</label>
      <div class="map-entry"><input type="url" name="map" id="wishMap" value="${esc(d.map)}" maxlength="8192" placeholder="貼上地點分享連結" autocomplete="off" autocapitalize="none"><button class="map-fetch go" type="button">帶入資料</button></div>
      <div class="map-result"><div class="map-status" role="status"></div><div class="map-options"></div><div class="map-preview"></div></div>
      <small>貼上後自動比對旅帖和 <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">© OpenStreetMap 貢獻者</a>的資料。照片依來源提供。</small>
      </section><div class="wish-fields">
      ${field("name", "店名或景點名稱 *", 'required pattern=".*\\S.*" placeholder="例：鴨 to 蔥"')}
      ${field("jp", "日文名稱", 'lang="ja"')}
      <label>分類<select name="category">${categories.map((c) => option(c, c, d.category)).join("")}</select></label>
      ${field("area", "地區", 'list="wishAreas" placeholder="例：淺草"')}<datalist id="wishAreas">${[...new Set(areas.flat())].map((a) => option(a, a)).join("")}</datalist>
      <div class="wish-wide">${field("address", "地址")}</div>
      ${field("hours", "營業時間")}${field("closed", "公休日")}
      ${field("budget", "預算")}${field("menu", "想點的餐點或必買品")}
      ${field("source", "參考連結", 'type="url"')}
      ${store.user ? '<label>照片（JPG、PNG、WebP，3 MB 內）<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>' : ""}
      <label class="wish-wide">筆記<textarea name="notes" rows="3" maxlength="2000">${esc(d.notes)}</textarea></label>
      ${check("priority", "必去")}${check("visited", "已去過")}${row?.photo_path ? check("removePhoto", "移除原照片") : ""}
    </div>${store.user ? "" : "<p>儲存時需要 Google 登入，登入後可加照片。<a href='privacy.html' target='_blank' rel='noopener'>隱私權政策 ↗</a></p>"}`,
      store.user ? "儲存收藏" : store.enabled ? "登入並收藏" : "查看登入狀態",
      async (form) => {
        const next = { ...d };
        for (const [k, v] of form.entries())
          if (typeof v === "string") next[k] = v.trim();
        for (const k of ["priority", "visited"]) next[k] = form.has(k);
        delete next.removePhoto;
        if (!next.name) throw Error("請填店名或景點名稱。");
        if (mapImport.parse(next.map || "") && mapImport.isAddress(next.name))
          throw Error("請把地址填在地址欄，並輸入店名或景點名稱。");
        next.address = mapImport.cleanAddress(next.address, next.name);
        if ((next.map && !url(next.map)) || (next.source && !url(next.source)))
          throw Error("請使用 http 或 https 開頭的完整連結。");
        Object.assign(next, selection());
        next.fromOSM =
          /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\//.test(
            next.source,
          );
        if (!store.user) {
          if (!store.enabled)
            throw Error("雲端收藏尚未啟用。這筆資料尚未儲存。");
          return store.login({ draft: next });
        }
        const file = form.get("photo");
        if (file?.size) next.mapPhoto = null;
        resetFilters();
        if (!onMap()) tab = "places";
        await store.commit(
          row?.id || crypto.randomUUID(),
          row,
          next,
          file?.size ? file : null,
          form.has("removePhoto"),
        );
        notify("已儲存到想去清單");
      },
    );
    selection = mapImport.attach($("#wishForm"), {
      ...d,
      uploaded: !!row?.photo_path,
    });
  }
  function plan(row, today = false) {
    const d = row.details,
      p = d.plan || {};
    const suggested =
      geo.bestDay(row) ?? areas.findIndex((a) => a.includes(d.area));
    const day = today
      ? onMap() && geo.day >= 0
        ? geo.day
        : current
      : (p.day ?? (suggested >= 0 ? suggested : current));
    show(
      "安排每日行程",
      `<p>${esc(d.name)}</p><div class="wish-fields">
      <label class="wish-wide">出發日期<select name="day">${dateOptions(day)}</select></label>
      <label>抵達時間（日本）<input name="time" type="time" required value="${esc(p.time || "12:00")}"></label>
      <label>停留分鐘<input name="duration" type="number" min="1" max="1440" required value="${esc(p.duration || 60)}"></label></div>
      <p>依抵達時間插入當天行程，原訂車次維持不變。</p>`,
      p.time ? "更新安排" : "加入每日行程",
      async (form) => {
        const day = Number(form.get("day"));
        await store.commit(row.id, row, {
          ...d,
          plan: {
            day,
            time: form.get("time"),
            duration: Number(form.get("duration")),
          },
        });
        location.hash = "day-" + (day + 1);
        notify("已排入 " + days[day][0] + " 行程");
      },
      p.time ? action("unplan", "移出行程", row.id, "wish-remove") : "",
    );
    modal.dataset.revision = row.revision;
  }
  function remove(row) {
    show(
      "移除收藏",
      `<p>從所有裝置移除「${esc(row.details.name)}」${planned(row.details) ? "和它的每日安排" : ""}？</p>`,
      "確認移除",
      async () => {
        await store.commit(row.id, row, null);
        notify("已移除收藏");
      },
    );
  }
  async function toggle(id, onlyAdd = false) {
    try {
      if (!store.user) return signin({ id });
      const row = store.rows.find((r) => r.id === id);
      if (row) return onlyAdd ? undefined : remove(row);
      const d = preset(id);
      if (!d) return;
      await store.commit(id, null, d);
      notify(shops.has(id) ? "已加入想去清單" : "已收藏行程");
    } catch (err) {
      notify(err.message);
    }
  }
  async function resume(intent) {
    if (intent.id) return toggle(intent.id, true);
    if (intent.draft) {
      try {
        await store.commit(crypto.randomUUID(), null, intent.draft);
        notify("已加入想去清單");
      } catch {
        editor(null, intent.draft);
        $("#wishError").textContent = "尚未儲存，請再試一次。";
      }
    }
  }
  async function click(type, id) {
    if (working) return;
    const row = store.rows.find((r) => r.id === id);
    if (type === "cancel") return modal.close();
    if (type === "login") return signin();
    if (type === "new") return editor();
    if (type === "places" || type === "events") {
      const wasMap = onMap();
      tab = type;
      if (wasMap) {
        location.hash = "saved";
        return;
      }
      return update();
    }
    if (type === "clear") {
      resetFilters();
      return update();
    }
    if (!store.user) return;
    if (type === "sync") {
      await store.refresh();
      notify(store.status);
      return;
    }
    if (type === "logout") return store.logout();
    if (type === "import")
      return show(
        "匯入舊書籤",
        `<p>加入 ${esc(store.user.email)}，已有的收藏將保留。匯入成功後會清除本機舊版書籤。</p>`,
        "確認匯入",
        async () => {
          for (const key of legacy)
            if (!store.rows.some((r) => r.id === key))
              await store.commit(key, null, preset(key));
          localStorage.removeItem("tokyo:saved");
          legacy = [];
          update();
          notify("已完成匯入");
        },
      );
    if (!row) throw Error("請先重新同步。");
    if (type === "edit") return editor(row);
    if (type === "plan" || type === "today") return plan(row, type === "today");
    if (type === "remove") return remove(row);
    if (type === "visit")
      return store.commit(id, row, {
        ...row.details,
        visited: !row.details.visited,
      });
    if (type === "unplan") {
      const previous = modal.dataset.revision;
      if (previous !== row.revision)
        throw Error("其他裝置已更新，請重新開啟安排。");
      await store.commit(id, row, { ...row.details, plan: null });
      modal.close();
      notify("已移出行程，仍保留在想去清單");
    }
  }
  function report(err) {
    const message = err.message || "操作失敗，請再試一次。";
    if (modal.open) $("#wishError").textContent = message;
    else notify(message);
  }
  function start() {
    document.addEventListener("click", (e) => {
      const button = e.target.closest("[data-w]");
      if (button) click(button.dataset.w, button.dataset.id).catch(report);
    });
    main.addEventListener("input", (e) => {
      const { id, value } = e.target;
      if (id === "wishQuery") query = value;
      else if (id === "wishArea") area = value;
      else if (id === "wishCategory") category = value;
      else if (id === "wishFilter") filter = value;
      else return;
      $("#wishList").innerHTML = list();
    });
    modal.addEventListener("cancel", (e) => {
      if (working) e.preventDefault();
    });
    modal.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (working) return;
      const run = pending;
      working = true;
      e.submitter?.setAttribute("disabled", "");
      try {
        await run(new FormData(e.target));
        if (pending === run) modal.close();
      } catch (err) {
        report(err);
      } finally {
        working = false;
        e.submitter?.removeAttribute("disabled");
      }
    });
    if ("serviceWorker" in navigator)
      navigator.serviceWorker
        .register("./sw.js")
        .catch(() => notify("離線查看尚未準備好"));
    store.start(update, resume).catch(() => notify("暫時無法讀取雲端收藏"));
  }
  const geo = createTripMap({
    rows,
    originals,
    planned,
    esc,
    store,
    action,
    areas,
    sortTime,
  });
  return { start, keys, toggle, page, timeline, nearby, route, mount, onMap };
})();
