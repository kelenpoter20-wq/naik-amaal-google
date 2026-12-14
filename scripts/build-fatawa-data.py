"""One-off: split the uploaded Fatawa-e-Razaviyyah parts into lazy offline files under public/fatawa-data/.
Text is copied verbatim. Run: python3 scripts/build-fatawa-data.py /mnt/user-uploads"""
import json, os, sys, collections

SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-uploads"
OUT = "public/fatawa-data"
os.makedirs(f"{OUT}/topics", exist_ok=True); os.makedirs(f"{OUT}/rasail", exist_ok=True); os.makedirs(f"{OUT}/front", exist_ok=True)

struct = json.load(open(f"{SRC}/fatawa_razviya_structure.json"))
lessons = {l["id"]: l["name"].strip() for l in struct["lessons"]}
page_idx = collections.defaultdict(list)
for e in json.load(open(f"{SRC}/fatawa_razviya_page_index.json")):
    if e.get("record_id"): page_idx[e["record_id"]].append(e["title"].strip())

recs = []
for i in range(1, 10):
    recs += json.load(open(f"{SRC}/fatawa_razviya_part_0{i}.json"))["records"]

topics = collections.defaultdict(lambda: {"items": [], "rasail": []})
front = collections.defaultdict(list)
links = collections.defaultdict(list)
search = []
cur = None
placed = {}

def item(r):
    o = {"id": r["id"], "j": r["jild"], "no": r.get("fatwa_no"), "p0": r["page_start"], "p1": r["page_end"], "l": r.get("lesson_id"),
         "c": r.get("topic_confidence") or "high", "t": r["text"]}
    if r.get("alt_topics"): o["alt"] = r["alt_topics"]
    if r.get("bahar_related"): o["br"] = r["bahar_related"]
    if r.get("sources"): o["src"] = r["sources"]
    if page_idx.get(r["id"]): o["ix"] = page_idx[r["id"]]
    return o

for r in recs:
    kw = " ".join(page_idx.get(r["id"], []))[:400]
    if r["kind"].startswith("front_text"):
        front[r["jild"]].append(item(r)); placed[r["id"]] = "front"
        continue
    tid = r["topic_id"]
    for b in r.get("bahar_related") or []: links[b].append([r["id"], tid])
    if "part" in r:
        k, n = r["part"]
        if k == 1:
            cur = {"id": r["id"], "topic": tid, "l": r.get("lesson_id"), "j": r["jild"], "c": r.get("topic_confidence") or "high", "parts": []}
            title = (page_idx.get(r["id"]) or [lessons.get(r.get("lesson_id"), "")])[0]
            cur["title"] = lessons.get(r.get("lesson_id"), title)
        cur["parts"].append(item(r)); placed[r["id"]] = f"risala:{cur['id']}"
        search.append([r["id"], cur["topic"], r["text"][:220].replace("\n", " "), kw, cur["id"]])
        if k == n:
            json.dump(cur, open(f"{OUT}/rasail/{cur['id']}.json", "w"), ensure_ascii=False)
            topics[cur["topic"]]["rasail"].append({"id": cur["id"], "title": cur["title"], "j": cur["j"], "n": n, "c": cur["c"],
                "p0": cur["parts"][0]["p0"], "p1": cur["parts"][-1]["p1"]})
            cur = None
        continue
    topics[tid]["items"].append(item(r)); placed[r["id"]] = f"topic:{tid}"
    search.append([r["id"], tid, r["text"][:220].replace("\n", " "), kw])

assert cur is None and len(placed) == len(recs)
summary = {}
for tid, d in topics.items():
    used = {i["l"] for i in d["items"]} | {x["id"] for x in d["rasail"]}
    d["lessons"] = {str(i["l"]): lessons.get(i["l"], "") for i in d["items"] if i["l"] is not None}
    json.dump(d, open(f"{OUT}/topics/{tid}.json", "w"), ensure_ascii=False)
    summary[tid] = {"n": sum(1 for i in d["items"] if i["c"] != "low"), "low": sum(1 for i in d["items"] if i["c"] == "low"), "r": len(d["rasail"])}
for j, items in front.items():
    json.dump(items, open(f"{OUT}/front/{j}.json", "w"), ensure_ascii=False)
json.dump(search, open(f"{OUT}/search.json", "w"), ensure_ascii=False)
json.dump(links, open(f"{OUT}/bahar-links.json", "w"), ensure_ascii=False)
json.dump({"total": len(recs), "topics": summary, "jilds": [{"jild": v["jild"], "records": v["records"], "front": len(front.get(v["jild"], []))} for v in struct["volumes"]],
           "placed": collections.Counter(p.split(":")[0] for p in placed.values())}, open(f"{OUT}/index.json", "w"), ensure_ascii=False)
json.dump(placed, open("src/lib/naik-amaal/fatawa-coverage.json", "w"))
print(len(recs), collections.Counter(p.split(":")[0] for p in placed.values()))
