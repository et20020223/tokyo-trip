// Parse the URL the traveller supplies. Never fetch Maps HTML or copy Google imagery.
const mapImport = (() => {
  const origin = "https://www.openstreetmap.org";
  const timeout = (ms) => {
    if (AbortSignal.timeout) return AbortSignal.timeout(ms);
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  };
  const norm = (s) =>
    String(s || "")
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}]/gu, "")
      .replaceAll("淺", "浅")
      .replaceAll("澀", "渋")
      .replaceAll("蔥", "葱")
      .replaceAll("歸", "帰")
      .replaceAll("德", "徳")
      .replaceAll("橫", "横")
      .replaceAll("宮", "宫");
  function decode(text) {
    try {
      return decodeURIComponent(text.replace(/\+/g, " "));
    } catch {
      return "";
    }
  }
  const tidy = (value) =>
    String(value || "")
      .normalize("NFKC")
      .replace(/[‐‑‒–—−]/g, "-")
      .trim();
  const country = /^(?:日本|Japan|台灣|台湾|Taiwan)$/i;
  function isAddress(value) {
    const text = tidy(value).replace(
      /^(?:日本|Japan|台灣|台湾|Taiwan)\s*[, ]?\s*/i,
      "",
    );
    return (
      /^(?:〒\s*)?\d{3}-\d{4}(?:\s|,|[^\x00-\x7f]|$)/.test(text) ||
      /^(?:〒\s*)?\d{3}\s*\d{4}\s+(?:Tokyo|Osaka|Kyoto)\b/i.test(text) ||
      /^(?:(?:東京都|(?:京都|大阪)府|北海道|[\p{Script=Han}]{2,4}県)|[\p{Script=Han}]{1,8}(?:市|区|區))[^,]*\d+(?:丁目|番地|\s*-\s*\d)/u.test(
        text,
      ) ||
      /(?:^|[,\s])\d+\s*ch[oō]me\s*-?\s*\d+/i.test(text) ||
      /^\d+(?:\s*-\s*\d+){1,2}(?=\s|[,、]|$)/.test(text) ||
      /^\d+\s+[^,]+\b(?:Street|St\.|Avenue|Ave\.|Road|Rd\.|Boulevard|Blvd\.)(?=\s|,|$)/i.test(
        text,
      )
    );
  }
  function splitLabel(label) {
    const parts = label.split(/\s*[,，、]\s*/).filter(Boolean);
    if (!parts.length) return { name: "", address: "" };
    let [first] = parts;
    const localityFirst =
      /^(?:Japan|Tokyo|Osaka|Kyoto|Shibuya|Shinjuku)(?:\b|$)|^(?:日本|東京都|大阪府|京都府)/i;
    if (parts.length > 1 && country.test(first)) {
      const prefix = parts.shift();
      if (isAddress(parts[0]) || localityFirst.test(parts[0]))
        parts[0] = prefix + " " + parts[0];
      else parts.push(prefix);
      [first] = parts;
    }
    const postal = first.match(/^(.+?)\s+(〒\s*\d{3}-\d{4}.*)$/);
    if (postal && !country.test(postal[1])) {
      return {
        name: postal[1],
        address: [postal[2], ...parts.slice(1)].join(", "),
      };
    }
    const full = parts.join(", ");
    if (isAddress(first) || (localityFirst.test(first) && isAddress(full))) {
      // A comma after the building and floor may separate an explicit shop label.
      const last = parts.at(-1);
      const name =
        parts.length >= 3 &&
        /(?:\d+\s*F\b|\d+階)/i.test(parts.at(-2)) &&
        /(?:\bSHOP\b|\bSTORE\b|\bCAF[EÉ]\b|\bRESTAURANT\b|店$)/i.test(last) &&
        !isAddress(last)
          ? parts.pop()
          : "";
      return { name, address: parts.join(", ") };
    }
    return { name: first, address: parts.slice(1).join(", ") };
  }
  function cleanAddress(address, name) {
    const text = String(address || "").trim();
    if (!text || !name) return text;
    if (norm(text) === norm(name)) return "";
    if (!text.toLocaleLowerCase().endsWith(name.toLocaleLowerCase()))
      return text;
    const prefix = text.slice(0, -name.length);
    return /[\s,，、]$/.test(prefix) && isAddress(prefix)
      ? prefix.replace(/[\s,，、]+$/, "")
      : text;
  }
  function repairSaved(details) {
    if (!isAddress(details.name)) return null;
    const link = parse(details.map || "");
    if (!link) return null;
    const name = [details.jp, link.name]
      .find((n) => n?.trim() && !isAddress(n) && !country.test(n))
      ?.trim()
      .slice(0, 120);
    if (!name) return null;
    const address = cleanAddress(details.address, name);
    const oldTitle = cleanAddress(details.name, name);
    const useTitle = !address || norm(oldTitle).endsWith(norm(address));
    return {
      ...details,
      name,
      address: useTitle ? oldTitle : address,
    };
  }
  function coordinates(text) {
    const pair = text
      .trim()
      .normalize("NFKC")
      .match(
        /^(?:loc:\s*)?(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)(?:\s*\(([^)]+)\))?$/i,
      );
    if (!pair || Math.abs(+pair[1]) > 90 || Math.abs(+pair[2]) > 180)
      return null;
    return pair;
  }
  function parse(value) {
    const text = value
      .trim()
      .replace(
        /^((?:maps\.app\.goo\.gl|goo\.gl|(?:maps\.|www\.)?google\.[a-z.]+)\/)/i,
        "https://$1",
      );
    let url;
    try {
      url = new URL(text);
    } catch {
      return null;
    }
    if (
      !/^https?:$/.test(url.protocol) ||
      url.username ||
      url.password ||
      url.port ||
      url.href.length > 8192
    )
      return null;
    const h = url.hostname,
      path = url.pathname;
    const short =
      h === "maps.app.goo.gl"
        ? path.match(/^\/([\w-]{4,90})\/?$/)
        : h === "goo.gl"
          ? path.match(/^\/maps\/([\w-]{4,90})\/?$/)
          : null;
    if (short) return { short: { code: short[1], legacy: h === "goo.gl" } };
    if (
      !/^(?:www\.|maps\.)?google\.(?:com|co\.jp|com\.tw|com\.hk|co\.uk|com\.au|com\.sg|ca|de|fr|it|es|jp|tw)$/.test(
        h,
      )
    )
      return null;
    if (
      !/^\/maps(?:\/|$)/.test(path) &&
      !(h.startsWith("maps.") && path === "/")
    )
      return null;
    if (/^\/maps\/(?:dir|d|preview\/directions)(?:\/|$)/.test(path))
      return null;
    const part = path.match(/\/maps\/(?:place|search)\/([^/]+)/);
    const params = url.searchParams;
    let label = (
      params.get("query") ||
      params.get("q") ||
      decode(part?.[1] || "")
    ).trim();
    const coordinate = coordinates(label);
    const pin =
      decode(url.href).match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/) || coordinate;
    if (coordinate) label = coordinate[3] || "";
    if (/^(@|place_id:|loc:|0x|https?:|data=)/i.test(label)) label = "";
    const coords =
      pin && Math.abs(+pin[1]) <= 90 && Math.abs(+pin[2]) <= 180
        ? [+pin[1], +pin[2]]
        : null;
    // @lat,lng describes the camera. It can be kilometres away from the pin.
    const place = splitLabel(label);
    const pathPlace =
      part && path.startsWith("/maps/place/")
        ? splitLabel(decode(part[1]))
        : {};
    const name = place.name || pathPlace.name || "";
    const address = cleanAddress(place.address || pathPlace.address, name);
    return {
      name: name.trim().slice(0, 120),
      address: address.slice(0, 500),
      coords,
    };
  }
  function distance(a, b) {
    if (!a || !b) return Infinity;
    return (
      Math.hypot(
        a[0] - b[0],
        (a[1] - b[1]) * Math.cos((a[0] * Math.PI) / 180),
      ) * 111195
    );
  }
  const files = {
    浅草花やしき: [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Asakusa_Hanayashiki_-01.jpg/960px-Asakusa_Hanayashiki_-01.jpg",
      "https://commons.wikimedia.org/wiki/File:Asakusa_Hanayashiki_-01.jpg",
      "Aimaimyi · CC BY-SA 3.0",
    ],
    浅草寺: [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Asakusa_Senso-ji_2021-12_ac_%282%29.jpg/960px-Asakusa_Senso-ji_2021-12_ac_%282%29.jpg",
      "https://commons.wikimedia.org/wiki/File:Asakusa_Senso-ji_2021-12_ac_(2).jpg",
      "Asturio Cantabrio · CC BY-SA 4.0",
    ],
    明治神宮: [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Courtyard_of_Meiji_Shrine_20190717.jpg/960px-Courtyard_of_Meiji_Shrine_20190717.jpg",
      "https://commons.wikimedia.org/wiki/File:Courtyard_of_Meiji_Shrine_20190717.jpg",
      "Tokuzo in Edomura · CC BY-SA 4.0",
    ],
    豪徳寺: [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/G%C5%8Dtoku-ji.jpg/960px-G%C5%8Dtoku-ji.jpg",
      "https://commons.wikimedia.org/wiki/File:G%C5%8Dtoku-ji.jpg",
      "Wikimedia Commons · CC BY-SA 3.0",
    ],
    雷門: [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Senso-ji_Kaminarimon_201503a.jpg/960px-Senso-ji_Kaminarimon_201503a.jpg",
      "https://commons.wikimedia.org/wiki/File:Senso-ji_Kaminarimon_201503a.jpg",
      "Tak1701d · CC BY-SA 3.0",
    ],
    ヨドバシAkiba: [
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Yodobashi-Akiba_2015.JPG/960px-Yodobashi-Akiba_2015.JPG",
      "https://commons.wikimedia.org/wiki/File:Yodobashi-Akiba_2015.JPG",
      "正和 · CC BY-SA 4.0",
    ],
  };
  const points = [
    [
      "浅草寺",
      "淺草寺",
      "淺草",
      "東京都台東区浅草2-3-1",
      "本堂 06:00–17:00，10 月至 3 月 06:30 開堂",
      "https://www.senso-ji.jp/visit/",
      ["Senso-ji", "金龍山浅草寺", "Sensoji Temple", "Asakusa Kannon Temple"],
      [35.71472, 139.79675],
    ],
    [
      "雷門",
      "淺草雷門",
      "淺草",
      "東京都台東区浅草2丁目",
      "戶外參觀",
      "https://www.senso-ji.jp/",
      [
        "浅草寺雷門",
        "Kaminarimon",
        "Kaminarimon Gate",
        "Kaminarimon Gate Senso-ji",
        "風雷神門",
      ],
      [35.71111, 139.79639],
    ],
    [
      "浅草花やしき",
      "淺草花屋敷",
      "淺草",
      "東京都台東区浅草2-28-1",
      "通常 10:00–18:00，依季節及天氣調整",
      "https://www.hanayashiki.net/info/",
      ["Asakusa Hanayashiki", "花やしき"],
      [35.71546, 139.79468],
    ],
    [
      "明治神宮",
      "明治神宮",
      "原宿",
      "東京都渋谷区代々木神園町1-1",
      "12 月 06:40–16:00，1 月 06:40–16:20。初詣另看公告",
      "https://www.meijijingu.or.jp/",
      ["Meiji Jingu", "Meiji Shrine", "Meiji Jingu Shrine"],
      [35.67611, 139.69917],
    ],
    [
      "豪徳寺",
      "豪德寺",
      "豪德寺",
      "東京都世田谷区豪徳寺2-24-7",
      "06:00–17:00，寺務所 08:00–15:00",
      sources.cat[1],
      ["大谿山豪徳寺", "Gotokuji Temple", "Gotokuji", "豪徳寺 世田谷区"],
      [35.64878, 139.64742],
    ],
    [
      "ヨドバシAkiba",
      "Yodobashi Akiba",
      "秋葉原",
      "東京都千代田区神田花岡町1-1",
      "09:30–22:00",
      "https://www.yodobashi.com/ec/store/0018/",
      [
        "ヨドバシカメラ マルチメディアAkiba",
        "Yodobashi Camera Multimedia Akiba",
        "ヨドバシカメラ秋葉原店",
        "Yodobashi Camera Akihabara",
        "秋葉原友都八喜",
      ],
      [35.69889, 139.77472],
      "購物",
    ],
    [
      snoopy,
      "史努比專賣店・橫濱港未來店",
      "橫濱",
      "神奈川県横浜市西区みなとみらい2-3-4 みなとみらい東急スクエア④ 2F",
      "11:00–20:00，年初另看公告",
      sources.shop[1],
      [
        "Snoopy Town Shop Yokohama Minatomirai",
        "Snoopy Town Shop Yokohama Minatomirai Store",
        "Snoopy Town Shop 橫濱港未來店",
      ],
      [35.456944, 139.631556],
      "購物",
    ],
    [
      meat,
      "にくTATSU 銀座店",
      "銀座",
      "東京都中央区銀座5-7-6 I liv 15F",
      "2027/1/4 16:00 起營業",
      "https://nikutatsu-ginza.com/information/post-0/3525/",
      [
        "近江うし 焼肉 にくTATSU 銀座店",
        "Nikutatsu Ginza",
        "近江うし焼肉にくTATSU銀座",
      ],
      [35.670883, 139.764465],
      "餐廳",
    ],
    [
      "牛角 渋谷道玄坂店",
      "牛角 澀谷道玄坂店",
      "澀谷",
      "東京都渋谷区道玄坂2-28-5 秀永ビル B1F",
      "2027/1/3 11:30–23:30",
      sources.beef[1],
      ["Gyu-Kaku Shibuya Dogenzaka", "牛角渋谷道玄坂"],
      [35.658919, 139.697283],
      "餐廳",
    ],
    [
      lodging.japanese,
      lodging.name,
      "淺草橋",
      lodging.addressJP,
      "",
      sources.apa[1],
      ["APA Hotel Asakusabashi Ekimae", "APA Hotel Asakusabashi Station"],
      [35.698079, 139.784982],
      "其他",
    ],
  ];
  files[snoopy] = [
    "https://town.snoopy.co.jp/wp-content/uploads/2018/10/shopImg04.jpg",
    sources.shop[1],
    "SNOOPY TOWN Shop",
  ];
  files[meat] = [
    "https://media-01.cmosite.com/wp-content/uploads/sites/340/2026/02/17204353/slider1.jpg",
    "https://nikutatsu-ginza.com/",
    "にくTATSU 銀座店",
  ];
  const branches = {
    asakusa: [
      [35.71085, 139.795731],
      [
        "鴨to葱浅草店",
        "らーめん鴨to葱浅草",
        "Kamo to Negi Asakusa",
        "Ramen Kamo to Negi Asakusa",
        "鴨to葱浅草",
      ],
    ],
    iruca: [
      [35.664794, 139.731682],
      ["入鹿TOKYO六本木店", "IRUCA Tokyo Roppongi", "Iruca Tokyo"],
    ],
    afuri: [
      [35.672992, 139.703812],
      [
        "AFURI原宿店",
        "AFURI Harajuku",
        "AFURI Harajuku Store",
        "AFURI 原宿 阿夫利",
        "AFURI拉麵原宿店",
      ],
    ],
    hosenka: [
      [35.694416, 139.700745],
      [
        "らぁ麺鳳仙花",
        "金目鯛らぁ麺鳳仙花新宿店",
        "Ramen Hosenka Shinjuku",
        "金目鯛鳳仙花",
      ],
    ],
    konjiki: [
      [35.688667, 139.708267],
      [
        "金色不如帰新宿御苑本店",
        "SOBA HOUSE 金色不如帰",
        "Konjiki Hototogisu",
        "Soba House Konjiki Hototogisu",
      ],
    ],
    shibasaki: [
      [35.657645, 139.69958],
      ["柴崎亭渋谷", "Shibasakitei Shibuya"],
    ],
  };
  for (const shop of shopList) {
    const [coord, aliases] = branches[shop.key] || [null, []];
    const [src, credit] = shop.photos.front;
    const [author, ref] = ramenCredits[credit];
    files[shop.jp] = [src, ref, author];
    points.push([
      shop.jp,
      shop.name,
      shop.area,
      shop.address || "東京都台東区雷門2-17-9",
      shop.hours,
      ref,
      aliases,
      coord,
      "拉麵",
    ]);
  }
  function inGuide({ name, coords }) {
    const key = norm(name);
    if (!key) return [];
    return points.flatMap(
      ([
        jp,
        title,
        area,
        address,
        hours,
        source,
        aliases,
        at,
        category = "景點",
      ]) => {
        const matched =
          [jp, ...aliases].some((a) => norm(a) === key) ||
          (category !== "拉麵" && norm(title) === key);
        const ambiguous = norm(title) === key && !matched;
        if (
          (!matched && !ambiguous) ||
          (coords && at && distance(coords, at) > 1000)
        )
          return [];
        return [
          {
            name: title,
            point: at,
            jp,
            category,
            area,
            address,
            hours,
            source,
            photo: files[jp] ? { guide: jp } : null,
            confirm: ambiguous && (!coords || distance(coords, at) > 350),
          },
        ];
      },
    );
  }

  const json = async (url, options = {}) => {
    const res = await fetch(url, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: timeout(8500),
      headers: { Accept: "application/json" },
      ...options,
    });
    if (!res.ok) throw Error("尚未取得地點資料");
    return res.json();
  };
  async function resolve(input) {
    let loc = parse(input);
    if (loc?.short) {
      try {
        const { url } = await json(
          window.tokyoCloud.url + "/functions/v1/resolve-map-link",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: window.tokyoCloud.publishableKey,
            },
            body: JSON.stringify(loc.short),
          },
        );
        loc = parse(url);
      } catch {
        throw Error(
          "無法展開短網址。請確認網路，或從瀏覽器複製完整的 Google Maps 地點網址。",
        );
      }
    }
    if (!loc || (!loc.name && !loc.address && !loc.coords))
      throw Error(
        "請貼單一地點的 Google Maps 分享連結。若只有路線或地點編號，請改貼含店名的完整網址。",
      );
    return loc;
  }

  const weekdays = {
    Mo: "一",
    Tu: "二",
    We: "三",
    Th: "四",
    Fr: "五",
    Sa: "六",
    Su: "日",
    PH: "國定假日",
    off: "休息",
  };
  function hours(value = "") {
    return value === "24/7"
      ? "24 小時營業"
      : value
          .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b/g, (k) => weekdays[k])
          .replace(/;\s*/g, "　")
          .slice(0, 500);
  }
  function osmRow(type, id, t, point, loc) {
    const names = Object.entries(t)
      .filter(([k]) =>
        /^(name(:.+)?|alt_name|official_name|short_name)$/.test(k),
      )
      .map(([, v]) => v);
    const name =
      t["name:zh-Hant"] ||
      t["name:ja"] ||
      t.name ||
      t["name:zh"] ||
      t["name:en"];
    if (!name || isAddress(name)) return null;
    if (
      (t.highway || t.tourism === "information" || t.public_transport) &&
      norm(t.name) !== norm(loc.name)
    )
      return null;
    if (
      /案内図|案内板|案內圖|案內板|information map/i.test(name) &&
      !loc.name?.includes(name)
    )
      return null;
    const same =
      !!norm(loc.name) &&
      names.some(
        (n) =>
          norm(n) === norm(loc.name) ||
          (loc.title && norm(n) === norm(loc.title)),
      );
    const related = names.some((n) => {
      const a = norm(n),
        b = norm(loc.name);
      return (
        Math.min(a.length, b.length) >= 3 && (a.includes(b) || b.includes(a))
      );
    });
    const dist = distance(point, loc.coords);
    const addr =
      t["addr:full"] ||
      [
        ...new Set(
          [
            "province",
            "state",
            "city",
            "ward",
            "district",
            "suburb",
            "quarter",
            "neighbourhood",
            "street",
            "block_number",
            "housenumber",
            "unit",
          ]
            .map((k) => t["addr:" + k])
            .filter(Boolean),
        ),
      ].join(" ");
    const category = /ramen/.test(t.cuisine)
      ? "拉麵"
      : t.amenity === "cafe"
        ? "咖啡甜點"
        : /^(restaurant|fast_food|bar|food_court)$/.test(t.amenity)
          ? "餐廳"
          : t.shop
            ? "購物"
            : "景點";
    return {
      name,
      jp: t["name:ja"] || t.name,
      category,
      address: addr,
      hours: hours(t.opening_hours),
      area: t["addr:quarter"] || t["addr:suburb"] || "",
      source: origin + "/" + type + "/" + id,
      photo: null,
      point,
      osm: true,
      commons: t.wikimedia_commons,
      wiki: t.wikipedia,
      dist,
      same,
      related,
      confirm: !!loc.approximate || !same || dist > 120,
    };
  }
  const overpass = async (code) =>
    (
      await json(
        "https://overpass-api.de/api/interpreter?" +
          new URLSearchParams({
            data: "[out:json][timeout:7];" + code + "out center 140;",
          }),
      )
    ).elements;
  async function geocode(loc) {
    if (!loc.name) return [];
    const params = new URLSearchParams({
      q: [loc.name, loc.address].filter(Boolean).join(" ").slice(0, 200),
      limit: "6",
    });
    if (loc.coords) {
      params.set("lat", loc.coords[0]);
      params.set("lon", loc.coords[1]);
    }
    const { features } = await json("https://photon.komoot.io/api/?" + params);
    return features.flatMap(({ properties: p, geometry: g }) => {
      const type = { N: "node", W: "way", R: "relation" }[p.osm_type];
      if (!type || !Number.isSafeInteger(p.osm_id) || !p.name) return [];
      const point = [g.coordinates[1], g.coordinates[0]];
      const row = osmRow(
        type,
        p.osm_id,
        {
          name: p.name,
          "addr:full": [
            ...new Set(
              [
                p.state,
                p.city,
                p.district,
                p.locality,
                p.street,
                p.housenumber,
              ].filter(Boolean),
            ),
          ].join(" "),
        },
        point,
        loc,
      );
      if (!row || (loc.coords && row.dist > 400)) return [];
      return [{ ...row, type, id: p.osm_id, point }];
    });
  }
  async function search(loc) {
    const local = inGuide(loc);
    if (local.length) return local;
    if (
      !loc.coords &&
      !loc.address &&
      /^[一-龥ぁ-ヿー々 ]{2,45}$/.test(loc.name)
    ) {
      // A title alone is ambiguous. A Wikipedia coordinate narrows the search,
      // but the user must choose before we import any of the candidate records.
      const params = new URLSearchParams({
        action: "query",
        prop: "coordinates",
        redirects: "1",
        titles: loc.name,
        format: "json",
        origin: "*",
      });
      const wiki = await json("https://ja.wikipedia.org/w/api.php?" + params, {
        signal: timeout(3000),
      }).catch(() => null);
      const page = Object.values(wiki?.query?.pages || {})[0],
        pos = page?.coordinates?.[0];
      if (pos && Number.isFinite(pos.lat) && Number.isFinite(pos.lon)) {
        loc = {
          ...loc,
          coords: [pos.lat, pos.lon],
          title: page.title,
          approximate: true,
        };
      }
    }
    if (loc.coords) {
      const points = await overpass(
        "nwr(around:150," + loc.coords.join(",") + ')["name"];',
      ).catch(() => []);
      const nearby = points
        .map((o) => {
          const p = o.center || o;
          return osmRow(o.type, o.id, o.tags, [p.lat, p.lon], loc);
        })
        .filter(Boolean)
        .filter((r) => r.same || r.related || (!loc.name && r.dist < 55))
        .sort((a, b) => Number(b.same) - Number(a.same) || a.dist - b.dist);

      if (nearby.some((r) => r.same))
        return nearby.filter((r) => r.same).slice(0, 5);
      if (nearby.length) return nearby.slice(0, 5);
    }
    const results = await geocode(loc);
    return results
      .filter((r) => r.same || r.related || r.dist < 60)
      .slice(0, 5);
  }
  function photoData(photo) {
    if (!photo) return null;
    if (Object.hasOwn(files, photo.guide)) return files[photo.guide];
    if (
      /^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\//.test(
        photo.src,
      ) &&
      /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(photo.ref)
    )
      return [photo.src, photo.ref, photo.credit || "Wikimedia Commons"];
    return null;
  }
  async function commonsPhoto(row) {
    let title = row.commons;
    if (!/^File:/.test(title)) {
      const match = /^([a-z]{2,3}):(.+)$/.exec(row.wiki);
      if (!match) return null;
      const params = new URLSearchParams({
        action: "query",
        prop: "pageimages",
        piprop: "name",
        pilicense: "free",
        titles: match[2].split("#")[0],
        format: "json",
        origin: "*",
      });
      const page = await json(
        "https://" + match[1] + ".wikipedia.org/w/api.php?" + params,
        { signal: timeout(4000) },
      );
      const img = Object.values(page.query.pages)[0]?.pageimage;
      if (!img) return null;
      title = "File:" + img;
    }
    if (!/^File:[^|]+\.(jpe?g|png|webp)$/i.test(title)) return null;
    const params = new URLSearchParams({
      action: "query",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiextmetadatafilter: "Artist|LicenseShortName",
      iiurlwidth: "640",
      titles: title,
      format: "json",
      origin: "*",
    });
    const doc = await json(
      "https://commons.wikimedia.org/w/api.php?" + params,
      { signal: timeout(4500) },
    );
    const info = Object.values(doc.query.pages)[0]?.imageinfo?.[0];
    if (!info) return null;
    const author = (info.extmetadata?.Artist?.value || "Wikimedia Commons")
      .replace(/<[^>]*>/g, "")
      .trim()
      .slice(0, 110);
    const credit =
      author +
      " · " +
      (info.extmetadata?.LicenseShortName?.value || "授權詳見來源");
    const photo = { src: info.thumburl, ref: info.descriptionurl, credit };
    return photoData(photo) ? photo : null;
  }
  async function enrich(row, loc) {
    if (row.type) {
      const [o] = await overpass(row.type + "(" + row.id + ");").catch(
        () => [],
      );
      const detail =
        o?.tags && osmRow(row.type, row.id, o.tags, row.point, loc);
      if (detail) row = { ...detail, address: detail.address || row.address };
    }
    if (row.osm) row.photo = await commonsPhoto(row).catch(() => null);
    return row;
  }

  function attach(form, initial) {
    const input = form.elements.map,
      panel = form.querySelector(".map-result"),
      button = form.querySelector(".map-fetch"),
      status = form.querySelector(".map-status"),
      preview = form.querySelector(".map-preview"),
      options = form.querySelector(".map-options"),
      submit = form.querySelector(".wish-primary");
    let photo = initial.mapPhoto || null,
      point = initial.point || null,
      revision = 0,
      timer;
    const auto = new Map();
    const fields = {
      name: "店名",
      address: "地址",
      hours: "營業時間",
      jp: "日文名稱",
      area: "地區",
      category: "分類",
      source: "參考連結",
    };
    const current = (i) =>
      i === revision && form.isConnected && form.closest("dialog").open;
    function busy(v) {
      button.textContent = v ? "取消查詢" : "帶入資料";
      submit.disabled = v;
      panel.setAttribute("aria-busy", String(v));
    }
    function addOption(title, fn) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "go";
      b.textContent = title;
      b.onclick = fn;
      options.append(b);
    }
    function paintPhoto() {
      preview.replaceChildren();
      const data = photoData(photo);
      if (!data) return;
      const [src, ref, author] = data;
      const img = new Image();
      img.alt = "地點照片";
      img.referrerPolicy = "no-referrer";
      const credit = document.createElement("a");
      credit.href = ref;
      credit.target = "_blank";
      credit.rel = "noopener noreferrer";
      credit.textContent = "照片 · " + author + " ↗";
      img.onerror = () => {
        if (!preview.contains(img)) return;
        img.hidden = true;
        credit.textContent = "無法載入照片，查看原始出處 ↗";
        status.textContent = "照片暫時無法顯示。可換用自己的照片或稍後重試。";
      };
      img.src = src;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "移除照片";
      remove.onclick = () => {
        photo = null;
        paintPhoto();
        status.textContent = "已取消使用匯入照片。";
      };
      preview.append(img, credit, remove);
    }
    function fill(data, overwrite = false) {
      const kept = [];
      for (const [key, label] of Object.entries(fields)) {
        const el = form.elements[key],
          value = data[key];
        if (!value || el.value === value) continue;
        const blank =
          key === "category"
            ? !initial.category && !el.dataset.changed
            : !el.value.trim();
        if (!overwrite && !blank && auto.get(key) !== el.value) {
          kept.push(label);
          continue;
        }
        el.value = String(value).slice(0, key === "name" ? 120 : 500);
        auto.set(key, el.value);
      }
      if (!initial.uploaded) {
        if (overwrite) photo = data.photo || null;
        else if (!photo) photo = data.photo;
        else if (
          photo &&
          data.photo &&
          JSON.stringify(photo) !== JSON.stringify(data.photo)
        )
          kept.push("照片");
      }
      if (
        overwrite ||
        !kept.some((k) => ["店名", "地址", "日文名稱"].includes(k))
      )
        point = data.point || point;
      paintPhoto();
      options.replaceChildren();
      const missing = ["name", "address", "hours"]
        .filter((k) => !form.elements[k].value)
        .map((k) => fields[k]);
      if (!photoData(photo) && !initial.uploaded) missing.push("照片");
      status.textContent =
        (data.osm ? "已比對 OpenStreetMap。" : "已比對東京旅帖。") +
        (missing.length
          ? "尚缺" + missing.join("、") + "。"
          : "四項資料已備妥。") +
        "請核對分店與假日營業時間。";
      if (kept.length) {
        status.textContent += "已保留原有的" + kept.join("、") + "。";
        addOption("改用查到的資料", () => fill(data, true));
      }
    }
    form.elements.category.addEventListener(
      "change",
      (e) => (e.target.dataset.changed = "1"),
    );
    async function run() {
      clearTimeout(timer);
      const i = ++revision;
      if (!current(i)) return;
      options.replaceChildren();
      busy(true);
      status.textContent = "正在解析地圖連結…";
      try {
        const loc = await resolve(input.value);
        if (!current(i)) return;
        if (loc.coords) point = loc.coords;
        if (loc.name && !form.elements.name.value.trim()) {
          form.elements.name.value = loc.name;
          auto.set("name", loc.name);
        }
        if (loc.address && !form.elements.address.value.trim()) {
          form.elements.address.value = loc.address;
          auto.set("address", loc.address);
        }
        status.textContent = "正在找地址、營業時間和照片…";
        const matches = await search(loc);
        if (!current(i)) return;
        if (!matches.length) {
          status.textContent = loc.name
            ? "已解析連結，找不到能確認的分店。請核對名稱，手動補上缺少的資料。"
            : loc.address
              ? "已帶入地址。請填寫店名或景點名稱。"
              : "附近沒有可確認的地點。請補上名稱。";
          return;
        }
        const choose = async (row) => {
          if (!current(i)) return;
          options.replaceChildren();
          busy(true);
          status.textContent = "正在核對 " + row.name + " 的資料…";
          try {
            const full = await enrich(row, loc);
            if (current(i)) fill(full);
          } catch {
            if (current(i))
              status.textContent = "這筆資料暫時無法載入，請重試或手動補齊。";
          } finally {
            if (current(i)) busy(false);
          }
        };
        if (matches.length === 1 && !matches[0].confirm)
          await choose(matches[0]);
        else {
          status.textContent = "請確認是哪一間，再帶入資料。";
          for (const row of matches)
            addOption(
              [
                row.name,
                row.address || row.area,
                Number.isFinite(row.dist) ? Math.round(row.dist) + " m" : "",
              ]
                .filter(Boolean)
                .join(" · "),
              () => choose(row),
            );
        }
      } catch (e) {
        if (current(i))
          status.textContent =
            e.message.startsWith("請貼") || e.message.startsWith("無法展開")
              ? e.message
              : "暫時查不到更多資料，可重試或手動補齊。";
      } finally {
        if (current(i)) busy(false);
      }
    }
    function changed() {
      if (
        /^(?:maps\.app\.goo\.gl|goo\.gl|(?:maps\.|www\.)?google\.[a-z.]+)\//i.test(
          input.value,
        )
      )
        input.value = "https://" + input.value;
      ++revision;
      clearTimeout(timer);
      busy(false);
      options.replaceChildren();
      status.textContent = "";
      for (const [key, value] of auto) {
        const el = form.elements[key];
        if (el.value === value)
          el.value =
            key === "category"
              ? initial.category || "景點"
              : initial[key] || "";
      }
      auto.clear();
      photo = initial.mapPhoto || null;
      point = input.value === initial.map ? initial.point : null;
      paintPhoto();
      if (parse(input.value)) {
        busy(true);
        timer = setTimeout(run, 350);
      }
    }
    input.addEventListener("input", changed);
    input.addEventListener("paste", (e) => {
      const raw = e.clipboardData?.getData("text/plain") || "";
      const value = raw
        .match(/https?:\/\/[^\s<>"“”]+/i)?.[0]
        ?.replace(/[。，、！；」】]+$/, "");
      if (!value || !parse(value)) return;
      e.preventDefault();
      input.value = value;
      if (input.type === "url") input.setSelectionRange(0, 0);
      changed();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        run();
      }
    });
    button.onclick = () => {
      if (panel.getAttribute("aria-busy") === "true") {
        ++revision;
        clearTimeout(timer);
        busy(false);
        status.textContent = "已取消查詢，可以手動填寫。";
      } else run();
    };
    paintPhoto();
    return () => ({ mapPhoto: photo, point });
  }
  async function savedPoint(d) {
    const map = parse(d.map || "");
    const point = map?.short
      ? await resolve(d.map).then(
          (x) => x.coords,
          () => null,
        )
      : map?.coords;
    if (point) return point;
    const source =
      /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/(\d{1,14})$/.exec(
        d.source || "",
      );
    if (source) {
      const [o] = await overpass(source[1] + "(" + source[2] + ");");
      const pt = o?.center || o;
      if (pt) return [pt.lat, pt.lon];
    }
    return null;
  }
  return {
    attach,
    isAddress,
    cleanAddress,
    repairSaved,
    photoData,
    parse,
    search,
    inGuide,
    resolve,
    osmRow,
    hours,
    distance,
    savedPoint,
    coordinates(text) {
      const pair = coordinates(text);
      return pair ? [+pair[1], +pair[2]] : null;
    },
    norm,
    geocode,
  };
})();
