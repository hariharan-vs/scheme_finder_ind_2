import os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import matcher, guidance
from app import app

class Guidance(unittest.TestCase):
    def test_every_scheme_has_guidance(self):
        for s in matcher.SCHEMES:
            d = guidance.details(s)
            self.assertTrue(d["docs"] and d["steps"] and d["eligibility"], s["id"])
            self.assertTrue(d["source"])
    def test_tn_help(self):
        s = next(x for x in matcher.SCHEMES if x["id"] == "pm-kisan")
        self.assertEqual(guidance.details(s, "Tamil Nadu")["help"][0]["u"], "https://www.tnesevai.tn.gov.in")
        self.assertNotIn("tnesevai", str(guidance.details(s, "Kerala")["help"]))
    def test_rules_text(self):
        s = next(x for x in matcher.SCHEMES if x["id"] == "tn-kmut")
        en = " ".join(r["en"] for r in guidance.details(s)["eligibility"])
        self.assertIn("Tamil Nadu", en); self.assertIn("250,000", en)

class Api(unittest.TestCase):
    def setUp(self): self.c = app.test_client()
    def test_detail(self):
        d = self.c.get("/api/scheme/pm-kisan?state=Tamil%20Nadu").get_json()
        self.assertEqual(d["id"], "pm-kisan"); self.assertIsNone(d["link"]); self.assertEqual(len(d["steps"]), 4)
    def test_detail_404(self): self.assertEqual(self.c.get("/api/scheme/nope").status_code, 404)
    def test_detail_bad_state_ignored(self): self.assertEqual(self.c.get("/api/scheme/apy?state=Mars").status_code, 200)

if __name__ == "__main__": unittest.main()
