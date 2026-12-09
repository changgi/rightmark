/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 점수": "02 — Score",
"03 — 판정": "03 — Verdicts",
"04 — 관계": "04 — Relations",
"05 — 문의": "05 — Inquiries",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"14건 · 관계 8": "14 items · 8 relations",
"1건": "1",
"2건": "2",
"3": "3",
"4": "4",
"6": "6",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"RULE 1": "RULE 1",
"RULE 2": "RULE 2",
"RULE 3": "RULE 3",
"Rightmark 홈": "Rightmark home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no server, no personal data",
"· 외부 CDN 0 · 정적 페이지": "· 0 external CDN · static page",
"—": "—",
"— 붙여넣은 대장은 보내지 않고 이 화면에서만 셉니다.": "— the pasted ledger is counted here and sent nowhere.",
"값": "Value",
"게재 권리·출처 대장 점검": "Rights and provenance review",
"공개": "Clear",
"공개 가능": "Clear",
"관계": "Relations",
"관계 목록": "Relation list",
"관계 목록 — 이어 붙인 관계의 근거를 확인합니다 (선택)": "Relation list — check the basis of each link (optional)",
"권리": "Rights",
"권리 상태가 불명": "Rights unknown",
"권리 상태가 비었거나 불명인 자료, 식별자가 없는 자료, 소장처나 취득 경로가 빠진 자료, 퍼블릭도메인이 아닌데 인용 조건이 없는 자료, 취득일이 없거나 미래인 자료, 신뢰도가 부분인 자료, 같은 식별자·같은 제목의 중복, 대장에 없는 번호를 가리키거나 근거가 빈 관계를 셉니다. 권리자가 실제로 허락했는지는 판정하지 않습니다.": "It counts items with no stated or unknown rights, no identifier, no holder or route, no credit terms when the rights are not public domain, no acquisition date or a future one, a partial confidence, a duplicate identifier or title, and relations that point outside the ledger or carry no basis. It does not judge whether the holder actually gave permission.",
"권리 상태와 신뢰도로 네 가지로 나눕니다. 공개 가능이어도 출처 표기 조건은 남습니다. 판정은 이 도구의 규칙이며, 실제 허락은 권리자의 몫입니다.": "Rights status and confidence split the ledger four ways. Even a clear item keeps its credit condition. These verdicts are this tool's rules; the actual permission belongs to the holder.",
"규칙": "Rules",
"근거": "Proof",
"근거 없는 관계": "Relations without basis",
"끊긴 관계": "Broken relations",
"끝": "To",
"남은 확인 목록": "Remaining list",
"낮음": "Low",
"내 대장 넣기": "Add my ledger",
"네 가지 판정": "Four verdicts",
"높음": "High",
"대장": "Ledger",
"대장 넣기로 바로 가기": "Skip to the ledger",
"대장 점수": "Ledger score",
"대장 파일 고르기": "Choose a ledger file",
"대장과 관계 목록은 브라우저 안에서만 읽고, 점검이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 공개 자료를 바탕으로 한 가상 대장입니다.": "The ledger and relations are read inside the browser and nothing is stored when the review ends. Reports and CSVs exist only when you save them. The sample is a fictional ledger built on public sources.",
"대장에 없는 번호를 가리키는 관계는 끊긴 관계입니다. 번호는 맞아도 근거가 비어 있으면 확인할 관계로 남깁니다.": "A relation that points at a number absent from the ledger is broken. A relation with matching numbers but no basis stays on the check list.",
"대장에 적힌 것만 셈": "Only what the ledger says",
"대장은 남지 않는다": "The ledger does not stay",
"로 적습니다. 대장에 없는 번호를 가리키거나 근거가 비어 있으면 따로 표시합니다.": " — a number that is not in the ledger, or a missing basis, is flagged separately.",
"만든 사람": "Made by",
"머리글": "Header",
"무엇을 먼저 확인할까": "What to check first",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문의": "Inquiries",
"문의 필요": "Inquire",
"문의가 필요한 자료를 소장처별로 묶었습니다. 한 곳에 한 번 보내면 되도록, 물어야 할 항목을 함께 적습니다.": "Items needing permission are grouped by holder, with the points to raise, so one message per holder is enough.",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(대장 건수·판정 규칙)을 함께 적습니다. 이 보고서는 권리를 판정하지 않고, 확인할 자리와 근거만 남깁니다.": "Every sentence carries the condition it came from — ledger size and rule version. The report does not rule on rights; it leaves the places to check and the evidence.",
"바닥글 링크": "Footer links",
"바로 점검하기": "Review a sample",
"발견한 것": "What it found",
"버전": "version",
"번호": "No.",
"번호,소장처,식별자,제목,취득일,취득경로,권리,인용조건,신뢰도": "id,holder,identifier,title,acquired,route,rights,condition,confidence",
"보고서": "Report",
"보류": "Hold",
"보통": "Medium",
"비우기": "Clear",
"사용 안내": "How to use",
"상태": "Status",
"설치": "install",
"소장처": "Holder",
"소장처별로 무엇을 물을까": "What to ask each holder",
"숫자에 조건을 붙여": "Every number with its condition",
"시작": "From",
"시작,끝,근거": "from,to,basis",
"식별": "ID",
"신호": "signals",
"실어도 되는가": "may I publish it?",
"실을 것, 조건을 붙일 것, 물어볼 것": "What to publish, what to condition, what to ask",
"심각도 필터": "Severity filter",
"여덟 신호": "Eight signals",
"이 기록,": "This record —",
"이 기록, 실어도 되는가": "May I publish this record?",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn JavaScript on.",
"이어 붙인 관계에 근거가 있나": "Does every link have a basis?",
"인쇄 · PDF": "Print · PDF",
"자료 대장": "Provenance ledger",
"자료 대장에서 공개할 것과 물어볼 것을 나누고, 소장처별 게재 허락 문의 목록과 점검 조서를 만드는 정적 페이지입니다. 대장을 고치거나 어디로 보내지 않습니다.": "A static page that splits a provenance ledger into what may be published and what must be asked, then builds a per-holder permission list and a review note. It does not edit or send your ledger.",
"자료 대장을 그대로 넣으세요": "Paste the ledger as it is",
"자료가 3건보다 적으면 점수를 40 이하로 제한합니다. 판정은 권리 상태 열의 표기를 기준으로 하므로, 같은 뜻이라도 기관마다 다른 표기는 먼저 맞춰 주세요. 붙여넣은 대장은 전송되지 않습니다.": "With fewer than three items the score is capped at 40. Verdicts read the wording of the rights column, so align different phrasings that mean the same thing. The pasted ledger is never sent.",
"자료를 잇는 관계를": "Write relations as",
"자료를 잇는 관계를 시작,끝,근거로 적습니다. 대장에 없는 번호를 가리키거나 근거가 비어 있으면 따로 표시합니다.": "Write relations as from,to,basis. A number that is not in the ledger, or a missing basis, is flagged separately.",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점검하기": "Review",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 판정하지 못하는 것(권리자의 실제 허락, 공표되지 않은 계약 조건)을 항상 함께 적습니다.": "The score sums eight signals. Separately from it, the tool always states what it cannot judge: the holder's actual permission and unpublished contract terms.",
"제목": "Title",
"조건": "Terms",
"조건부": "Conditional",
"주요 섹션": "Main sections",
"중복": "Dupe",
"책과 전시에 넣을 자료를 한 줄씩 적어 두면, 권리 상태가 적히지 않은 것, 출처가 끊긴 것, 인용 조건이 빠진 것, 근거 없이 이어 붙인 관계를 찾습니다. 그리고 소장처별로 무엇을 물어야 하는지 허락 문의 목록으로 묶습니다.": "Write the items for a book or an exhibition one line each, and Rightmark finds the ones with no stated rights, a broken provenance, missing credit terms, or a relation joined without a basis. It then groups what to ask, holder by holder, into a permission request list.",
"출처": "Source",
"취득": "Date",
"판정": "Verdicts",
"판정 규칙": "How it judges",
"퍼블릭도메인은 공개 가능, 공공누리 같은 공개 라이선스는 조건부, 협약·허락 필요는 문의, 권리 불명이거나 신뢰도가 부분이면 보류입니다. 공개 가능·조건부에도 출처 표기 조건이 있으면 보고서에 남깁니다. 판정 기준은 이 도구의 것이며 기관의 권리 처리 규정을 대신하지 않습니다.": "Public domain is clear; an open licence such as KOGL is conditional; an agreement or a permission requirement means inquire; unknown rights or partial confidence means hold. Any credit condition is kept in the report, even for clear and conditional items. The rules are this tool's own and do not replace an institution's rights procedure.",
"표본 · 한강 강배 발굴 대장": "Sample · Han River boat survey ledger",
"표본 — 물어볼 것이 많은 대장": "Sample — a ledger with questions",
"표본 — 정리된 대장": "Sample — a tidy ledger",
"표본 대장 점검 요약": "Sample ledger review summary",
"한 줄에 한 자료입니다. 소장처와 권리 상태가 있으면 나머지 열은 비어 있어도 됩니다 — 비어 있는 자리가 곧 확인할 자리입니다. 관계 목록은 넣고 싶을 때만 넣습니다. 대장은 저장되지도 전송되지도 않습니다.": "One item per line. Holder and rights are enough; other columns may be empty — an empty cell is a place to check. Relations are optional. Nothing is stored or sent.",
"확인할 자리": "Place to check",
"확인할 자리 8곳": "8 places to check"
};
  var RULES = [];
  var TITLE_EN = "Rightmark — May I publish this record?";
  var META_EN = {"description": "Paste a provenance ledger and Rightmark sorts items into clear, conditional, inquire and hold, then builds a per-holder permission request list. The ledger never leaves the browser.", "og:locale": "en_US", "og:title": "May I publish this record?", "og:description": "Rights unknown, broken provenance, missing credit terms and unsupported relations — counted into a per-holder permission list. Nothing is sent.", "twitter:title": "Rightmark — May I publish this record?", "twitter:description": "Sort a rights and provenance ledger into what you may publish and what you must ask. Inside your browser.", "og:image:alt": "Rightmark screen — rights verdicts per record and a permission list by holder"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
