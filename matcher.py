"""Rule engine + parser for SchemeFinder (offline, deterministic)."""
import json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
 "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya",
 "Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura",
 "Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu and Kashmir","Ladakh","Puducherry",
 "Chandigarh","Andaman and Nicobar Islands","Lakshadweep","Dadra and Nagar Haveli and Daman and Diu"]
OCCUPATIONS = ["farmer","student","worker","self_employed","entrepreneur","salaried","unemployed",
 "homemaker","vendor","artisan","retired"]
CATEGORIES = ["General","OBC","SC","ST"]
GENDERS = ["male","female","other"]
FLAGS = ["disability","bpl","pregnant","no_house","girl_child","widow","rural","land","minority"]
FLAG_LABELS = {
 "disability": ("Person with disability in family","குடும்பத்தில் மாற்றுத்திறனாளி"),
 "bpl": ("BPL / priority ration card","BPL / முன்னுரிமை குடும்ப அட்டை"),
 "pregnant": ("Pregnant / new mother","கர்ப்பிணி / புதிய தாய்"),
 "no_house": ("No pucca house","சொந்த பக்கா வீடு இல்லை"),
 "girl_child": ("Has a girl child","பெண் குழந்தை உள்ளது"),
 "widow": ("Widow","விதவை"),
 "rural": ("Rural resident","கிராமப்புற வாசி"),
 "land": ("Owns farmland","விவசாய நிலம் உள்ளது"),
 "minority": ("Minority community","சிறுபான்மை சமூகம்")}
REASONS = {
 "state": ("Available in {v}","{v}-ல் கிடைக்கும்"),
 "age": ("Your age ({v}) fits the limit","உங்கள் வயது ({v}) தகுதி வரம்புக்குள் உள்ளது"),
 "income": ("Income is within ₹{v}","வருமானம் ₹{v} வரம்புக்குள் உள்ளது"),
 "gender_female": ("Meant for women","பெண்களுக்கானது"),
 "gender_male": ("Meant for men","ஆண்களுக்கானது"),
 "gender_other": ("Gender requirement met","பாலினத் தகுதி பூர்த்தி"),
 "gc": ("Matches gender / category requirement","பாலினம் / பிரிவு தகுதிக்குப் பொருந்துகிறது"),
 "category": ("Your category ({v}) is covered","உங்கள் பிரிவு ({v}) தகுதியானது"),
 "occupation": ("Suits your occupation","உங்கள் தொழிலுக்குப் பொருந்தும்"),
 "open": ("Open to all citizens","அனைத்து குடிமக்களும் விண்ணப்பிக்கலாம்")}
MISSING = {"state":("your state","உங்கள் மாநிலம்"),"age":("your age","வயது"),"gender":("your gender","பாலினம்"),
 "income":("family income","குடும்ப வருமானம்"),"category":("your category","சமூகப் பிரிவு"),
 "occupation":("your occupation","தொழில்")}

def load_schemes():
    with open(os.path.join(BASE, "data", "schemes.json"), encoding="utf-8") as f:
        data = json.load(f)
    seen = set()
    for s in data:
        for k in ("id","n","ta","c","b","bt","u","r"):
            if k not in s: raise ValueError(f"scheme {s.get('id')} missing {k}")
        if s["id"] in seen: raise ValueError("duplicate id " + s["id"])
        seen.add(s["id"])
        if not s["u"].startswith("https://"): raise ValueError("non-https url " + s["id"])
        if s["r"].get("st") and s["r"]["st"] not in STATES: raise ValueError("bad state " + s["id"])
    return data
SCHEMES = load_schemes()

def _int(x):
    if isinstance(x, bool): return None
    try: return int(float(x))
    except (TypeError, ValueError): return None

def sanitize(p):
    """Whitelist + validate a profile dict."""
    p = p if isinstance(p, dict) else {}
    out = {}
    if p.get("state") in STATES: out["state"] = p["state"]
    a = _int(p.get("age"))
    if a is not None and 0 <= a <= 120: out["age"] = a
    if p.get("gender") in GENDERS: out["gender"] = p["gender"]
    i = _int(p.get("income"))
    if i is not None and 0 <= i <= 10**9: out["income"] = i
    if p.get("category") in CATEGORIES: out["category"] = p["category"]
    if p.get("occupation") in OCCUPATIONS: out["occupation"] = p["occupation"]
    fl = p.get("flags")
    if isinstance(fl, list): out["flags"] = [f for f in dict.fromkeys(fl) if f in FLAGS]
    return out

def _evaluate(s, p, flags, flags_done):
    r, ok, miss = s["r"], [], []
    if "st" in r:
        v = p.get("state")
        if v is None: miss.append("state")
        elif v == r["st"]: ok.append(("state", v))
        else: return None
    if "age" in r:
        v = p.get("age")
        if v is None: miss.append("age")
        elif r["age"][0] <= v <= r["age"][1]: ok.append(("age", v))
        else: return None
    if "inc" in r:
        v = p.get("income")
        if v is None: miss.append("income")
        elif v <= r["inc"]: ok.append(("income", f"{r['inc']:,}"))
        else: return None
    if "g" in r:
        v = p.get("gender")
        if v is None: miss.append("gender")
        elif v == r["g"]: ok.append(("gender_" + v, None))
        else: return None
    if "gc" in r:
        g, c = p.get("gender"), p.get("category")
        if g == r["gc"]["g"] or c in r["gc"]["cat"]: ok.append(("gc", None))
        elif g is None or c is None: miss.append("gender" if g is None else "category")
        else: return None
    if "cat" in r:
        v = p.get("category")
        if v is None: miss.append("category")
        elif v in r["cat"]: ok.append(("category", v))
        else: return None
    if "occ" in r:
        v = p.get("occupation")
        if v is None: miss.append("occupation")
        elif v in r["occ"]: ok.append(("occupation", None))
        else: return None
    for f in r.get("req", []):
        if f in flags: ok.append(("flag", f))
        elif flags_done: return None
        else: miss.append("flag:" + f)
    if not r: ok.append(("open", None))
    return ok, miss

def _txt(table, code, v=None):
    en, ta = table[code]
    return {"en": en.format(v=v), "ta": ta.format(v=v)}

def match(profile):
    p = sanitize(profile)
    flags = p.get("flags", [])
    done = bool(profile.get("flags_done")) if isinstance(profile, dict) else False
    out = []
    for s in SCHEMES:
        res = _evaluate(s, p, flags, done)
        if res is None: continue
        ok, miss = res
        reasons = [(_txt(FLAG_LABELS, v) if c == "flag" else _txt(REASONS, c, v)) for c, v in ok]
        missing = [(_txt(FLAG_LABELS, m[5:]) if m.startswith("flag:") else _txt(MISSING, m)) for m in miss]
        out.append({"id": s["id"], "n": s["n"], "ta": s["ta"], "c": s["c"], "b": s["b"], "bt": s["bt"], "u": s["u"],
                    "level": s["r"].get("st", "Central"), "status": "maybe" if miss else "likely",
                    "reasons": reasons, "missing": missing, "_score": len(ok)})
    out.sort(key=lambda x: (x["status"] != "likely", -x["_score"], x["level"] == "Central", x["n"]))
    for x in out: x.pop("_score")
    return out

# ---------------------------------------------------------------- parser
def _has(t, kw):
    if kw.isascii() and len(kw) <= 4:
        return re.search(r"(?<![a-z0-9])" + re.escape(kw) + r"(?![a-z0-9])", t) is not None
    return kw in t

def _any(t, kws): return any(_has(t, k) for k in kws)

EXTRA_STATE = {"Tamil Nadu": ["tamilnadu","tamizhnadu","tamil nadu","tn","தமிழ்நாடு","தமிழகம்","chennai","madurai","coimbatore","trichy","salem","tirunelveli","erode","vellore","tiruppur","thanjavur","சென்னை","மதுரை","கோவை"],
 "Kerala": ["கேரளா","kochi","trivandrum","thiruvananthapuram","kozhikode"], "Karnataka": ["கர்நாடகா","bengaluru","bangalore","mysore","mysuru"],
 "Telangana": ["தெலங்கானா","hyderabad"], "Andhra Pradesh": ["andhra","ஆந்திரா","vijayawada","visakhapatnam"],
 "Maharashtra": ["மகாராஷ்டிரா","mumbai","pune","nagpur"], "Uttar Pradesh": ["up","lucknow","kanpur"],
 "West Bengal": ["bengal","kolkata"], "Odisha": ["orissa","bhubaneswar"], "Madhya Pradesh": ["mp","bhopal","indore"],
 "Gujarat": ["ahmedabad","surat"], "Puducherry": ["pondicherry","புதுச்சேரி"], "Jammu and Kashmir": ["kashmir","jammu"], "Delhi": ["new delhi"]}
OCC_KW = [("vendor",["street vendor","vendor","hawker","thallu vandi","தள்ளுவண்டி","roadside","தெருவோர"]),
 ("artisan",["artisan","carpenter","potter","weaver","blacksmith","goldsmith","tailor","cobbler","mason","barber","தச்சர்","நெசவு","கைவினை","kumbar"]),
 ("entrepreneur",["entrepreneur","startup","start-up","new business","founder","புதிய தொழில்"]),
 ("farmer",["farmer","farming","agricultur","vivasayi","vivasaayi","விவசாய","kisan","uzhavar","உழவர்"]),
 ("student",["student","college","maanavar","maanavi","மாணவ","படிக்கிற","படிக்கிறேன்"]),
 ("unemployed",["unemployed","jobless","no job","looking for job","velai illa","velai theduren","வேலை இல்லை","வேலை தேட","வேலையில்லா"]),
 ("homemaker",["homemaker","housewife","house wife","veetu","இல்லத்தரசி","குடும்பத் தலைவி"]),
 ("worker",["coolie","kooli","labour","laborer","daily wage","worker","கூலி","தொழிலாளி","thozhilali","construction","driver"]),
 ("self_employed",["shop","kadai","கடை","small business","self employed","self-employed","சிறு தொழில்"]),
 ("salaried",["salaried","employee","private job","govt job","government job","software","company","சம்பளப்"]),
 ("retired",["retired","pension","senior citizen","ஓய்வு","old age","முதியவர்"])]
FLAG_KW = {"disability": ["disab","handicap","divyang","மாற்றுத்திறன்"], "bpl": ["bpl","ration card","poor","ஏழை","yezhai","ezhai"],
 "pregnant": ["pregnan","garbam","கர்ப்ப"], "no_house": ["no house","veedu illa","வீடு இல்லை","homeless","kudisai","குடிசை"],
 "girl_child": ["daughter","girl child","magal","மகள்","பெண் குழந்தை"], "widow": ["widow","vidhavai","விதவை"],
 "rural": ["village","gramam","rural","கிராம","கிராமம்"], "land": ["own land","acre","nilam","நிலம்","ஏக்கர்","cent land"],
 "minority": ["muslim","christian","sikh","buddhist","jain","parsi","minority","சிறுபான்மை"]}
CHILD_PHRASES = ["பெண் குழந்தை","girl child","daughter","magal","மகள்"]

def parse_text(text, hint=None):
    t = (text or "").lower().strip()[:500]
    out = {}
    best = None
    for st in STATES:
        for alias in [st.lower()] + [a.lower() for a in EXTRA_STATE.get(st, [])]:
            if _has(t, alias) and (best is None or len(alias) > best[0]): best = (len(alias), st)
    if best: out["state"] = best[1]
    m = (re.search(r"(\d{1,3})\s*(?:years?|yrs?|yr|vayasu|vayadhu|vayathu|வயது|வயசு|வயதுடைய)", t)
         or re.search(r"(?:\bage\b|vayasu|வயது|\bi am\b|i'm|\bnaan\b|நான்)\s*(?:is|:|-)?\s*(\d{1,3})(?!\d)", t)
         or (re.fullmatch(r"\s*(\d{1,3})\s*", t) if hint == "age" else None))
    if m and 0 < int(m.group(1)) <= 120: out["age"] = int(m.group(1))
    tg = t
    for ph in CHILD_PHRASES: tg = tg.replace(ph, " ")
    if _any(tg, ["transgender","third gender"]): out["gender"] = "other"
    elif _any(tg, ["female","woman","women","lady","girl","ponnu","penn","pen","பெண்","மாணவி","இல்லத்தரசி","housewife","wife","amma"]): out["gender"] = "female"
    elif _any(tg, ["male","man","boy","aan","ஆண்","husband"]): out["gender"] = "male"
    for occ, kws in OCC_KW:
        if _any(t, kws): out["occupation"] = occ; break
    if _any(t, ["obc","mbc","bc","backward","பிற்படுத்தப்பட்ட","பிசி","எம்பிசி"]): out["category"] = "OBC"
    elif _any(t, ["scheduled tribe","tribal","பழங்குடி"]) or _has(t, "st"): out["category"] = "ST"
    elif _any(t, ["scheduled caste","adi dravidar","ஆதி திராவிடர்","dalit","எஸ்சி"]) or _has(t, "sc"): out["category"] = "SC"
    elif _any(t, ["general","oc","fc","forward","பொது"]): out["category"] = "General"
    inc = None
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:lakhs?|lacs?|latcham|laksham|லட்சம்|லட்சங்கள்|இலட்சம்)", t)
    if m: inc = float(m.group(1)) * 100000
    else:
        ctx = hint == "income" or re.search(r"income|salary|earn|sambalam|varumanam|வருமானம்|சம்பளம்|ஊதியம்", t)
        m = re.search(r"(\d[\d,]{2,})", t) if ctx else None
        if m: inc = float(m.group(1).replace(",", ""))
        elif hint == "income" and (m := re.fullmatch(r"\s*(\d+(?:\.\d+)?)\s*", t)) and float(m.group(1)) <= 50:
            inc = float(m.group(1)) * 100000
    if inc is not None:
        if re.search(r"per month|monthly|a month|/month|மாதம்|matham|maasam", t): inc *= 12
        out["income"] = int(inc)
    fl = [f for f, kws in FLAG_KW.items() if _any(t, kws)]
    if fl: out["flags"] = fl
    return sanitize(out)

def ai_enabled(): return bool(os.environ.get("ANTHROPIC_API_KEY"))

def ai_parse(text, hint=None):
    """Optional: let Claude extract profile fields from free text. Never raises."""
    if not ai_enabled(): return None
    system = ("Extract facts about the person from text that may be English, Tamil or Tanglish (Tamil in Latin letters). "
      "Reply with ONLY a JSON object. Optional keys: state (one of: " + ", ".join(STATES) + "), age (integer), "
      "gender (male|female|other), income (annual household income in INR, integer), category (General|OBC|SC|ST; "
      "BC/MBC mean OBC), occupation (one of: " + ", ".join(OCCUPATIONS) + "), flags (list from: " + ", ".join(FLAGS) +
      "). Omit anything not clearly stated. Never guess.")
    try:
        import requests
        r = requests.post("https://api.anthropic.com/v1/messages", timeout=12,
            headers={"x-api-key": os.environ["ANTHROPIC_API_KEY"], "anthropic-version": "2023-06-01", "content-type": "application/json"},
            json={"model": os.environ.get("ANTHROPIC_MODEL", "claude-haiku-5-5"), "max_tokens": 300, "system": system,
                  "messages": [{"role": "user", "content": f"(question being answered: {hint or 'any'})\n{text[:500]}"}]})
        r.raise_for_status()
        txt = "".join(b.get("text", "") for b in r.json().get("content", []))
        m = re.search(r"\{.*\}", txt, re.S)
        return sanitize(json.loads(m.group(0))) if m else None
    except Exception:
        return None
