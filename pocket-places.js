// Public guide entries. IDs shared with a ramen guide deliberately reuse its bookmark.
const pocketPlaces = (() => {
  const places = [];
  function add(id, name, area, tags, note, query, aliases = "", options = {}) {
    places.push({
      id: id.startsWith("ramen-") ? id : "pocket-" + id,
      name,
      area,
      tags: tags.split(" "),
      note,
      query,
      aliases,
      ...options,
    });
  }

  add(
    "imado",
    "今戶神社",
    "淺草",
    "景點",
    "找招財貓、祈求好姻緣。",
    "今戸神社 台東区",
    "Imado Shrine",
  );
  add(
    "yoroshi",
    "よろし化粧堂",
    "淺草",
    "購物",
    "和風美妝與伴手禮。",
    "よろし化粧堂 浅草",
    "Yoroshi Cosmetics",
  );
  add(
    "hatoya-asakusa",
    "八十八 淺草",
    "淺草",
    "咖啡廳 甜點",
    "抹茶拿鐵與抹茶甜品。",
    "八十八浅草 抹茶",
    "Hatoya Asakusa 八十八良葉舎",
  );
  add(
    "february",
    "February Cafe",
    "淺草",
    "咖啡廳 甜點",
    "駒形的吐司與咖啡。12/31、1/1 例休，出發前確認。",
    "FEBRUARY CAFE 駒形1-9-8",
    "田原町 フェブラリーカフェ",
    {
      closedDates: ["12/31", "01/01"],
      breakfast: "平常 08:15 起可點吐司早餐",
      source: "https://asakusakanko.com/morning/",
    },
  );
  add(
    "feijoa",
    "Feijoa Cafe 淺草",
    "淺草",
    "咖啡廳",
    "淺草四丁目的早晨咖啡與輕食。",
    "Feijoa Cafe 浅草4-37-1",
    "Feijoa Cafe Asakusa",
    {
      morning: "店家資料列 07:00 開店，時段待確認",
      source: "https://tabelog.com/tokyo/A1311/A131102/13311555/",
    },
  );
  add(
    "pannini",
    "Pan Nini 淺草",
    "田原町",
    "咖啡廳 麵包 甜點",
    "義式麵包配咖啡，二樓有內用座位。",
    "Pan Nini 浅草 寿4-13-11",
    "PANNINI Asakusa",
    {
      breakfast: "有麵包早餐組合",
      source: "https://kaiten-portal.jp/media/tokyo/restaurant/pan-nini_tokyo/",
    },
  );
  add(
    "kagetsudo-kaminarimon",
    "淺草花月堂 雷門店",
    "淺草",
    "甜點 麵包 咖啡廳",
    "雷門柳小路的菠蘿麵包，可外帶或內用。",
    "浅草花月堂 雷門店",
    "Kagetsudō Kaminarimon",
    {
      morning: "09:00 起可買菠蘿麵包",
      source: "https://yanagikouji.com/shoplist/b5/",
    },
  );
  add(
    "benizuru",
    "紅鶴",
    "田原町",
    "甜點 咖啡廳",
    "厚鬆餅，想吃先確認當日預約方式。",
    "紅鶴 パンケーキ 西浅草",
    "Benizuru Pancake 淺草",
  );
  add(
    "kagetsudo",
    "淺草花月堂 本店",
    "淺草",
    "甜點 麵包",
    "西參道的大菠蘿麵包，外脆內軟。",
    "浅草花月堂 本店 西参道",
    "Kagetsudō Melon Pan",
    {
      morning: "09:00 起可買菠蘿麵包",
      source: "https://www.asakusaomatsuri.com/kagetsudo",
    },
  );
  add(
    "sukemasa",
    "Sukemasa Coffee",
    "淺草",
    "咖啡廳 甜點",
    "淺草寺後方，適合坐下喝拿鐵。",
    "スケマサコーヒー 浅草",
    "SUKEMASA COFFEE",
  );
  add(
    "ill",
    "I'll Coffee",
    "東駒形",
    "咖啡廳 甜點",
    "淺草對岸的韓系咖啡廳，配一塊水果派。",
    "i'll coffee 墨田区 東駒形",
    "淺草 藏前",
  );
  add(
    "cu",
    "CU",
    "淺草",
    "咖啡廳 甜點",
    "抹茶飲品配和風甜甜圈。",
    "CU 浅草2丁目13-1 春日ビル",
    "シーユー",
  );
  add(
    "namiki",
    "並木藪蕎麥",
    "淺草",
    "蕎麥麵",
    "想吃日式蕎麥麵可以選這家。",
    "並木藪蕎麦 浅草",
    "Namiki Yabusoba",
  );
  add(
    "masaru",
    "天丼 まさる",
    "淺草",
    "丼飯",
    "江戶前炸天婦羅蓋飯。",
    "天丼 まさる 浅草",
    "Masaru 天丼",
  );
  add(
    "hayashida",
    "らぁ麺 はやし田 淺草店",
    "淺草",
    "拉麵",
    "鴨與大山雞熬出的醬油湯頭。",
    "らぁ麺 はやし田 浅草店",
    "Ramen Hayashida Asakusa Shop",
  );
  add(
    "yoroiya",
    "与ろゐ屋",
    "淺草",
    "拉麵 餃子",
    "柚子醬油拉麵配手工餃子。",
    "浅草名代らーめん 与ろゐ屋",
    "Yoroiya 淺草名代拉麵",
  );
  add(
    "mitsuwi",
    "麺 みつヰ",
    "田原町",
    "拉麵",
    "喜歡有嚼勁的手揉麵可以選這家。",
    "麺 みつヰ 寿 田原町",
    "Men Mitsuwi 三井",
  );
  add(
    "yukikage",
    "TOKYO Chicken Ramen Yukikage",
    "三之輪",
    "拉麵",
    "三之輪的雞湯拉麵。",
    "TOKYO Chicken Ramen Yukikage 三ノ輪",
    "三之輪 雞拉麵 Minowa",
  );
  add(
    "hasegawa",
    "とんかつ はせ川",
    "兩國",
    "炸豬排",
    "兩國的厚切炸豬排。",
    "とんかつ はせ川 両国",
    "Tonkatsu Hasegawa",
  );
  add(
    "munchiken",
    "中華そば 満鶏軒",
    "錦糸町",
    "拉麵",
    "鴨高湯中華拉麵。",
    "中華そば 満鶏軒 錦糸町",
    "Munchieken Chuka Soba 滿雞軒",
  );
  add(
    "otafuku",
    "淺草おでん 大多福",
    "淺草",
    "居酒屋 關東煮",
    "天冷時來一鍋熱關東煮。",
    "浅草おでん 大多福",
    "Otafuku Asakusa Oden",
  );
  add(
    "toribien",
    "TORI bien 焼鳥 トリビアン",
    "淺草",
    "串燒 居酒屋",
    "淺草寺後方的雞肉串燒店。",
    "焼鳥 トリビアン 浅草3-35-12",
    "とりビアー 燒鳥",
  );
  add(
    "torasuzu",
    "酒場 寅鈴",
    "淺草",
    "居酒屋",
    "雷門旁的大眾居酒屋。",
    "酒場 寅鈴 浅草 雷門",
    "TORASUZU",
  );

  add(
    "apro",
    "小さな韓国あぷろ 東京淺草店",
    "淺草",
    "韓式 居酒屋",
    "想吃韓國料理、喝一杯時的選擇。",
    "小さな韓国あぷろ 東京浅草店",
    "Apro",
  );
  add(
    "daco-naka",
    "dacō 中目黑",
    "中目黑",
    "麵包 咖啡廳 甜點",
    "中目黑站一帶的小麵包與咖啡。",
    "dacō 中目黒 上目黒1-3-18",
    "Nakameguro",
  );
  add(
    "west",
    "Ginza West 青山花園",
    "青山",
    "咖啡廳 甜點",
    "厚鬆餅配茶，想坐下慢慢吃可以選這家。",
    "銀座ウエスト 青山ガーデン",
    "Ginza West Aoyama Garden",
  );
  add(
    "suzu",
    "SUZU CAFE 澀谷神南店",
    "澀谷",
    "咖啡廳 甜點",
    "逛街中途坐下喝咖啡，以神南店為參考。",
    "SUZU CAFE jinnan 神南",
    "SUZUCAFE Shibuya",
  );
  add(
    "kenyan",
    "Kenyan 澀谷",
    "澀谷",
    "咖啡廳 甜點",
    "想喝冰奶茶就找這間。",
    "ケニヤン 渋谷 専門店",
    "Kenyan Shibuya",
  );
  add(
    "donut-shibuya",
    "I'm donut? 澀谷宮益坂",
    "澀谷",
    "甜點 麵包",
    "宮益坂的生甜甜圈。",
    "I'm donut ? 渋谷宮益坂",
    "Shibuya Miyamasuzaka",
  );
  add(
    "lelabo",
    "LE LABO 原宿",
    "原宿",
    "購物",
    "試香、挑香水和香氛伴手禮。",
    "ル ラボ 原宿 LE LABO",
  );
  add(
    "donut",
    "I'm donut? 原宿店",
    "原宿",
    "甜點 麵包",
    "逛街時帶一顆生甜甜圈。",
    "I'm donut ? 原宿",
  );
  add(
    "neel-jingumae",
    "neel 神宮前",
    "原宿",
    "咖啡廳 甜點",
    "神宮前店，咖啡配豬排三明治或可麗餅。",
    "neel 神宮前 2-19-2",
    "北參道 Jingumae",
  );
  add(
    "neel-nakameguro",
    "neel 中目黑",
    "中目黑",
    "咖啡廳 甜點",
    "中目黑店，豬排三明治、咖啡和可麗餅。",
    "neel 中目黒 青葉台1-25-9",
    "Nakameguro",
    {
      morning: "09:00 開店，可喝咖啡、吃輕食",
      source: "https://neel.coffee/kari",
    },
  );
  add(
    "saji",
    "渋谷中華そば saji.",
    "澀谷",
    "拉麵",
    "澀谷的中華拉麵。",
    "渋谷中華そば saji.",
  );
  add(
    "nakayoshi",
    "土鍋炊ごはんなかよし 惠比壽本店",
    "惠比壽",
    "定食",
    "土鍋白飯配家常定食。",
    "土鍋炊ごはん なかよし 本店 恵比寿西1-8-2",
    "Nakayoshi Ebisu 惠比壽西店",
  );
  add(
    "torinaka",
    "居酒屋 鶏なか",
    "澀谷",
    "串燒 居酒屋",
    "澀谷中心街的炭火燒鳥。",
    "渋谷センター街 本格炭火焼鳥 居酒屋 鶏なか",
  );
  add(
    "shibuya-gyoza",
    "渋谷餃子 澀谷本店",
    "澀谷",
    "餃子",
    "逛完街想簡單吃一盤煎餃。",
    "渋谷餃子 渋谷本店",
    "Shibuya Gyoza",
  );
  add(
    "tonkatsujp",
    "tonkatsu.jp 表參道",
    "表參道",
    "炸豬排",
    "選喜歡的品牌豬做炸豬排。",
    "tonkatsu.jp 表参道",
    "Omotesando",
  );
  add(
    "akira",
    "とんかつ あきら 澀谷店",
    "澀谷",
    "炸豬排",
    "以道玄坂的 Tonkatsu Akira 為準，原記「檍」為另一家店。",
    "とんかつ あきら 道玄坂2-20-3",
    "Tonkatsu Akira Shibuya Aoki",
  );
  add(
    "ramen-shibasaki",
    "柴崎亭 澀谷店",
    "澀谷",
    "拉麵",
    "清爽的醬油湯頭。",
    "柴崎亭 渋谷店",
    "Shibasakitei Shibuya",
  );
  add(
    "yaoya",
    "YAOYA TOKYO",
    "澀谷",
    "串燒 居酒屋",
    "道玄坂的炭火燒鳥。",
    "YAOYA TOKYO 渋谷 道玄坂",
  );
  add(
    "meatman",
    "渋谷クシヤキ肉男",
    "澀谷",
    "串燒 居酒屋",
    "道玄坂的肉類串燒。",
    "渋谷クシヤキ肉男 道玄坂",
    "Kushiyaki Meat Man",
  );
  add(
    "gyoza-mania",
    "渋谷の餃子マニア",
    "澀谷",
    "餃子 居酒屋",
    "手工煎餃和水餃都能點。",
    "渋谷の餃子マニア",
    "Gyoza Mania 澀谷店",
  );
  add(
    "totsan",
    "餃子バル 肉汁とっつぁん 澀谷本店",
    "澀谷",
    "餃子 居酒屋",
    "多汁餃子配啤酒。",
    "餃子バル 肉汁とっつぁん 渋谷本店",
    "Gyoza Bar Niku-Jiru Totsan Shibuya Main Branch",
  );
  add(
    "gen",
    "Gen",
    "淺草",
    "居酒屋",
    "淺草有同名的燒肉店「玄」，請先核對原地標。",
    "Gen 居酒屋 浅草",
    "",
    { uncertain: true },
  );

  add(
    "quil",
    "Qu'il fait bon 銀座",
    "銀座",
    "甜點 咖啡廳",
    "季節水果塔。",
    "キル フェ ボン グランメゾン銀座",
    "Quil Fait Bon Grand Maison Ginza",
  );
  add(
    "merize",
    "Brûlée Merize 東京車站",
    "東京車站",
    "甜點 購物",
    "東京 Gift Palette 的焦糖布蕾伴手禮。",
    "ブリュレメリゼ 東京ギフトパレット店",
    "Brulee Merize Tokyo Gift Palette Store",
  );
  add(
    "vanillabeans",
    "VANILLABEANS THE ROASTERY TOKYO",
    "東京車站",
    "甜點 購物",
    "東京 Gift Palette 的巧克力甜點和伴手禮。",
    "VANILLABEANS THE ROASTERY TOKYO 東京ギフトパレット",
  );
  add(
    "lelabo-marunouchi",
    "LE LABO 丸之內店",
    "丸之內",
    "購物",
    "東京站丸之內側逛香水與香氛。",
    "LE LABO 丸の内店",
    "LE LABO Marunouchi Store 東京車站",
  );
  add(
    "teal",
    "teal 日本橋兜町本店",
    "日本橋",
    "甜點 咖啡廳",
    "冰淇淋與巧克力甜品。",
    "teal 日本橋兜町本店",
    "teal Nihonbashi Kabutochō Main Store",
  );
  add(
    "front",
    "THE FRONT ROOM 丸之內",
    "丸之內",
    "咖啡廳 甜點",
    "丸大樓裡的咖啡餐廳，可吃法式吐司。",
    "THE FRONT ROOM 丸ビル 丸の内",
    "The Front Room Deli Restaurant Marunouchi 東京車站",
    {
      breakfast: "平日 08:00–11:00，週末假日 09:00–11:00",
      source: "https://www.huge.co.jp/service/restaurant/cafe/front_room/",
    },
  );
  add(
    "chaoriya",
    "岡田謹製 茶織屋",
    "東京車站",
    "甜點 購物",
    "東京 Gift Palette 的茶味巧克力伴手禮。",
    "岡田謹製 茶織屋 東京ギフトパレット店",
  );
  add(
    "pst",
    "Pizza Studio Tamaki 東麻布",
    "東麻布",
    "披薩",
    "想換口味吃披薩可以選這家。",
    "PST 東麻布 Pizza Studio Tamaki",
    "PST Higashi Azabu",
  );
  add(
    "ramen-iruca",
    "入鹿 TOKYO 六本木",
    "六本木",
    "拉麵",
    "香氣細緻的清湯拉麵。",
    "入鹿TOKYO 六本木",
    "Iruca Tokyo Roppongi",
  );
  add(
    "hanamaru-kitte",
    "根室花丸 KITTE 丸之內店",
    "丸之內",
    "壽司",
    "東京車站對面 KITTE 的迴轉壽司。",
    "回転寿司 根室花まる KITTE丸の内店",
    "Kaitenzushi Nemuro Hanamaru KITTE Marunouchi",
  );
  add(
    "afuri-yurakucho",
    "AFURI 有樂町",
    "有樂町",
    "拉麵",
    "逛銀座時可去有樂町吃柚子鹽拉麵。",
    "AFURI 有楽町 ルミネストリート",
    "AFURI Yurakucho",
  );
  add(
    "enohana",
    "江乃華 JAPAN RAMEN",
    "江之島",
    "拉麵",
    "同名店位於藤澤片瀨海岸，原記日本橋／神田，出發前請核對。",
    "江乃華 JAPAN RAMEN 藤沢市片瀬海岸",
    "江ノ島",
    { uncertain: true },
  );
  add(
    "depot",
    "DEPOT",
    "東京車站",
    "咖啡廳 甜點",
    "東京站地下的復古咖啡廳，招牌是苦甜焦糖布丁。",
    "DEPOT グランスタ東京 東京駅",
    "デポ 東京站",
    {
      breakfast: "07:00 起供應早餐",
      source: "https://www.gransta.jp/mall/gransta_tokyo/depot/",
    },
  );
  add(
    "hachigou",
    "銀座 八五",
    "銀座",
    "拉麵",
    "法式風味的清湯拉麵。",
    "銀座 八五 ラーメン",
    "Ginza Hachigou",
  );
  add(
    "nikutatsu",
    "にくTATSU 銀座店",
    "銀座",
    "燒肉",
    "近江牛燒肉，也可以單點豬五花。",
    "近江うし焼肉 にくTATSU 銀座店",
    "Oumi beef yakiniku Nikutatsu Ginza にくたつ",
  );
  add(
    "orions",
    "ST. SAWAI オリオンズ",
    "銀座",
    "咖啡廳 甜點",
    "銀座七丁目的復古餐廳酒吧，下午喝咖啡吃布丁。",
    "ST. SAWAI オリオンズ 銀座",
    "Ginza Orions",
  );
  add(
    "marlowe",
    "MARLOWE 銀座店",
    "銀座",
    "甜點",
    "GINZA SIX 的燒杯烤布丁。",
    "マーロウ GINZA SIX",
    "GINZA SIX",
  );

  add(
    "mori",
    "Doughnut Mori ecute 上野",
    "上野",
    "甜點 麵包",
    "上野車站裡的甜甜圈。",
    "ドーナツもり エキュート上野",
    "Doughnut Mori ecute Ueno",
    {
      morning: "09:00 起可買甜甜圈",
      source: "https://www.ecute.jp/ueno/shop/5715",
    },
  );
  add(
    "kuchibashi",
    "Kuchibashi Modern",
    "日暮里",
    "串燒 居酒屋",
    "原記日暮里燒鳥居酒屋，尚未確認東京分店。",
    "Kuchibashi Modern 日暮里 焼鳥",
    "",
    { uncertain: true },
  );
  add(
    "honda",
    "麺処 ほん田 秋葉原本店",
    "秋葉原",
    "拉麵",
    "秋葉原的拉麵與沾麵。",
    "麺処 ほん田 秋葉原本店",
    "Mendokoro Honda Akihabara Honten",
  );
  add(
    "ichikakuya",
    "壱角家 御徒町站前店",
    "御徒町",
    "拉麵",
    "上野御徒町一帶的橫濱家系拉麵。",
    "壱角家 御徒町駅前店",
    "Ichikakuya Okachimachi Ekimae",
  );
  add(
    "yamabe",
    "とんかつ 山家 上野店",
    "上野",
    "炸豬排",
    "上野店的日式炸豬排定食。",
    "とんかつ 山家 上野店",
    "Tonkatsu Yamabe",
  );
  add(
    "gabuu",
    "東京とんかつ がぶう 上野店",
    "上野",
    "炸豬排",
    "上野的炸豬排專賣店。",
    "東京とんかつ がぶう 上野店",
  );
  add(
    "yanaka",
    "谷中銀座商店街",
    "谷中",
    "景點 購物",
    "從日暮里或千駄木去逛懷舊貓街。",
    "谷中銀座商店街 台東区",
    "Yanaka Ginza",
  );
  add(
    "kamo-okachimachi",
    "鴨 to 蔥 御徒町店",
    "御徒町",
    "拉麵",
    "上野御徒町的鴨湯拉麵。",
    "らーめん 鴨to葱 御徒町店",
    "Ramen Kamo to Negi 上野",
    {
      morning: "平常 24 小時營業，可吃早麵",
      source: "https://www.kamotonegi.com/shoprisuto/okachimachi/",
    },
  );
  add(
    "hotate",
    "Tokyo Style Noodle ほたて日和",
    "秋葉原",
    "拉麵",
    "干貝昆布水沾麵。",
    "Tokyo Style Noodle ほたて日和 秋葉原",
    "Hotate Biyori",
  );
  add(
    "kuroki",
    "饗 くろ㐂",
    "淺草橋",
    "拉麵",
    "秋葉原、淺草橋一帶的手工麵。",
    "饗 くろ㐂 浅草橋",
    "Motenashi Kuroki 黑喜",
  );
  add(
    "yamano",
    "燒肉 Yamano",
    "秋葉原",
    "燒肉",
    "神田佐久間町的和牛燒肉。",
    "焼肉やまの 秋葉原 神田佐久間町",
    "Yakiniku Yamano 焼肉 山野 燒肉山野",
  );
  add(
    "somen",
    "双麺 淺草橋店",
    "淺草橋",
    "拉麵",
    "煮干魚湯拉麵，另有沾麵。",
    "双麺 浅草橋店",
    "Somen Asakusabashi そうめん 浅草橋 雙麵 素麵",
  );

  add(
    "hanamaru-korakuen",
    "根室花丸 Metro M 後樂園店",
    "後樂園",
    "壽司",
    "後樂園站的迴轉壽司。",
    "回転寿司 根室花まる メトロ・エム後楽園店",
    "Kaitenzushi Nemuro Hanamaru Metro M Korakuen",
  );
  add(
    "monmouth",
    "Monmouth Tea 東京巨蛋城",
    "後樂園",
    "咖啡廳",
    "東京巨蛋城的外帶濃奶茶。",
    "モンマスティー 東京ドームシティ",
    "Monmouth Tea Tokyo Dome City",
  );
  add(
    "daco",
    "dacō 御茶之水",
    "御茶之水",
    "咖啡廳 麵包 甜點",
    "迷你烘焙麵包和咖啡。",
    "dacō お茶の水 神田駿河台",
    "御茶ノ水 御茶水",
  );
  add(
    "ebimaru",
    "海老丸らーめん",
    "神保町",
    "拉麵",
    "法式龍蝦濃湯拉麵。",
    "海老丸らーめん 神保町",
    "Ebimaru Ramen",
  );
  add(
    "no4",
    "No.4",
    "市谷",
    "咖啡廳 麵包 甜點",
    "市谷、麴町一帶的烘焙坊，有法式吐司和酪梨吐司。",
    "No.4 四番町 麹町 市ヶ谷",
    "市谷 早午餐",
    {
      breakfast: "08:00 開始，早餐最後點餐 10:45",
      source: "https://www.tysons.jp/no4/menu/",
    },
  );

  add(
    "hirokazuya",
    "Hirokazuya",
    "新宿",
    "大阪燒",
    "原記歌舞伎町的大阪燒、文字燒，尚未確認東京分店。",
    "Hirokazuya 新宿歌舞伎町 お好み焼き",
    "ひろかずや",
    { uncertain: true },
  );
  add(
    "ramen-konjiki",
    "金色不如歸 新宿御苑本店",
    "新宿御苑",
    "拉麵",
    "蛤蜊風味的清湯拉麵。",
    "SOBA HOUSE 金色不如帰 新宿御苑本店",
    "Soba House Konjiki Hototogisu Honten",
  );
  add(
    "will",
    "Hamburg Will",
    "新宿御苑",
    "漢堡排",
    "新宿御苑附近的漢堡排。",
    "Hamburg Will 新宿御苑",
  );
  add(
    "karakurenai",
    "AFURI 辛紅 新宿 SUBNADE",
    "新宿",
    "拉麵",
    "新宿地下街的辛辣柚子拉麵。",
    "AFURI 辛紅 新宿サブナード",
    "Afuri Karakurenai Shinjuku Subnade",
  );
  add(
    "yopu",
    "ヨプの王豚塩焼 新大久保本店",
    "新大久保",
    "燒肉 韓式",
    "韓式烤豬肉、厚切豬五花。",
    "ヨプの王豚塩焼 新大久保本店",
    "Yopu no Oubutashioyaki Shinokubo Honten 烤肉",
  );
  add(
    "totsan-shinjuku",
    "餃子酒場 肉汁とっつぁん 新宿中央店",
    "新宿",
    "餃子 居酒屋",
    "新宿中央店，肉汁餃子配酒。",
    "餃子酒場 肉汁とっつぁん 新宿中央店",
  );
  add(
    "hulu",
    "麺屋 Hulu-lu 池袋",
    "池袋",
    "拉麵",
    "池袋的拉麵店。",
    "麺屋 Hulu-lu 池袋",
    "Menya Hulu-lu Ikebukuro",
  );
  add(
    "torishige",
    "鳥茂",
    "新宿",
    "串燒 居酒屋",
    "老字號豬肉與內臟串燒。",
    "鳥茂 新宿 代々木",
    "Torishige",
  );
  add(
    "ramen-hosenka",
    "らぁ麺 鳳仙花 新宿店",
    "新宿",
    "拉麵",
    "金目鯛熬成的鮮魚湯頭。",
    "らぁ麺 鳳仙花 新宿店",
    "Ramen Hōsenka Shinjuku",
  );
  add(
    "chorin",
    "味噌らーめん屋 ちょりん",
    "高田馬場",
    "拉麵",
    "濃厚味噌拉麵。",
    "味噌らーめん屋 ちょりん 高田馬場",
    "Miso Ramenya Chorin",
  );
  add(
    "seishin",
    "麺や 晴心",
    "落合",
    "拉麵",
    "東中野附近的手揉醬油拉麵。",
    "麺や 晴心 落合",
    "Menya Seishin",
  );
  add(
    "sosho",
    "豚骨蒼翔",
    "東高圓寺",
    "拉麵",
    "新派家系豚骨拉麵。",
    "豚骨蒼翔 東高円寺",
  );
  add(
    "ryo",
    "麺家 龍 〜Ryo〜",
    "荻窪",
    "拉麵",
    "橫濱家系拉麵。",
    "麺家 龍 Ryo 荻窪",
    "Menya Ryo",
  );
  add(
    "gotokuji",
    "豪德寺",
    "豪德寺",
    "景點",
    "世田谷的招財貓寺院。",
    "豪徳寺 世田谷区",
    "Gotokuji",
  );

  add(
    "afuri-joinus",
    "AFURI 橫濱 JOINUS",
    "橫濱",
    "拉麵",
    "橫濱站 JOINUS 地下 1 樓，轉車前可吃柚子鹽拉麵。",
    "AFURI 横浜ジョイナス",
    "Afuri Yokohama Joinus",
  );
  add(
    "afuri-landmark",
    "AFURI 橫濱 Landmark Tower",
    "港未來",
    "拉麵",
    "橫濱地標塔 1 樓，需從橫濱站另往港未來。",
    "AFURI 横浜ランドマークタワー",
    "Afuri Yokohama Landmark Tower",
  );
  add(
    "kagari",
    "銀座 篝 鎌倉店",
    "鎌倉",
    "拉麵",
    "鎌倉散步時可吃雞白湯拉麵。",
    "銀座 篝 鎌倉店",
    "Ginza Kagari Kamakura Branch",
  );
  add(
    "hatoya-kamakura",
    "八十八 鎌倉",
    "鎌倉",
    "咖啡廳 甜點",
    "逛鎌倉時來一杯抹茶。",
    "八十八鎌倉 抹茶",
    "Hatoya Kamakura",
  );
  add(
    "neco",
    "Kamakura Neco Salon",
    "鎌倉",
    "購物",
    "鎌倉站西口、御成通的貓咪雜貨。",
    "鎌倉ねこサロン 御成町",
  );
  add(
    "shironeko",
    "shironeko",
    "長谷",
    "購物",
    "鎌倉長谷站附近的器皿與貓咪雜貨。",
    "shironeko 鎌倉 坂ノ下",
  );
  add(
    "dandadan",
    "肉汁餃子のダンダダン",
    "多家分店",
    "餃子 居酒屋",
    "肉汁煎餃，開地圖選分店。",
    "肉汁餃子のダンダダン 東京",
    "Dandadan Juicy Gyoza",
  );
  add(
    "king",
    "焼肉きんぐ",
    "多家分店",
    "燒肉",
    "燒肉吃到飽，開地圖選分店。",
    "焼肉きんぐ 東京",
    "Yakiniku King 燒肉王",
  );

  add(
    "kanayama",
    "金山テラス",
    "富士宮",
    "咖啡廳 漢堡",
    "靜岡縣富士宮的景觀餐廳，從河口湖需另外安排交通。",
    "金山テラス ふもとっぱら 富士宮",
    "Kanayama Terrace 富士山",
  );
  return places;
})();
