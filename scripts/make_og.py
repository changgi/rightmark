#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rightmark 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
OK = (28, 92, 70)
SIGNAL = (161, 63, 38)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


def mark(d, s: float, ox: float = 0, oy: float = 0) -> None:
    """페이지 한 장 + 붉은 인장 + 체크. (ox, oy) 만큼 옮겨 그린다."""
    def X(v):
        return ox + v * s
    def Y(v):
        return oy + v * s
    d.rounded_rectangle([X(14), Y(12), X(42), Y(50)], radius=3 * s, fill=(246, 243, 233))
    for i, w in enumerate((18, 14, 16)):
        d.rectangle([X(19), Y(20 + i * 6), X(19 + w), Y(22 + i * 6)], fill=(196, 205, 220))
    d.ellipse([X(34), Y(36), X(46), Y(48)], fill=SIGNAL)
    d.line([(X(37.5), Y(42)), (X(40), Y(44.5)), (X(43.5), Y(39.5))], fill=(255, 253, 247), width=max(1, int(1.6 * s)))


def icons() -> None:
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Rightmark">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        '<rect x="14" y="12" width="28" height="38" rx="3" fill="#f6f3e9"/>\n'
        '<rect x="19" y="20" width="18" height="2.4" fill="#c4cddc"/>'
        '<rect x="19" y="26" width="14" height="2.4" fill="#c4cddc"/>'
        '<rect x="19" y="32" width="16" height="2.4" fill="#c4cddc"/>\n'
        '<circle cx="40" cy="42" r="6.2" fill="#c45c3a"/>\n'
        '<path d="M37.6 42l1.8 1.8 3.2-3.6" stroke="#fffdf7" stroke-width="1.6" fill="none" stroke-linecap="round"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        mark(d, size / 64)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    mark(d, 64 / 64, 64, 54)
    d.text((136, 58), "Rightmark", font=serif_b(40), fill=INK)
    d.text((138, 104), "게재 권리·출처 대장 점검 · rights and provenance", font=sans(19), fill=MUT)

    d.text((64, 168), "이 기록,", font=serif_b(58), fill=INK)
    d.text((64, 240), "실어도 되는가", font=serif_b(58), fill=INK)
    d.text((64, 330), "권리 불명 · 출처 단절 · 조건 누락 · 근거 없는 관계를 세고,", font=sans(24), fill=INK2)
    d.text((64, 368), "소장처별 게재 허락 문의 목록을 만듭니다.", font=sans(24), fill=INK2)

    d.rounded_rectangle([792, 150, 1136, 470], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((824, 176), "표본 · 한강 강배 발굴 대장", font=sans_b(20), fill=INK)
    d.rounded_rectangle([824, 214, 900, 292], radius=12, fill=(248, 231, 224), outline=(161, 63, 38), width=2)
    d.text((846, 232), "F", font=serif_b(40), fill=SIGNAL)
    d.text((920, 222), "53.2", font=serif_b(56), fill=NAVY)
    d.text((1052, 252), "/ 100", font=mono(22), fill=FAINT)
    rows = [("공개 가능", "6건"), ("문의 필요", "4건"), ("보류", "3건")]
    y = 318
    for k, v in rows:
        d.text((824, y), k, font=sans(20), fill=INK2)
        d.text((1040, y), v, font=sans_b(20), fill=(28, 92, 70) if k == "공개 가능" else SIGNAL)
        d.line([824, y + 34, 1106, y + 34], fill=RULE, width=1)
        y += 48
    d.text((64, 536), "changgi.github.io/rightmark · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
