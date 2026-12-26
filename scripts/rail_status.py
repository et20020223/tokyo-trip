"""Publish only route-level facts, never article text, credentials or user data."""
import json
import re
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path
import subprocess

JST = timezone(timedelta(hours=9))
SOURCE = "https://transit.yahoo.co.jp/diainfo/area/4"
# Match the line ID AND name. A missing or renamed line must remain unknown.
LINES = {
    "21": "山手線", "29": "横須賀線", "38": "中央線(快速)", "40": "中央総武線(各停)",
    "42": "中央本線[高尾", "61": "総武線(快速)", "62": "総武本線[千葉",
    "68": "成田線[千葉", "96": "京成本線", "98": "京成押上線", "109": "小田急小田原線",
    "128": "都営浅草線", "133": "東京メトロ丸ノ内線", "141": "北総線",
    "148": "江ノ島電鉄線", "151": "富士急行線", "401": "みなとみらい線",
    "412": "つくばエクスプレス線", "622": "成田スカイアクセス線",
}


def classify(info):
    status = info.get("status", "")
    message = info.get("message", "")
    flags = []
    if "見合わせ" in status or "不通" in status:
        flags.append("stop")
    if "遅延" in status or re.search("遅れ|遅延", message):
        flags.append("delay")
    if "運休" in status + message:
        flags.append("cancel")
    if re.search("直通運転.{0,5}中止", message):
        flags.append("through")
    if "再開" in status:
        flags.append("resumed")
    area = re.search(r"\[([^]]{1,48})\]", info.get("impactRange") or "")
    return {"flags": flags or ["notice"], "section": area[1] if area else ""}


def snapshot(page, now):
    tag = re.search(r'<script[^>]*id="__NEXT_DATA__"[^>]*>(.*?)</script>', page, re.S)
    if not tag:
        raise ValueError("Missing railway data")
    props = json.loads(tag[1])["props"]["pageProps"]
    if str(props["areaId"]) != "4":
        raise ValueError("Unexpected region")
    month, day, hour, minute = map(int, re.findall(r"\d+", props["updateTimeText"]))
    # The source omits the year, including at midnight on New Year's Eve.
    year = now.year - (now.month == 1 and month == 12)
    stamp = datetime(year, month, day, hour, minute, tzinfo=JST)
    if not -120 <= (now - stamp).total_seconds() <= 900:
        raise ValueError("Stale source timestamp")
    alerts = {}
    for row in props["troubleRails"]:
        entry = row["routeInfo"]["property"]
        alerts[str(entry["railCode"])] = entry.get("diainfo")
    lines = {}
    for group in props["diainfoTrainFeatures"]:
        for row in group:
            entry = row["routeInfo"]["property"]
            code = str(entry["railCode"])
            if code not in LINES or not entry["displayName"].startswith(LINES[code]):
                continue
            info = entry.get("diainfo") or alerts.get(code)
            if not info and code in alerts:
                continue
            lines[code] = [classify(item) for item in info or []]
    if len(lines) < 12:
        raise ValueError("Incomplete Kanto rail list")
    return {"asOf": stamp.isoformat(), "lines": lines}


if __name__ == "__main__":
    raw = subprocess.check_output([
        "curl", "-fsSL", "--max-time", "20", "--retry", "2",
        "--user-agent", "TokyoTripRailGuide/1.0 (+https://github.com/et20020223/tokyo-trip)", SOURCE,
    ])
    result = snapshot(raw.decode("utf-8"), datetime.now(JST))
    Path(sys.argv[1]).write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(result["asOf"], len(result["lines"]), "lines checked")
