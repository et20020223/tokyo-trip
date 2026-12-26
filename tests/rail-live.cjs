const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
let time = new Date("2026-12-31T08:00:00+09:00").getTime();
const date = (ms) => new Date(time + ms).toISOString();
let area = {
  asOf: date(0),
  lines: { 40: [], 128: [], 98: [{ flags: ["stop"], section: "押上〜八広" }] },
};
let direct = [];
const panel = {
  dataset: { service: "40,128,98" },
  classList: { contains: () => true },
  querySelector: () => null,
};
const context = {
  document: {
    addEventListener() {},
    querySelector: () => panel,
    querySelectorAll: () => [panel],
  },
  Date: class extends Date {
    static now() {
      return time;
    }
  },
  fetch: async (url) => {
    const data = url.startsWith("https://api-public") ? direct : area;
    return { ok: Boolean(data), json: async () => data };
  },
  setInterval() {},
  setTimeout,
  clearTimeout,
  AbortController,
  URL,
  icon: () => "",
  ext: (url, name) => name,
};
const code = [
  "trip.js",
  "departures.js",
  "timetable.js",
  "rail-live.js",
  "rolling-stock.js",
]
  .map((f) => fs.readFileSync(f, "utf8"))
  .join("\n");
const { railLive, railDays, ttTrains, timetablePhotos, trainFiles } =
  vm.runInNewContext(
    code + ";({railLive,railDays,ttTrains,timetablePhotos,trainFiles})",
    context,
  );
(async () => {
  for (const k of railDays.flat()) {
    assert.match(railLive.leg(k), /data-service="[0-9,]+"/);
    for (const row of ttTrains(k)) {
      const rendered = timetablePhotos(row);
      if (!row.pass) assert.ok(rendered.includes("data-stock"), k);
      if (row.change)
        assert.equal(rendered.split('class="trainPanel"').length - 1, 2);
    }
  }
  for (const k of Object.keys(trainFiles))
    assert.ok(fs.statSync("assets/rail/" + k + ".jpg").size > 10000);
  await railLive.refresh(true);
  assert.equal(panel.dataset.state, "warning");
  assert.match(panel.innerHTML, /押上～八廣 暫停行駛/);
  area.lines[98] = [];
  await railLive.refresh(true);
  assert.equal(panel.dataset.state, "clear");
  area.asOf = date(-16 * 60000);
  await railLive.refresh(true);
  assert.equal(
    panel.dataset.state,
    "clear",
    "older cached data must not displace current results",
  );
  time += 16 * 60000;
  await railLive.refresh(true);
  assert.equal(panel.dataset.state, "pending");
  assert.match(panel.innerHTML, /過期/);
  area = null;
  direct = [
    {
      "odpt:railway": "odpt.Railway:Toei.Asakusa",
      "dc:date": date(-3000),
      "dct:valid": date(60000),
      "odpt:trainInformationStatus": { ja: "一部見合わせ" },
      "odpt:trainInformationText": {
        ja: "浅草線は、浅草橋駅～押上駅間で運転を見合わせています。",
      },
    },
  ];
  await railLive.refresh(true);
  assert.equal(panel.dataset.state, "warning");
  assert.match(panel.innerHTML, /淺草橋～押上 暫停行駛/);
  assert.match(panel.innerHTML, /尚未確認/);
  direct[0]["dct:valid"] = date(-1000);
  await railLive.refresh(true);
  assert.equal(panel.dataset.state, "pending");
  area = {
    asOf: date(0),
    lines: {
      40: [{ flags: ["delay", "cancel"], section: "<img>" }],
      128: [],
      98: [],
    },
  };
  await railLive.refresh(true);
  assert.match(panel.innerHTML, /誤點、部分停駛/);
  assert.ok(!panel.innerHTML.includes("<img>"));
  console.log(
    "Route coverage, photos, failure handling and service recovery passed",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
