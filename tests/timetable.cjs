const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const env = vm.runInNewContext(
  ["trip.js", "departures.js", "timetable.js"]
    .map((f) => fs.readFileSync(f, "utf8"))
    .join("\n") +
    ";({railDays,ttTrains,minutes,legs,rail,departures,legName,routes})",
);
const { railDays, ttTrains, minutes, legs, rail, departures, legName, routes } =
  env;
let count = 0;
assert.deepEqual(
  Object.keys(departures).sort().join(),
  railDays.flat().sort().join(),
);
for (let k of railDays.flat()) {
  const rows = ttTrains(k);
  assert.ok(routes[legs[k][2]]);
  assert.ok(rows.length && rows.some((r) => r.dep >= legs[k][1] && !r.pass));
  for (let r of rows) {
    count++;
    assert.match(r.dep, /^(?:[01]\d|2[0-3]):[0-5]\d$/);
    assert.ok(!r.arr || minutes(r.dep) < minutes(r.arr));
    assert.ok(r.end && r.stops.length >= 2 && r.type);
    assert.ok([r.line].flat().every((id) => rail[id]));
    if (!r.trip) {
      assert.equal(
        legName(k),
        r.stops[0] + " → " + r.stops.at(-1).replace(/^-/, ""),
      );
    } else {
      assert.equal(r.trip.from, r.dep);
      assert.equal(r.trip.to, r.arr);
      assert.equal(
        r.boarding.reduce((n, s) => n + s.info.count, 0),
        r.stops.length - 1,
      );
      assert.equal(r.boarding.length, r.change ? 2 : 1);
    }
  }
}
const at = (k, time) => ttTrains(k).find((r) => r.dep === time);
assert.equal(at("yok", "09:44").arr, "10:20");
assert.equal(at("kam", "12:24").arr, "12:54");
assert.ok(at("en", "15:24") && at("en", "15:38"));
assert.equal(at("arrival", "08:39").change, "押上");
assert.equal(at("arrival", "08:20").stops.at(-1), "淺草橋");
assert.equal(at("fuji", "07:30").arr, "09:28");
assert.ok(ttTrains("gotoku").every((t) => t.pass === (t.type !== "各站停車")));
assert.ok(ttTrains("asback").every((t) => t.pass === (t.type === "機場快特")));
assert.ok(
  ttTrains("mm").every(
    (t) => t.stops.includes("新高島") === (t.type === "各站停車"),
  ),
);
console.log(count, "OK");
