import { describe, it, expect } from "vitest";
import { analyze, parseTable, parseRelations, normalizeRights, parseDate, gradeOf, toCsv, SIGNALS } from "../assets/rightmark.js";
import { sample } from "../data/samples.js";

const busy = () => analyze(sample("busy", "ko").ledger, { relations: sample("busy", "ko").relations });
const clean = () => analyze(sample("clean", "ko").ledger, { relations: sample("clean", "ko").relations });
const codes = (r) => r.findings.map((f) => f.code);

describe("대장 읽기", () => {
  it("쉼표 머리글", () => {
    const p = parseTable("번호,소장처,권리\nR1,국립중앙도서관,퍼블릭도메인");
    expect(p.ok).toBe(true);
    expect(p.cols.holder).toBe(1);
    expect(p.rows.length).toBe(1);
  });
  it("탭 머리글", () => {
    const p = parseTable("id\tholder\trights\nR1\tNARA\tPD");
    expect(p.ok).toBe(true);
  });
  it("필수 열이 없으면 header 오류", () => {
    const p = parseTable("a,b\n1,2");
    expect(p.ok).toBe(false);
    expect(p.error).toBe("header");
    expect(p.missing).toContain("holder");
  });
  it("빈 입력", () => {
    expect(parseTable("").error).toBe("empty");
  });
  it("따옴표 안 쉼표", () => {
    const p = parseTable('번호,소장처,제목,권리\nR1,"국립중앙도서관, 별관",관보,퍼블릭도메인');
    expect(p.rows[0][1]).toBe("국립중앙도서관, 별관");
  });
  it("관계 목록을 읽는다", () => {
    const r = parseRelations("시작,끝,근거\nR1,R2,조문");
    expect(r.ok).toBe(true);
    expect(r.rows.length).toBe(1);
    expect(r.cols.basis).toBe(2);
  });
  it("관계 목록이 비면 0건", () => {
    expect(parseRelations("").rows.length).toBe(0);
  });
});

describe("권리 표기", () => {
  it("퍼블릭도메인", () => {
    expect(normalizeRights("퍼블릭도메인")).toBe("public");
    expect(normalizeRights("PD")).toBe("public");
    expect(normalizeRights("public domain")).toBe("public");
    expect(normalizeRights("저작권 만료")).toBe("public");
  });
  it("공개 라이선스", () => {
    expect(normalizeRights("공공누리 1유형")).toBe("open");
    expect(normalizeRights("CC BY 4.0")).toBe("open");
  });
  it("협약·허락", () => {
    expect(normalizeRights("협약")).toBe("contract");
    expect(normalizeRights("허락 필요")).toBe("permission");
    expect(normalizeRights("permission needed")).toBe("permission");
  });
  it("불명", () => {
    expect(normalizeRights("")).toBe("unknown");
    expect(normalizeRights("불명")).toBe("unknown");
    expect(normalizeRights("미확인")).toBe("unknown");
    expect(normalizeRights("알수없음")).toBe("unknown");
  });
});

describe("날짜", () => {
  it("연-월-일", () => {
    expect(parseDate("2026-08-18").getDate()).toBe(18);
  });
  it("점 구분", () => {
    expect(parseDate("2026.8.18").getMonth()).toBe(7);
  });
  it("연도만", () => {
    expect(parseDate("1959").getFullYear()).toBe(1959);
  });
  it("불가능한 날짜는 null", () => {
    expect(parseDate("2026-02-31")).toBe(null);
    expect(parseDate("언제")).toBe(null);
    expect(parseDate("")).toBe(null);
  });
});

describe("점수와 등급", () => {
  it("신호 8개, 합 100", () => {
    expect(SIGNALS.length).toBe(8);
    expect(SIGNALS.reduce((a, s) => a + s.max, 0)).toBe(100);
  });
  it("등급 경계", () => {
    expect(gradeOf(97)).toBe("A+");
    expect(gradeOf(90)).toBe("A");
    expect(gradeOf(80)).toBe("B");
    expect(gradeOf(70)).toBe("C");
    expect(gradeOf(60)).toBe("D");
    expect(gradeOf(59.9)).toBe("F");
  });
});

describe("정리된 대장", () => {
  const r = clean();
  it("100.0 A+", () => {
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
  });
  it("발견 0건", () => {
    expect(r.findings.length).toBe(0);
  });
  it("판정 — 공개 5 · 조건부 1", () => {
    expect(r.counts.clear).toBe(5);
    expect(r.counts.conditional).toBe(1);
    expect(r.counts.inquire).toBe(0);
    expect(r.counts.hold).toBe(0);
  });
  it("관계 3건 모두 근거 있음", () => {
    expect(r.stats.relations).toBe(3);
    expect(r.stats.dangling).toBe(0);
    expect(r.stats.noBasis).toBe(0);
  });
  it("영문 표본도 같다", () => {
    const s = sample("clean", "en");
    expect(analyze(s.ledger, { relations: s.relations }).score).toBe(100);
  });
});

describe("물어볼 것이 많은 대장", () => {
  const r = busy();
  it("53.2 F", () => {
    expect(r.score).toBe(53.2);
    expect(r.grade).toBe("F");
  });
  it("여덟 종류의 자리를 찾는다", () => {
    const c = new Set(codes(r));
    for (const code of ["rights", "identifier", "provenance", "condition", "acquired", "confidence", "duplicate", "relation"]) {
      expect(c.has(code)).toBe(true);
    }
  });
  it("판정 분포 — 공개 6 · 조건부 1 · 문의 4 · 보류 3", () => {
    expect(r.counts).toEqual({ clear: 6, conditional: 1, inquire: 4, hold: 3 });
  });
  it("권리 불명 2건은 보류", () => {
    const hold = r.sources.filter((s) => s.verdict === "hold");
    expect(hold.length).toBe(3);
    expect(hold.filter((s) => s.rights === "unknown").length).toBe(2);
  });
  it("신뢰도 '부분'은 보류", () => {
    const p = r.sources.find((s) => s.confidence === "partial");
    expect(p.verdict).toBe("hold");
  });
  it("협약·허락 필요는 문의", () => {
    const inq = r.sources.filter((s) => s.verdict === "inquire");
    expect(inq.every((s) => s.rights === "contract" || s.rights === "permission")).toBe(true);
  });
  it("공개 라이선스는 조건부", () => {
    const c = r.sources.filter((s) => s.verdict === "conditional");
    expect(c.length).toBe(1);
    expect(c[0].rights).toBe("open");
  });
  it("중복 식별자 IT857126", () => {
    const f = r.findings.find((x) => x.code === "duplicate");
    expect(f.data.identifiers).toContain("IT857126");
  });
  it("끊긴 관계 R099", () => {
    expect(r.stats.dangling).toBe(1);
    const f = r.findings.find((x) => x.code === "relation");
    expect(f.data.dangling.join(" ")).toContain("R099");
  });
  it("근거 없는 관계 1건", () => {
    expect(r.stats.noBasis).toBe(1);
  });
  it("소장처별 문의 목록", () => {
    expect(r.holders.length).toBeGreaterThan(0);
    const total = r.holders.reduce((a, h) => a + h.items.length, 0);
    expect(total).toBe(r.counts.inquire + r.counts.hold);
  });
  it("취득일 미래 1건", () => {
    const f = r.findings.find((x) => x.code === "acquired");
    expect(f.count).toBe(1);
    expect(f.data.ids).toContain("R012");
  });
  it("영문 표본과 같은 점수", () => {
    const s = sample("busy", "en");
    const en = analyze(s.ledger, { relations: s.relations });
    expect(en.score).toBe(r.score);
    expect(en.findings.length).toBe(r.findings.length);
  });
});

describe("경계", () => {
  it("3건 미만이면 40 이하", () => {
    const t = "번호,소장처,권리\nR1,기관,불명";
    expect(analyze(t).score).toBeLessThanOrEqual(40);
  });
  it("관계 목록이 없어도 점검한다", () => {
    const s = sample("clean", "ko");
    const r = analyze(s.ledger);
    expect(r.ok).toBe(true);
    expect(r.stats.relations).toBe(0);
  });
  it("같은 제목 다른 식별자는 중복으로 남긴다", () => {
    const t = "번호,소장처,식별자,제목,권리\nR1,기관,A-1,관보,퍼블릭도메인\nR2,기관,A-2,관보,퍼블릭도메인\nR3,기관,A-3,다른 문서,퍼블릭도메인";
    const r = analyze(t);
    expect(r.findings.find((f) => f.code === "duplicate")).toBeTruthy();
  });
});

describe("CSV 내보내기", () => {
  it("자료 수만큼 줄이 나온다", () => {
    const r = busy();
    const csv = toCsv(r, "ko");
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv.trim().split("\r\n").length).toBe(r.sources.length + 1);
    expect(csv).toContain("문의");
  });
  it("영문 판정 머리글", () => {
    expect(toCsv(busy(), "en")).toContain("verdict");
  });
});
