const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const context = vm.createContext({
  URL,
  URLSearchParams,
  AbortSignal,
  document: { addEventListener() {} },
  window: {
    tokyoCloud: { url: "https://example.org", publishableKey: "public" },
    addEventListener() {},
  },
});
for (const file of [
  "trip",
  "ramen-shops",
  "ramen-photos",
  "ramen",
  "map-import",
]) {
  vm.runInContext(fs.readFileSync(file + ".js", "utf8"), context, {
    filename: file + ".js",
  });
}

vm.runInContext(fs.readFileSync("trip-map.js", "utf8"), context);
const run = (s) => vm.runInContext(s, context);
const geo = run(`
const fixture=shopList.map(s=>({id:shopLink(s),details:{name:s.name,jp:s.jp,address:s.address}}));
const originals=new Map();
days.forEach((day,d)=>day[4].forEach((entry,i)=>originals.set(eventId(d,i),entry)));
createTripMap({rows:()=>fixture,originals,planned:d=>!!d.plan})
`);
const fixture = run("fixture");
const ids = (d, m) => Array.from(geo.recommendations(d, m), (x) => x.id);
const pt = (details) => geo.point({ id: "test", details });
assert.ok(
  run(
    "days.every((d,i)=>d[4].length===tripStops[i].length && d[4].every((s,j)=>!!s[4]===!!tripStops[i][j]))",
  ),
);
assert.equal(geo.entries().filter((x) => x.point).length, 6);
assert.ok(ids(0, 500).includes("ramen"));
assert.ok(ids(3).includes("ramen-afuri"));
assert.ok(ids(3).includes("ramen-shibasaki"));
assert.equal(geo.bestDay(fixture.find((x) => x.id === "ramen-afuri")), 3);
assert.equal(pt({ name: "AFURI", address: "新宿" }), null);
assert.equal(
  pt({ map: "https://www.google.com/maps/place/Test/@35,139,16z" }),
  null,
);
assert.equal(pt({ point: [89, 0] }), null);
const url = "https://maps.google.com/?q=35.7,139.7";
assert.deepEqual(Array.from(pt({ map: url })), [35.7, 139.7]);
assert.deepEqual(pt({ point: [34, 138], map: url }), [34, 138]);
const p = [35.7, 139.95];
const add = (id, details) =>
  fixture.push({ id, details: { name: id, ...details } });
add("test", { point: p });
add("other", { point: [35.706, 139.95] });
add("visited", { point: p, visited: true });
add("0-1", {});
add("3-3", {});
add("浅草寺", { point: [35.71472, 139.79675] });
assert.ok(!ids(0).includes("浅草寺"));
assert.ok(!ids(0).includes("0-1"));
assert.ok(!ids(0).includes("other"));
fixture.find((x) => x.id === "test").details.plan = { day: 0, time: "13:00" };
assert.ok(ids(0).includes("other"));
assert.ok(!ids(0, 500).includes("other"));
assert.ok(!ids(0).includes("test"));
assert.ok(!ids(0).includes("visited"));
assert.equal(
  geo.recommendations(0).find((x) => x.id === "other").near.id,
  "test",
);
assert.equal(geo.entries().find((x) => x.id === "3-3").point, null);
assert.deepEqual(geo.districtCenter("淺草"), run("tripStops[0][4]"));
assert.deepEqual(geo.districtCenter("浅草橋"), run("tripStops[0][1]"));
assert.equal(geo.districtCenter("未知地區"), null);
add("0-3", {});
add("0-4", {});
add("0-5", {});
const savedStop = (id) => geo.entries().find((x) => x.id === id);
assert.match(savedStop("0-3").name, /雷門/);
assert.match(savedStop("0-4").name, /跨年/);
assert.equal(savedStop("0-5").time, "15:00～16:00");
assert.deepEqual(savedStop("0-5").point, savedStop("0-1").point);
add("jump", { name: "RofJ BY JUMP SHOP SHIBUYA" });
const jump = geo.entries().find((place) => place.id === "jump");
assert.deepEqual(Array.from(jump.point), [35.6611547, 139.7017118]);
assert.match(jump.building.label, /南棟參考位置/);
assert.equal(pt({ name: "JUMP SHOP" }), null);
assert.deepEqual(
  pt({ name: jump.name, point: [35.661, 139.701] }),
  [35.661, 139.701],
);
console.log(
  "All six trip days, saved pins, corrected coordinates, nearby filters and additional itinerary stops passed.",
);
