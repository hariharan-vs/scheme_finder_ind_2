"""Per-scheme guidance: documents, how-to-apply steps, help points, eligibility text, source/verification info."""
import json, os
from urllib.parse import urlparse
import matcher

BASE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE, "data", "guidance.json"), encoding="utf-8") as _f:
    G = json.load(_f)

_pair = lambda p: {"en": p[0], "ta": p[1]}
DOCS = {k: _pair(v) for k, v in G["docs"].items()}
STEPS = {t: [_pair(p) for p in v] for t, v in G["steps"].items()}
HELP = {k: {"n": _pair(v[:2]), "u": v[2]} for k, v in G["help"].items()}
MAP = {}
for _sid, _val in G["schemes"].items():
    _t, _, _ds = _val.partition(":")
    MAP[_sid] = (_t, [d for d in _ds.split(",") if d])

def _validate():
    ids = {s["id"] for s in matcher.SCHEMES}
    if ids - set(MAP): raise ValueError("guidance missing for: " + ", ".join(sorted(ids - set(MAP))))
    if set(MAP) - ids: raise ValueError("guidance for unknown schemes: " + ", ".join(sorted(set(MAP) - ids)))
    for sid, (t, ds) in MAP.items():
        if t not in STEPS: raise ValueError(f"{sid}: bad type {t}")
        bad = [d for d in ds if d not in DOCS]
        if bad: raise ValueError(f"{sid}: unknown docs {bad}")
_validate()

OCCL = {"farmer": ("Farmer","விவசாயி"), "student": ("Student","மாணவர்"), "worker": ("Unorganised worker","அமைப்புசாரா தொழிலாளி"),
 "self_employed": ("Small business owner","சிறு தொழில் உரிமையாளர்"), "entrepreneur": ("New entrepreneur","புதிய தொழில்முனைவோர்"),
 "salaried": ("Salaried employee","சம்பளப் பணியாளர்"), "unemployed": ("Job seeker","வேலை தேடுபவர்"), "homemaker": ("Homemaker","இல்லத்தரசி"),
 "vendor": ("Street vendor","தெருவோர வியாபாரி"), "artisan": ("Artisan","கைவினைஞர்"), "retired": ("Retired","ஓய்வு பெற்றவர்")}

def rules_text(r):
    """Plain-language eligibility lines (English + Tamil) built from a scheme's rule dict."""
    out = []
    add = lambda en, ta: out.append({"en": en, "ta": ta})
    if "st" in r: add(f"Resident of {r['st']}", f"{r['st']} மாநில வாசி")
    if "age" in r:
        lo, hi = r["age"]
        if hi >= 120: add(f"Age {lo} or above", f"{lo} வயது அல்லது அதற்கு மேல்")
        else: add(f"Age {lo} to {hi}", f"வயது {lo} முதல் {hi} வரை")
    if "inc" in r: add(f"Annual family income up to ₹{r['inc']:,}", f"ஆண்டு குடும்ப வருமானம் ₹{r['inc']:,} வரை")
    if "g" in r:
        add(*(("For women", "பெண்களுக்கு") if r["g"] == "female" else ("For men", "ஆண்களுக்கு")))
    if "gc" in r:
        c = "/".join(r["gc"]["cat"]); add(f"Women, or applicants from {c} categories", f"பெண்கள் அல்லது {c} பிரிவினர்")
    if "cat" in r:
        c = "/".join(r["cat"]); add(f"Category: {c}", f"பிரிவு: {c}")
    if "occ" in r:
        add("Occupation: " + ", ".join(OCCL[o][0] for o in r["occ"]), "தொழில்: " + ", ".join(OCCL[o][1] for o in r["occ"]))
    for f in r.get("req", []):
        en, ta = matcher.FLAG_LABELS[f]; add(en, ta)
    if not out: add("Open to all citizens (check the official site for conditions)", "அனைத்து குடிமக்களும் (நிபந்தனைகளை அதிகாரப்பூர்வ தளத்தில் பார்க்கவும்)")
    return out

def _link_status(url):
    try:
        with open(os.path.join(BASE, "data", "link_status.json"), encoding="utf-8") as f:
            return json.load(f).get(url)
    except (OSError, ValueError):
        return None

def details(s, state=None):
    t, doc_keys = MAP[s["id"]]
    help_ = [HELP["csc"]]
    if state == "Tamil Nadu" or s["r"].get("st") == "Tamil Nadu": help_.insert(0, HELP["tn"])
    help_.append(HELP["myscheme"])
    st = _link_status(s["u"])
    return {"id": s["id"], "n": s["n"], "ta": s["ta"], "c": s["c"], "b": s["b"], "bt": s["bt"], "u": s["u"],
            "level": s["r"].get("st", "Central"), "source": urlparse(s["u"]).hostname, "updated": G["updated"],
            "link": ({"ok": True, "checked": st["checked"]} if st and st.get("ok") else None),
            "eligibility": rules_text(s["r"]), "docs": [DOCS[d] for d in doc_keys], "type": t, "steps": STEPS[t], "help": help_}
