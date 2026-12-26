// Wikimedia Commons file titles correspond to unchanged 960 px thumbnails in assets/rail.
const trainFiles = {
  toyoko: "Tokyu-Series5050-4006.jpg",
  JO: "Series-E235-1000_J10.jpg",
  E231: "JRE_Series-E231_B11.jpg",
  E235: "Series-E235-0_9.jpg",
  E259: "JRE_Series-E259R-Ne003.jpg",
  E353: "Series_E353_S107.jpg",
  MM: "Yokohama-Series-Y502.jpg",
  OH: "Odakyu-Series3000_3654.jpg",
  keikyu: "Keikyu-Main-Line_Type1000-355_445.jpg",
  keisei: "Keisei-Type3151.jpg",
  ks: "Keisei-Type3000-3040F.jpg",
  toei: "Toei-Type5522-1.jpg",
  M: "Tokyo-Metro_Series2000-2026.jpg",
  TX: "TX_Series3000-3685.jpg",
  EN: "Enoden-1001.jpg",
  OH5: "OER-Series5000-5451.jpg",
};
const trainLooks = {
  E231: ["JR E231 系", "銀色車身、黃色橫帶。認明黃色 JB 和「各駅停車」。"],
  E235: [
    "JR E235 系・山手線",
    "車頭有亮綠色外框，車門也是綠色。確認內環或外環。",
  ],
  JO: [
    "JR E235 系 1000 番台",
    "車頭藍色漸層，車側有藍色與米色橫帶。看清目的地。",
  ],
  E259: [
    "JR E259 系・N’EX",
    "灰色高車頭、白色車身與紅色車頂。核對「成田エクスプレス」號次。",
  ],
  E353: [
    "JR E353 系・富士回遊",
    "白色車身、紫色車頭。與其他特急共用車型，請確認「富士回遊」和車廂號。",
  ],
  MM: [
    "港未來線 Y500 系",
    "車頭下緣為藍色，正面有白色圓形 M 標記。直通車也可能是其他公司的車。",
  ],
  toyoko: [
    "東急 5050 系",
    "銀色車身配紅色橫帶，會直通港未來線。核對方向及停靠站。",
  ],
  OH: ["小田急 3000 型", "銀色車身、藍色橫帶。到豪德寺請選「各駅停車」。"],
  OH5: ["小田急 5000 型", "黑色大前窗與藍色橫帶。車身相近的急行會通過豪德寺。"],
  keikyu: [
    "京急 1000 型",
    "紅色配白色橫帶。也有銀色車身版本，往羽田請另核對停靠站。",
  ],
  keisei: ["京成 3100 型", "車頭與車側帶橘色，常見於 Access 特急。"],
  ks: ["京成 3000 型", "銀色車身配紅藍雙色帶，請看車頭或車側的車種與終點。"],
  toei: ["都營 5500 型", "車頭黑色大窗，兩側有向下收窄的紅白線條。"],
  M: ["東京 Metro 2000 系", "紅色車身、圓弧前窗。認明紅色 M 路線標誌。"],
  TX: ["筑波快線 TX-3000 系", "銀色車身、黑色前窗與紅色窗框，認明 TX 標誌。"],
  EN: [
    "江之電 1000 型",
    "綠色與奶油色車身。也有不同塗裝，請確認「藤沢」或「鎌倉」方向。",
  ],
};
const linePhotos = {
  JB: ["E231"],
  JY: ["E235"],
  JO: ["JO"],
  Y: ["JO"],
  airportRapid: ["JO"],
  JC: ["E353"],
  F: ["E353"],
  N: ["E259"],
  MM: ["MM", "toyoko"],
  EN: ["EN"],
  OH: ["OH", "OH5"],
  M: ["M"],
  TX: ["TX"],
  A: ["toei", "keikyu", "ks"],
  KS: ["ks"],
  SK: ["keisei"],
};
function trainPanel(line, dir, source) {
  const codes = [line].flat();
  if (!line || line === "W") return "";
  let pics = linePhotos[codes[0]],
    hint = "";
  if (codes.includes("A") || codes.includes("KS")) {
    const number =
      source && new URL(source).searchParams.get("tx")?.split("-").at(-1);
    const company = number?.match(/([KHT])b?$/)?.[1];
    if (company) {
      pics = [
        { K: codes.includes("SK") ? "keisei" : "ks", H: "keikyu", T: "toei" }[
          company
        ],
      ];
      hint = `班表代碼 ${number} · ${{ K: "京成", H: "京急", T: "都營" }[company]}車輛`;
    }
  }
  if (!pics) return "";
  return `<section class="trainPanel" aria-label="列車實拍對照"><div class="trainPanelTop"><b>列車實拍</b><span>${dir}</span></div>
 ${hint ? `<div class="trainCode">${hint}</div>` : ""}
 <div class="trainSet">${pics.map((id) => `<button type="button" data-stock="${id}" aria-label="放大${trainLooks[id][0]}實拍與查看出處"><img src="assets/rail/${id}.jpg" loading="lazy" alt="${trainLooks[id][0]}"><span><b>${trainLooks[id][0]} ${icon("up", 14)}</b>${trainLooks[id][1]}</span></button>`).join("")}</div>
 <div class="trainNote">車型僅供比對，可能換車。請以月台看板、發車時間及停靠站為準。</div></section>`;
}
function timetablePhotos(row) {
  if (row.pass) return "";
  if (!row.trip) return trainPanel(row.line, row.type + "・" + row.end);
  return row.boarding
    .map((s, i) =>
      trainPanel(s.line, s.dir, i ? row.trip.connection : row.trip.source),
    )
    .join("");
}
document.addEventListener("click", (e) => {
  const key = e.target.closest("button[data-stock]")?.dataset.stock;
  if (!key) return;
  const zoom = document.getElementById("trainZoom");
  const [name, caption] = trainLooks[key];
  const license =
    key === "E259"
      ? ext("https://creativecommons.org/publicdomain/zero/1.0/", "CC0 1.0")
      : ext("https://creativecommons.org/licenses/by-sa/4.0/", "CC BY-SA 4.0");
  zoom.innerHTML = `<div class="modalTop"><h2 id="stockTitle">${name}</h2><button aria-label="關閉列車照片">${icon("x", 24)}</button></div><img src="assets/rail/${key}.jpg" alt="${name}"><p>${caption}</p><div class="credits">${ext("https://commons.wikimedia.org/wiki/File:" + trainFiles[key], (key === "EN" ? "Nagara373" : "MaedaAkihiko") + " · Wikimedia Commons")} ${license}</div>`;
  zoom.onclick = (ev) => {
    if (ev.target === zoom || ev.target.closest("button")) zoom.close();
  };
  zoom.showModal();
});
