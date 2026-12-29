const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({});
for (const f of ["pocket-places", "pocket-info", "pocket-hours"])
  vm.runInContext(fs.readFileSync(f + ".js", "utf8"), context, {
    filename: f + ".js",
  });
const { places, schedules, clock, status } = vm.runInContext(
  "({places:pocketPlaces, schedules:pocketSchedules, clock:pocketClock, status:pocketStatus})",
  context,
);
assert.equal(Object.keys(schedules).length, places.length);
const at = (id, t) =>
  status(
    places.find((p) => p.id === id),
    clock(new Date(t + "+09:00")),
  );
const min = (s) => {
  assert.match(s, /^[0-2]\d:[0-5]\d$/);
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
};
function validate(ranges) {
  let previous = -1;
  for (const range of ranges.split(" ")) {
    const [a, b] = range.split("-").map(min);
    assert.ok(a >= previous && a < b && a < 1440, range);
    previous = b;
  }
}
for (const p of places) {
  const { week, dates = {}, unknown } = schedules[p.id];
  if (!week) {
    assert.ok(unknown);
    assert.equal(at(p.id, "2026-12-29T13:00").open, false);
    continue;
  }
  assert.ok(!p.uncertain);
  if (typeof week === "string") validate(week);
  else {
    const days = Object.keys(week).join("");
    assert.match(days, /^[0-6]+$/);
    assert.equal(new Set(days).size, days.length);
    Object.values(week).forEach(validate);
  }
  for (const [date, ranges] of Object.entries(dates)) {
    if (ranges) validate(ranges);
    const result = at(p.id, date + "T12:00");
    assert.ok(result.special, p.id);
    assert.ok(new URL(result.source).protocol === "https:");
  }
  assert.ok(new URL(at(p.id, "2027-01-15T12:00").source).protocol === "https:");
}
assert.equal(clock(new Date("2026-12-31T15:01Z")).text, "01/01 00:01");
const yamano = (t) => at("pocket-yamano", "2026-12-29T" + t);
assert.equal(yamano("11:29").open, false);
assert.equal(yamano("11:30").open, true);
assert.equal(yamano("13:59").detail, "至 14:00");
assert.equal(yamano("14:00").label, "休息中");
assert.equal(yamano("16:59").detail, "17:00 再開");
assert.equal(yamano("17:00").open, true);
assert.equal(yamano("22:30").label, "已打烊");
assert.equal(at("pocket-torishige", "2027-01-10T00:59").open, true);
assert.equal(at("pocket-torishige", "2027-01-10T01:00").label, "今日公休");
assert.equal(
  at("pocket-kamo-okachimachi", "2027-01-01T00:00").detail,
  "24 小時",
);
assert.equal(at("pocket-donut", "2027-01-01T01:59").open, true);
assert.equal(at("pocket-donut", "2027-01-01T02:00").open, false);
assert.equal(at("pocket-nikutatsu", "2027-01-03T18:00").label, "今日休業");
assert.equal(at("pocket-nikutatsu", "2027-01-04T15:59").open, false);
assert.equal(at("pocket-nikutatsu", "2027-01-04T16:00").open, true);
assert.equal(at("pocket-nikutatsu", "2028-01-04T13:00").open, true);
assert.equal(at("pocket-afuri-joinus", "2027-01-02T10:30").open, true);
assert.equal(at("pocket-afuri-landmark", "2027-01-02T10:30").open, false);
assert.equal(at("pocket-king", "2027-01-02T18:00").open, false);
console.log(
  "Pocket hours: sources, weekly intervals, split shifts, overnight, holiday overrides and branch differences passed",
);
