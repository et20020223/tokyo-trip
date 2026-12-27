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
const m = vm.runInContext("mapImport", context);
const deep = (value) => JSON.parse(JSON.stringify(value));
const trip =
  "https://www.google.com/maps/place/%E6%B5%85%E8%8D%89%E5%AF%BA/@35.7,139.7,17z/data=!3d35.7147651!4d139.7966553";
assert.deepEqual(deep(m.parse(trip)), {
  name: "浅草寺",
  address: "",
  coords: [35.7147651, 139.7966553],
});
assert.equal(
  m.parse("https://maps.google.co.jp/?q=AFURI+原宿").name,
  "AFURI 原宿",
);
assert.equal(
  m.parse("https://www.google.com/maps/search/?api=1&query=Test%2C%20Tokyo")
    .address,
  "Tokyo",
);
assert.equal(
  m.parse("https://www.google.com/maps/place/A/@19,20,17z").coords,
  null,
);
assert.equal(
  m.parse("https://maps.app.goo.gl/abc123?g_st=abc").short.code,
  "abc123",
);
assert.equal(m.parse("https://goo.gl/maps/abc123").short.legacy, true);
for (const bad of [
  "javascript:alert(1)",
  "https://maps.app.goo.gl.example.org/aaa",
  "https://google.com.evil.test/maps/place/x",
  "https://goo.gl/maps/code/path",
  "https://google.com/maps/dir/one/two",
  "https://name@maps.app.goo.gl/abcde",
  "https://www.google.com/search?q=Tokyo",
])
  assert.equal(m.parse(bad), null);
for (const name of [
  "浅草寺",
  "淺草寺",
  "Senso-ji",
  "AFURI 原宿",
  "入鹿TOKYO 六本木",
  "らぁ麺 鳳仙花 新宿店",
  "SOBA HOUSE 金色不如帰 新宿御苑本店",
  "柴崎亭 渋谷店",
  "鴨to蔥 淺草店",
  "スヌーピータウンショップ 横浜みなとみらい店",
  "豪德寺",
  "Yodobashi Akiba",
]) {
  const [r] = m.inGuide({ name });
  assert.ok(
    r &&
      !r.confirm &&
      r.address &&
      r.hours &&
      m.photoData(r.photo)?.[0].startsWith("https://"),
    name,
  );
}
assert.ok(m.inGuide({ name: "AFURI" })[0].confirm);
assert.equal(m.inGuide({ name: "AFURI", coords: [34, 134] }).length, 0);
assert.equal(m.inGuide({ name: "AFURI 恵比寿" }).length, 0);
assert.equal(m.photoData({ src: "https://attacker.example/a" }), null);
assert.equal(
  m.hours("Mo-Fr 10:00-15:00; Su off"),
  "一-五 10:00-15:00　日 休息",
);
assert.equal(
  m.osmRow("node", 42, { name: "上野動物園全体案内図" }, [35, 139], {
    name: "上野動物園",
  }),
  null,
);
assert.equal(
  m.osmRow("way", 22, { name: "動物園通り", highway: "footway" }, [35, 139], {
    name: "上野動物園",
  }),
  null,
);
const row = m.osmRow(
  "node",
  77,
  {
    name: "店名",
    "addr:city": "東京",
    "addr:housenumber": "11",
    opening_hours: "24/7",
  },
  [35, 139],
  { name: "店名", coords: [35, 139] },
);
assert.ok(
  !row.confirm && row.address.includes("11") && row.hours.includes("24"),
);
(async () => {
  let calls = 0;
  context.fetch = async (url, options) => {
    calls++;
    assert.equal(url, "https://example.org/functions/v1/resolve-map-link");
    assert.deepEqual(JSON.parse(options.body), {
      code: "abc123",
      legacy: false,
    });
    return { ok: true, json: async () => ({ url: trip }) };
  };
  const place = await m.resolve(
    "https://maps.app.goo.gl/abc123?secret=discard",
  );
  const [result] = await m.search(place);
  assert.equal(result.area, "淺草");
  assert.equal(calls, 1);
  console.log(
    "Maps parser, resolver, branch matching, photo sources and OSM passed",
  );
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
