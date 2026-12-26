import os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import matcher
from app import app

def ids(res, status=None): return {r["id"] for r in res if status is None or r["status"] == status}

class Matching(unittest.TestCase):
    def test_data_valid(self): self.assertGreaterEqual(len(matcher.SCHEMES), 50)
    def test_tn_woman(self):
        r = matcher.match({"state":"Tamil Nadu","age":30,"gender":"female","income":200000,"flags":[],"flags_done":True})
        self.assertIn("tn-kmut", ids(r, "likely")); self.assertNotIn("ka-gruha", ids(r))
    def test_income_excludes(self):
        r = matcher.match({"state":"Tamil Nadu","age":30,"gender":"female","income":900000,"flags":[],"flags_done":True})
        self.assertNotIn("tn-kmut", ids(r))
    def test_farmer(self):
        r = matcher.match({"occupation":"farmer","age":45,"flags":["land"],"flags_done":True,"state":"Kerala"})
        self.assertIn("pm-kisan", ids(r, "likely")); self.assertNotIn("pm-kmy", ids(r))
        r = matcher.match({"occupation":"farmer","flags":[],"flags_done":True})
        self.assertNotIn("pm-kisan", ids(r))
    def test_unknown_is_maybe(self):
        r = matcher.match({"occupation":"farmer"})
        self.assertIn("pm-kisan", ids(r, "maybe"))
    def test_gc(self):
        base = {"occupation":"entrepreneur","age":30,"flags":[],"flags_done":True}
        self.assertIn("standup", ids(matcher.match({**base,"gender":"female","category":"General"}), "likely"))
        self.assertNotIn("standup", ids(matcher.match({**base,"gender":"male","category":"General"})))
    def test_garbage(self):
        self.assertIsInstance(matcher.match({"age":"abc","state":"Mars","flags":"x"}), list)

class Parser(unittest.TestCase):
    def test_tanglish(self):
        p = matcher.parse_text("naan oru vivasayi, 45 vayasu, Tamil Nadu, 2 acre nilam irukku")
        self.assertEqual((p["occupation"], p["age"], p["state"]), ("farmer", 45, "Tamil Nadu")); self.assertIn("land", p["flags"])
    def test_tamil(self):
        p = matcher.parse_text("நான் ஒரு மாணவி, 19 வயது, மதுரை")
        self.assertEqual((p["occupation"], p["gender"], p["age"], p["state"]), ("student","female",19,"Tamil Nadu"))
    def test_income(self):
        self.assertEqual(matcher.parse_text("family income 2.5 lakh")["income"], 250000)
        self.assertEqual(matcher.parse_text("sambalam 15000 per month")["income"], 180000)
        self.assertEqual(matcher.parse_text("3", "income")["income"], 300000)
    def test_female_not_male(self): self.assertEqual(matcher.parse_text("i am female")["gender"], "female")
    def test_category(self): self.assertEqual(matcher.parse_text("I belong to MBC")["category"], "OBC")

class Api(unittest.TestCase):
    def setUp(self): self.c = app.test_client()
    def test_health(self): self.assertTrue(self.c.get("/api/health").get_json()["ok"])
    def test_index(self): self.assertEqual(self.c.get("/").status_code, 200)
    def test_parse_match(self):
        p = self.c.post("/api/parse", json={"text":"I am 22 student from Chennai"}).get_json()["profile"]
        self.assertEqual(p["state"], "Tamil Nadu")
        r = self.c.post("/api/match", json={"profile": p}).get_json()
        self.assertGreater(r["total"], 0)
    def test_bad(self): self.assertEqual(self.c.post("/api/match", json={}).status_code, 400)

if __name__ == "__main__": unittest.main()
