const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const listeners = {};
let now = "2027-01-03T15:01:00Z",
  tick;
const output = {};
const generic = { setAttribute() {}, classList: { toggle() {} } };
const fakeMain = {
  addEventListener(key, fn) {
    (listeners[key] ??= []).push(fn);
  },
};
const context = vm.createContext({
  URL,
  URLSearchParams,
  AbortSignal,
  document: {
    getElementById: () => generic,
    querySelectorAll: () => [],
    addEventListener() {},
  },
  window: {
    addEventListener() {},
    setTimeout(fn) {
      tick = fn;
    },
    clearTimeout() {
      tick = null;
    },
  },
  history: { replaceState() {} },
  main: fakeMain,
  current: 0,
  view: "saved",
  wishStore: {
    user: { id: "demo" },
    rows: [],
    photos: new Map(),
    async start() {},
  },
  navigator: {},
  sidebar: () => "",
  icon: () => "",
  $: (id) => (id === "#pocketResults" ? output : generic),
  ext: (href, label) => '<a href="' + href + '">' + label + "</a>",
  maps: (q) =>
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q),
  Date: class extends Date {
    constructor(...args) {
      super(...(args.length ? args : [now]));
    }
  },
});
generic.addEventListener = () => {};
const run = (s) => vm.runInContext(s, context);
for (const f of [
  "trip",
  "ramen-shops",
  "ramen-photos",
  "ramen",
  "map-import",
  "trip-map",
  "pocket-places",
  "pocket-info",
  "pocket-hours",
  "pocket",
  "wishlist",
])
  vm.runInContext(fs.readFileSync(f + ".js", "utf8"), context, {
    filename: f + ".js",
  });
const data = run("pocketPlaces");
assert.equal(data.length, 102);
assert.equal(new Set(data.map((p) => p.id)).size, data.length);
for (const p of data) {
  assert.match(p.id, /^[a-z0-9-]{1,64}$/);
  assert.ok(p.name && p.area && p.note && p.tags.length && p.query);
  if (p.morning || p.breakfast)
    assert.equal(new URL(p.source).protocol, "https:");
  if (p.id.startsWith("ramen-"))
    assert.ok(run("shopList.map(shopLink)").includes(p.id));
}
const ui = run("wishlist");
ui.start();
const dispatch = (name, target) =>
  listeners[name].forEach((fn) => fn({ target }));
function click(pocket, kind) {
  dispatch("click", { closest: () => ({ dataset: { pocket, kind } }) });
  return output.innerHTML;
}
const titles = (s) => Array.from(s.matchAll(/<h4>(.*?)<\/h4>/g), (m) => m[1]);
const type = (kind) => titles(click("type", kind));
const date = (value) => dispatch("change", { id: "pocketDay", value });
const area = (value) => {
  dispatch("change", { id: "pocketArea", value });
  return output.innerHTML;
};
ui.route("pocket");
assert.equal(ui.onPocket(), true);
const html = ui.page();
assert.equal(titles(html).length, 102);
const links = Array.from(
  html.matchAll(/href="(https:\/\/www.google.com\/maps\/search[^"]+)"/g),
  (m) => new URL(m[1]).searchParams.get("query"),
);
assert.equal(new Set(links).size, 102);
assert.equal(type("燒肉")[0], "にくTATSU 銀座店"); // Tokyo already on Jan 4.
date(0);
assert.match(type("燒肉")[0], /Yamano/);
assert.equal(type("早餐").length, 11);
assert.ok(
  output.innerHTML.indexOf("出發前先核對") <
    output.innerHTML.indexOf("February Cafe"),
);
date(2);
assert.match(type("拉麵")[0], /JOINUS/);
assert.match(output.innerHTML, /鎌倉店/);
assert.equal(type("咖啡廳")[0], "八十八 鎌倉");
assert.match(area("all"), /全部地區/);
assert.ok(titles(output.innerHTML).every((n) => !n.includes("拉麵")));
date(3);
assert.match(type("炸豬排")[0], /澀谷/);
date(4);
assert.equal(type("早餐")[0], "DEPOT");
assert.equal(type("壽司")[0], "根室花丸 KITTE 丸之內店");
context.wishStore.rows.push({
  id: "example",
  details: { area: "後樂園", plan: { day: 4, time: "12:00" } },
});
assert.match(type("壽司")[0], /後樂園/);
type("全部");
dispatch("input", { id: "pocketSearch", value: "AFURI" });
assert.equal(titles(output.innerHTML).length, 4);
dispatch("input", { id: "pocketSearch", value: "鴨to蔥" });
assert.equal(titles(output.innerHTML).length, 1);
assert.equal(titles(click("reset")).length, 102);
// Late-night results follow Japan time even when a different trip day is chosen.
assert.match(html, /只看營業中/);
assert.equal((html.match(/class="pocket-status/g) || []).length, 102);
const night = click("open");
assert.match(night, /鴨 to 蔥/);
assert.doesNotMatch(night, /時間待確認|已打烊|今日公休|尚未開門|休息中/);
area("銀座・東京站");
assert.deepEqual(type("燒肉"), []);
assert.match(output.innerHTML, /不限營業狀態/);
assert.deepEqual(titles(click("anyTime")), ["にくTATSU 銀座店"]);
click("open");
now = "2027-01-04T07:00:00Z";
tick();
assert.deepEqual(titles(output.innerHTML), ["にくTATSU 銀座店"]);
assert.match(output.innerHTML, /特別時段/);
now = "2027-01-03T15:01:00Z";
tick();
assert.equal(titles(output.innerHTML).length, 0);
assert.equal(titles(click("reset")).length, 102);
const options = html.match(/<select id="pocketArea"[^>]*>(.*?)<\/select>/)[1];
const regions = Array.from(options.matchAll(/value="([^"]+)"/g), (m) => m[1]);
assert.deepEqual(regions.slice(0, 2), ["trip", "all"]);
assert.equal(regions.length, 12);
const seen = [];
for (const region of regions.slice(2)) {
  const results = area(region);
  assert.ok(titles(results).length > 0);
  seen.push(
    ...Array.from(results.matchAll(/data-save="([^"]+)"/g), (m) => m[1]),
  );
}
assert.deepEqual(seen.sort(), Array.from(data, (p) => p.id).sort());
const east = area("淺草・兩國");
assert.equal(titles(east).length, 25);
assert.match(east, /class="pocket-area">田原町</);
assert.doesNotMatch(east, /class="pocket-area">淺草橋</);
assert.match(area("上野・秋葉原"), /class="pocket-area">淺草橋</);
area("澀谷・原宿");
dispatch("input", { id: "pocketSearch", value: "表參道" });
assert.match(output.innerHTML, /tonkatsu.jp/);
dispatch("input", { id: "pocketSearch", value: "" });
area("銀座・東京站");
assert.deepEqual(type("燒肉"), ["にくTATSU 銀座店"]);
assert.equal(titles(area("橫濱・鎌倉")).length, 0);
assert.match(output.innerHTML, /改看全部地區/);
assert.equal(titles(click("widen")).length, 4);
type("拉麵");
dispatch("input", { id: "pocketSearch", value: "AFURI" });
assert.deepEqual(titles(area("橫濱・鎌倉")), [
  "AFURI 橫濱 JOINUS",
  "AFURI 橫濱 Landmark Tower",
]);
assert.match(ui.page(), /value="橫濱・鎌倉" selected/);
assert.equal(titles(area("all")).length, 4);
area("銀座・東京站");
assert.equal(titles(click("reset")).length, 102);
area("淺草・兩國");
date(4);
assert.equal(type("早餐")[0], "DEPOT");
// Location is opt-in. Test the full set, not only a short list near one stop.
const info = run("pocketInfo");
assert.equal(Object.keys(info).length, data.length);
assert.equal(
  new Set(Object.values(info).map((x) => x.photo)).size,
  data.length,
);
const withPoint = [];
for (const p of data) {
  const m = info[p.id];
  for (const v of [m.photo, m.source])
    assert.equal(new URL(v).protocol, "https:");
  assert.ok(m.credit && (m.kind || m.subject));
  assert.ok(html.includes('data-pocket-photo="' + p.id + '"'));
  if (m.point) {
    const [lat, lon] = m.point;
    assert.ok(lat > 35 && lat < 36 && lon > 138 && lon < 140);
    withPoint.push(p.id);
  } else assert.ok(p.uncertain || p.area === "多家分店");
}
assert.equal(withPoint.length, 97);
assert.equal((html.match(/loading="lazy"/g) || []).length, data.length);
let onPosition,
  onError,
  requests = 0;
context.navigator.geolocation = {
  getCurrentPosition(yes, no, options) {
    requests++;
    onPosition = yes;
    onError = no;
    assert.equal(options.maximumAge, 0);
  },
};
const position = ([latitude, longitude]) =>
  onPosition({
    coords: { latitude, longitude, accuracy: 9 },
    timestamp: Date.parse("2027-01-03T17:00:00Z"),
  });
type("全部");
date(3);
assert.equal(requests, 0);
click("locate");
assert.equal(requests, 1);
position(info["pocket-yamano"].point);
assert.match(titles(output.innerHTML)[0], /Yamano/);
assert.match(output.innerHTML, /10 公尺內/);
assert.match(ui.page(), /精度約 9 公尺/);
const sortedIds = () =>
  Array.from(output.innerHTML.matchAll(/data-save="([^"]+)"/g), (m) => m[1]);
const ids = sortedIds();
assert.equal(ids.length, 102);
assert.ok(ids.slice(97).every((id) => !info[id].point));
const distances = Array.from(
  output.innerHTML.matchAll(
    /class="pocket-distance">[^<]*?(\d+(?:\.\d+)?) (公尺|公里)/g,
  ),
  (m) => Number(m[1]) * (m[2] === "公里" ? 1000 : 1),
);
assert.equal(distances.length, 97);
assert.deepEqual(
  distances,
  [...distances].sort((a, b) => a - b),
);
assert.match(type("燒肉")[0], /Yamano/);
click("locate");
position(info["pocket-nikutatsu"].point);
assert.match(titles(output.innerHTML)[0], /にくTATSU/);
assert.match(area("上野・秋葉原"), /Yamano/);
assert.equal(titles(output.innerHTML).length, 1);
click("stop");
assert.doesNotMatch(output.innerHTML, /pocket-distance/);
assert.match(ui.page(), /value="上野・秋葉原" selected/);
click("locate");
onError({ code: 1 });
assert.match(ui.page(), /未取得定位權限/);
click("locate");
onError({ code: 3 });
assert.match(ui.page(), /定位逾時/);
click("locate");
click("stop");
position([35, 139]);
assert.doesNotMatch(ui.page(), /pocket-distance/);
click("locate");
ui.route("saved");
position([35, 139]);
ui.route("pocket-1");
assert.doesNotMatch(ui.page(), /pocket-distance/);
ui.route("saved");
assert.equal(ui.onPocket(), false);
console.log(
  "Pocket guide: Tokyo date, 102 entries, image sources, districts, geolocation and distance sorting passed",
);
