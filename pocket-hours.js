// Japan local time, reviewed 2026-12-29. Weekly strings apply daily.
// Grouped keys are weekdays (0 Sunday .. 6 Saturday), omitted days are closed.
// ISO dates replace a whole business day. Empty means closed, 25:00 means 01:00 the next day.
// Sources default to the branch listing in pocketInfo. A notice takes priority on special dates.
const pocketSchedules = {
  "pocket-imado": { week: "09:00-16:00", label: "社務所" },
  "pocket-yoroshi": { week: "09:30-18:00" },
  "pocket-hatoya-asakusa": { week: "09:00-17:00" },
  "pocket-february": {
    week: "08:15-16:30",
    dates: { "2026-12-31": "", "2027-01-01": "" },
    notice: "https://asakusakanko.com/morning/",
  },
  "pocket-feijoa": { week: "07:00-15:00", usePlaceSource: true },
  "pocket-pannini": { week: "07:30-18:00" },
  "pocket-kagetsudo-kaminarimon": {
    week: { 12345: "09:00-16:30", "06": "09:00-17:00" },
    usePlaceSource: true,
  },
  "pocket-benizuru": { week: "10:00-16:00" },
  "pocket-kagetsudo": { week: "09:00-16:30", usePlaceSource: true },
  "pocket-sukemasa": {
    week: { 15: "11:00-18:00", 34: "09:00-17:00", "06": "09:00-18:00" },
  },
  "pocket-ill": {
    week: "10:00-19:00",
    source: "https://tabelog.com/tokyo/A1311/A131102/13312921/",
  },
  "pocket-cu": { week: "10:00-22:00" },
  "pocket-namiki": { week: { "01256": "11:00-19:00" } },
  "pocket-masaru": { week: { 12456: "11:00-14:30" } },
  "pocket-hayashida": {
    week: "10:00-23:00",
    dates: { "2026-12-31": "10:00-15:00", "2027-01-01": "" },
  },
  "pocket-yoroiya": {
    week: { 12345: "11:00-21:00", "06": "10:00-21:00" },
    source: "https://yoroiya.jp/店舗情報/",
    notice: "https://yoroiya.jp/2026/12/23/【年末年始営業時間】/",
    dates: {
      "2026-12-29": "10:00-21:00",
      "2026-12-30": "10:00-21:00",
      "2026-12-31": "10:00-20:00",
      "2027-01-01": "10:00-21:00",
      "2027-01-02": "10:00-21:00",
      "2027-01-03": "10:00-21:00",
      "2027-01-04": "10:00-21:00",
      "2027-01-05": "10:00-21:00",
      "2027-01-06": "10:00-21:00",
    },
  },
  "pocket-mitsuwi": {
    week: { 2345: "11:00-14:30 18:00-20:00", 6: "11:00-16:00" },
  },
  "pocket-yukikage": {
    week: { 23456: "11:30-15:00 17:00-23:30", 0: "11:30-15:00 17:00-21:00" },
  },
  "pocket-hasegawa": {
    week: { 12345: "11:30-15:00 17:00-22:30", "06": "11:00-15:00 17:00-22:30" },
  },
  "pocket-munchiken": { week: "11:00-21:00" },
  "pocket-otafuku": {
    week: { "023456": "17:00-23:00" },
    source: "https://otafuku.ne.jp/about",
    notice: "https://otafuku.ne.jp/",
    dates: {
      "2026-12-30": "",
      "2026-12-31": "",
      "2027-01-01": "",
      "2027-01-02": "",
      "2027-01-03": "",
      "2027-01-04": "",
      "2027-01-11": "17:00-23:00",
      "2027-01-18": "17:00-23:00",
      "2027-01-25": "17:00-23:00",
      "2027-02-01": "17:00-23:00",
      "2027-02-08": "17:00-23:00",
      "2027-02-15": "17:00-23:00",
    },
  },
  "pocket-toribien": { week: { 1235: "17:30-22:30", "06": "17:00-22:00" } },
  "pocket-torasuzu": { week: "11:30-23:00" },
  "pocket-apro": {
    week: { 12345: "11:00-15:00 17:00-23:00", "06": "11:00-23:00" },
    source: "https://apuro-asakusa.com/",
    dates: {
      "2026-12-29": "11:00-23:00",
      "2026-12-30": "11:00-23:00",
      "2026-12-31": "11:00-23:00",
      "2027-01-01": "11:00-23:00",
      "2027-01-02": "11:00-23:00",
      "2027-01-03": "11:00-23:00",
    },
    notice: "https://apuro-asakusa.com/news/202612/",
  },
  "pocket-daco-naka": {
    week: "10:00-20:00",
    source: "https://peaceput.com/shop/",
    dates: { "2026-12-31": "", "2027-01-01": "", "2027-01-02": "" },
    notice: "https://peaceput.com/en/news/2026-11-02-x8jj017ghs85/",
  },
  "pocket-west": { week: "11:00-19:00" },
  "pocket-suzu": {
    week: { 12345: "12:00-23:00", "06": "11:00-23:00" },
    dates: { "2026-12-31": "", "2027-01-01": "", "2027-01-02": "" },
  },
  "pocket-kenyan": { week: "11:30-22:00" },
  "pocket-donut-shibuya": {
    week: "10:00-23:00",
    source: "https://peaceput.com/shop/",
    dates: { "2026-12-31": "10:00-17:00", "2027-01-01": "" },
    notice: "https://peaceput.com/en/news/2026-11-02-x8jj017ghs85/",
  },
  "pocket-lelabo": { week: "11:00-20:00" },
  "pocket-donut": {
    specialLabel: "僅外帶",
    week: "10:00-20:00",
    source: "https://peaceput.com/shop/",
    dates: {
      "2026-12-31": "10:00-26:00",
      "2027-01-01": "10:00-20:00",
      "2027-01-02": "10:00-20:00",
      "2027-01-03": "10:00-20:00",
    },
    notice: "https://peaceput.com/en/news/2026-11-02-x8jj017ghs85/",
  },
  "pocket-neel-jingumae": {
    week: "10:00-20:30",
    source: "https://neel.coffee/kari",
  },
  "pocket-neel-nakameguro": { week: "09:00-20:30", usePlaceSource: true },
  "pocket-saji": {
    week: { 12345: "11:30-15:30 18:00-21:00", "06": "11:30-15:00" },
  },
  "pocket-nakayoshi": { week: "11:00-22:00" },
  "pocket-torinaka": { week: { 12340: "17:00-23:00", 56: "17:00-23:30" } },
  "pocket-shibuya-gyoza": {
    week: {
      1234: "11:30-23:30",
      5: "11:30-24:00",
      6: "11:00-28:00",
      0: "11:00-23:00",
    },
  },
  "pocket-tonkatsujp": {
    week: { 345: "11:30-15:30 17:30-21:00", "06": "11:00-15:00 17:00-21:00" },
  },
  "pocket-akira": { week: "11:00-22:00" },
  "ramen-shibasaki": {
    week: { "023456": "11:00-22:00" },
    source: "https://ameblo.jp/kago-san/entry-12986355855.html",
  },
  "pocket-yaoya": { week: { 12345: "17:00-23:00", "06": "16:00-23:00" } },
  "pocket-meatman": { week: { "023456": "17:00-23:30" } },
  "pocket-gyoza-mania": {
    week: "17:00-23:00",
    dates: {
      "2026-12-30": "17:00-22:00",
      "2026-12-31": "",
      "2027-01-01": "",
      "2027-01-02": "",
      "2027-01-03": "",
      "2027-01-04": "",
    },
  },
  "pocket-totsan": {
    week: {
      1234: "16:00-24:00",
      5: "16:00-25:00",
      6: "14:00-25:00",
      0: "14:00-24:00",
    },
  },
  "pocket-gen": { unknown: "同名店待核對" },
  "pocket-quil": {
    week: "11:00-20:00",
    dates: {
      "2026-12-30": "11:00-18:00",
      "2026-12-31": "11:00-18:00",
      "2027-01-01": "",
      "2027-01-02": "12:00-18:00",
      "2027-01-03": "12:00-18:00",
    },
    notice:
      "https://www.quil-fait-bon.com/pages/grand-maison-ginza-newyear-hours",
    label: "外帶",
  },
  "pocket-merize": {
    week: { 12345: "09:30-20:30", "06": "09:00-20:30" },
    source: "https://www.tokyoeki-1bangai.co.jp/tokyogiftpalette/",
  },
  "pocket-vanillabeans": {
    week: { 12345: "09:30-20:30", "06": "09:00-20:30" },
    source: "https://www.tokyoeki-1bangai.co.jp/tokyogiftpalette/",
  },
  "pocket-lelabo-marunouchi": { week: "11:00-20:00" },
  "pocket-teal": { week: { "012456": "11:00-18:00" } },
  "pocket-front": {
    week: { 1234: "08:00-22:00", 5: "08:00-23:00", "06": "09:00-21:00" },
    dates: {
      "2026-12-29": "08:00-21:00",
      "2026-12-30": "08:00-21:00",
      "2026-12-31": "08:00-20:00",
      "2027-01-01": "",
      "2027-01-02": "09:00-21:00",
      "2027-01-03": "09:00-21:00",
    },
  },
  "pocket-chaoriya": {
    week: { 12345: "09:30-20:30", "06": "09:00-20:30" },
    source: "https://chaoriya.jp/",
    dates: {
      "2026-12-29": "09:00-20:30",
      "2026-12-30": "09:00-20:30",
      "2026-12-31": "09:00-18:00",
      "2027-01-01": "11:00-18:00",
      "2027-01-02": "09:00-18:00",
    },
  },
  "pocket-pst": {
    week: { 12345: "17:00-22:00", "06": "12:00-15:00 17:00-21:00" },
  },
  "ramen-iruca": {
    week: { "023456": "11:00-20:00" },
    source: "https://tabelog.com/tokyo/A1307/A130701/13264260/",
  },
  "pocket-hanamaru-kitte": { week: "11:00-22:00", dates: { "2027-01-01": "" } },
  "pocket-afuri-yurakucho": {
    week: "11:00-23:00",
    source: "https://afuri.com/findus/",
    dates: {
      "2026-12-31": "11:00-18:00",
      "2027-01-01": "",
      "2027-01-02": "11:00-20:00",
    },
    notice: "https://afuri.com/wp/press/1077",
  },
  "pocket-enohana": { unknown: "店址待核對" },
  "pocket-depot": {
    notice:
      "https://www.gransta.jp/gr_cswp/wp-content/uploads/2026/12/2026-2027_gstokyo-marunouchi_1216n.pdf#page=4",
    dates: {
      "2026-12-31": "07:00-20:00",
      "2027-01-01": "07:00-20:00",
      "2027-01-02": "07:00-20:00",
      "2027-01-03": "07:00-20:00",
    },
    week: { 123456: "07:00-23:00", 0: "07:00-22:00" },
    usePlaceSource: true,
  },
  "pocket-hachigou": { unknown: "11:00 起，湯售完即止" },
  "pocket-nikutatsu": {
    week: { 123456: "11:30-22:30", 0: "11:30-22:00" },
    source: "https://nikutatsu-ginza.com/information/post-0/3525/",
    dates: {
      "2026-12-31": "",
      "2027-01-01": "",
      "2027-01-02": "",
      "2027-01-03": "",
      "2027-01-04": "16:00-22:30",
    },
  },
  "pocket-orions": {
    week: { 12345: "13:00-23:00" },
    dates: { "2027-01-01": "" },
  },
  "pocket-marlowe": {
    week: "10:30-20:30",
    dates: {
      "2026-12-31": "10:30-18:00",
      "2027-01-01": "",
      "2027-01-02": "",
      "2027-01-03": "10:30-20:00",
    },
    notice: "https://ginza6.tokyo/news/detail/info/224396/",
  },
  "pocket-mori": {
    week: { "012346": "09:00-21:00", 5: "09:00-22:00" },
    usePlaceSource: true,
  },
  "pocket-kuchibashi": { unknown: "分店待核對" },
  "pocket-honda": {
    week: { 1: "11:30-15:00", "02456": "11:30-15:00 18:00-21:00" },
  },
  "pocket-ichikakuya": { week: "10:30-27:00" },
  "pocket-yamabe": { week: "11:00-15:00 17:00-21:00" },
  "pocket-gabuu": { week: "11:30-15:00 17:30-21:00" },
  "pocket-yanaka": { unknown: "各店時段不同" },
  "pocket-kamo-okachimachi": {
    week: "00:00-24:00",
    dates: {
      "2026-12-31": "00:00-24:00",
      "2027-01-01": "00:00-24:00",
      "2027-01-02": "00:00-24:00",
    },
    notice: "https://www.kamotonegi.com/news/",
    usePlaceSource: true,
  },
  "pocket-hotate": {
    week: {
      15: "11:00-15:00 17:30-20:30",
      2: "11:00-15:00",
      4: "17:30-20:30",
      "06": "11:00-15:20 16:50-18:30",
    },
  },
  "pocket-kuroki": { week: { 123456: "11:00-15:00" } },
  "pocket-yamano": {
    week: { 12345: "11:30-14:00 17:00-22:30", "06": "11:30-14:00 17:00-22:00" },
  },
  "pocket-somen": { week: "11:00-23:30" },
  "pocket-hanamaru-korakuen": {
    week: "11:00-23:00",
    dates: { "2027-01-01": "" },
  },
  "pocket-monmouth": { week: "08:00-21:00" },
  "pocket-daco": {
    week: "10:00-19:00",
    source: "https://peaceput.com/shop/",
    dates: {
      "2026-12-31": "",
      "2027-01-01": "",
      "2027-01-02": "",
      "2027-01-03": "",
    },
    notice: "https://peaceput.com/en/news/2026-11-02-x8jj017ghs85/",
  },
  "pocket-ebimaru": {
    week: { 12345: "11:30-15:00 18:00-22:30", "06": "11:30-20:00" },
  },
  "pocket-no4": {
    week: "08:00-21:00",
    source: "https://www.tysons.jp/no4/access/",
    dates: {
      "2026-12-31": "08:00-17:00",
      "2027-01-01": "",
      "2027-01-02": "",
      "2027-01-03": "",
    },
    notice: "https://www.tysons.jp/news/jpn/14524",
  },
  "pocket-hirokazuya": { unknown: "分店待核對" },
  "ramen-konjiki": {
    week: { 23456: "11:00-15:00 18:30-21:00" },
    source: "https://sobahousekonjikihototogisu.com/access/",
  },
  "pocket-will": { week: "11:30-15:00 17:30-22:00" },
  "pocket-karakurenai": {
    week: "11:00-22:00",
    source: "https://afuri.com/findus/",
    dates: { "2026-12-31": "11:00-18:00", "2027-01-01": "" },
    notice: "https://afuri.com/wp/press/1077",
  },
  "pocket-yopu": { week: "11:00-23:30" },
  "pocket-totsan-shinjuku": {
    week: {
      1234: "16:00-24:00",
      5: "16:00-25:00",
      6: "13:00-24:00",
      0: "12:00-24:00",
    },
  },
  "pocket-hulu": {
    week: { 13456: "11:00-15:00 17:30-21:00", 0: "11:00-15:30" },
  },
  "pocket-torishige": { week: { 123456: "17:00-25:00" } },
  "ramen-hosenka": {
    week: "11:00-22:45",
    dates: { "2026-12-31": "11:00-15:00", "2027-01-01": "" },
    notice: "https://www.ramenings.com/news",
  },
  "pocket-chorin": {
    week: { 12456: "11:00-15:00 18:00-20:30", 0: "11:00-15:00" },
  },
  "pocket-seishin": { week: "11:00-15:00 18:00-21:00" },
  "pocket-sosho": {
    week: { 13456: "11:00-15:00 17:00-21:00", 0: "11:00-15:00" },
  },
  "pocket-ryo": {
    week: { 23456: "11:00-15:00 17:00-21:00", 0: "11:00-16:00" },
  },
  "pocket-gotokuji": {
    week: "06:00-17:00",
    source: "https://www.gotokuji.jp/",
    dates: { "2026-12-31": "06:00-17:00 22:30-25:30" },
    notice: "https://gotokuji.jp/wpgo/information/年末年始の開門時間のご案内/",
    label: "參拜",
  },
  "pocket-afuri-joinus": {
    week: "11:00-23:00",
    source: "https://afuri.com/findus/",
    dates: {
      "2026-12-31": "11:00-18:00",
      "2027-01-01": "",
      "2027-01-02": "10:00-21:00",
    },
    notice: "https://afuri.com/wp/press/1077",
  },
  "pocket-afuri-landmark": {
    week: "11:00-23:00",
    source: "https://afuri.com/findus/",
    dates: {
      "2026-12-31": "11:00-18:00",
      "2027-01-01": "",
      "2027-01-02": "11:00-22:00",
    },
    notice: "https://afuri.com/wp/press/1077",
  },
  "pocket-kagari": {
    week: { 12345: "11:30-15:00 17:00-20:00", "06": "11:30-20:00" },
  },
  "pocket-hatoya-kamakura": {
    week: { "012456": "10:00-18:00", 3: "10:00-16:00" },
  },
  "pocket-neco": {
    week: { 1245: "10:00-11:00 12:00-18:00", "06": "10:00-18:00" },
    source: "https://www.necosalon.com/複製-店舗について",
  },
  "pocket-shironeko": { week: "11:00-18:00" },
  "pocket-dandadan": { unknown: "請先選分店" },
  "pocket-king": { unknown: "請先選分店" },
  "pocket-kanayama": {
    week: "10:00-17:00",
    source: "https://fujinomiya-foodvalley.jp/spot/1256.html",
  },
};

// The selected itinerary day only changes ranking. Take a single JST snapshot for the whole list.
function pocketClock(now = new Date()) {
  const local = new Date(now.getTime() + 9 * 3600000);
  const iso = local.toISOString();
  return {
    today: iso.slice(0, 10),
    yesterday: new Date(local.getTime() - 86400000).toISOString().slice(0, 10),
    weekday: local.getUTCDay(),
    minutes: local.getUTCHours() * 60 + local.getUTCMinutes(),
    text: iso.slice(5, 10).replace("-", "/") + " " + iso.slice(11, 16),
  };
}

function pocketStatus(place, clock) {
  const schedule = pocketSchedules[place.id];
  if (!schedule?.week || place.uncertain)
    return {
      open: false,
      label: "時間待確認",
      detail: schedule?.unknown || "請向店家確認",
    };
  const { week, dates, notice } = schedule;
  function hours(date, weekday) {
    if (dates?.[date] !== undefined) return dates[date];
    if (typeof week === "string") return week;
    return (
      Object.entries(week).find(([days]) =>
        days.includes(String(weekday)),
      )?.[1] || ""
    );
  }
  function intervals(text) {
    const minutes = (time) => {
      const [h, m] = time.split(":").map(Number);
      return h * 60 + m;
    };
    return text
      ? text.split(" ").map((range) => range.split("-").map(minutes))
      : [];
  }
  function display(min) {
    const pad = (n) => String(n).padStart(2, "0");
    return pad(Math.floor(min / 60) % 24) + ":" + pad(min % 60);
  }
  const { today, yesterday, weekday, minutes } = clock;
  const previous = intervals(hours(yesterday, (weekday + 6) % 7)).find(
    ([, end]) => end > 1440 + minutes,
  );
  const ranges = intervals(hours(today, weekday));
  const current = previous
    ? [previous[0] - 1440, previous[1] - 1440]
    : ranges.find(([start, end]) => start <= minutes && minutes < end);
  const special = dates?.[previous ? yesterday : today] !== undefined;
  const info = pocketInfo[place.id];
  const source =
    (special && notice) ||
    schedule.source ||
    (schedule.usePlaceSource && place.source) ||
    info?.positionSource ||
    info?.source;
  const result = {
    open: !!current,
    special,
    source,
    prefix: (special && schedule.specialLabel) || schedule.label,
  };
  if (current) {
    const [start, end] = current;
    const detail =
      start === 0 && end === 1440
        ? "24 小時"
        : "至 " + (end >= 1440 ? "翌日 " : "") + display(end);
    return {
      ...result,
      label: place.tags.includes("景點") ? "開放中" : "營業中",
      detail,
    };
  }
  if (!ranges.length)
    return { ...result, label: special ? "今日休業" : "今日公休" };
  const next = ranges.find(([start]) => start > minutes);
  if (next)
    return {
      ...result,
      label: next === ranges[0] ? "尚未開門" : "休息中",
      detail: display(next[0]) + (next === ranges[0] ? " 開始" : " 再開"),
    };
  return {
    ...result,
    label: place.tags.includes("景點") ? "今日已關閉" : "已打烊",
    detail: display(ranges[ranges.length - 1][1]) + " 結束",
  };
}
