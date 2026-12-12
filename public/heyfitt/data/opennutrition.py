"""Reproduce HeyFitt's offline food table with python3 opennutrition.py [cached ZIP].

Source: OpenNutrition 2025.1, https://www.opennutrition.app
(c) Open Food Facts contributors, https://world.openfoodfacts.org
The derived database remains under ODbL 1.0 and OpenNutrition's modified
DbCL. The original license files accompany this script and the data.
"""
import hashlib
import io
import json
import re
import sys
import urllib.request
import zipfile
from decimal import Decimal
from pathlib import Path

COMMIT = "3477c52404dae50c0c734163d3c6a6aba97fe3d1"
URL = (f"https://raw.githubusercontent.com/deadletterq/mcp-opennutrition/{COMMIT}"
       "/data/opennutrition-dataset-2025.1.zip")
SHA256 = "30420802bbf0e29852c282e37a58c7e18ebc1b57e109706925ef969f0498ff47"


def convert(archive):
    seen = set()
    rows = []
    # Source order puts common ingredients first. Preserve that order within each group.
    kinds = ("everyday", "prepared", "restaurant", "grocery")
    with archive.open("opennutrition_foods.tsv") as source:
        header = next(source).decode().strip().split("\t")
        for line in source:
            fields = line.decode().rstrip("\r\n").split("\t")
            assert len(fields) == len(header)
            row = dict(zip(header, fields))
            key = row["id"]
            if not re.fullmatch("fd_[A-Za-z0-9_-]{12}", key) or key in seen:
                raise ValueError(key)
            seen.add(key)
            nutrients = json.loads(row["nutrition_100g"], parse_float=Decimal)
            kcal, protein = nutrients["calories"], nutrients["protein"]
            if not (0 <= kcal <= 1000 and 0 <= protein <= 100):
                continue
            name = " ".join(row["name"].split())
            if not name or not name.isprintable():
                continue
            # Keep the brand visible on long items and respect the journal's 120-character limit.
            if len(name) > 120:
                name = name[:78] + "…" + name[-41:]
            terms = " ".join(re.findall(r"[^\W_]+", name.lower()))
            if row["ean_13"].isdigit():
                terms += " " + row["ean_13"]
            values = [kcal * 10000, protein * 10000]
            if any(int(v) != v for v in values):
                raise ValueError(key)
            entry = f"{key}\t{int(values[0])}\t{int(values[1])}\t{name}\t {terms}\n"
            rows.append((kinds.index(row["type"]), entry))
    assert len(seen) == 326759
    rows.sort(key=lambda item: item[0])
    print(f"{len(rows)} of {len(seen)} food records")
    return rows


def rebuild(blob):
    if hashlib.sha256(blob).hexdigest() != SHA256:
        raise ValueError("The archive differs from the version pinned by HeyFitt.")
    target = Path(__file__).resolve().parent
    with zipfile.ZipFile(io.BytesIO(blob)) as archive:
        rows = convert(archive)
        for filename in ("LICENSE-ODbL.txt", "LICENSE-DbCL.txt"):
            (target / filename).write_bytes(archive.read(filename))
    with (target / "opennutrition.tsv").open("w", encoding="utf-8", newline="\n") as out:
        out.writelines(line for _, line in rows)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        rebuild(Path(sys.argv[1]).read_bytes())
    else:
        with urllib.request.urlopen(URL, timeout=120) as response:
            rebuild(response.read())
