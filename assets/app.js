/*!
 * app.js — Rightmark 화면. 셈은 rightmark.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, toCsv, RULE_DATE } from "./rightmark.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const T = {
  ko: {
    ready: (s) => `자료 ${NF.format(s.items)}건 · 소장처 ${NF.format(s.holders)}곳 · 관계 ${NF.format(s.relations)}건`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "점검할 대장이 없습니다.",
    badHeader: (h, m) => `머리글에서 ${m} 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    band: { ready: "정리됨 — 조건만 확인하면 됩니다", partial: "확인할 자리 있음 — 문의부터", poor: "먼저 볼 자리 많음 — 높은 등급부터" },
    scoreNote: (v) => `규칙 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 통과`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "확인할 자리를 찾지 못했습니다. 남은 것은 권리자와 맞출 몫입니다.",
    names: {
      rights: "권리 상태 불명", identifier: "식별자 없음", provenance: "출처 사슬 단절", condition: "인용 조건 누락",
      acquired: "취득일 확인", confidence: "신뢰도 부분", duplicate: "중복", relation: "관계 무결성",
    },
    short: { rights: "권리", identifier: "식별", provenance: "출처", condition: "조건", acquired: "취득", confidence: "근거", duplicate: "중복", relation: "관계" },
    ev: {
      rights: (v) => `${v.count}건의 권리 상태가 비었거나 불명입니다`,
      identifier: (v) => `${v.count}건에 식별자가 없습니다`,
      provenance: (v) => `${v.count}건에 소장처 또는 취득 경로가 없습니다`,
      condition: (v) => `${v.count}건에 인용 조건이 없습니다`,
      acquired: (v) => `${v.count}건의 취득일이 없거나 미래입니다`,
      confidence: (v) => `${v.count}건이 '부분' 신뢰도입니다`,
      duplicate: (v) => `${v.count}건이 중복으로 보입니다`,
      relation: (v) => `확인할 관계 ${v.count}건`,
    },
    next: {
      rights: "권리 상태를 권리자나 안내문에서 확인해 적습니다. 확인 전에는 보류로 두고 원문을 실지 않습니다.",
      identifier: "청구기호·등록번호를 적습니다. 없으면 소장처의 검색 주소라도 남겨 다시 찾을 수 있게 합니다.",
      provenance: "누구에게서 어떤 경로로 받았는지 적습니다(내려받기·신청·촬영·구입). 출처가 끊기면 인용 근거도 약해집니다.",
      condition: "출처 표기 문구와 2차 배포(전자책·해외판·전시) 허용 범위를 확인해 적습니다.",
      acquired: "취득일을 실제 날짜로 적습니다. 미래 날짜는 오기일 가능성이 큽니다.",
      confidence: "'부분'인 자료는 원문 대조나 복수 자료 확인 뒤 확정으로 올립니다. 그 전에는 인용하지 않습니다.",
      duplicate: "같은 식별자·같은 제목의 자료를 하나로 합치거나 번호를 나눕니다.",
      relation: "대장에 없는 번호를 고치고, 근거(문헌·조문·기사)를 관계마다 적습니다.",
    },
    code: {
      rights: { title: "권리 상태 불명", fix: (d) => d.ids.join(", ") },
      identifier: { title: "식별자 없음", fix: (d) => d.ids.join(", ") },
      provenance: { title: "출처 사슬 단절", fix: (d) => d.ids.join(", ") },
      condition: { title: "인용 조건 누락", fix: (d) => d.ids.join(", ") },
      acquired: { title: "취득일 확인", fix: (d) => d.ids.join(", ") },
      confidence: { title: "신뢰도 '부분'", fix: (d) => d.ids.join(", ") },
      duplicate: { title: "중복", fix: (d) => [...d.identifiers, ...d.titles].join(" · ") },
      relation: { title: "관계 무결성", fix: (d) => [...(d.dangling || []), ...(d.noBasis || [])].join(" · ") },
    },
    rights: { public: "퍼블릭도메인", open: "공개 라이선스", contract: "협약", permission: "허락 필요", unknown: "불명" },
    verdict: { clear: "공개 가능", conditional: "조건부", inquire: "문의 필요", hold: "보류" },
    relStatus: { ok: "근거 있음", dangling: "끊김", noBasis: "근거 없음" },
    relNote: (n, d, b) => `${n}건 · 끊김 ${d} · 근거 없음 ${b}`,
    relEmpty: "관계 목록이 없습니다. 대장만으로 점검했습니다.",
    inquiryEmpty: "문의할 자료가 없습니다. 모두 공개 가능하거나 조건부입니다.",
    ask: "물어볼 것",
    askItems: ["게재 허락(책·전시·온라인)", "출처 표기 문구", "2차 배포(전자책·해외판) 포함 여부", "원본 파일 제공 여부"],
    fixEmpty: "확인할 자리가 없습니다. 다음 대장에서 같은 방식으로 점검하세요.",
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    tableEmpty: "표시할 자료가 없습니다.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`자료 ${NF.format(s.items)}건(소장처 ${NF.format(s.holders)}곳, 관계 ${NF.format(s.relations)}건)을 규칙 ${r.ruleDate} 기준 여덟 신호로 점검했습니다.`);
      lines.push(`점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 판정은 공개 가능 ${s.clear} · 조건부 ${s.conditional} · 문의 ${s.inquire} · 보류 ${s.hold}입니다.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.ko.names[x.key]);
      if (failed.length) lines.push(`기준을 넘긴 신호는 ${failed.join(", ")}입니다.`);
      else lines.push("여덟 신호 모두 기준 안에 있습니다.");
      for (const f of r.findings.slice(0, 3)) {
        const c = T.ko.code[f.code];
        lines.push(`${c.title} — ${c.fix(f.data)}. 해당 행: ${f.rows.length ? f.rows.join(", ") : "관계 목록"}.`);
      }
      if (r.holders.length) lines.push(`문의는 ${r.holders.map((h) => `${h.holder} ${h.items.length}건`).join(", ")} 순으로 묶었습니다.`);
      if (s.relations) lines.push(`관계 ${NF.format(s.relations)}건 가운데 대장에 없는 번호를 가리키는 관계 ${s.dangling}건, 근거가 빈 관계 ${s.noBasis}건입니다.`);
      lines.push("이 도구는 권리자의 허락을 대신하지 않습니다. 판정과 문의 결과는 대장의 권리 열과 인용 조건에 적어 남기세요.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. CSV·TSV·TXT 파일인지 확인해 주세요.",
    fileBig: "파일이 5MB를 넘습니다. 대장을 나눠 주세요.",
    fileOk: (n) => `${n}개 파일을 읽었습니다.`,
    tableHead: ["번호", "소장처", "제목", "권리", "판정"],
  },
  en: {
    ready: (s) => `${NF.format(s.items)} items · ${NF.format(s.holders)} holders · ${NF.format(s.relations)} relations`,
    empty: "Waiting for a ledger.",
    noDoc: "No ledger to review.",
    badHeader: (h, m) => `Could not find the ${m} column(s). Header found: ${h || "none"}`,
    band: { ready: "In order — check the conditions", partial: "Places to check — start with inquiries", poor: "Many places to check — start with high" },
    scoreNote: (v) => `rules ${v}`,
    signalsNote: (n) => `${n} / 8 signals clear`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing to flag. What remains is to agree it with the rights holder.",
    names: {
      rights: "Rights unknown", identifier: "No identifier", provenance: "Broken provenance", condition: "Missing credit terms",
      acquired: "Check acquisition date", confidence: "Partial confidence", duplicate: "Duplicates", relation: "Relation integrity",
    },
    short: { rights: "Rights", identifier: "ID", provenance: "Source", condition: "Terms", acquired: "Date", confidence: "Proof", duplicate: "Dupe", relation: "Links" },
    ev: {
      rights: (v) => `${v.count} items have no stated rights`,
      identifier: (v) => `${v.count} items have no identifier`,
      provenance: (v) => `${v.count} items have no holder or route`,
      condition: (v) => `${v.count} items have no credit terms`,
      acquired: (v) => `${v.count} items have no date or a future date`,
      confidence: (v) => `${v.count} items are marked partial`,
      duplicate: (v) => `${v.count} items look duplicated`,
      relation: (v) => `${v.count} relations to check`,
    },
    next: {
      rights: "Find the rights statement from the holder and record it. Until then keep the item on hold and do not publish it.",
      identifier: "Add the call number or registration number. If none exists, keep the holder's search address so the item can be found again.",
      provenance: "Record from whom and how the item came (download, request, photograph, purchase). A broken chain weakens every citation.",
      condition: "Record the credit line and whether reuse covers the ebook, overseas edition and exhibition.",
      acquired: "Write the real acquisition date. A future date is usually a typo.",
      confidence: "For 'partial' items, compare against the original or a second source, then raise them to confirmed. Do not cite them before that.",
      duplicate: "Merge items that share an identifier, or split items that share only a title.",
      relation: "Fix the numbers that are not in the ledger and add a basis (document, article, section) to every relation.",
    },
    code: {
      rights: { title: "Rights unknown", fix: (d) => d.ids.join(", ") },
      identifier: { title: "No identifier", fix: (d) => d.ids.join(", ") },
      provenance: { title: "Broken provenance", fix: (d) => d.ids.join(", ") },
      condition: { title: "Missing credit terms", fix: (d) => d.ids.join(", ") },
      acquired: { title: "Check acquisition date", fix: (d) => d.ids.join(", ") },
      confidence: { title: "Partial confidence", fix: (d) => d.ids.join(", ") },
      duplicate: { title: "Duplicates", fix: (d) => [...d.identifiers, ...d.titles].join(" · ") },
      relation: { title: "Relation integrity", fix: (d) => [...(d.dangling || []), ...(d.noBasis || [])].join(" · ") },
    },
    rights: { public: "Public domain", open: "Open licence", contract: "Agreement", permission: "Permission needed", unknown: "Unknown" },
    verdict: { clear: "Clear", conditional: "Conditional", inquire: "Inquire", hold: "Hold" },
    relStatus: { ok: "With basis", dangling: "Broken", noBasis: "No basis" },
    relNote: (n, d, b) => `${n} · broken ${d} · no basis ${b}`,
    relEmpty: "No relations given. The ledger was checked on its own.",
    inquiryEmpty: "Nothing to ask. Every item is clear or conditional.",
    ask: "Ask for",
    askItems: ["Permission to publish (book, exhibition, online)", "Credit line wording", "Whether reuse covers ebook and overseas editions", "Whether the original file can be supplied"],
    fixEmpty: "Nothing to check. Run the same review on the next ledger.",
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    tableEmpty: "No items to show.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Reviewed ${NF.format(s.items)} items (${NF.format(s.holders)} holders, ${NF.format(s.relations)} relations) against eight signals, rules ${r.ruleDate}.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). Verdicts: clear ${s.clear} · conditional ${s.conditional} · inquire ${s.inquire} · hold ${s.hold}.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.en.names[x.key]);
      if (failed.length) lines.push(`Signals above the line: ${failed.join(", ")}.`);
      else lines.push("All eight signals are within their lines.");
      for (const f of r.findings.slice(0, 3)) {
        const c = T.en.code[f.code];
        lines.push(`${c.title} — ${c.fix(f.data)}. Rows: ${f.rows.length ? f.rows.join(", ") : "relation list"}.`);
      }
      if (r.holders.length) lines.push(`Inquiries are grouped by holder: ${r.holders.map((h) => `${h.holder} ${h.items.length}`).join(", ")}.`);
      if (s.relations) lines.push(`Of ${NF.format(s.relations)} relations, ${s.dangling} point at numbers not in the ledger and ${s.noBasis} have no basis.`);
      lines.push("This tool does not grant permission. Record each verdict and reply in the rights and credit-terms columns of the ledger.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    fileError: "Could not read the file. Choose a CSV, TSV or TXT file.",
    fileBig: "The file is over 5 MB. Split the ledger.",
    fileOk: (n) => `Read ${n} files.`,
    tableHead: ["No.", "Holder", "Title", "Rights", "Verdict"],
  },
};

const t = T[EN ? "en" : "ko"];

function useSample(kind) {
  const s = sample(kind, EN ? "en" : "ko");
  $("#doc-text").value = s.ledger;
  $("#rel-text").value = s.relations;
  run();
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    return;
  }
  state = analyze(text, { relations: $("#rel-text").value });
  render();
}

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#input-status").textContent = t.empty;
  for (const id of ["#c-high", "#c-med", "#c-low", "#v-clear", "#v-cond", "#v-inquire", "#v-hold"]) $(id).textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#items-table tbody").innerHTML = "";
  $("#rel-table tbody").innerHTML = "";
  $("#inquiry-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#rel-note").textContent = "—";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader(r.header ? r.header.join(", ") : "", (r.missing || []).join(", "));
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const pass = SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length;
  $("#signals-note").textContent = t.signalsNote(pass);
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));
  $("#v-clear").textContent = String(r.counts.clear);
  $("#v-cond").textContent = String(r.counts.conditional);
  $("#v-inquire").textContent = String(r.counts.inquire);
  $("#v-hold").textContent = String(r.counts.hold);

  renderBars(r);
  renderFindings(r);
  renderItems(r);
  renderRelations(r);
  renderInquiry(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v.score >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.names[s.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v.score / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = v.score.toFixed(1);
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.textContent = c.title;
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = f.rows.length ? (EN ? `rows ${f.rows.join(", ")}` : `행 ${f.rows.join(", ")}`) : (EN ? "relation list" : "관계 목록");
    head.append(h, where);
    const text = document.createElement("p");
    text.textContent = c.fix(f.data);
    body.append(head, text);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderItems(r) {
  const tb = $("#items-table tbody");
  tb.innerHTML = "";
  if (!r.sources.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const s of r.sources) {
    const tr = document.createElement("tr");
    const id = document.createElement("th");
    id.scope = "row";
    id.textContent = s.id;
    const holder = document.createElement("td");
    holder.textContent = s.holder || "—";
    const title = document.createElement("td");
    title.textContent = s.title || "—";
    const rights = document.createElement("td");
    rights.textContent = t.rights[s.rights] || s.rightsRaw || "—";
    const verdict = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.dataset.k = s.verdict;
    chip.textContent = t.verdict[s.verdict];
    verdict.appendChild(chip);
    tr.append(id, holder, title, rights, verdict);
    tb.appendChild(tr);
  }
}

function renderRelations(r) {
  const tb = $("#rel-table tbody");
  tb.innerHTML = "";
  $("#rel-note").textContent = r.relations.length ? t.relNote(r.relations.length, r.stats.dangling, r.stats.noBasis) : t.relEmpty;
  if (!r.relations.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = t.relEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const rel of r.relations) {
    const tr = document.createElement("tr");
    const from = document.createElement("th");
    from.scope = "row";
    from.textContent = rel.from;
    const to = document.createElement("td");
    to.textContent = rel.to;
    const basis = document.createElement("td");
    basis.textContent = rel.basis || "—";
    const st = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    const kind = rel.dangling.length ? "dangling" : rel.basis ? "ok" : "noBasis";
    chip.dataset.k = kind;
    chip.textContent = t.relStatus[kind];
    st.appendChild(chip);
    tr.append(from, to, basis, st);
    tb.appendChild(tr);
  }
}

function renderInquiry(r) {
  const box = $("#inquiry-cards");
  box.innerHTML = "";
  if (!r.holders.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.inquiryEmpty;
    box.appendChild(p);
  }
  r.holders.slice(0, 3).forEach((h, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const title = document.createElement("h3");
    title.textContent = h.holder;
    const count = document.createElement("span");
    count.className = "fixcard__lost";
    count.textContent = EN ? `${h.items.length} items` : `${h.items.length}건`;
    const list = document.createElement("p");
    list.className = "fixcard__ev";
    list.textContent = h.items.map((s) => s.title || s.id).join(" · ");
    const ask = document.createElement("p");
    ask.className = "fixcard__next";
    ask.textContent = `${t.ask}: ${t.askItems.slice(0, 3).join(" · ")}`;
    card.append(num, title, count, list, ask);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title} — ${c.fix(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    $("#rel-text").value = "";
    state = null;
    renderEmpty();
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  $("#rel-text").addEventListener("change", run);

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      $("#doc-text").value = await file.text();
      $("#input-status").textContent = t.fileOk(1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Rights and provenance review" : "게재 권리·출처 대장 점검"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("rightmark-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("rightmark-verdicts.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy");
