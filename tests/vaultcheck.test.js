import { describe, it, expect } from "vitest";
import fsNode from "node:fs";
import path from "node:path";
import { analyze, splitNotes, gradeOf, SIGNALS, VERSION, RULE_DATE } from "../assets/vaultcheck.js";

const read = (p) => fsNode.readFileSync(path.join(process.cwd(), p), "utf8");
const heavyKo = read("data/sample-heavy-ko.md");
const cleanKo = read("data/sample-clean-ko.md");
const heavyEn = read("data/sample-heavy-en.md");
const cleanEn = read("data/sample-clean-en.md");

describe("metadata", () => {
  it("exports a version and a rule date", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
  });
  it("has eight signals adding to 100", () => {
    expect(SIGNALS).toHaveLength(8);
    expect(SIGNALS.reduce((s, x) => s + x.max, 0)).toBe(100);
  });
  it("grades by band", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(90)).toBe("A+");
    expect(gradeOf(89.9)).toBe("A");
    expect(gradeOf(45)).toBe("D");
    expect(gradeOf(0)).toBe("F");
  });
});

describe("splitNotes", () => {
  it("splits on === name.md === lines", () => {
    const notes = splitNotes("=== a.md ===\n# A\n\nsee [[b]]\n\n=== b.md ===\n# B\n");
    expect(notes).toHaveLength(2);
    expect(notes[0].path).toBe("a.md");
    expect(notes[1].path).toBe("b.md");
  });
  it("accepts an array of files", () => {
    const notes = splitNotes([{ path: "x.md", text: "# X" }, { name: "y.md", body: "# Y" }]);
    expect(notes.map((n) => n.path)).toEqual(["x.md", "y.md"]);
  });
  it("treats a single block as one note", () => {
    expect(splitNotes("# alone\n\nbody")).toHaveLength(1);
  });
  it("returns nothing for blank input", () => {
    expect(splitNotes("  \n ")).toHaveLength(0);
  });
});

describe("heavy sample (KO)", () => {
  const r = analyze(heavyKo);
  it("scores 53.5 D", () => {
    expect(r.score).toBe(53.5);
    expect(r.grade).toBe("D");
    expect(r.band).toBe("poor");
  });
  it("counts 21 notes and the link totals", () => {
    expect(r.stats.notes).toBe(21);
    expect(r.stats.links).toBe(29);
    expect(r.stats.resolved).toBe(24);
    expect(r.stats.broken).toBe(5);
  });
  it("counts orphans, dead ends and lonely notes", () => {
    expect(r.stats.orphans).toBe(6);
    expect(r.stats.deadEnds).toBe(2);
    expect(r.stats.noInbound).toBe(7);
  });
  it("reports 25 findings across nine codes", () => {
    expect(r.findings).toHaveLength(25);
    const codes = new Set(r.findings.map((f) => f.code));
    expect(codes).toContain("broken_link");
    expect(codes).toContain("orphan");
    expect(codes).toContain("duplicate_title");
    expect(codes).toContain("empty_note");
  });
  it("lists the five broken targets", () => {
    expect(new Set(r.broken.map((b) => b.target))).toEqual(
      new Set(["06-인터뷰 설계", "09-사진 아카이브", "06-설문지", "10-도판 목록", "부록 A"])
    );
  });
  it("keeps every signal between zero and its maximum", () => {
    for (const s of SIGNALS) {
      expect(r.signals[s.key].score).toBeGreaterThanOrEqual(0);
      expect(r.signals[s.key].score).toBeLessThanOrEqual(s.max);
    }
  });
});

describe("clean sample (KO)", () => {
  const r = analyze(cleanKo);
  it("scores 100 A+ with no findings", () => {
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.band).toBe("ready");
    expect(r.findings).toHaveLength(0);
  });
  it("every note is reachable and linked", () => {
    expect(r.stats.orphans).toBe(0);
    expect(r.stats.noInbound).toBe(0);
    expect(r.stats.broken).toBe(0);
    expect(r.signals.reach.reached).toBe(r.stats.notes);
  });
});

describe("English samples mirror the Korean ones", () => {
  it("heavy EN equals heavy KO", () => {
    const en = analyze(heavyEn);
    const ko = analyze(heavyKo);
    expect(en.score).toBe(ko.score);
    expect(en.findings.length).toBe(ko.findings.length);
    const { chars: _a, tags: _t1, ...enCounts } = en.stats;
    const { chars: _b, tags: _t2, ...koCounts } = ko.stats;
    expect(enCounts).toEqual(koCounts);
  });
  it("clean EN equals clean KO", () => {
    const en = analyze(cleanEn);
    expect(en.score).toBe(100);
    expect(en.findings).toHaveLength(0);
  });
});

describe("resolution rules", () => {
  const vault = [
    { path: "00-home.md", text: "# Home\n\n[[topic|보기 좋은 이름]]\n" },
    { path: "topic.md", text: "# 주제\n\n[[00-home]]\n[[missing note]]\n" },
  ];
  it("resolves links by file name and counts the missing one", () => {
    const r = analyze(vault);
    expect(r.stats.broken).toBe(1);
    expect(r.edges).toHaveLength(2);
  });
  it("counts a link to a missing note as broken", () => {
    const r = analyze([{ path: "a.md", text: "# A\n\n[[nowhere]]\n" }]);
    expect(r.stats.broken).toBe(1);
    expect(r.findings.some((f) => f.code === "broken_link")).toBe(true);
  });
  it("resolves a link by heading when the file name differs", () => {
    const r = analyze([
      { path: "a.md", text: "# A\n\n[[용어 정리]]\n" },
      { path: "b.md", text: "# 용어 정리\n\n본문\n" },
    ]);
    expect(r.stats.broken).toBe(0);
  });
  it("ignores external and image links", () => {
    const r = analyze([{ path: "a.md", text: "# A\n\n[x](https://example.com) ![i](img/a.png)\n[[b]]\n" }, { path: "b.md", text: "# B\n" }]);
    expect(r.stats.links).toBe(1);
  });
  it("detects two notes with the same title", () => {
    const r = analyze([
      { path: "a.md", text: "# 같은 제목\n\n[[b]]\n" },
      { path: "b.md", text: "# 같은 제목\n\n[[a]]\n" },
    ]);
    expect(r.signals.names.count).toBe(1);
  });
  it("reads frontmatter tags and body tags once", () => {
    const r = analyze([{ path: "a.md", text: "---\ntags: 연구, 기록\n---\n# A\n\n#연구 본문\n" }]);
    expect(r.records[0].tags.sort()).toEqual(["기록", "연구"]);
  });
});

describe("small vaults", () => {
  it("caps a single note at 40", () => {
    const r = analyze("# 하나뿐인 노트\n\n아무 링크도 없다.");
    expect(r.stats.notes).toBe(1);
    expect(r.score).toBeLessThanOrEqual(40);
    expect(r.findings.some((f) => f.code === "single_note")).toBe(true);
  });
  it("flags a vault with no links at all", () => {
    const r = analyze("=== a.md ===\n# A\n\n본문\n\n=== b.md ===\n# B\n\n본문\n");
    expect(r.findings.some((f) => f.code === "no_links")).toBe(true);
  });
  it("handles empty input without throwing", () => {
    const r = analyze("");
    expect(r.stats.notes).toBe(0);
    expect(r.score).toBe(0);
    expect(r.grade).toBe("F");
  });
});
