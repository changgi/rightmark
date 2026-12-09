/*!
 * rightmark.js — 게재 권리·출처 대장 점검 엔진 (의존 0, 브라우저·Node 공용)
 *
 * 입력: 자료 대장(CSV/TSV) — 번호·소장처·식별자·제목·취득일·취득경로·권리·인용조건·신뢰도
 *       관계 목록(선택) — 시작·끝·근거
 * 출력: 신호 8종 점수, 자료별 판정(공개 가능·조건부·문의·보류), 소장처별 문의 목록, 관계 무결성, 보고서 문장.
 *
 * 판정은 이 도구가 정한 실무 규칙이며, 권리자의 허락을 대신하지 않습니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "rights", max: 12.5 },
  { key: "identifier", max: 12.5 },
  { key: "provenance", max: 12.5 },
  { key: "condition", max: 12.5 },
  { key: "acquired", max: 12.5 },
  { key: "confidence", max: 12.5 },
  { key: "duplicate", max: 12.5 },
  { key: "relation", max: 12.5 },
];

const PEN = { high: 6, med: 2, low: 0.8 };

const H = {
  id: ["id", "번호", "자료번호", "항목번호", "행번호", "no", "item"],
  holder: ["소장처", "기관", "출처기관", "소장기관", "보관처", "holder", "institution", "repository"],
  identifier: ["식별자", "청구기호", "등록번호", "관리번호", "문서번호", "identifier", "callno", "call_number", "recordid"],
  title: ["제목", "명칭", "문서명", "자료명", "title", "name"],
  acquired: ["취득일", "수집일", "조사일", "취득", "acquired", "date", "collected"],
  route: ["취득경로", "입수경로", "경로", "방법", "route", "source", "channel"],
  rights: ["권리", "권리상태", "이용허락", "저작권", "rights", "status", "licence", "license"],
  condition: ["인용조건", "조건", "출처표기", "이용조건", "condition", "credit", "terms"],
  confidence: ["신뢰도", "확신도", "근거수준", "confidence", "certainty"],
};

const RH = {
  from: ["시작", "출발", "from", "source", "subject"],
  to: ["끝", "도착", "to", "target", "object"],
  basis: ["근거", "basis", "evidence", "why"],
};

const norm = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, "");

function colIndex(header, names) {
  const hs = header.map(norm);
  for (const n of names) {
    const i = hs.indexOf(norm(n));
    if (i >= 0) return i;
  }
  for (let i = 0; i < hs.length; i++) {
    for (const n of names) {
      const k = norm(n);
      if (k.length >= 3 && hs[i].includes(k)) return i;
    }
  }
  return -1;
}

function splitLine(line, delim) {
  const out = [];
  let cur = "";
  let quote = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quote = false;
      else cur += ch;
    } else if (ch === '"') quote = true;
    else if (ch === delim) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

export function parseTable(text, required = ["holder", "rights"]) {
  const raw = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lines = raw.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"));
  if (!lines.length) return { ok: false, error: "empty" };
  const head = lines[0];
  const tabs = (head.match(/\t/g) || []).length;
  const commas = (head.match(/,/g) || []).length;
  const semis = (head.match(/;/g) || []).length;
  const delim = tabs >= commas && tabs >= semis ? "\t" : semis > commas ? ";" : ",";
  const rows = lines.map((l) => splitLine(l, delim));
  const header = rows[0].map((c) => c.trim());
  const cols = {};
  for (const [k, names] of Object.entries(H)) cols[k] = colIndex(header, names);
  const missing = required.filter((k) => cols[k] < 0);
  if (missing.length) return { ok: false, error: "header", header, missing };
  return { ok: true, header, rows: rows.slice(1), cols };
}

export function parseRelations(text) {
  const t = String(text || "").trim();
  if (!t) return { ok: true, rows: [], cols: null };
  const p = parseTable(t, ["from", "to"]);
  if (!p.ok) return p;
  const cols = { from: colIndex(p.header, RH.from), to: colIndex(p.header, RH.to), basis: colIndex(p.header, RH.basis) };
  return { ok: true, rows: p.rows, cols };
}

export function normalizeRights(v) {
  const s = norm(v);
  if (!s || /불명|미확인|모름|없음|unknown|tbd|미정/.test(s)) return "unknown";
  if (/퍼블릭|公有|publicdomain|^\bpd\b|저작권만료|copyrightexpired/.test(s) || s === "pd") return "public";
  if (/공공누리|공개라이선스|cc|open|kogl|공개/.test(s)) return "open";
  if (/협약|계약|contract|agreement|mou/.test(s)) return "contract";
  if (/허락|승인|허가|문의|permission|clearance|licencefee/.test(s)) return "permission";
  return "unknown";
}

export function parseDate(value) {
  const s = String(value || "").trim();
  if (!s) return null;
  const m = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (m) {
    const Y = +m[1], M = +m[2], D = +m[3];
    if (M < 1 || M > 12 || D < 1 || D > 31) return null;
    const d = new Date(Y, M - 1, D);
    if (d.getMonth() !== M - 1 || d.getDate() !== D) return null;
    return d;
  }
  const m2 = s.match(/^(\d{4})$/);
  if (m2) return new Date(+m2[1], 0, 1);
  return null;
}

export function gradeOf(score) {
  if (score >= 97) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

const uniq = (a) => [...new Set(a)];

export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (!parsed.ok) return { ok: false, error: parsed.error, header: parsed.header, missing: parsed.missing };
  const { rows, cols } = parsed;
  const rel = parseRelations(opts.relations || "");
  const today = new Date(2026, 11, 9);

  const sources = [];
  rows.forEach((r, i) => {
    const no = i + 2;
    const get = (k) => (cols[k] >= 0 ? String(r[cols[k]] || "").trim() : "");
    const rightsRaw = get("rights");
    const rights = normalizeRights(rightsRaw);
    const confidenceRaw = get("confidence");
    const confidence = /부분|추정|tentative|partial|낮/.test(norm(confidenceRaw)) ? "partial" : /확정|confirmed/.test(norm(confidenceRaw)) ? "confirmed" : confidenceRaw ? "high" : "none";
    const acquired = parseDate(get("acquired"));
    sources.push({
      no,
      id: get("id") || `#${no}`,
      holder: get("holder"),
      identifier: get("identifier"),
      title: get("title"),
      acquiredRaw: get("acquired"),
      acquired,
      route: get("route"),
      rightsRaw,
      rights,
      condition: get("condition"),
      confidence,
      confidenceRaw,
    });
  });

  const findings = [];
  const add = (key, severity, code, items, data = {}) => {
    findings.push({ signal: key, severity, code, count: items.length, rows: uniq(items.map((s) => s.no)).slice(0, 12), data });
  };

  /* S1 권리 불명 */
  const unknown = sources.filter((s) => s.rights === "unknown");
  if (unknown.length) add("rights", "high", "rights", unknown, { ids: unknown.slice(0, 5).map((s) => s.id) });

  /* S2 식별자 없음 */
  const noId = sources.filter((s) => !s.identifier);
  if (noId.length) add("identifier", "med", "identifier", noId, { ids: noId.slice(0, 5).map((s) => s.id) });

  /* S3 출처 사슬 — 소장처 또는 취득 경로 없음 */
  const noProv = sources.filter((s) => !s.holder || !s.route);
  if (noProv.length) add("provenance", "med", "provenance", noProv, { ids: noProv.slice(0, 5).map((s) => s.id) });

  /* S4 인용 조건 없음 (PD 가 아닌데 조건이 비어 있음) */
  const noCond = sources.filter((s) => s.rights !== "public" && !s.condition);
  if (noCond.length) add("condition", "med", "condition", noCond, { ids: noCond.slice(0, 5).map((s) => s.id) });

  /* S5 취득일 — 없음·미래·형식 오류 */
  const badDate = sources.filter((s) => !s.acquired || s.acquired > today);
  if (badDate.length) add("acquired", "low", "acquired", badDate, { ids: badDate.slice(0, 5).map((s) => s.id) });

  /* S6 신뢰도 '부분' */
  const partial = sources.filter((s) => s.confidence === "partial");
  if (partial.length) add("confidence", "high", "confidence", partial, { ids: partial.slice(0, 5).map((s) => s.id) });

  /* S7 중복 — 같은 식별자, 또는 같은 제목의 다른 식별자 */
  const byIdent = new Map();
  for (const s of sources) {
    if (!s.identifier) continue;
    const k = norm(s.identifier);
    if (!byIdent.has(k)) byIdent.set(k, []);
    byIdent.get(k).push(s);
  }
  const dupId = [...byIdent.values()].filter((g) => g.length > 1);
  const byTitle = new Map();
  for (const s of sources) {
    if (!s.title) continue;
    const k = norm(s.title);
    if (!byTitle.has(k)) byTitle.set(k, []);
    byTitle.get(k).push(s);
  }
  const dupTitle = [...byTitle.values()].filter((g) => g.length > 1 && new Set(g.map((s) => norm(s.identifier))).size > 1);
  const dupItems = [...dupId.flat(), ...dupTitle.flat()];
  if (dupItems.length) add("duplicate", "med", "duplicate", dupItems, { identifiers: dupId.slice(0, 3).map((g) => g[0].identifier), titles: dupTitle.slice(0, 3).map((g) => g[0].title) });

  /* S8 관계 무결성 */
  const rels = [];
  let dangling = [];
  let noBasis = [];
  if (rel.ok && rel.rows.length) {
    const ids = new Set(sources.map((a) => norm(a.id)));
    rel.rows.forEach((r, i) => {
      const from = String(r[rel.cols.from] || "").trim();
      const to = String(r[rel.cols.to] || "").trim();
      const basis = rel.cols.basis >= 0 ? String(r[rel.cols.basis] || "").trim() : "";
      const miss = [];
      if (!ids.has(norm(from))) miss.push(from);
      if (!ids.has(norm(to))) miss.push(to);
      const row = { no: i + 2, from, to, basis, dangling: miss };
      rels.push(row);
      if (miss.length) dangling.push(row);
      else if (!basis) noBasis.push(row);
    });
    const items = dangling.concat(noBasis);
    if (items.length) add("relation", dangling.length ? "high" : "med", "relation", items, { dangling: dangling.slice(0, 4).map((r) => `${r.from}→${r.to}`), noBasis: noBasis.slice(0, 4).map((r) => `${r.from}→${r.to}`), total: rels.length });
  }

  /* 자료별 판정 */
  for (const s of sources) {
    if (s.rights === "unknown" || s.confidence === "partial") s.verdict = "hold";
    else if (s.rights === "permission" || s.rights === "contract") s.verdict = "inquire";
    else if (s.rights === "open") s.verdict = "conditional";
    else s.verdict = "clear";
  }
  const counts = {
    clear: sources.filter((s) => s.verdict === "clear").length,
    conditional: sources.filter((s) => s.verdict === "conditional").length,
    inquire: sources.filter((s) => s.verdict === "inquire").length,
    hold: sources.filter((s) => s.verdict === "hold").length,
  };

  /* 소장처별 문의 목록 */
  const holderMap = new Map();
  for (const s of sources) {
    if (s.verdict !== "inquire" && s.verdict !== "hold") continue;
    const h = s.holder || (opts.lang === "en" ? "(holder unknown)" : "(소장처 미상)");
    if (!holderMap.has(h)) holderMap.set(h, []);
    holderMap.get(h).push(s);
  }
  const holders = [...holderMap.entries()].map(([holder, items]) => ({ holder, items })).sort((a, b) => b.items.length - a.items.length);

  /* 신호 점수 */
  const signals = {};
  for (const sig of SIGNALS) {
    const fs = findings.filter((f) => f.signal === sig.key);
    let pen = 0;
    for (const f of fs) pen += Math.min(sig.max, PEN[f.severity] * Math.max(1, f.count));
    signals[sig.key] = { score: Math.round(Math.max(0, sig.max - pen) * 10) / 10, count: fs.reduce((a, f) => a + f.count, 0), findings: fs.length };
  }
  let total = SIGNALS.reduce((a, s) => a + signals[s.key].score, 0);
  total = Math.round(total * 10) / 10;
  if (sources.length && sources.length < 3) total = Math.min(total, 40);

  const band = total >= 90 ? "ready" : total >= 70 ? "partial" : "poor";
  const stats = {
    items: sources.length,
    holders: new Set(sources.map((s) => s.holder).filter(Boolean)).size,
    clear: counts.clear,
    conditional: counts.conditional,
    inquire: counts.inquire,
    hold: counts.hold,
    relations: rels.length,
    dangling: dangling.length,
    noBasis: noBasis.length,
  };

  return {
    ok: true,
    score: total,
    grade: gradeOf(total),
    band,
    signals,
    findings,
    sources,
    counts,
    holders,
    relations: rels,
    stats,
    ruleDate: RULE_DATE,
  };
}

export function toCsv(result, lang = "ko") {
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const head = lang === "en"
    ? ["id", "holder", "title", "rights", "verdict", "rows"]
    : ["번호", "소장처", "제목", "권리", "판정", "행"];
  const verdictKo = { clear: "공개 가능", conditional: "조건부", inquire: "문의", hold: "보류" };
  const verdictEn = { clear: "clear", conditional: "conditional", inquire: "inquire", hold: "hold" };
  const vmap = lang === "en" ? verdictEn : verdictKo;
  const lines = [head.map(esc).join(",")];
  for (const s of result.sources) lines.push([s.id, s.holder, s.title, s.rightsRaw, vmap[s.verdict], s.no].map(esc).join(","));
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
