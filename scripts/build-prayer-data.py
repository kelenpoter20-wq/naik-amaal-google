"""One-off: Dawat-e-Islami PrayersTimes.db -> public/prayer-data, public/roohani-data. Text copied exactly."""
import sqlite3, json, os, re, unicodedata, collections, sys
db = sys.argv[1] if len(sys.argv) > 1 else "/tmp/pt.db"
c = sqlite3.connect(db)
out = "public/prayer-data"; os.makedirs(out + "/s", exist_ok=True); os.makedirs(out + "/t", exist_ok=True)
countries = dict(c.execute("select country_code,country_name from countries"))
zones = []; zi = {}
def z(n):
    if n not in zi: zi[n] = len(zones); zones.append(n)
    return zi[n]
def norm(s): return re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower())
search = collections.defaultdict(list); tiles = collections.defaultdict(list); n = 0
for name, lat, lng, cc, alt, tz in c.execute("select city_name,latitude,longitude,country_code,altitude,timezone from cities where is_searchable=1 and city_name is not null and timezone is not null"):
    row = [name, cc, round(lat, 4), round(lng, 4), int(alt or 0), z(tz)]; n += 1
    keys = {w[:2] for w in norm(name).split() if len(w) >= 2}
    for k in keys: search[k].append(row)
    tiles[f"{int((lat + 90) // 10)}_{int((lng + 180) // 10)}"].append(row)
for k, v in search.items(): json.dump(v, open(f"{out}/s/{k}.json", "w"), ensure_ascii=False, separators=(",", ":"))
for k, v in tiles.items(): json.dump(v, open(f"{out}/t/{k}.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump({"count": n, "zones": zones, "countries": countries}, open(f"{out}/meta.json", "w"), ensure_ascii=False)
os.makedirs("public/roohani-data", exist_ok=True)
for lang in ["ur", "en", "ar", "hi", "bn", "gu"]:
    rows = [{"no": no, "title": t, "read": r or "", "count": int(cnt) if str(cnt).isdigit() else 0, "detail": d or ""}
            for no, t, r, cnt, d in c.execute("select no,title,tasbih_read,tasbih_count,tasbih_detail from roohani_ilaj where language=? order by no", (lang,))]
    json.dump(rows, open(f"public/roohani-data/{lang}.json", "w"), ensure_ascii=False)
rec = []
for i, h, a, so in c.execute("select id,heading,arabic,show_order from lesson_data where is_enable='1' order by cast(show_order as int)"):
    words = [w for (w,) in c.execute("select arabic_part from lesson_detail where data_id=? and is_enable='1' order by cast(id as int)", (i,))]
    rec.append({"heading": h, "arabic": a, "words": words})
json.dump(rec, open("public/roohani-data/namaz-recitations.json", "w"), ensure_ascii=False)
print(n, len(search), len(tiles), len(zones))
