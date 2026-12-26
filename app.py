import os
from flask import Flask, jsonify, request, send_from_directory
try:
    from dotenv import load_dotenv; load_dotenv()
except ImportError:
    pass
import matcher, guidance

BY_ID = {s['id']: s for s in matcher.SCHEMES}

app = Flask(__name__, static_folder="static", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024

@app.after_request
def secure(resp):
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "no-referrer"
    resp.headers["Content-Security-Policy"] = "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'"
    if request.path.startswith("/api/"): resp.headers["Cache-Control"] = "no-store"
    return resp

@app.get("/")
def index(): return send_from_directory(app.static_folder, "index.html")

@app.get("/api/health")
def health(): return jsonify(ok=True, schemes=len(matcher.SCHEMES), ai=matcher.ai_enabled())

@app.get("/api/meta")
def meta(): return jsonify(states=matcher.STATES, ai=matcher.ai_enabled(), schemes=len(matcher.SCHEMES))

@app.get("/api/scheme/<sid>")
def scheme(sid):
    s = BY_ID.get(sid)
    if not s: return jsonify(error="not found"), 404
    st = request.args.get("state")
    return jsonify(guidance.details(s, st if st in matcher.STATES else None))

@app.post("/api/parse")
def parse():
    d = request.get_json(silent=True) or {}
    text, hint = str(d.get("text", ""))[:500], d.get("hint")
    prof = matcher.parse_text(text, hint if isinstance(hint, str) else None)
    used_ai = False
    ai = matcher.ai_parse(text, hint) if text.strip() else None
    if ai:
        used_ai = True
        for k, v in ai.items():
            if k == "flags": prof["flags"] = list(dict.fromkeys(prof.get("flags", []) + v))
            elif v is not None: prof[k] = v
    return jsonify(profile=prof, ai=used_ai)

@app.post("/api/match")
def do_match():
    d = request.get_json(silent=True)
    if not isinstance(d, dict) or not isinstance(d.get("profile"), dict):
        return jsonify(error="profile object required"), 400
    res = matcher.match(d["profile"])
    return jsonify(results=res, total=len(res), likely=sum(r["status"] == "likely" for r in res))

@app.errorhandler(404)
def nf(e): return jsonify(error="not found"), 404
@app.errorhandler(413)
def big(e): return jsonify(error="request too large"), 413
@app.errorhandler(500)
def err(e): return jsonify(error="server error"), 500

if __name__ == "__main__":
    host, port = os.environ.get("HOST", "127.0.0.1"), int(os.environ.get("PORT", "5000"))
    print(f"SchemeFinder running at http://{host}:{port}  (AI assist: {'on' if matcher.ai_enabled() else 'off'})")
    try:
        from waitress import serve
        serve(app, host=host, port=port)
    except ImportError:
        app.run(host=host, port=port)
