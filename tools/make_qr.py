"""Make print-ready SVG QR codes for every species.

Usage (needs Python and:  pip install segno pyyaml):
    python tools/make_qr.py https://your-brand.github.io

Writes one SVG per species into qr-svg/, e.g. qr-svg/B001-indian-pitta.svg.
Each code points to the permanent short link  <site>/q/<CODE>/
"""
import pathlib, sys, re
import segno, yaml

site = (sys.argv[1] if len(sys.argv) > 1 else "https://your-brand.github.io").rstrip("/")
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "qr-svg"
out.mkdir(exist_ok=True)
count = 0
for md in sorted((root / "content" / "species").glob("*/index.md")):
    front = md.read_text(encoding="utf-8").split("---")[1]
    data = yaml.safe_load(front) or {}
    code = str(data.get("code") or "").strip()
    if not re.fullmatch(r"[A-Z][0-9]{3}", code):
        print(f"skipped {md.parent.name}: no valid code")
        continue
    url = f"{site}/q/{code}/"
    qr = segno.make(url, error="q", micro=False)
    target = out / f"{code}-{md.parent.name}.svg"
    qr.save(target, scale=10, border=4, dark="#000000", light="#ffffff")
    print(f"{code}  {url}  ->  {target.name}")
    count += 1
print(f"{count} QR code(s) written to {out}")
