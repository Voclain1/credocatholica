"""Extract an archival review packet, never publication-ready text.
Input: locally downloaded original HTML of Gutenberg eBook 33671.
No network access, database writes or automatic rewriting.
"""
import argparse
import hashlib
import json
import re
from html.parser import HTMLParser
from pathlib import Path

SOURCE = "https://www.gutenberg.org/cache/epub/33671/pg33671-images.html"
DAYS = ("FIRST", "SECOND", "THIRD", "FOURTH", "FIFTH", "SIXTH", "SEVENTH", "EIGHTH", "NINTH")


class Headings(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.offsets = [0]
        for m in re.finditer("\n", html):
            self.offsets.append(m.end())
        self.headings = []
        self.current = None
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        if re.fullmatch(r"h[1-6]", tag):
            if self.current is not None:
                raise ValueError("Nested headings: manual inspection required")
            line, col = self.getpos()
            self.current = [tag, self.offsets[line - 1] + col, []]

    def handle_data(self, data):
        if self.current:
            self.current[2].append(data)

    def handle_endtag(self, tag):
        if self.current and tag == self.current[0]:
            tag, offset, fragments = self.current
            title = " ".join("".join(fragments).split())
            self.headings.append((tag, offset, title))
            self.current = None


def extract(html):
    headings = Headings(html).headings
    starts = [
        i for i, (_, _, title) in enumerate(headings)
        if title.upper() == "FIRST DAY"
        and i + 1 < len(headings)
        and "PREDESTINATION OF THE BLESSED VIRGIN MARY" in headings[i + 1][2].upper()
    ]
    if len(starts) != 1:
        raise ValueError("Expected one Immaculate Conception first-day section")
    start = starts[0]
    indices = []
    for ordinal in DAYS:
        wanted = ordinal + " DAY"
        i = start if not indices else indices[-1] + 1
        while i < len(headings) and headings[i][2].upper() != wanted:
            if re.fullmatch(r"(?:FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH) DAY", headings[i][2].upper()):
                raise ValueError("Unexpected day order")
            i += 1
        if i + 1 >= len(headings):
            raise ValueError("Missing day: " + wanted)
        indices.append(i)
    end = None
    for i in range(indices[-1] + 2, len(headings)):
        title = headings[i][2].upper()
        if title == "II." or title.startswith("II. NOVENA") or title == "NOVENA IN HONOR OF THE NATIVITY OF THE BLESSED VIRGIN MARY":
            end = headings[i][1]
            break
        if title == "FIRST DAY":
            raise ValueError("Next chapter boundary not identified")
    if end is None:
        raise ValueError("Missing chapter boundary")
    limits = [headings[i][1] for i in indices] + [end]
    return [
        {
            "day": index + 1,
            "heading": headings[i + 1][2],
            "archivalHtml": html[limits[index]:limits[index + 1]],
            "publicationAuthorized": False,
        }
        for index, i in enumerate(indices)
    ]


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--input", required=True)
    p.add_argument("--expected-sha256", required=True, help="Independently recorded source file checksum")
    p.add_argument("--output", required=True, help="New private JSON review file")
    args = p.parse_args()
    raw = Path(args.input).read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != args.expected_sha256.lower():
        raise ValueError("Source checksum mismatch")
    days = extract(raw.decode("utf-8"))
    packet = {
        "source": SOURCE,
        "edition": "Bonaventure Hammer OFM, Benziger Brothers, 1909",
        "sourceSha256": digest,
        "scope": "Archival day sections only, not a complete publishable novena",
        "rightsReview": "PENDING",
        "doctrinalReview": "PENDING",
        "publicationAuthorized": False,
        "outstanding": [
            "Resolve preparatory prayer, Church prayer, Litany and concluding invocations across source links.",
            "Review historical indulgence durations and feast obligations separately.",
            "Compare digital text to original printed witness and validate drop-cap rendering.",
            "Do not render archival HTML on a public website; sanitize and review before display."
        ],
        "days": days,
    }
    with Path(args.output).open("x", encoding="utf-8") as f:
        json.dump(packet, f, ensure_ascii=False, indent=2)
    print("Prepared nine archival sections; no content published.")


if __name__ == "__main__":
    main()
