import unittest
from extract_hammer_novena import DAYS, extract


def fixture():
    return "".join(
        "<h1>" + name + " DAY</h1><h2>" +
        ("Predestination of the Blessed Virgin Mary" if i == 0 else "Day theme " + str(i + 1)) +
        "</h2><p>Original fixture text " + str(i + 1) + ".</p>"
        for i, name in enumerate(DAYS)
    ) + "<h1>II.</h1><h1>First day</h1><h2>The Birth of Mary</h2>"


class ExtractionTests(unittest.TestCase):
    def test_nine_sections_and_boundary(self):
        rows = extract(fixture())
        self.assertEqual([r["day"] for r in rows], list(range(1, 10)))
        self.assertIn("Original fixture text 9.", rows[-1]["archivalHtml"])
        self.assertNotIn("The Birth of Mary", rows[-1]["archivalHtml"])
        self.assertTrue(all(not row["publicationAuthorized"] for row in rows))

    def test_missing_day(self):
        with self.assertRaises(ValueError):
            extract(fixture().replace("<h1>THIRD DAY</h1>", "<h1>WRONG DAY</h1>"))

    def test_missing_boundary(self):
        with self.assertRaises(ValueError):
            extract(fixture().replace("<h1>II.</h1>", ""))


if __name__ == "__main__":
    unittest.main()
