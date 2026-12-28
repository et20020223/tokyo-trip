// Each stop has a name, an action, a hint and, when needed, a leg to the next stop.
const lodging = {
  name: "APA 淺草橋站前",
  japanese: "アパホテル〈浅草橋駅前〉",
  address: "東京都台東區淺草橋 1-27-9",
  addressJP: "東京都台東区浅草橋1-27-9",
  postal: "111-0053",
  phone: "0570-026-811",
  subway: "都營淺草橋站 A3 出口",
  jr: "JR 淺草橋站東口",
  walk: "步行約 2 分鐘",
};
const hotel = lodging.japanese + " " + lodging.addressJP,
  airport = "成田空港 第1ターミナル",
  t2 = "成田空港 第2ターミナル";
const snoopy = "スヌーピータウンショップ 横浜みなとみらい店",
  meat = "にくTATSU 銀座店";
const sources = {
  beams: [
    "BEAMS 年末營業時間",
    "https://www.beams.co.jp/pages/2026_2027_newyear.aspx",
  ],
  beamsShop: [
    "快閃店介紹",
    "https://www.beams.co.jp/company/information/pressrelease/256",
  ],
  keisei: ["京成運行資訊", "https://www.keisei.co.jp/"],
  toei: [
    "淺草線運行資訊",
    "https://www.kotsu.metro.tokyo.jp/subway/schedule/asakusa_log.html",
  ],
  oshiage: [
    "押上站時刻",
    "https://www.kotsu.metro.tokyo.jp/subway/timetable/asakusa/A20SH.html",
  ],
  oshiageMap: [
    "押上站構內圖",
    "https://www.keisei.co.jp/keisei/tetudou/stationmap/pdf/jp/215.pdf",
  ],
  holiday: [
    "京成年末年始班表",
    "https://www.keisei.co.jp/cms/files/keisei/MASTER/0110/7NnSa6eV.pdf",
  ],
  fuji3: [
    "富士回遊 3 號",
    "https://timetables.jreast.co.jp/2701/train/050/054642.html",
  ],
  fujiFare: ["特急票價", "https://www.fujikyu-railway.jp/fujikaiyuu/"],
  nex: ["N’EX 票務", "https://www.jreast.co.jp/multi/nex/tickets/"],
  yok: [
    "09:44 逗子行",
    "https://timetables.jreast.co.jp/2701/train/160/163561.html",
  ],
  kam: [
    "12:24 逗子行",
    "https://timetables.jreast.co.jp/2701/train/115/116891.html",
  ],
  mm: ["港未來線", "https://www.mm21railway.co.jp/info/route_map.html"],
  shop: ["店鋪資訊", "https://town.snoopy.co.jp/shoplist/shop04"],
  en: ["江之電時刻", "https://enoden.co.jp/train/station/kamakura/"],
  jr: ["JR 路線圖", "https://www.jreast.co.jp/TC/info/map_a4ol.pdf"],
  apa: [
    "飯店官網",
    "https://www.apahotel.com/hotel/syutoken/tokyo/asakusabashi-ekimae/",
  ],
  jx: ["星宇線上報到", "https://www.starlux-airlines.com/zh-TW/check-in"],
  beef: ["餐廳資訊", "https://map.reins.co.jp/gyukaku/detail/364164029"],
  pork: ["查看菜單", "https://nikutatsu-ginza.com/menu/"],
  cat: ["寺院官網", "https://gotokuji.jp/"],
  ticket: [
    "JR 訂票",
    "https://www.eki-net.com/zh-CHT/jreast-train-reservation/",
  ],
  nrt: ["航廈資訊", "https://www.narita-airport.jp/ja/service/ud/guide/"],
  flight: ["航班資訊", "https://flyteam.jp/flightnumber/JX803"],
  peach: [
    "航班資訊",
    "https://flyteam.jp/airline_route/tpe_nrt/flight_schedule",
  ],
};
const rail = {
  A: ["都營淺草線", "#e85298"],
  KS: ["京成本線・押上線", "#005aaa"],
  SK: ["成田 Sky Access 線", "#f58220"],
  N: ["成田特快 N’EX", "#e60012"],
  airportRapid: ["JR 成田線・總武線快速", "#0067c0"],
  JO: ["JR 總武線快速", "#0067c0"],
  Y: ["JR 橫須賀線", "#0067c0"],
  JB: ["JR 中央・總武線各站停車", "#ffd400"],
  JY: ["JR 山手線", "#9acd32"],
  JC: ["JR 中央線", "#f15a22"],
  MM: ["港未來線", "#0067b1"],
  EN: ["江之電", "#009250"],
  OH: ["小田急小田原線", "#0085ce"],
  M: ["東京 Metro 丸之內線", "#f62e36"],
  F: ["富士急行線", "#0072bc"],
  W: ["步行", "#909a98"],
};
// Count the alighting station, never the boarding station. Fares are adult paper tickets in JPY.
const rideInfo = (platform, count, duration, fare) => ({
  platform,
  count,
  duration,
  fare,
});
function minutes(time) {
  const [h, m] = time.split(":").map(Number);
  return 60 * h + m;
}
const elapsed = (start, end, approx = false) =>
  (approx ? "約 " : "") + (minutes(end) - minutes(start)) + " 分";
const stop = (name, action, note, line, dir, info) => ({
  name,
  action,
  note,
  line,
  dir,
  info,
});
const home = stop(
  lodging.name,
  "抵達",
  lodging.address + "。向櫃檯確認行李寄放。",
);
const ready = stop(
  lodging.name,
  "出發",
  "從飯店往淺草橋站方向走。",
  "W",
  lodging.walk + "到" + lodging.jr,
);
const shinjuku = stop(
  "淺草橋 JB20",
  "上車",
  "找黃色 JB 標誌，搭各站停車。",
  "JB",
  "三鷹行或中野行",
  rideInfo("1", 10, "約 23 分", 210),
);
const ticketOffice = [
  1,
  "到 JR 售票處劃位",
  "找「みどりの窓口」或指定席售票機。購買 N’EX 乘車券及指定席特急券，說明最後要到的車站。",
];
const downstairs = [
  0,
  "跟著鐵道指標下樓",
  "入境領完行李、通過海關後，跟著「鉄道 / Train」指標，到第一航廈地下 B1。",
];
const toDepart = [
  8,
  "在第二航廈下車",
  "認明「空港第2ビル」，跟著第 2 航廈與「出発」指標上 3 樓。先找星宇航空櫃檯辦理托運。",
];
const check = [
  2,
  "確認車票與座位",
  "核對發車時間、車廂（号車）、排數和座位（座席）。使用紙票時，取回閘門退出的車票並保留到出站。",
];
const bakuroStation = "JR 馬喰町駅";
const jrWalk = {
  ...stop(
    "JR 馬喰町 JO21",
    "下車",
    "出站後沿江戶通往淺草橋方向走，過神田川。",
    "W",
    "往 JR 淺草橋站東口方向，步行至站前店",
  ),
  walkRoute: [bakuroStation, hotel],
};
const endAir = stop(
  "成田 T2・3 樓",
  "抵達",
  "目標最晚 12:40 到出境大廳。星宇 JX803 預計 15:40 起飛。",
);
// Times are local. At intermediate JR stops the published time can be a departure.
// N’EX itineraries include a separate rapid train on the city end of the journey.
const jrTrain = (id) =>
  "https://timetables.jreast.co.jp/2701/train/" + id + ".html";
function rapid(back, from, to, dest, id) {
  const title = back ? "成田空港" : dest;
  const info = rideInfo(
    back ? "2" : "1 或 2",
    back ? 14 : 15,
    elapsed(from, to, !back),
    1410,
  );
  return {
    from,
    to,
    train: title + "行",
    source: jrTrain(id),
    note: back
      ? "馬喰町 11:19 發車的機場快速要到 12:41 才抵達，會超過目標時間。"
      : "進站後找「快速」普通車廂，搭到馬喰町。",
    stops: back
      ? [
          hotelStart,
          stop(
            "馬喰町 JO21",
            "上車",
            from + " 發車。選擇往成田空港的快速列車。",
            "airportRapid",
            "成田空港行",
            info,
          ),
          terminalStop(to),
          endAir,
        ]
      : [
          stop(
            "成田機場 T1・B1",
            "上車",
            from + " 發車。從 JR 閘門進站，找「" + title + "」行快速。",
            "airportRapid",
            title + "行",
            info,
          ),
          bakuroStop(to),
          home,
        ],
    steps: back
      ? [
          [
            6,
            "在馬喰町搭快速列車",
            "確認終點是「成田空港」，只到「成田」的車不會進入機場。",
          ],
          [
            4,
            "留在原車直到第二航廈",
            "認明「空港第2ビル」再下車，別坐過站到第一航廈。",
          ],
          toDepart,
        ]
      : [
          downstairs,
          [
            4,
            "從 JR 閘門進站",
            "使用交通 IC 卡或一般乘車券。選擇快速列車普通車廂，不用購買 N’EX 特急券。",
          ],
          [6, "在馬喰町下車", "錦糸町的下一站就是馬喰町，出站後過橋前往飯店。"],
        ],
    say: back
      ? [
          "この快速は空港第２ビル駅まで乗り換えなしで行けますか？",
          "Does this rapid train go directly to Narita Airport Terminal 2?",
        ]
      : [
          "この快速は馬喰町駅に停まりますか？",
          "Does this rapid train stop at Bakurocho?",
        ],
    links: back ? ["jr", "jx"] : ["jr", "apa"],
  };
}
const hotelStart = {
  ...stop(
    lodging.name,
    "出發",
    "先退房，取回全部行李。",
    "W",
    "沿江戶通向南過橋，到 JR 馬喰町站",
  ),
  walkRoute: [hotel, bakuroStation],
};
const bakuroStop = (to) => ({
  ...jrWalk,
  note: "約 " + to + " 下車。" + jrWalk.note,
});
const terminalStop = (to) =>
  stop(
    "空港第2ビル",
    "下車",
    to + " 抵達。別坐到終點站第一航廈。",
    "W",
    "循第 2 航廈指標前往 3 樓",
  );
function nex(back, no, from, arrive, leave, to, express, local) {
  const ntime = back ? leave : from;
  const end = back ? "空港第２ビル" : "東京";
  const nexEnd = back
    ? "成田空港"
    : [6, 10].includes(no)
      ? "大船／新宿"
      : "新宿";
  const rapidEnd = back
    ? { 13: "久里浜", 15: "逗子", 17: "久里浜", 19: "東京", 21: "久里浜" }[no]
    : no === 6
      ? "成田空港"
      : "千葉";
  const service = "N’EX " + no + " 號";
  // JR timetable for each service. The return ride ends at Terminal 2.
  const count = {
    4: 6,
    6: 6,
    8: 2,
    10: 3,
    12: 2,
    13: 1,
    15: 2,
    17: 1,
    19: 2,
    21: 1,
  }[no];
  const nexInfo = rideInfo(
    back ? "4" : "1 或 2",
    count,
    back ? elapsed(leave, to) : elapsed(from, arrive),
    3140,
  );
  const localInfo = rideInfo(
    back ? "1" : no === 10 ? "3" : "4",
    2,
    back ? elapsed(from, arrive) : elapsed(leave, to, true),
    160,
  );
  return {
    from,
    to,
    arrive,
    leave,
    train: service,
    nexEnd,
    rapidEnd,
    source: jrTrain(express),
    connection: jrTrain(local),
    fareNote:
      "N’EX 含普通車指定席。東京站折返路段按分段購票估算，合計 ¥3,300。請向售票處說明全程，確認轉乘時如何驗票。",
    note: back
      ? "請先買好特急券，再搭快速到東京站。" + ntime + " 是東京站的發車時間。"
      : "在東京站換車，轉乘時間已留在兩班車之間。若入境較久，請改選下一班有位子的列車。",
    stops: back
      ? [
          hotelStart,
          stop(
            "馬喰町 JO21",
            "上車",
            from + " 發車。搭往東京的快速列車。",
            "JO",
            rapidEnd + "行",
            localInfo,
          ),
          stop(
            "東京站 JO19",
            "轉乘",
            arrive + " 到站，轉 " + leave + " 發車的 " + service + "。",
            "N",
            no + " 號・" + nexEnd + "行",
            nexInfo,
          ),
          terminalStop(to),
          endAir,
        ]
      : [
          stop(
            "成田機場 T1・B1",
            "上車",
            from + " 發車。從 JR 閘口進站，找成田エクスプレス。",
            "N",
            no + " 號・" + nexEnd + "行",
            nexInfo,
          ),
          stop(
            "東京站 JO19",
            "轉乘",
            arrive + " 到站，轉 " + leave + " 發車的總武線快速。",
            "JO",
            rapidEnd + "行",
            localInfo,
          ),
          bakuroStop(to),
          home,
        ],
    steps: back
      ? [
          [
            6,
            "從馬喰町搭快速列車",
            "先備妥成田特快車票。經新日本橋，在東京站下車。",
          ],
          check,
          [
            3,
            "東京站轉搭 N’EX",
            "看地下月台看板上的「成田空港」，確認 " +
              ntime +
              " 發車的第 " +
              no +
              " 號列車。",
          ],
          toDepart,
        ]
      : [
          downstairs,
          ticketOffice,
          check,
          [
            3,
            "搭 N’EX 到東京站",
            "依車票找到座位，在東京站下車。行李放在視線內或行李架上。",
          ],
          [
            6,
            "轉藍色總武線快速",
            "在地下月台確認列車停靠馬喰町。不要跟著黃色各站停車的指標走。",
          ],
        ],
    say: [
      end +
        "駅まで、" +
        ntime.replace(":", "時") +
        "分発の成田エクスプレス" +
        no +
        "号の指定席をお願いします。",
      "Could I reserve a seat on the " +
        ntime +
        " Narita Express to " +
        (back ? "Narita Airport Terminal 2" : "Tokyo Station") +
        "?",
    ],
    links: ["nex", back ? "jx" : "apa"],
  };
}
function keiseiTimetable(back, tx, time, oshiage = false) {
  const site = oshiage ? "search" : "naritaacs";
  const station = oshiage ? 1752 : back ? 1998 : 2692;
  return `https://keisei.ekitan.com/${site}/timetable/onetraintimetable?tx=${tx}&sf=${station}&date=${back ? "20270105" : "20261231"}&time=${time}&dw=${back ? 0 : 1}`;
}
function keisei(back, from, to, train, tx, refTime, count) {
  const access = train === "Access 特急";
  const platform = back ? "2" : access ? "1" : "2 或 3";
  const info = rideInfo(
    platform,
    count,
    elapsed(from, to),
    access ? 1380 : 1180,
  );
  const url = keiseiTimetable(back, tx, refTime);
  return {
    from,
    to,
    train,
    end: back ? "成田空港" : access ? "京急久里浜" : "羽田空港",
    source: url,
    note: back
      ? "請確認列車開往「成田空港」，只到「京成成田」的車無法直達航廈。"
      : "",
    stops: back
      ? [
          stop(
            lodging.name,
            "出發",
            "退房，確認護照、行李與機票。",
            "W",
            lodging.walk + "到都營淺草橋站 A3 入口",
          ),
          stop(
            "淺草橋 A16",
            "上車",
            from + " 發車。找往成田空港的" + train + "。",
            access ? ["A", "KS", "SK"] : ["A", "KS"],
            train + "・成田空港行",
            info,
          ),
          terminalStop(to),
          endAir,
        ]
      : [
          stop(
            "成田機場 T1・B1",
            "上車",
            from +
              " 發車。" +
              (access ? "依橘色 Sky Access 指標進站。" : "走京成本線通道。"),
            access ? ["SK", "KS", "A"] : ["KS", "A"],
            train + "・" + (access ? "京急久里浜行" : "羽田空港行"),
            info,
          ),
          stop(
            "淺草橋 A16",
            "下車",
            to + " 抵達。先經過淺草和藏前，看到「浅草橋」才下車。",
            "W",
            "由 A3 出口" + lodging.walk,
          ),
          home,
        ],
    steps: back
      ? [
          [
            4,
            "從都營淺草線進站",
            "確認直通運行後，刷交通 IC 卡進站，找往押上的月台。",
          ],
          [
            5,
            "核對列車終點",
            "目的地要顯示「成田空港」，只到京成成田的車無法直達航廈。",
          ],
          toDepart,
        ]
      : [
          downstairs,
          [
            5,
            "確認京成直通已恢復",
            "查看電光看板或向站務員確認是否直達淺草橋。若暫停直通，切換到 JR 快速或 N’EX。",
          ],
          [
            4,
            "走京成閘門",
            "可用交通 IC 卡進站。" +
              (access
                ? "依橘色成田 Sky Access 指標走，搭 Access 特急。"
                : "走京成本線的驗票通道。") +
              "不要搭往上野的 Skyliner。",
          ],
          [
            5,
            "在淺草橋下車",
            "循「JR 浅草橋駅方面」前往 A3 出口，步行約 2 分鐘到站前店。",
          ],
        ],
    say: back
      ? [
          "この電車は空港第２ビル駅に停まりますか？",
          "Does this train stop at Narita Airport Terminal 2?",
        ]
      : [
          "この電車は乗り換えなしで浅草橋駅まで行きますか？",
          "Does this train go directly to Asakusabashi Station?",
        ],
    links: ["keisei", "toei", ...(back ? ["jx"] : ["holiday", "apa"])],
  };
}
// These Haneda-bound trains run as Airport Kaitoku on the Toei line, skipping A16.
function viaOshiage(from, arrive, leave, to, first, second) {
  const timeKey = (time) => Number(time.replace(":", ""));
  const change = minutes(leave) - minutes(arrive);
  return {
    from,
    arrive,
    leave,
    to,
    train: "Access 特急",
    end: "羽田空港",
    nextEnd: "三崎口",
    source: keiseiTimetable(false, first, timeKey(from)),
    connection: keiseiTimetable(false, second, timeKey(leave), true),
    stops: [
      stop(
        "成田機場 T1・B1",
        "上車",
        from +
          " 發車。循橘色「成田スカイアクセス」指標，搭往羽田機場的 Access 特急。",
        ["SK", "KS"],
        "Access 特急・羽田空港行",
        rideInfo("1", 9, elapsed(from, arrive), 1200),
      ),
      stop(
        "押上 A20",
        "轉乘",
        arrive +
          " 下車，不出閘。看 1、2 號月台看板，找 " +
          leave +
          " 往「三崎口」的特急。轉乘時間 " +
          change +
          " 分鐘。",
        "A",
        "特急・三崎口行（淺草線內各站停車）",
        rideInfo("1 或 2", 4, elapsed(leave, to), 180),
      ),
      stop(
        "淺草橋 A16",
        "下車",
        to + " 抵達。過了「蔵前」下一站才是「浅草橋」。",
        "W",
        "由 A3 出口" + lodging.walk,
      ),
      home,
    ],
    steps: [
      downstairs,
      [
        4,
        "搭往羽田機場的 Access 特急",
        "刷交通 IC 卡進京成閘門。這班車會跳過淺草橋，請在押上下車。",
      ],
      [
        5,
        "押上站換車，不出閘",
        "留在都營淺草線往淺草、泉岳寺方向的月台，找「特急 三崎口」。若錯過，確認下一班有停「浅草橋 A16」再搭。",
      ],
      [
        6,
        "在淺草橋下車",
        "從押上搭 4 站，在「浅草橋」下車，循「JR 浅草橋駅方面」走 A3 出口到飯店。",
      ],
    ],
    say: [
      "押上で浅草橋に停まる電車に乗り換えたいです。何番線ですか？",
      "Which platform at Oshiage should I use for a train that stops at Asakusabashi?",
    ],
    links: ["oshiage", "oshiageMap", "holiday", "keisei", "toei", "apa"],
  };
}
const oshiageOption = {
  label: "押上轉乘",
  selected: 0,
  trips: [
    viaOshiage(
      "08:39",
      "09:35",
      "09:41",
      "09:47",
      "5730110-125-800K",
      "1230110-382-974H",
    ),
    viaOshiage(
      "09:09",
      "10:14",
      "10:21",
      "10:27",
      "5730110-129-902K",
      "1230110-394-1076H",
    ),
    viaOshiage(
      "09:46",
      "10:55",
      "11:01",
      "11:08",
      "5730110-133-904K",
      "1230110-405-1080H",
    ),
    viaOshiage(
      "10:25",
      "11:35",
      "11:41",
      "11:48",
      "5730110-136-1006K",
      "1230110-415-1184H",
    ),
  ],
};
const airportTrains = {
  arrival: [
    {
      label: "JR 快速",
      selected: 0,
      trips: [
        rapid(false, "08:01", "09:22", "逗子", "110/113801"),
        rapid(false, "09:04", "10:29", "逗子", "100/101441"),
        rapid(false, "09:59", "11:27", "東京", "110/113831"),
      ],
    },
    {
      label: "京成直通",
      selected: 1,
      trips: [
        keisei(
          false,
          "07:50",
          "08:56",
          "Access 特急",
          "5730110-119-754H",
          750,
          13,
        ),
        keisei(false, "08:20", "09:53", "特急", "940110-981-852K", 820, 19),
        keisei(false, "10:15", "11:53", "快速", "940110-1034-1062K", 1015, 28),
        keisei(false, "10:34", "12:12", "快速", "940110-1042-1000T", 1034, 28),
        keisei(false, "10:54", "12:33", "快速", "940110-1051-1064K", 1054, 28),
      ],
    },
    {
      label: "N’EX 轉乘",
      selected: 1,
      trips: [
        nex(
          false,
          4,
          "08:12",
          "09:20",
          "09:33",
          "09:37",
          "060/063211",
          "160/163291",
        ),
        nex(
          false,
          6,
          "08:49",
          "09:54",
          "10:13",
          "10:18",
          "060/063291",
          "115/116511",
        ),
        nex(
          false,
          8,
          "09:16",
          "10:17",
          "10:39",
          "10:43",
          "060/063221",
          "115/116531",
        ),
        nex(
          false,
          10,
          "09:46",
          "10:45",
          "11:05",
          "11:09",
          "030/031441",
          "115/115331",
        ),
        nex(
          false,
          12,
          "10:15",
          "11:14",
          "11:25",
          "11:29",
          "045/049811",
          "090/090221",
        ),
      ],
    },
    oshiageOption,
  ],
  departure: [
    {
      label: "JR 快速",
      selected: 2,
      trips: [
        rapid(true, "08:13", "09:39", "", "115/115011"),
        rapid(true, "09:19", "10:40", "", "115/115151"),
        rapid(true, "10:19", "11:40", "", "160/163311"),
      ],
    },
    {
      label: "京成直通",
      selected: 3,
      trips: [
        keisei(
          true,
          "08:28",
          "09:38",
          "Access 特急",
          "5730100-226-729Tb",
          939,
          12,
        ),
        keisei(
          true,
          "09:17",
          "10:29",
          "Access 特急",
          "5730100-231-803K",
          1030,
          12,
        ),
        keisei(
          true,
          "09:38",
          "10:44",
          "Access 特急",
          "5730100-235-843T",
          1045,
          12,
        ),
        keisei(true, "10:35", "11:45", "快特", "940100-1478-1069K", 1146, 14),
        keisei(true, "11:05", "12:26", "快速", "940100-1490-1071K", 1227, 27),
      ],
    },
    {
      label: "N’EX 轉乘",
      selected: 3,
      trips: [
        nex(
          true,
          13,
          "09:04",
          "09:09",
          "09:30",
          "10:24",
          "095/098561",
          "105/107851",
        ),
        nex(
          true,
          15,
          "09:36",
          "09:40",
          "10:03",
          "10:54",
          "025/029031",
          "115/116001",
        ),
        nex(
          true,
          17,
          "10:05",
          "10:10",
          "10:33",
          "11:23",
          "035/037871",
          "130/131491",
        ),
        nex(
          true,
          19,
          "10:37",
          "10:41",
          "11:03",
          "11:53",
          "035/037881",
          "105/107881",
        ),
        nex(
          true,
          21,
          "11:00",
          "11:04",
          "11:33",
          "12:27",
          "075/076361",
          "160/163571",
        ),
      ],
    },
  ],
};
const routes = {
  arrival: ["成田 T1 → " + lodging.name, airport, hotel, airportTrains.arrival],
  departure: [lodging.name + " → 成田 T2", hotel, t2, airportTrains.departure],
  akiba: [
    "淺草橋 → 秋葉原",
    hotel,
    "ヨドバシカメラ マルチメディアAkiba",
    [
      {
        stops: [
          ready,
          stop(
            "淺草橋 JB20",
            "上車",
            "確認黃色 JB 標誌。",
            "JB",
            "三鷹行或中野行",
            rideInfo("1", 1, "約 2 分", 160),
          ),
          stop(
            "秋葉原 JB19",
            "下車",
            "往中央改札口。",
            "W",
            "出站後往昭和通方向走",
          ),
          stop(
            "Yodobashi Akiba",
            "抵達",
            "上 3 樓找底片相機，記得一起買底片。",
          ),
        ],
        steps: [
          [7, "搭黃色各站停車", "淺草橋站進 JR 東口，下一站就是秋葉原。"],
          [
            18,
            "在秋葉原找中央改札口",
            "出站後找 Yodobashi 的大招牌，進店後依樓層導覽前往相機區。",
          ],
        ],
        say: [
          "フィルムカメラと、それに合うフィルムを探しています。",
          "I’m looking for a film camera and film that fits it.",
        ],
        links: ["jr"],
      },
    ],
  ],
  akback: [
    "秋葉原 → 淺草橋站前飯店",
    "ヨドバシカメラ マルチメディアAkiba",
    hotel,
    [
      {
        note: "14:30 結束購物，回飯店辦理入住。可查 14:39 津田沼行或 14:44 千葉行。",
        stops: [
          stop(
            "秋葉原 JB19",
            "上車",
            "從 Yodobashi 走回 JR 中央改札口。",
            "JB",
            "津田沼行或千葉行",
            rideInfo("6", 1, "約 2 分", 160),
          ),
          stop(
            "淺草橋 JB20",
            "下車",
            "走 JR 東口出站。",
            "W",
            lodging.walk + "到飯店",
          ),
          stop(
            lodging.name,
            "入住",
            "取回寄放的行李，放好戰利品，休息到 16:00。",
          ),
        ],
        steps: [
          [
            7,
            "秋葉原站搭黃色各站停車",
            "從 JR 6 號月台上車，下一站淺草橋下車。",
          ],
          [
            17,
            "回 APA 淺草橋站前",
            "從 JR 東口步行回飯店，向櫃檯出示訂房資料和行李寄放單。",
          ],
        ],
        say: [
          "チェックインをお願いします。今朝預けた荷物も受け取りたいです。",
          "I'd like to check in and collect the luggage I left here this morning.",
        ],
        links: ["jr", "apa"],
      },
    ],
  ],
  asakusa: [
    "淺草橋站前飯店 → 雷門・淺草寺",
    hotel,
    "浅草寺 雷門",
    [
      {
        label: "都營淺草線",
        note: "16:00 從飯店出發，先查都營淺草線。若往押上方向停駛，可搭 JR 回秋葉原轉筑波快線。",
        stops: [
          stop(
            lodging.name,
            "出發",
            "往都營淺草橋站 A3 入口走。",
            "W",
            lodging.walk + "到都營淺草橋站",
          ),
          stop(
            "淺草橋 A16",
            "上車",
            "搭往押上方向、停靠淺草的列車。",
            "A",
            "印旛日本医大行或成田空港行",
            rideInfo("2", 2, "約 3 分", 180),
          ),
          stop(
            "淺草 A18",
            "下車",
            "經藏前後下車，循雷門方向出站。",
            "W",
            "穿過雷門，沿仲見世通往淺草寺",
          ),
          stop(
            "淺草寺",
            "抵達",
            "BEAMS JAPAN 快閃店在本堂西側的草坪廣場，12/31 營業至 20:00。",
          ),
        ],
        links: ["toei"],
      },
      {
        label: "JR 轉筑波快線",
        note: "從淺草橋搭 JR 到秋葉原，出站轉筑波快線。TX 淺草站靠近淺草寺，可先去快閃店，再沿仲見世通走到雷門。",
        stops: [
          ready,
          stop(
            "淺草橋 JB20",
            "上車",
            "JR 東口進站。",
            "JB",
            "三鷹行或中野行",
            rideInfo("1", 1, "約 2 分", 160),
          ),
          stop(
            "秋葉原 JB19",
            "轉乘",
            "往中央改札口出站。",
            "W",
            "依 TX 指標前往地下車站",
          ),
          stop(
            "秋葉原 TX01",
            "上車",
            "從 JR 站外轉往地下的「つくばエクスプレス」。",
            "TX",
            "つくば行或守谷行",
            rideInfo("1 或 2", 2, "約 5 分", 230),
          ),
          stop(
            "淺草 TX03",
            "下車",
            "此站與都營淺草站位置不同。",
            "W",
            "從國際通往淺草寺方向走",
          ),
          stop("淺草寺", "抵達", "可再沿仲見世通走到雷門。"),
        ],
      },
    ],
  ],
  fuji: [
    "淺草橋 → 河口湖",
    hotel,
    "河口湖駅",
    [
      {
        note: "自由行建議，尚未訂位。若參加一日團，請以行程單上的集合地點和時間為準。",
        stops: [
          ready,
          shinjuku,
          stop(
            "新宿",
            "轉乘",
            "以 07:30 發車為例。先訂好來回指定席，找車身標示「富士回遊」的車廂。",
            ["JC", "F"],
            "富士回遊 3 號・河口湖行",
            rideInfo("10", 8, "118 分", 4200),
          ),
          stop("河口湖", "下車", "先核對回程車次與集合點，再前往湖畔。"),
        ],
        steps: [
          [
            7,
            "先搭 JR 到新宿",
            "搭三鷹行或中野行的黃色各站停車，留時間從通勤月台走到特急月台。",
          ],
          [
            2,
            "確認特急券",
            "看清指定車廂與目的地「河口湖」，回程也要先核對座位。",
          ],
          [21, "抵達河口湖", "按當天的天氣與回程班次安排拍照時間。"],
        ],
        links: ["fuji3", "fujiFare", "ticket", "jr"],
        fareNote:
          "以新宿 07:30 發、河口湖 09:28 到的富士回遊 3 號為例。特急票價含普通車指定席，兩段分開購票估算。",
      },
    ],
  ],
  yok: [
    "馬喰町 → 橫濱港未來",
    hotel,
    snoopy,
    [
      {
        stops: [
          { ...hotelStart, note: "預留步行及進站時間。" },
          stop(
            "馬喰町 JO21",
            "上車",
            "09:44 搭往「逗子」的快速列車。",
            ["JO", "Y"],
            "逗子行",
            rideInfo("1", 8, "約 36 分", 620),
          ),
          stop(
            "橫濱 JO13 → MM01",
            "轉乘",
            "約 10:20 抵達，出 JR 閘門後找「みなとみらい線」。",
            "MM",
            "各站停車・元町・中華街行",
            rideInfo("1", 2, "約 3 分", 200),
          ),
          stop(
            "港未來 MM03",
            "下車",
            "從站內跟著東急廣場指標走。",
            "W",
            "橫濱港未來東急廣場 ④ 館 2 樓",
          ),
          stop(
            "史努比專賣店",
            "抵達",
            "目標 11:00 到店。先確認年初營業時間及限定玩偶庫存。",
          ),
        ],
        steps: [
          [6, "認明逗子行", "馬喰町搭藍色總武線快速，在橫濱下車。"],
          [4, "轉港未來線", "出 JR 站後重新進閘，找往元町・中華街方向的車。"],
          [22, "確認回程時間", "買完玩偶需回橫濱站，請預留轉車與找月台時間。"],
        ],
        say: [
          "横浜限定のぬいぐるみはまだありますか？",
          "Do you still have the Yokohama-exclusive plush toy?",
        ],
        links: ["yok", "mm", "shop"],
      },
    ],
  ],
  kam: [
    "港未來 → 鎌倉",
    snoopy,
    "鎌倉駅",
    [
      {
        stops: [
          stop(
            "港未來 MM03",
            "上車",
            "購物後回到港未來站。",
            "MM",
            "各站停車往橫濱，如渋谷行或和光市行",
            rideInfo("2", 2, "約 3 分", 200),
          ),
          stop(
            "橫濱 MM01 → JO13",
            "轉乘",
            "出閘後轉 JR，找 9 號月台，12:24 發車。",
            "Y",
            "逗子行",
            rideInfo("9", 6, "約 30 分", 440),
          ),
          stop("鎌倉 JO07", "下車", "約 12:54 抵達。北鎌倉的下一站才是鎌倉。"),
        ],
        links: ["mm", "kam"],
      },
    ],
  ],
  en: [
    "鎌倉 → 稻村崎",
    "鎌倉駅",
    "稲村ヶ崎公園",
    [
      {
        stops: [
          stop(
            "鎌倉 EN15",
            "上車",
            "提早回鎌倉站搭 15:24 或 15:38 的車，依「江ノ電」指標進站。特殊日期也可能開放 5 號月台，請看現場指示。",
            "EN",
            "藤沢行",
            rideInfo("3", 5, "約 11 分", 220),
          ),
          stop(
            "稻村崎 EN10",
            "下車",
            "站名寫作「稲村ヶ崎」。",
            "W",
            "往海岸方向走到公園",
          ),
          stop("稻村崎公園", "抵達", "日落約 16:41，提早到海邊找拍照位置。"),
        ],
        links: ["en"],
      },
    ],
  ],
  meiji: [
    "淺草橋 → 明治神宮",
    hotel,
    "明治神宮 南参道",
    [
      {
        stops: [
          ready,
          stop(
            "淺草橋 JB20",
            "上車",
            "搭往新宿方向的各站停車。",
            "JB",
            "三鷹行或中野行",
            rideInfo("1", 9, "約 20 分", "全程 ¥260"),
          ),
          stop(
            "代代木 JB11 → JY18",
            "轉乘",
            "在站內依綠色山手線標示換車，不出閘。淺草橋到原宿合計 ¥260。",
            "JY",
            "內環往渋谷、品川",
            rideInfo("2", 1, "約 2 分", "已含"),
          ),
          stop(
            "原宿 JY19",
            "下車",
            "往表參道口。",
            "W",
            "經神宮橋，從南參道進入",
          ),
          stop("明治神宮", "抵達", "初詣期間依現場指引排隊。"),
        ],
        links: ["jr"],
      },
    ],
  ],
  shibuya: [
    "原宿 → 澀谷",
    "原宿駅",
    "渋谷駅",
    [
      {
        stops: [
          stop(
            "原宿 JY19",
            "上車",
            "回到 JR 原宿站。",
            "JY",
            "內環往渋谷、品川",
            rideInfo("1", 1, "約 2 分", 160),
          ),
          stop("澀谷 JY20", "下車", "往八公口，前往十字路口與道玄坂。"),
        ],
        links: ["jr"],
      },
    ],
  ],
  cat: [
    "淺草橋 → 豪德寺",
    hotel,
    "豪徳寺 世田谷区",
    [
      {
        stops: [
          ready,
          shinjuku,
          stop(
            "新宿 OH01",
            "轉乘",
            "出 JR 閘門，轉小田急線。請選各站停車。",
            "OH",
            "各站停車・例如本厚木行",
            rideInfo("8 或 9", 9, "約 16 分", 200),
          ),
          stop(
            "豪德寺 OH10",
            "下車",
            "出站沿商店街向南走。",
            "W",
            "步行約 15 分鐘，從參道入口進入",
          ),
          stop("豪德寺", "抵達", "回程走原路到小田急豪德寺站。"),
        ],
        links: ["cat"],
      },
    ],
  ],
  ginza: [
    "豪德寺 → 銀座",
    "豪徳寺 世田谷区",
    "銀座駅",
    [
      {
        stops: [
          stop(
            "豪德寺",
            "出發",
            "從參道離開寺院。",
            "W",
            "步行約 15 分鐘到車站",
          ),
          stop(
            "豪德寺 OH10",
            "上車",
            "搭小田急各站停車。",
            "OH",
            "新宿行",
            rideInfo("2", 9, "約 16 分", 200),
          ),
          stop(
            "新宿 M08",
            "轉乘",
            "換東京 Metro，找紅色 M 標誌。",
            "M",
            "池袋行",
            rideInfo("2", 8, "約 16 分", 210),
          ),
          stop("銀座 M16", "下車", "往銀座四丁目路口。"),
        ],
      },
    ],
  ],
  tokyo: [
    "銀座 → 東京車站",
    "銀座駅",
    "東京駅 丸の内駅舎",
    [
      {
        stops: [
          stop(
            "銀座 M16",
            "上車",
            "搭往池袋方向的丸之內線。",
            "M",
            "池袋行",
            rideInfo("4", 1, "約 2 分", 180),
          ),
          stop(
            "東京 M17",
            "下車",
            "往丸之內站前廣場。若回銀座吃晚餐，反向搭荻窪行的列車。",
          ),
        ],
      },
    ],
  ],
};
rail.TX = ["筑波快線", "#2e3192"];
// Keep the original bookmark identities of Kaminarimon and New Year's Eve.
const firstDayIds = [0, 1, 2, 5, 3, 4];
const eventId = (day, index) =>
  day + "-" + (day === 0 ? firstDayIds[index] : index);
// Times, place, description, image index, Maps destination, guide, external link
const days = [
  [
    "12/31",
    "四",
    "抵達東京",
    "抵達東京・秋葉原與淺草",
    [
      [
        "06:50",
        "抵達成田機場 T1",
        "樂桃航空 MM622 抵達第一航廈，入境後領取行李。",
        16,
        airport,
        "arrival",
        "peach",
      ],
      [
        "上午",
        lodging.name,
        "先到站前店寄放行李，再從 JR 淺草橋站東口搭車去秋葉原。",
        17,
        hotel,
        "arrival",
        "apa",
      ],
      [
        "上午～14:30",
        "秋葉原・Yodobashi Akiba",
        "到 3 樓買底片相機和底片，為明天的富士山留一卷。",
        18,
        "ヨドバシカメラ マルチメディアAkiba",
        "akiba",
      ],
      [
        "15:00～16:00",
        "回 APA 淺草橋站前入住",
        "到櫃檯辦理入住，領回早上寄放的行李。放好買的東西，休息一下再出門。",
        17,
        hotel,
        "akback",
        "apa",
      ],
      [
        "16:00～晚餐",
        "雷門・淺草寺",
        "從飯店出發，穿過雷門，沿仲見世通逛到淺草寺。晚餐前到本堂西側的草坪廣場逛 <strong>BEAMS JAPAN 快閃店</strong>，12/31 營業至 <strong>20:00</strong>。",
        19,
        "雷門 浅草",
        "asakusa",
        "beams",
      ],
      [
        "晚上",
        "淺草跨年",
        "活動待定，可選淺草寺或花屋敷。出發前確認入場時間及票券。",
        20,
        "浅草寺",
        null,
        null,
        "浅草花やしき",
      ],
    ],
    ["arrival", "akiba", "akback", "asakusa"],
  ],
  [
    "01/01",
    "五",
    "河口湖",
    "河口湖・元旦看富士山",
    [
      [
        "早上",
        "出發前往河口湖",
        "帶上相機和底片。若已報名一日團，請按通知集合。",
        7,
        "河口湖駅",
        "fuji",
      ],
      [
        "白天",
        "河口湖一日遊",
        "想拍湖面和富士山，可以把北岸的大石公園列為候選。",
        21,
        "河口湖 大石公園",
      ],
      [
        "返程",
        "河口湖回東京",
        "依集合時間或已訂車票返程。搭富士回遊可到新宿，再轉黃色 JR 各站停車往千葉，在淺草橋下車。",
        2,
        "河口湖駅",
        null,
        "ticket",
      ],
    ],
    ["fuji"],
  ],
  [
    "01/02",
    "六",
    "橫濱・鎌倉",
    "橫濱購物・鎌倉追日落",
    [
      [
        "09:44",
        "馬喰町出發",
        "搭 JR 逗子行，約 10:20 到橫濱，轉港未來線。",
        6,
        "馬喰町駅",
        "yok",
      ],
      [
        "11:00",
        "橫濱港未來・史努比店",
        "東急廣場 ④ 館 2 樓。元月營業時間與限定玩偶庫存待確認。",
        22,
        snoopy,
        "kam",
        "shop",
      ],
      [
        "12:24",
        "橫濱站 9 號月台",
        "搭 JR 橫須賀線逗子行，約 12:54 在鎌倉下車。",
        6,
        "横浜駅",
        "kam",
        "kam",
      ],
      [
        "12:54",
        "鎌倉散步",
        "可從東口往小町通走，午餐後留時間回車站。",
        23,
        "鎌倉 小町通り",
      ],
      [
        "15:30",
        "江之電・鎌倉站",
        "想在 15:30 左右出發，可選 15:24 或 15:38 往藤澤的車，到稻村崎下車。",
        24,
        "江ノ電 鎌倉駅",
        "en",
      ],
      [
        "16:41",
        "稻村崎日落",
        "預估日落時間。提早到海邊，天氣好時可以拍到富士山。",
        25,
        "稲村ヶ崎公園",
      ],
    ],
    ["yok", "kam", "en"],
  ],
  [
    "01/03",
    "日",
    "原宿・澀谷",
    "明治神宮・原宿與澀谷",
    [
      [
        "上午",
        "明治神宮初詣",
        "暫定先從原宿站前往南參道，預留新年參拜排隊時間。",
        26,
        "明治神宮",
        "meiji",
      ],
      [
        "中午",
        "原宿散步",
        "參拜後回到原宿，可逛竹下通或表參道。",
        26,
        "竹下通り 原宿",
        "shibuya",
      ],
      [
        "下午",
        "澀谷十字路口",
        "從八公口出站，逛澀谷商圈。",
        27,
        "渋谷スクランブル交差点",
        "shibuya",
      ],
      [
        "15:40",
        "星宇航空開放報到",
        "可用手機辦理 JX803 報到，有托運行李仍須到機場櫃檯。",
        8,
        null,
        null,
        "jx",
      ],
      [
        "晚餐",
        "牛角・澀谷道玄坂店",
        "晚餐候選，想單點蔥鹽豬五花和豬頸肉。",
        28,
        "牛角 渋谷道玄坂店",
        null,
        "beef",
      ],
    ],
    ["meiji", "shibuya"],
  ],
  [
    "01/04",
    "一",
    "豪德寺・銀座",
    "豪德寺招福・銀座與東京站",
    [
      [
        "上午",
        "豪德寺",
        "從小田急豪德寺站步行約 15 分鐘，沿參道進寺看招福貓。",
        29,
        "豪徳寺 世田谷区",
        "cat",
        "cat",
      ],
      [
        "下午",
        "銀座",
        "從豪德寺回新宿，轉丸之內線到銀座逛街。",
        30,
        "銀座四丁目",
        "ginza",
      ],
      [
        "傍晚",
        "東京車站",
        "到丸之內側拍紅磚站舍，順道買回台灣的伴手禮。",
        31,
        "東京駅 丸の内駅舎",
        "tokyo",
      ],
      [
        "晚餐",
        "にくTATSU 銀座店",
        "晚餐候選，預計 16:00 起營業。有品牌豬五花可單點，出發前確認新年營業時間。",
        28,
        meat,
        null,
        "pork",
      ],
    ],
    ["cat", "ginza", "tokyo"],
  ],
  [
    "01/05",
    "二",
    "返回台灣",
    "告別東京・返回台灣",
    [
      [
        "上午",
        "退房前往成田機場",
        "可搭 10:19 馬喰町直達的 JR 快速，或在京成恢復直通後搭 10:35 淺草橋出發的快特。",
        17,
        hotel,
        "departure",
      ],
      [
        "12:40",
        "成田 T2・3 樓出境大廳",
        "建議最晚此時到達。到星宇櫃檯托運行李，再通過安檢與出境審查。",
        8,
        t2,
        "departure",
        "jx",
      ],
      [
        "15:40",
        "星宇航空 JX803 起飛",
        "從成田第二航廈出發，依登機證時間提前到登機口。",
        8,
        t2,
        null,
        "flight",
      ],
      [
        "18:45",
        "抵達桃園國際機場",
        "台灣當地時間。領取行李，結束六天五夜的東京冬旅。",
        0,
        "桃園國際機場",
      ],
    ],
    ["departure"],
  ],
];

// On short urban trips, pair the transfer summary with landmarks and station phrases.
const cityGuides = {
  asakusa: [
    [
      [17, "16:00 從飯店出發", "步行約 2 分鐘，從都營淺草橋站 A3 入口進站。"],
      [
        4,
        "從 2 號月台搭都營淺草線",
        "確認押上方向有行駛，刷卡進站。經過藏前，下一站下車。",
      ],
      [19, "從淺草站往雷門", "跟著雷門方向的出口指標，朝大紅燈籠走。"],
    ],
    "浅草まで行けますか？",
    "Can I get to Asakusa on this train?",
  ],
  kam: [
    [
      [
        22,
        "從東急廣場回車站",
        "沿「みなとみらい駅」標示下樓，搭往橫濱方向的列車。",
      ],
      [
        6,
        "在橫濱找 JR 9 號月台",
        "看藍色 JO 路線標誌和「逗子」目的地，別搭往東京的反向列車。",
      ],
      [23, "在鎌倉出站", "往東口找小町通入口。記得預留走回車站的時間。"],
    ],
    "鎌倉へ行きたいです。横須賀線のホームはどこですか？",
    "Where is the Yokosuka Line platform for Kamakura?",
  ],
  en: [
    [
      [24, "找到江之電月台", "在鎌倉站跟著「江ノ電」指標，搭往藤澤的電車。"],
      [
        25,
        "從稻村崎走到海邊",
        "在 EN10 下車，沿路往海邊走。到海岸後往公園方向找取景點。",
      ],
    ],
    "稲村ヶ崎公園はどちらですか？",
    "Which way is Inamuragasaki Park?",
  ],
  meiji: [
    [
      [7, "搭黃色各站停車到代代木", "在新宿前一站「代々木」下車。"],
      [4, "轉山手線", "留在 JR 站內，找綠色 JY 標誌，往澀谷方向搭一站。"],
      [
        26,
        "原宿下車走南參道",
        "從表參道口走向神宮橋，過橋後依新年參拜動線走。",
      ],
    ],
    "明治神宮へはどの出口ですか？",
    "Which exit leads to Meiji Jingu?",
  ],
  shibuya: [
    [
      [4, "進 JR 原宿站", "搭山手線往澀谷、品川方向。"],
      [
        27,
        "從八公口出站",
        "在澀谷找「ハチ公改札」，出站後穿過廣場就能走到十字路口。",
      ],
    ],
    "ハチ公改札はどちらですか？",
    "Which way is the Hachiko gate?",
  ],
  cat: [
    [
      [
        7,
        "新宿轉小田急線",
        "從 JR 出站後找「小田急線」藍色標誌，再刷交通卡進站。",
      ],
      [
        29,
        "搭各站停車到豪德寺",
        "確認停靠 OH10，出站步行約 15 分鐘到寺院，沿參道進入。",
      ],
    ],
    "この電車は豪徳寺駅に停まりますか？",
    "Does this train stop at Gotokuji Station?",
  ],
  ginza: [
    [
      [4, "從豪德寺回到新宿", "搭小田急各站停車，在新宿出閘。"],
      [30, "找紅色 M 標誌", "轉往池袋的丸之內線，銀座站下車後往四丁目方向走。"],
    ],
    "丸ノ内線の乗り場はどこですか？",
    "Where is the Marunouchi Line platform?",
  ],
  tokyo: [
    [
      [30, "從銀座站進閘", "走到丸之內線往池袋方向的月台。"],
      [
        31,
        "下一站到東京",
        "出站往「丸の内」方向找紅磚站舍，八重洲口在另一邊。",
      ],
    ],
    "丸の内中央口はどちらですか？",
    "Which way is the Marunouchi Central Exit?",
  ],
};
for (const [key, [steps, ...say]] of Object.entries(cityGuides))
  Object.assign(routes[key][3][0], { steps, say });
routes.asakusa[3][1].steps = [
  [7, "淺草橋站搭 JR", "搭黃色各站停車到秋葉原，走中央改札口出站。"],
  [4, "找 TX 秋葉原站", "依「つくばエクスプレス」指標下樓，從 TX01 搭兩站。"],
  [20, "TX 淺草站下車", "從 TX03 出站，往淺草寺走。"],
];
routes.fuji[3][0].say = [
  "新宿から河口湖まで、富士回遊の指定席はありますか？",
  "Are there reserved seats on the Fuji Excursion from Shinjuku to Kawaguchiko?",
];
