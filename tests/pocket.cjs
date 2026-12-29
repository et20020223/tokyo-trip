const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const listeners = {};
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
  window: { addEventListener() {} },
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
      super(...(args.length ? args : ["2027-01-03T15:01:00Z"]));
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
ui.route("saved");
assert.equal(ui.onPocket(), false);
console.log(
  "Pocket guide: Tokyo date, 102 entries, branch links, filters and itinerary districts passed",
);
