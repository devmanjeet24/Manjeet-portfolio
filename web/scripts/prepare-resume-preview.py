#!/usr/bin/env python3
"""
Render page 1 of public/resume.pdf to public/images/resume-preview.jpg, the picture shown in
the Resume section. Re-run it whenever resume.pdf changes.

Setup:  pip install pypdfium2 pillow
Usage:  python scripts/prepare-resume-preview.py
"""
from pathlib import Path

import pypdfium2 as pdfium

root = Path(__file__).resolve().parent.parent
pdf = pdfium.PdfDocument(str(root / "public" / "resume.pdf"))
image = pdf[0].render(scale=2.4).to_pil().convert("RGB")
out = root / "public" / "images" / "resume-preview.jpg"
image.save(out, quality=88, optimize=True)
print(f"{out} {image.size}")
