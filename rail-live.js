// The service feed is independent of the planned departures. Never adjust ticket times here.
const railLive = (() => {
  const feed =
    "https://raw.githubusercontent.com/et20020223/tokyo-trip/rail-live/status.json";
  const toeiUrl = "https://api-public.odpt.org/api/v4/odpt:TrainInformation";
  const names = {
    21: "山手線",
    29: "橫須賀線",
    38: "中央線快速",
    40: "中央・總武各站停車",
    42: "中央本線",
    61: "總武線快速",
    62: "總武本線",
    68: "成田線",
    96: "京成本線",
    98: "京成押上線",
    109: "小田急小田原線",
    128: "都營淺草線",
    133: "丸之內線",
    141: "北總線",
    148: "江之電",
    151: "富士急行線",
    401: "港未來線",
    412: "筑波快線",
    622: "成田 Sky Access",
  };
  const jrAirport = [61, 62, 68],
    keisei = [96, 98, 622, 141, 128];
  const byLeg = {
    arrival: [...jrAirport, ...keisei],
    departure: [...jrAirport, ...keisei],
    bakuro: [61],
    akiba: [40],
    akback: [40],
    asakusa: [128],
    asback: [128],
    tx: [412],
    txback: [412],
    shinjuku: [40],
    fuji: [38, 42, 151],
    fujiback: [38, 42, 151],
    shback: [40],
    yok: [61, 29],
    mm: [401],
    mmback: [401],
    kam: [29],
    en: [148],
    enback: [148],
    kamhome: [29, 61],
    meiji: [40],
    harajuku: [21],
    shibuya: [21],
    shiback: [21],
    yoback: [40],
    cat: [40],
    gotoku: [109],
    ginza: [109],
    metro: [133],
    tokyo: [133],
    ginback: [133],
    home: [61],
    toTokyo: [61],
  };
  const flags = {
    stop: "暫停行駛",
    delay: "誤點",
    cancel: "部分停駛",
    through: "暫停直通",
    resumed: "恢復行駛",
    notice: "運行異動",
  };
  const escape = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const range = (s) =>
    String(s || "")
      .replaceAll("浅", "淺")
      .replaceAll("広", "廣")
      .replaceAll("〜", "～")
      .replace("全区間", "全線");
  const stamp = new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Tokyo",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const valid = (time, now, ttl) =>
    Number.isFinite(time) && time <= now + 120000 && now - time <= ttl;
  function airport(row) {
    const codes = [row.line].flat();
    if (codes.includes("SK")) return [622, 141, 98, 128];
    if (codes.includes("KS")) return [96, 98, 128];
    return jrAirport;
  }
  const unique = (arr) => [...new Set(arr)];
  function dayCodes(day) {
    return unique(railDays[day].flatMap((k) => byLeg[k]));
  }
  function tripCodes(key) {
    return unique(
      Object.keys(legs)
        .filter((k) => legs[k][2] === key)
        .flatMap((k) => byLeg[k]),
    );
  }
  function parseRegional(data) {
    const time = Date.parse(data.asOf);
    if (!Number.isFinite(time)) throw Error("timestamp");
    const map = {};
    for (const code of Object.keys(names)) {
      const line = data.lines[code];
      if (!Array.isArray(line)) continue;
      const problems = line.map((item) => {
        const label =
          unique(
            (item.flags || []).map((f) =>
              Object.hasOwn(flags, f) ? flags[f] : flags.notice,
            ),
          ).join("、") || flags.notice;
        return [range(item.section), label].filter(Boolean).join(" ");
      });
      map[code] = {
        time,
        text: unique(problems).join("、"),
        source: "regional",
      };
    }
    if (!Object.keys(map).length) throw Error("empty");
    return map;
  }
  function parseToei(data) {
    const row = data.find(
      (d) => d["odpt:railway"] === "odpt.Railway:Toei.Asakusa",
    );
    const time = Date.parse(row["dc:date"]),
      expires = Date.parse(row["dct:valid"]);
    const status = row["odpt:trainInformationStatus"]?.ja || "";
    const note = row["odpt:trainInformationText"]?.ja || "";
    if (
      !Number.isFinite(time) ||
      !Number.isFinite(expires) ||
      (!status && !note)
    )
      throw Error("invalid Toei data");
    let text = "";
    if (
      !/平常|通常運転/.test(status) &&
      (status || !/遅延はありません|平常|通常運転/.test(note))
    ) {
      const affected = note.match(
        /([^、。はでの]{1,12}駅[～〜]([^、。]{1,12}?)駅間)/,
      );
      const state = /見合わせ|不通/.test(status)
        ? flags.stop
        : /運休/.test(status)
          ? flags.cancel
          : /遅延/.test(status)
            ? flags.delay
            : /再開/.test(status)
              ? flags.resumed
              : flags.notice;
      text = [
        affected
          ? range(affected[1].replaceAll("駅", "").replace(/間$/, ""))
          : "",
        state,
      ]
        .filter(Boolean)
        .join(" ");
    }
    return { time, expires, text, source: "toei" };
  }
  let regional = {},
    toei = null,
    loading = false,
    last = 0;
  function get(id, now) {
    const d = regional[id];
    const direct =
      id === 128 && toei && valid(toei.time, now, 360000) && toei.expires > now;
    if (direct && (!d || toei.time >= d.time)) return toei;
    if (d && valid(d.time, now, 900000)) return d;
    return direct ? toei : null;
  }
  function link(id, info) {
    return info?.source === "toei"
      ? sources.toei[1]
      : "https://transit.yahoo.co.jp/diainfo/" + id + "/0";
  }
  function render(root = document) {
    const now = Date.now();
    for (const node of root.querySelectorAll("[data-service]")) {
      const codes = node.dataset.service.split(",").map(Number);
      const rows = codes.map((id) => ({ id, info: get(id, now) }));
      const issues = rows.filter((r) => r.info?.text);
      const missing = rows.filter((r) => !r.info);
      if (!node.classList.contains("servicePanel")) {
        const issue =
          issues.find((r) => r.info.text.includes(flags.stop)) || issues[0];
        node.hidden = !issue;
        node.textContent = issue
          ? "目前 · " +
            names[issue.id] +
            " " +
            issue.info.text +
            (issues.length > 1
              ? "（另有 " + (issues.length - 1) + " 線異動）"
              : "")
          : "";
        continue;
      }
      const expanded = node.querySelector("details")?.open;
      const count = rows.length - missing.length;
      const stamps = rows.flatMap((r) => (r.info ? [r.info.time] : []));
      const oldest = count ? stamp.format(Math.min(...stamps)) : "";
      const title = issues.length
        ? "目前 " + issues.length + " 條路線有異動"
        : !count
          ? loading
            ? "查詢運行資訊中…"
            : "暫無近期運行資料"
          : missing.length
            ? "部分路線尚待確認"
            : "目前未見異常通報";
      node.dataset.state = issues.length
        ? "warning"
        : missing.length
          ? "pending"
          : "clear";
      const links = rows
        .map(
          ({ id, info }) =>
            `<li>${ext(link(id, info), names[id])}<span>${info ? escape(info.text || "未見異常通報") + " · " + stamp.format(info.time) : "資料未更新"}</span></li>`,
        )
        .join("");
      const pending =
        missing.length && !loading
          ? `<p>${missing.length === rows.length ? "資料過期或連線失敗" : "尚未確認 " + missing.map((r) => names[r.id]).join("、")}，請點路線查最新公告。</p>`
          : "";
      const changes = issues
        .map(
          ({ id, info }) =>
            `<li>${ext(link(id, info), names[id])} <span>${escape(info.text)}</span></li>`,
        )
        .join("");
      node.innerHTML = `<div class="serviceHead"><strong>${icon("train", 17)}${title}</strong><button type="button" data-recheck ${loading ? "disabled" : ""}>${loading ? "更新中" : "重新查詢"}</button></div>
    ${changes ? `<ul class="serviceIssues">${changes}</ul>` : ""}${pending}
    <details ${expanded ? "open" : ""}><summary>${oldest ? "日本 " + oldest + " 更新 · " : ""}${node.dataset.day !== undefined ? "行程" : "路段"}路況（${count}/${rows.length}）</summary>
    <ul>${links}</ul><p>顯示現在的路線通報，無法預測行程日期或個別班次。各線通報門檻不同，未通報仍可能小幅誤點。排程約每 5 分鐘更新，可能延後。</p>
    <p>資料來自 ${ext("https://transit.yahoo.co.jp/diainfo/area/4", "Yahoo! 路線情報")}${codes.includes(128) ? `、${ext("https://ckan.odpt.org/dataset/r_train_status-toei", "東京都交通局／ODPT")}（${ext("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}，中文整理）` : ""}。</p></details>`;
    }
  }
  async function request(url, headers = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const resp = await fetch(url, {
        headers,
        signal: controller.signal,
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      if (!resp.ok) throw Error("unavailable");
      return await resp.json();
    } finally {
      clearTimeout(timeout);
    }
  }
  let lastBranchCheck = 0,
    regionalAsOf = 0;
  function updateRegional(data) {
    const asOf = Date.parse(data.asOf);
    if (asOf < regionalAsOf || asOf > Date.now() + 120000) return;
    regional = parseRegional(data);
    regionalAsOf = asOf;
    render();
  }
  async function refresh(force = false, manual = false) {
    if (!document.querySelector(".servicePanel")) return;
    if (loading || (!force && Date.now() - last < 60000)) {
      render();
      return;
    }
    last = Date.now();
    loading = true;
    render();
    const jobs = [
      request(feed + "?minute=" + Math.floor(last / 60000)).then(
        updateRegional,
      ),
      request(toeiUrl).then((d) => {
        toei = parseToei(d);
      }),
    ];
    // Raw GitHub can lag the branch by five minutes. Limit API checks on shared networks.
    if (manual || last - lastBranchCheck >= 300000) {
      lastBranchCheck = last;
      jobs.push(
        request(
          "https://api.github.com/repos/et20020223/tokyo-trip/contents/status.json?ref=rail-live",
          { Accept: "application/vnd.github.raw+json" },
        ).then(updateRegional),
      );
    }
    await Promise.allSettled(jobs);
    loading = false;
    render();
  }
  function panel(codes, day) {
    return `<section class="servicePanel" aria-label="列車運行資訊" aria-live="polite" data-service="${codes.join(",")}" ${day === undefined ? "" : `data-day="${day}"`}></section>`;
  }
  function badge(codes) {
    return `<div hidden class="serviceBadge" data-service="${codes.join(",")}"></div>`;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-recheck]")) refresh(true, true);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  setInterval(() => {
    if (!document.hidden) refresh(true);
  }, 60000);
  return {
    refresh,
    render,
    day: (d) => panel(dayCodes(d), d),
    leg: (k) => panel(byLeg[k]),
    event: (k) => badge(tripCodes(k)),
    row: (r) => (r.trip ? badge(airport(r)) : ""),
    parseRegional,
    parseToei,
  };
})();
