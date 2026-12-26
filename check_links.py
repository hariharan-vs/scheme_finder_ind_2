"""Check every official link in data/schemes.json and record results in data/link_status.json
(the app then shows "Link verified on <date>" for links that responded OK).
Run:  python check_links.py     Some government sites block scripts - open those in a browser to confirm."""
import json, datetime, requests
H = {"User-Agent": "Mozilla/5.0 (SchemeFinder link checker)"}
today = datetime.date.today().isoformat()
status = {}
for s in json.load(open("data/schemes.json", encoding="utf-8")):
    u = s["u"]
    if u in status: continue
    try:
        r = requests.get(u, headers=H, timeout=15, allow_redirects=True)
        status[u] = {"ok": r.status_code < 400, "code": r.status_code, "checked": today}
    except Exception as e:
        status[u] = {"ok": False, "code": type(e).__name__, "checked": today}
    print("OK   " if status[u]["ok"] else "CHECK", status[u]["code"], u)
json.dump(status, open("data/link_status.json", "w", encoding="utf-8"), indent=1)
print(f"\n{sum(v['ok'] for v in status.values())}/{len(status)} links OK. Saved data/link_status.json")
