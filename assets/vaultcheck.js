/*!
 * vaultcheck.js — 지식 창고(노트 묶음)의 연결 구조를 센다. 의존 0, 네트워크 0.
 *
 * 원본 자산: Claude 백업 2026-05-13 「Obsidian Skills 초보자 설치 가이드」(465d73d2)와
 *            2026-06-12 「Claude + Obsidian LLM Wiki 지식관리 시스템」(6d4dda0b).
 *            두 자료가 세운 폴더 규율(0_inbox → 1_raw → 2_wiki → 3_output)은 그대로 두고,
 *            그 규율이 지켜졌는지 노트 사이의 링크·태그·크기로만 판정한다.
 *
 * 입력: [{path, text}] 또는 구분선(`=== 이름.md ===`)으로 나눈 한 덩어리 글.
 * 판정: 끊긴 링크 · 고아 노트 · 막다른 노트 · 허브 독점 · 이름 중복 · 태그 위생 · 크기 균형.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "form", max: 10 },
  { key: "links", max: 20 },
  { key: "orphans", max: 16 },
  { key: "flow", max: 14 },
  { key: "density", max: 12 },
  { key: "names", max: 10 },
  { key: "tags", max: 10 },
  { key: "reach", max: 8 },
];

export const GRADES = [
  [90, "A+"],
  [80, "A"],
  [70, "B"],
  [60, "C"],
  [45, "D"],
  [0, "F"],
];

export function gradeOf(score) {
  for (const [min, g] of GRADES) if (score >= min) return g;
  return "F";
}

export function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const SEP = /^===\s*(.+?)\s*===\s*$/gm;
const FENCE = /```[\s\S]*?```/g;
const WIKI = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g;
const MDLINK = /\[([^\]]*)\]\(([^)\s]+)\)/g;
const HEADING = /^#{1,6}\s+(.+?)\s*$/m;
const TAG = /(^|[\s(（[,，、:：])#([^\s#.,;:!?()\[\]{}'"`<>|]+)/g;
const FRONT_TAGS = /^---\s*$[\s\S]*?^tags\s*:\s*(.+)$/mi;

export function normName(s) {
  return String(s == null ? "" : s)
    .normalize("NFKC")
    .replace(/\.md$/i, "")
    .replace(/\\/g, "/")
    .split("/")
    .pop()
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function cleanBody(text) {
  return String(text || "").replace(FENCE, " ");
}

export function splitNotes(input) {
  if (Array.isArray(input)) {
    return input
      .filter((n) => n && (n.text || n.body))
      .map((n) => ({ path: String(n.path || n.name || "노트.md"), text: String(n.text || n.body || "") }));
  }
  const text = String(input == null ? "" : input);
  const marks = [...text.matchAll(SEP)];
  if (!marks.length) {
    return text.trim() ? [{ path: "붙여넣은 노트.md", text }] : [];
  }
  const notes = [];
  for (let i = 0; i < marks.length; i++) {
    const start = marks[i].index + marks[i][0].length;
    const end = i + 1 < marks.length ? marks[i + 1].index : text.length;
    notes.push({ path: marks[i][1], text: text.slice(start, end) });
  }
  return notes;
}

function titleOf(note) {
  const m = cleanBody(note.text).match(HEADING);
  if (m) return m[1].replace(/^#+\s*/, "").trim();
  return normName(note.path);
}

function relLinks(body) {
  const out = [];
  for (const m of body.matchAll(WIKI)) {
    const target = (m[1] || "").trim();
    if (target) out.push({ target, kind: "wiki", text: m[2] || "" });
  }
  for (const m of body.matchAll(MDLINK)) {
    const href = (m[2] || "").trim();
    if (!href || /^[a-z]+:/i.test(href) || href.startsWith("#") || href.startsWith("mailto")) continue;
    const target = href.split("#")[0];
    if (!target || /\.(png|jpe?g|gif|svg|webp|pdf|zip)$/i.test(target)) continue;
    out.push({ target, kind: "md", text: m[1] || "" });
  }
  return out;
}

function tagsOf(note) {
  const body = cleanBody(note.text);
  const tags = new Set();
  const fm = body.match(FRONT_TAGS);
  if (fm) {
    for (const t of fm[1].split(/[,\s]+/)) {
      const v = t.replace(/^#/, "").trim();
      if (v) tags.add(v);
    }
  }
  const lines = body.split("\n").filter((ln) => !/^\s*#{1,6}\s/.test(ln));
  for (const ln of lines) {
    for (const m of ln.matchAll(TAG)) {
      const t = (m[2] || "").replace(/[.,;:!?)\]}]+$/, "");
      if (!t || /^\d+$/.test(t) || t.length < 2 || t.length > 32) continue;
      tags.add(t);
    }
  }
  return [...tags];
}

function bodyLength(note) {
  return cleanBody(note.text)
    .replace(WIKI, "")
    .replace(MDLINK, "$1")
    .replace(/\s+/g, " ")
    .trim().length;
}

export function analyze(input, opts = {}) {
  const notes = splitNotes(input);
  const n = notes.length;

  const records = notes.map((note, i) => {
    const body = cleanBody(note.text);
    return {
      index: i,
      path: note.path,
      name: normName(note.path),
      title: titleOf(note),
      titleKey: normName(titleOf(note)),
      text: note.text,
      body,
      links: relLinks(body),
      tags: tagsOf(note),
      length: bodyLength(note),
    };
  });

  const byPath = new Map();
  const byStem = new Map();
  const byTitle = new Map();
  for (const r of records) {
    const full = String(r.path).normalize("NFKC").replace(/\\/g, "/").toLowerCase();
    byPath.set(full, r.index);
    byPath.set(full.replace(/\.md$/i, ""), r.index);
    byStem.set(r.name, r.index);
    if (r.titleKey && !byTitle.has(r.titleKey)) byTitle.set(r.titleKey, r.index);
  }

  function resolve(target) {
    const t0 = String(target).normalize("NFKC").trim();
    const t1 = t0.replace(/\.md$/i, "").replace(/^\.?\//, "").replace(/\\/g, "/");
    const low = t1.toLowerCase();
    if (byPath.has(low)) return byPath.get(low);
    const stem = normName(t1);
    if (byStem.has(stem)) return byStem.get(stem);
    if (byTitle.has(stem)) return byTitle.get(stem);
    // 경로의 마지막 조각으로도 한 번 더
    const last = normName(t1.split("/").pop() || "");
    if (byStem.has(last)) return byStem.get(last);
    if (byTitle.has(last)) return byTitle.get(last);
    return -1;
  }

  const inbound = Array.from({ length: n }, () => new Set());
  const outbound = Array.from({ length: n }, () => new Set());
  const edgeSet = new Set();
  const edges = [];
  const broken = [];
  const selfLinks = [];
  let linkTotal = 0;

  for (const r of records) {
    for (const l of r.links) {
      linkTotal += 1;
      const to = resolve(l.target);
      if (to < 0) {
        broken.push({ from: r.index, target: l.target, kind: l.kind });
        continue;
      }
      if (to === r.index) {
        selfLinks.push({ note: r.index, target: l.target });
        continue;
      }
      const key = `${r.index}>${to}`;
      if (edgeSet.has(key)) continue;
      edgeSet.add(key);
      edges.push({ from: r.index, to });
      outbound[r.index].add(to);
      inbound[to].add(r.index);
    }
  }

  const totalLinks = linkTotal;
  const brokenUnique = new Set(broken.map((b) => `${b.from}>${b.target.toLowerCase()}`)).size;

  const orphanIdx = [];
  const deadEndIdx = [];
  const noInIdx = [];
  for (const r of records) {
    const inDeg = inbound[r.index].size;
    const outDeg = outbound[r.index].size;
    if (inDeg === 0 && outDeg === 0) orphanIdx.push(r.index);
    else if (outDeg === 0) deadEndIdx.push(r.index);
    else if (inDeg === 0) noInIdx.push(r.index);
  }

  const titleCounts = new Map();
  for (const r of records) {
    const k = r.titleKey;
    if (!k) continue;
    titleCounts.set(k, (titleCounts.get(k) || 0) + 1);
  }
  const duplicates = [...titleCounts.entries()].filter(([, c]) => c > 1);

  const tagCount = new Map();
  for (const r of records) for (const t of r.tags) tagCount.set(t, (tagCount.get(t) || 0) + 1);
  const singleUse = [...tagCount.entries()].filter(([, c]) => c === 1).map(([t]) => t);
  const untagged = records.filter((r) => r.tags.length === 0);
  const thin = records.filter((r) => r.length < 40);

  // 입구 노트(00-·index·home·MOC)는 모든 노트를 가리키도록 설계되므로 허브 독점에서 제외한다.
  const isIndex = (r) => /^(00|index|home|moc|map|readme|start|홈|목차)/i.test(r.name);
  const nonIndex = records.filter((r) => !isIndex(r));
  const hubPool = nonIndex.length ? nonIndex : records;
  const maxIn = hubPool.reduce((m, r) => Math.max(m, inbound[r.index].size), 0);
  const hubShare = n > 1 ? maxIn / (n - 1) : 0;
  const hubAllow = Math.min(0.6, Math.max(0.25, 8 / Math.max(1, n - 1)));
  const hubIdx = maxIn > 0 ? hubPool.filter((r) => inbound[r.index].size === maxIn).map((r) => r.index) : [];

  const orphanRatio = n ? orphanIdx.length / n : 0;
  const flowRatio = n ? (deadEndIdx.length + noInIdx.length) / n : 0;
  const untaggedRatio = n ? untagged.length / n : 0;
  const brokenRatio = totalLinks ? brokenUnique / totalLinks : 0;

  // 제목과 본문을 갖춘 노트 — 빈 껍데기 노트를 센다.
  const dashed = records.filter((r) => !r.title || r.length < 40);
  const formRatio = n ? (n - dashed.length) / n : 0;
  // 노트당 나가는 링크 수 — 2개 이상이면 만점.
  const density = n ? edges.length / n : 0;

  // 입구에서 두 걸음 안에 닿는 노트의 비율.
  const start = isIndex(records[0] || {}) || !records.length
    ? records.findIndex((r) => isIndex(r))
    : records.findIndex((r) => r.index === hubPool[0]?.index);
  const from = start >= 0 ? start : hubIdx[0] ?? 0;
  const seen = new Set(n ? [from] : []);
  let frontier = n ? [from] : [];
  for (let hop = 0; hop < 2 && frontier.length; hop++) {
    const next = [];
    for (const i of frontier) {
      for (const to of outbound[i] || []) {
        if (!seen.has(to)) { seen.add(to); next.push(to); }
      }
      for (const f of inbound[i] || []) {
        if (!seen.has(f)) { seen.add(f); next.push(f); }
      }
    }
    frontier = next;
  }
  const reachShare = n ? [...seen].filter((i) => records[i]).length / n : 0;

  const signals = {
    form: {
      score: n ? clamp(10 * formRatio, 0, 10) : 0,
      count: dashed.length,
      total: n,
    },
    links: {
      score: totalLinks ? clamp(20 * Math.max(0, 1 - brokenRatio * 2.4), 0, 20) : 2,
      count: brokenUnique,
      total: totalLinks,
      resolved: edges.length,
    },
    orphans: {
      score: n ? clamp(16 * Math.max(0, 1 - orphanRatio * 1.9), 0, 16) : 0,
      count: orphanIdx.length,
      total: n,
    },
    flow: {
      score: n ? clamp(14 * Math.max(0, 1 - flowRatio * 1.7), 0, 14) : 0,
      count: deadEndIdx.length + noInIdx.length,
      deadEnds: deadEndIdx.length,
      noInbound: noInIdx.length,
    },
    density: {
      score: n ? clamp(12 * Math.min(1, density / 2), 0, 12) : 0,
      perNote: Math.round(density * 10) / 10,
      edges: edges.length,
    },
    names: {
      score: clamp(10 - duplicates.length * 4, 0, 10),
      count: duplicates.length,
      duplicates: duplicates.map(([k, c]) => ({ title: k, count: c })),
    },
    tags: {
      score: n ? clamp(10 * (1 - untaggedRatio * 0.55) - Math.max(0, tagCount.size / n - 1.2) * 25, 0, 10) : 0,
      untagged: untagged.length,
      singleUse: singleUse.length,
      distinct: tagCount.size,
    },
    reach: {
      score: n ? clamp(8 * reachShare, 0, 8) : 0,
      reached: [...seen].filter((i) => records[i]).length,
      total: n,
    },
  };

  if (n === 0) for (const k of SIGNALS) signals[k.key].score = 0;
  const rawScore = SIGNALS.reduce((s, k) => s + signals[k.key].score, 0);
  const score = Math.round((n === 0 ? 0 : n < 2 ? Math.min(rawScore, 40) : rawScore) * 10) / 10;
  const grade = gradeOf(score);
  const band = score >= 90 ? "ready" : score >= 60 ? "partial" : "poor";

  const findings = [];
  const add = (code, severity, noteIndex, data) => findings.push({ code, severity, block: noteIndex, data: data || {} });

  for (const b of broken) add("broken_link", "high", b.from, { target: b.target, name: records[b.from].title });
  for (const i of orphanIdx) add("orphan", "high", i, { name: records[i].title, links: records[i].links.length });
  for (const i of deadEndIdx) add("dead_end", "med", i, { name: records[i].title, in: inbound[i].size });
  for (const i of noInIdx) add("no_inbound", "med", i, { name: records[i].title, out: outbound[i].size });
  if (hubShare > hubAllow + 0.1 && hubIdx.length) {
    for (const i of hubIdx.slice(0, 3)) add("hub_monopoly", "med", i, { name: records[i].title, in: maxIn, share: Math.round(hubShare * 100) });
  }
  for (const [k, c] of duplicates) {
    const idx = records.findIndex((r) => r.titleKey === k);
    add("duplicate_title", "med", idx, { title: records[idx].title, count: c });
  }
  if (untagged.length) add("untagged", "low", untagged[0].index, { count: untagged.length, total: n });
  if (thin.length) add("thin_note", "low", thin[0].index, { count: thin.length, names: thin.slice(0, 3).map((r) => r.title) });
  if (dashed.length) add("empty_note", "med", dashed[0].index, { count: dashed.length, names: dashed.slice(0, 3).map((r) => r.title) });
  for (const s of selfLinks.slice(0, 3)) add("self_link", "low", s.note, { target: s.target });
  if (n > 1 && totalLinks === 0) add("no_links", "high", -1, { count: n });
  if (n === 1) add("single_note", "high", 0, {});

  const degree = records.map((r, i) => inbound[i].size + outbound[i].size);
  const nodes = records.map((r, i) => ({
    i,
    label: r.title,
    in: inbound[i].size,
    out: outbound[i].size,
    deg: degree[i],
    tags: r.tags,
    status: orphanIdx.includes(i) ? "orphan" : deadEndIdx.includes(i) ? "dead" : noInIdx.includes(i) ? "noin" : "ok",
  }));
  nodes.sort((a, b) => b.deg - a.deg || a.i - b.i);

  return {
    version: VERSION,
    ruleDate: RULE_DATE,
    notes,
    records: records.map((r, i) => ({
      index: i,
      path: r.path,
      title: r.title,
      length: r.length,
      tags: r.tags,
      in: inbound[i].size,
      out: outbound[i].size,
      broken: broken.filter((b) => b.from === i).length,
      status: nodes.find((x) => x.i === i).status,
    })),
    nodes,
    edges,
    broken,
    stats: {
      notes: n,
      links: totalLinks,
      resolved: edges.length,
      broken: brokenUnique,
      orphans: orphanIdx.length,
      deadEnds: deadEndIdx.length,
      noInbound: noInIdx.length,
      untagged: untagged.length,
      thin: thin.length,
      tags: tagCount.size,
      duplicates: duplicates.length,
      chars: records.reduce((s, r) => s + r.length, 0),
      hubShare: Math.round(hubShare * 100),
    },
    signals,
    findings,
    score,
    grade,
    band,
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export default { analyze, SIGNALS, gradeOf, splitNotes, VERSION, RULE_DATE, escapeHtml };
