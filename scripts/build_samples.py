#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 대장·관계 목록(결함·정합)을 만들고 data/samples.js 로 묶는다.

실행: python3 scripts/build_samples.py
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

KO_HEAD = "번호,소장처,식별자,제목,취득일,취득경로,권리,인용조건,신뢰도"
EN_HEAD = "id,holder,identifier,title,acquired,route,rights,condition,confidence"

KO_REL_HEAD = "시작,끝,근거"
EN_REL_HEAD = "from,to,basis"


def busy(lang: str) -> tuple[str, str]:
    L = lang == "ko"
    holder = {
        "nara": "미국 국립문서보관소(NARA)",
        "nl": "국립중앙도서관",
        "gk": "규장각한국학연구원",
        "narakr": "국가기록원",
        "seoul": "서울기록원",
        "tna": "영국 국립문서보관소(TNA)",
        "sea": "국립해양박물관",
        "priv": "개인 소장",
        "news": "경향신문사",
        "kbs": "KBS",
        "sillok": "국사편찬위원회",
        "sjw": "서울대학교 규장각",
        "bibyeon": "국립중앙도서관",
        "busan": "부산박물관",
    }
    if not L:
        holder = {
            "nara": "US National Archives (NARA)",
            "nl": "National Library of Korea",
            "gk": "Kyujanggak Institute",
            "narakr": "National Archives of Korea",
            "seoul": "Seoul Metropolitan Archives",
            "tna": "The National Archives (UK)",
            "sea": "National Maritime Museum",
            "priv": "Private collection",
            "news": "Kyunghyang Shinmun",
            "kbs": "KBS",
            "sillok": "National Institute of Korean History",
            "sjw": "Seoul National University Kyujanggak",
            "bibyeon": "National Library of Korea",
            "busan": "Busan Museum",
        }
    rows = [
        # id, holder key, identifier, title, acquired, route, rights, condition, confidence
        ("R001", "nara", "111-ADC-8331", "한강 도하 작전 기록영상" if L else "Han River crossing film", "2026-08-18", "공개 MP4 직접 내려받기" if L else "public MP4 download", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R002", "nl", "관보 1909-04-12" if L else "Gazette 1909-04-12", "대한제국 관보" if L else "Korean Empire gazette", "2026-08-18", "원문 DB" if L else "full-text DB", "퍼블릭도메인" if L else "public domain", "", "확정" if L else "confirmed"),
        ("R003", "gk", "GK12163", "각선도본" if L else "Ship register drawings", "2026-08-19", "원문 이미지 신청" if L else "image request", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R004", "narakr", "IT857126", "1959년 선박 고시" if L else "1959 vessel notice", "2026-08-18", "국가기록원 검색" if L else "archive search", "공공누리 1유형" if L else "KOGL type 1", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R005", "seoul", "IT857126", "서울시 선박 취체 규칙" if L else "Seoul vessel rules", "2026-08-18", "서울기록원 검색" if L else "Seoul archive search", "협약" if L else "agreement", "", "확정" if L else "confirmed"),
        ("R006", "tna", "ADM 1/1", "해군 본부 문서철" if L else "Admiralty file", "2026-08-20", "Discovery 검색" if L else "Discovery search", "허락 필요" if L else "permission needed", "게재 허락 후 사용" if L else "after written permission", "확정" if L else "confirmed"),
        ("R007", "sea", "유물 03125" if L else "artifact 03125", "조선 강선 모형" if L else "Joseon river boat model", "2026-08-21", "소장품 검색" if L else "collection search", "불명" if L else "unknown", "", "확정" if L else "confirmed"),
        ("R008", "priv", "", "강배 사진(개인 소장)" if L else "River boat photograph", "2026-08-22", "소장자 직접 촬영" if L else "photographed by owner", "허락 필요" if L else "permission needed", "게재 허락" if L else "permission for publication", "부분" if L else "partial"),
        ("R009", "news", "경향 1950-09-22" if L else "KH 1950-09-22", "한강 나룻배 기사" if L else "Ferry article", "2026-08-23", "마이크로필름" if L else "microfilm", "불명" if L else "unknown", "", "확정" if L else "confirmed"),
        ("R010", "kbs", "KBS-1201", "한강 다큐멘터리 3회" if L else "Han River documentary ep.3", "2026-08-24", "", "허락 필요" if L else "permission needed", "방송사 협의" if L else "broadcaster agreement", "확정" if L else "confirmed"),
        ("R011", "sillok", "태종실록 3권" if L else "Taejong sillok vol.3", "조선왕조실록" if L else "Annals of the Joseon Dynasty", "2026-08-17", "국사편찬위원회 DB" if L else "NIKH DB", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R012", "sjw", "승정원일기 1750-03" if L else "Seungjeongwon 1750-03", "승정원일기" if L else "Daily records of the royal secretariat", "2026-12-31", "원문 DB" if L else "full-text DB", "퍼블릭도메인" if L else "public domain", "", "확정" if L else "confirmed"),
        ("R013", "bibyeon", "", "비변사등록" if L else "Bibyeonsa register", "2026-08-17", "원문 DB" if L else "full-text DB", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R014", "busan", "부산 00214" if L else "Busan 00214", "조선船舶 관련 유물" if L else "Joseon boat relics", "2026-08-25", "소장품 검색" if L else "collection search", "협약" if L else "agreement", "협약기관 출처 표기 필수" if L else "credit as agreed", "확정" if L else "confirmed"),
    ]
    lines = [KO_HEAD if L else EN_HEAD]
    for r in rows:
        lines.append(",".join([r[0], holder[r[1]], r[2], r[3], r[4], r[5], r[6], r[7], r[8]]))
    rel_rows = [
        ("R001", "R003", "강배와 도하 작전의 대비" if L else "boats compared"),
        ("R004", "R005", "취체 규칙 개정 계보" if L else "successive rules"),
        ("R005", "R014", "선박 등록제 계보" if L else "registration lineage"),
        ("R011", "R012", "동일 사건 기사" if L else "same event"),
        ("R011", "R013", "동일 사건 등록" if L else "same event"),
        ("R099", "R003", "근거 미확인" if L else "unverified link"),
        ("R006", "R001", ""),
        ("R012", "R013", "등록 상호 참조" if L else "cross reference"),
    ]
    rl = [KO_REL_HEAD if L else EN_REL_HEAD] + [",".join(x) for x in rel_rows]
    return "\n".join(lines) + "\n", "\n".join(rl) + "\n"


def clean(lang: str) -> tuple[str, str]:
    L = lang == "ko"
    rows = [
        ("R001", "미국 국립문서보관소(NARA)" if L else "US National Archives (NARA)", "111-ADC-8331", "한강 도하 작전 기록영상" if L else "Han River crossing film", "2026-08-18", "공개 MP4 직접 내려받기" if L else "public MP4 download", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R002", "국립중앙도서관" if L else "National Library of Korea", "관보 1909-04-12" if L else "Gazette 1909-04-12", "대한제국 관보" if L else "Korean Empire gazette", "2026-08-18", "원문 DB" if L else "full-text DB", "퍼블릭도메인" if L else "public domain", "", "확정" if L else "confirmed"),
        ("R003", "규장각한국학연구원" if L else "Kyujanggak Institute", "GK12163", "각선도본" if L else "Ship register drawings", "2026-08-19", "원문 이미지 신청" if L else "image request", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R004", "국가기록원" if L else "National Archives of Korea", "IT857126", "1959년 선박 고시" if L else "1959 vessel notice", "2026-08-18", "국가기록원 검색" if L else "archive search", "공공누리 1유형" if L else "KOGL type 1", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R005", "국사편찬위원회" if L else "National Institute of Korean History", "태종실록 3권" if L else "Taejong sillok vol.3", "조선왕조실록" if L else "Annals of the Joseon Dynasty", "2026-08-17", "국사편찬위원회 DB" if L else "NIKH DB", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
        ("R006", "서울대학교 규장각" if L else "SNU Kyujanggak", "승정원일기 1750-03" if L else "Seungjeongwon 1750-03", "승정원일기" if L else "Daily records of the royal secretariat", "2026-08-17", "원문 DB" if L else "full-text DB", "퍼블릭도메인" if L else "public domain", "출처 표기" if L else "credit line", "확정" if L else "confirmed"),
    ]
    rel_rows = [
        ("R001", "R003", "강배와 도하 작전의 대비" if L else "boats compared"),
        ("R004", "R005", "조선 법전과 근대 고시의 연결" if L else "code to notice"),
        ("R005", "R006", "동일 사건 기사" if L else "same event"),
    ]
    lines = [KO_HEAD if L else EN_HEAD] + [",".join(r) for r in rows]
    rl = [KO_REL_HEAD if L else EN_REL_HEAD] + [",".join(x) for x in rel_rows]
    return "\n".join(lines) + "\n", "\n".join(rl) + "\n"


def main() -> None:
    DATA.mkdir(exist_ok=True)
    pairs = {}
    for lang in ("ko", "en"):
        pairs[lang] = {"busy": busy(lang), "clean": clean(lang)}
        (DATA / f"sample-ledger-busy-{lang}.csv").write_text(pairs[lang]["busy"][0], encoding="utf-8")
        (DATA / f"sample-relations-busy-{lang}.csv").write_text(pairs[lang]["busy"][1], encoding="utf-8")
        (DATA / f"sample-ledger-clean-{lang}.csv").write_text(pairs[lang]["clean"][0], encoding="utf-8")
        (DATA / f"sample-relations-clean-{lang}.csv").write_text(pairs[lang]["clean"][1], encoding="utf-8")

    js = ["/* 표본 대장·관계 목록 — data/sample-*-{ko,en}.csv 와 같은 내용. 브라우저가 파일을 읽지 않도록 묶었다. */", ""]
    for lang in ("ko", "en"):
        for kind in ("busy", "clean"):
            ledger, relations = pairs[lang][kind]
            js.append(f"export const LEDGER_{kind.upper()}_{lang.upper()} = {json.dumps(ledger, ensure_ascii=False)};")
            js.append(f"export const RELATIONS_{kind.upper()}_{lang.upper()} = {json.dumps(relations, ensure_ascii=False)};")
    js += [
        "",
        "export function sample(kind, lang) {",
        "  const L = lang === 'en' ? 'EN' : 'KO';",
        "  const K = kind === 'clean' ? 'CLEAN' : 'BUSY';",
        "  const all = {",
        "    LEDGER_BUSY_KO, LEDGER_CLEAN_KO, LEDGER_BUSY_EN, LEDGER_CLEAN_EN,",
        "    RELATIONS_BUSY_KO, RELATIONS_CLEAN_KO, RELATIONS_BUSY_EN, RELATIONS_CLEAN_EN,",
        "  };",
        "  return { ledger: all[`LEDGER_${K}_${L}`], relations: all[`RELATIONS_${K}_${L}`] };",
        "}",
        "",
    ]
    (DATA / "samples.js").write_text("\n".join(js) + "\n", encoding="utf-8")
    print("samples written:", {k: {kk: len(vv[0].splitlines()) for kk, vv in v.items()} for k, v in pairs.items()})


if __name__ == "__main__":
    main()
