// Fits the beauty weights to the responses.
//
// The model is Bradley–Terry with features (a logistic regression on feature
// differences): a reader prefers proof A to proof B with probability
//   sigmoid( w · (x(A) - x(B)) ).
// The fit is the maximum a posteriori estimate under a Gaussian prior centred on
// the literature weights, found by Newton's method (the objective is concave, so
// there is a single maximum). Uncertainty comes from the curvature at the maximum.

(function () {
  "use strict";

  const D = window.BEAUTY;
  const F = D.features;
  const K = F.length;
  const $ = (id) => document.getElementById(id);

  const LEVEL_LABELS = {
    school: "High school or below", "ug-early": "Early undergraduate", "ug-advanced": "Advanced undergraduate",
    grad: "Graduate student", phd: "PhD or faculty", other: "Something else", "": "Did not say"
  };
  // The hardest tier of pairs each background is shown (must match app.js).
  const LEVEL_TIER = { school: 1, "ug-early": 2, "ug-advanced": 3, grad: 3, phd: 3, other: 2, "": 1 };

  // proof id -> its feature vector, pair and position in the pair
  const PROOFS = {};
  for (const pair of D.pairs) pair.proofs.forEach((q, i) => {
    PROOFS[q.id] = { id: q.id, pair: pair.id, index: i, x: F.map((f) => Number(q.features[f.key] || 0)) };
  });

  const PAIR_INFO = {};
  for (const pair of D.pairs) PAIR_INFO[pair.id] = { field: pair.field, tier: pair.tier };
  const FIELD_LABEL = Object.fromEntries((D.fields || []).map((f) => [f.key, f.label]));

  const prior = F.map((f) => f.prior);
  let current = prior.slice();
  let fitted = null;      // { w, sd }
  let hidden = null;      // weights used to simulate responses, if simulated
  let raw = [];           // every loaded record, normalized
  let sourceName = "";

  // ---------- numbers ----------

  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const sigmoid = (z) => 1 / (1 + Math.exp(-z));
  // log(sigmoid(z)), computed without overflow
  const logSigmoid = (z) => (z >= 0 ? -Math.log1p(Math.exp(-z)) : z - Math.log1p(Math.exp(z)));

  // Solves M y = b by Gaussian elimination with partial pivoting (M is small).
  function solve(M, b) {
    const n = b.length;
    const A = M.map((row, i) => row.concat([b[i]]));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]];
      for (let r = c + 1; r < n; r++) {
        const m = A[r][c] / A[c][c];
        for (let k = c; k <= n; k++) A[r][k] -= m * A[c][k];
      }
    }
    const y = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let s = A[r][n];
      for (let k = r + 1; k < n; k++) s -= A[r][k] * y[k];
      y[r] = s / A[r][r];
    }
    return y;
  }
  function inverseDiagonal(M) {
    const n = M.length;
    return M.map((_, i) => {
      const e = new Array(n).fill(0); e[i] = 1;
      return solve(M, e)[i];
    });
  }
  function rank(rows) {
    const A = rows.map((r) => r.slice());
    let rk = 0;
    for (let c = 0; c < K && rk < A.length; c++) {
      let p = rk;
      for (let r = rk + 1; r < A.length; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-9) continue;
      [A[rk], A[p]] = [A[p], A[rk]];
      for (let r = rk + 1; r < A.length; r++) {
        const m = A[r][c] / A[rk][c];
        for (let k = c; k < K; k++) A[r][k] -= m * A[rk][k];
      }
      rk++;
    }
    return rk;
  }

  // ---------- the fit ----------

  function objective(w, obs, lam) {
    let s = 0;
    for (const o of obs) s += o.c * logSigmoid(dot(w, o.d));
    const off = sub(w, prior);
    return s - 0.5 * lam * dot(off, off);
  }

  function fit(obs, sigma) {
    const lam = 1 / (sigma * sigma);
    let w = prior.slice();
    let H = null;
    for (let iter = 0; iter < 100; iter++) {
      const grad = sub(w, prior).map((v) => -lam * v);
      const negH = Array.from({ length: K }, (_, i) => Array.from({ length: K }, (_, j) => (i === j ? lam : 0)));
      for (const o of obs) {
        const p = sigmoid(dot(w, o.d));
        for (let i = 0; i < K; i++) {
          grad[i] += o.c * (1 - p) * o.d[i];
          for (let j = 0; j < K; j++) negH[i][j] += o.c * p * (1 - p) * o.d[i] * o.d[j];
        }
      }
      H = negH;
      const step = solve(negH, grad);
      let t = 1;
      const before = objective(w, obs, lam);
      while (t > 1e-8 && objective(w.map((v, i) => v + t * step[i]), obs, lam) < before - 1e-12) t /= 2;
      w = w.map((v, i) => v + t * step[i]);
      if (Math.sqrt(dot(step, step)) * t < 1e-10) break;
    }
    // recompute the curvature at the final point for the uncertainty
    const negH = Array.from({ length: K }, (_, i) => Array.from({ length: K }, (_, j) => (i === j ? lam : 0)));
    for (const o of obs) {
      const p = sigmoid(dot(w, o.d));
      for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) negH[i][j] += o.c * p * (1 - p) * o.d[i] * o.d[j];
    }
    const sd = inverseDiagonal(negH).map((v) => Math.sqrt(Math.max(v, 0)));
    return { w, sd };
  }

  function score(w, obs) {
    if (!obs.length) return { logLoss: NaN, accuracy: NaN };
    let ll = 0, acc = 0;
    for (const o of obs) {
      const z = dot(w, o.d);
      ll -= logSigmoid(z);
      acc += z > 0 ? 1 : z === 0 ? 0.5 : 0;
    }
    return { logLoss: ll / obs.length, accuracy: acc / obs.length };
  }

  // Fit without each pair in turn, then predict that pair.
  function leaveOnePairOut(obs, sigma) {
    const pairs = [...new Set(obs.map((o) => o.pair))];
    if (pairs.length < 2) return null;
    let ll = 0, acc = 0, n = 0;
    for (const p of pairs) {
      const train = obs.filter((o) => o.pair !== p);
      const test = obs.filter((o) => o.pair === p);
      const w = fit(train, sigma).w;
      const s = score(w, test);
      ll += s.logLoss * test.length;
      acc += s.accuracy * test.length;
      n += test.length;
    }
    return { logLoss: ll / n, accuracy: acc / n };
  }

  // ---------- loading responses ----------

  function toBool(v) {
    if (typeof v === "boolean") return v;
    const s = String(v == null ? "" : v).trim().toLowerCase();
    return s === "true" || s === "1" || s === "yes";
  }
  function normalize(r) {
    const str = (v) => (v == null ? "" : String(v)).trim();
    return {
      session: str(r.session), version: str(r.version), pair: str(r.pair),
      field: str(r.field), tier: str(r.tier), matched: toBool(r.matched),
      proofA: str(r.proofA), proofB: str(r.proofB), chosen: str(r.chosen),
      strength: str(r.strength).toLowerCase(), cantFollow: toBool(r.cantFollow),
      familiar: toBool(r.familiar), repeat: toBool(r.repeat), view: str(r.view),
      level: str(r.level), reason: str(r.reason)
    };
  }

  // A small CSV reader that handles quoted fields, commas and line breaks inside quotes.
  function parseCsv(text) {
    const rows = [];
    let row = [], field = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') quoted = false;
        else field += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(field); field = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += ch;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    const header = (rows.shift() || []).map((h) => h.trim());
    return rows
      .filter((r) => r.some((c) => c.trim() !== ""))
      .map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] == null ? "" : r[i]])));
  }

  function loadText(name, text) {
    let records;
    try {
      const t = text.trim();
      records = t.startsWith("[") || t.startsWith("{") ? [].concat(JSON.parse(t)) : parseCsv(text);
    } catch (e) {
      $("load-status").textContent = `Could not read ${name}: ${e.message}`;
      return;
    }
    raw = records.map(normalize);
    hidden = null;
    sourceName = name;
    afterLoad();
  }

  $("file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((t) => loadText(file.name, t));
  });

  // Simulated readers whose taste is the literature prior plus random noise.
  function gaussian() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  $("simulate").addEventListener("click", () => {
    hidden = prior.map((p) => p + 0.4 * gaussian());
    const records = [];
    const levels = Object.keys(LEVEL_TIER);
    for (let s = 0; s < 300; s++) {
      const session = "sim-" + s;
      const level = levels[Math.floor(Math.random() * levels.length)];
      const eligible = D.pairs.filter((p) => p.tier <= LEVEL_TIER[level]);
      for (let i = eligible.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [eligible[i], eligible[j]] = [eligible[j], eligible[i]];
      }
      const order = eligible.slice(0, 10);
      const repeatFirst = order.find((p) => p.id === D.repeatPair);
      for (const [pair, repeat] of order.map((p) => [p, false]).concat(repeatFirst ? [[repeatFirst, true]] : [])) {
        const [a, b] = Math.random() < 0.5 ? pair.proofs : [pair.proofs[1], pair.proofs[0]];
        const z = dot(hidden, sub(PROOFS[a.id].x, PROOFS[b.id].x));
        const cant = Math.random() < 0.04;
        const winner = Math.random() < sigmoid(z) ? a : b;
        records.push({
          session, version: D.version, pair: pair.id, field: pair.field, tier: pair.tier, matched: false,
          proofA: a.id, proofB: b.id,
          chosen: cant ? "" : winner.id,
          strength: cant ? "" : Math.abs(z) > 0.8 && Math.random() < 0.7 ? "clearly" : "slightly",
          cantFollow: cant, familiar: Math.random() < 0.3, repeat,
          view: Math.random() < 0.75 ? "full" : "steps", level, reason: ""
        });
      }
    }
    raw = records.map(normalize);
    sourceName = "simulated responses (300 imaginary readers)";
    afterLoad();
  });

  function afterLoad() {
    const levels = [...new Set(raw.map((r) => r.level))].sort();
    const sel = $("f-level");
    sel.innerHTML = '<option value="">Everyone</option>' +
      levels.map((l) => `<option value="${esc(l)}">${esc(LEVEL_LABELS[l] || l)}</option>`).join("");
    fitted = null;
    $("use-fit").disabled = true;
    $("fit-status").textContent = "";
    refresh();
  }

  // ---------- filtering into observations ----------

  function filtered() {
    const level = $("f-level").value;
    const view = $("f-view").value;
    const tier = $("f-tier").value;
    return raw.filter((r) =>
      (!level || r.level === level) &&
      (!tier || String((PAIR_INFO[r.pair] || {}).tier) === tier) &&
      (!view || r.view === view) &&
      (!$("f-familiar").checked || !r.familiar) &&
      ($("f-repeat").checked || !r.repeat));
  }

  function observations() {
    const slight = Math.min(1, Math.max(0, Number($("slight").value) || 0));
    const obs = [];
    const skipped = { cantFollow: 0, unknown: 0 };
    for (const r of filtered()) {
      if (r.cantFollow) { skipped.cantFollow++; continue; }
      const A = PROOFS[r.proofA], B = PROOFS[r.proofB];
      if (!A || !B || A.pair !== B.pair || (r.chosen !== r.proofA && r.chosen !== r.proofB)) { skipped.unknown++; continue; }
      const [win, lose] = r.chosen === r.proofA ? [A, B] : [B, A];
      obs.push({ d: sub(win.x, lose.x), c: r.strength === "slightly" ? slight : 1, pair: A.pair, winner: win.id });
    }
    return { obs, skipped };
  }

  // ---------- drawing ----------

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : "–");
  const pct = (v) => (Number.isFinite(v) ? Math.round(v * 100) + "%" : "–");

  function buildWeightRows() {
    const body = $("weights-table").querySelector("tbody");
    body.innerHTML = F.map((f, k) => `
      <tr class="weight-row">
        <td><span class="feature-name">${esc(f.label)}</span><div class="feature-rubric">${esc(f.rubric)}</div></td>
        <td class="num">${fmt(f.prior)}</td>
        <td class="num" id="fit-${k}">–</td>
        <td class="num" id="hid-${k}" hidden>–</td>
        <td><input type="range" id="w-${k}" min="-1.5" max="1.5" step="0.01" value="${f.prior}" aria-label="Weight for ${esc(f.label)}">
            <div class="num" id="wv-${k}">${fmt(f.prior)}</div></td>
        <td class="bar-cell"><div class="bar" id="bar-${k}"><div class="axis"></div></div></td>
      </tr>`).join("");
    F.forEach((f, k) => {
      $("w-" + k).addEventListener("input", (e) => {
        current[k] = Number(e.target.value);
        $("wv-" + k).textContent = fmt(current[k]);
        refresh();
      });
    });
  }

  // Diverging bars from a zero line: literature as a tick, fitted as a bar.
  function drawBars() {
    const max = 1.5;
    const pos = (v) => 50 + (Math.max(-max, Math.min(max, v)) / max) * 50;
    F.forEach((f, k) => {
      const bar = $("bar-" + k);
      let html = '<div class="axis"></div>';
      const pt = pos(prior[k]);
      html += `<div class="mark prior" title="Literature weight ${fmt(prior[k])}" style="left:calc(${pt}% - 1px);width:2px;top:0.1rem;height:1.3rem;background:#5a6170"></div>`;
      if (fitted) {
        const pf = pos(fitted.w[k]);
        const left = Math.min(50, pf), width = Math.abs(pf - 50);
        html += `<div class="mark fit" title="Fitted weight ${fmt(fitted.w[k])} ± ${fmt(fitted.sd[k])}" style="left:${left}%;width:${width}%;top:0.45rem;height:0.6rem;background:#2f5bd3;border-radius:${fitted.w[k] >= 0 ? "0 4px 4px 0" : "4px 0 0 4px"}"></div>`;
      }
      bar.innerHTML = html;
      $("fit-" + k).textContent = fitted ? `${fmt(fitted.w[k])} ± ${fmt(fitted.sd[k])}` : "–";
      $("hid-" + k).hidden = !hidden;
      $("hid-" + k).textContent = hidden ? fmt(hidden[k]) : "–";
    });
    $("hidden-head").hidden = !hidden;
  }

  function metric(value, label) {
    return `<div class="metric"><b>${value}</b><span>${label}</span></div>`;
  }

  function drawMetrics(obs) {
    const sPrior = score(prior, obs), sCur = score(current, obs);
    const sFit = fitted ? score(fitted.w, obs) : null;
    const cv = fitted ? fitted.cv : null;

    // consistency on the repeated pair: same reader, same pair, both answers given
    const bySession = {};
    for (const r of raw) {
      if (r.pair !== D.repeatPair || r.cantFollow || !r.chosen) continue;
      (bySession[r.session] = bySession[r.session] || {})[r.repeat ? "second" : "first"] = r.chosen;
    }
    const both = Object.values(bySession).filter((s) => s.first && s.second);
    const same = both.filter((s) => s.first === s.second).length;

    $("metrics").innerHTML = [
      metric(obs.length, "judgments used"),
      metric(fmt(sPrior.logLoss, 3), "log-loss, literature weights"),
      metric(fmt(sCur.logLoss, 3), "log-loss, your weights"),
      metric(sFit ? fmt(sFit.logLoss, 3) : "–", "log-loss, fitted weights"),
      metric(cv ? fmt(cv.logLoss, 3) : "–", "log-loss, fitted, leaving each pair out"),
      metric(pct(sPrior.accuracy), "choices the literature weights predict"),
      metric(sFit ? pct(sFit.accuracy) : "–", "choices the fitted weights predict"),
      metric(cv ? pct(cv.accuracy) : "–", "predicted, leaving each pair out"),
      D.repeatPair ? metric(both.length ? pct(same / both.length) : "–", `same choice on the repeated pair (${both.length} readers)`) : ""
    ].join("");
  }

  function drawPairs(obs) {
    const rows = D.pairs.map((pair) => {
      const [p0, p1] = pair.proofs;
      const mine = obs.filter((o) => o.pair === pair.id);
      const n = mine.length;
      const k0 = mine.filter((o) => o.winner === p0.id).length;
      const d = sub(PROOFS[p0.id].x, PROOFS[p1.id].x);
      const pr = (w) => pct(sigmoid(dot(w, d)));
      return `<tr><td>${esc(pair.id)}</td><td>${esc(FIELD_LABEL[pair.field] || pair.field)}</td><td class="num">${esc(pair.tier)}</td><td>${esc(p0.id)} <span class="note">vs</span> ${esc(p1.id)}</td>
        <td class="num">${n}</td><td class="num">${n ? pct(k0 / n) : "–"}</td>
        <td class="num">${pr(prior)}</td><td class="num">${fitted ? pr(fitted.w) : "–"}</td><td class="num">${pr(current)}</td></tr>`;
    });
    $("pairs-table").innerHTML = `<thead><tr><th>Pair</th><th>Field</th><th class="num">Level</th><th>First proof vs second</th><th class="num">Judgments</th>
      <th class="num">Chose first</th><th class="num">Literature predicts</th><th class="num">Fitted predicts</th><th class="num">Yours predict</th></tr></thead>
      <tbody>${rows.join("")}</tbody>`;
  }

  function drawScores() {
    const head = F.map((f) => `<th class="num" title="${esc(f.rubric)}">${esc(f.label)}</th>`).join("");
    const rows = [];
    for (const pair of D.pairs) for (const q of pair.proofs) {
      const x = PROOFS[q.id].x;
      rows.push(`<tr><td>${esc(q.id)}</td>${x.map((v) => `<td class="num">${v}</td>`).join("")}<td class="num"><b>${fmt(dot(current, x))}</b></td></tr>`);
    }
    $("scores-table").innerHTML = `<thead><tr><th>Proof</th>${head}<th class="num">Score</th></tr></thead><tbody>${rows.join("")}</tbody>`;
  }

  function drawReasons() {
    const rs = filtered().filter((r) => r.reason);
    if (!rs.length) {
      $("reasons-table").innerHTML = `<tbody><tr><td class="note">No written reasons in the responses loaded.</td></tr></tbody>`;
      return;
    }
    $("reasons-table").innerHTML = `<thead><tr><th>Pair</th><th>Chose</th><th>How much</th><th>View</th><th>Reason</th></tr></thead><tbody>` +
      rs.map((r) => `<tr><td>${esc(r.pair)}</td><td>${esc(r.chosen)}</td><td>${esc(r.strength)}</td><td>${esc(r.view)}</td><td>${esc(r.reason)}</td></tr>`).join("") +
      "</tbody>";
  }

  function drawRankNote(obs) {
    const seen = [...new Set(obs.map((o) => o.pair))];
    const rows = D.pairs.filter((p) => seen.includes(p.id)).map((p) => sub(PROOFS[p.proofs[0].id].x, PROOFS[p.proofs[1].id].x));
    const r = rank(rows);
    if (!obs.length) { $("rank-note").innerHTML = ""; return; }
    $("rank-note").innerHTML = r < K
      ? `<p class="warning">The responses cover ${seen.length} pair${seen.length === 1 ? "" : "s"}, so they can only inform ${r} of the ${K} independent directions in which the weights could move. In the remaining directions the fitted weights stay exactly where the literature put them, and the ± figures there just repeat the leash \\(\\sigma\\). To learn all ${K} weights you need pairs whose feature differences vary independently of one another.</p>`
      : `<p class="status">The pairs in these responses vary in all ${K} directions, so every weight is informed by the data.</p>`;
    if (window.renderMathInElement) window.renderMathInElement($("rank-note"), { delimiters: [{ left: "\\(", right: "\\)", display: false }] });
  }

  function refresh() {
    const { obs, skipped } = observations();
    if (raw.length) {
      const sessions = new Set(raw.map((r) => r.session)).size;
      $("load-status").textContent =
        `Loaded ${raw.length} answers from ${sessions} reader${sessions === 1 ? "" : "s"} (${sourceName}). ` +
        `Using ${obs.length}; left out ${skipped.cantFollow} marked “can’t follow”` +
        (skipped.unknown ? ` and ${skipped.unknown} that name proofs not in pairs.js` : "") +
        `, plus any removed by the filters.`;
    }
    drawBars();
    drawRankNote(obs);
    drawMetrics(obs);
    drawPairs(obs);
    drawScores();
    drawReasons();
  }

  // ---------- buttons ----------

  $("fit").addEventListener("click", () => {
    const { obs } = observations();
    if (!obs.length) { $("fit-status").textContent = "Load responses first; there is nothing to fit yet."; return; }
    const sigma = Math.max(0.05, Number($("sigma").value) || 0.5);
    fitted = fit(obs, sigma);
    fitted.cv = leaveOnePairOut(obs, sigma);  // computed once per fit, not on every slider move
    $("use-fit").disabled = false;
    $("fit-status").textContent = `Fitted to ${obs.length} judgments with leash σ = ${sigma}.`;
    refresh();
  });

  $("use-fit").addEventListener("click", () => {
    if (!fitted) return;
    current = fitted.w.slice();
    F.forEach((f, k) => { $("w-" + k).value = current[k]; $("wv-" + k).textContent = fmt(current[k]); });
    refresh();
  });

  $("reset").addEventListener("click", () => {
    current = prior.slice();
    F.forEach((f, k) => { $("w-" + k).value = current[k]; $("wv-" + k).textContent = fmt(current[k]); });
    refresh();
  });

  $("download").addEventListener("click", () => {
    const out = {
      version: D.version,
      sigma: Number($("sigma").value),
      slightlyCountsAs: Number($("slight").value),
      judgments: observations().obs.length,
      features: F.map((f, k) => ({
        key: f.key, literature: f.prior,
        fitted: fitted ? +fitted.w[k].toFixed(4) : null,
        fittedSd: fitted ? +fitted.sd[k].toFixed(4) : null,
        yours: +current[k].toFixed(4)
      }))
    };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `beauty-weights-${D.version}.json`;
    document.body.appendChild(a); a.click(); a.remove();
  });

  for (const id of ["f-level", "f-view", "f-tier", "f-familiar", "f-repeat", "slight", "sigma"]) {
    $(id).addEventListener("change", () => { fitted = null; $("use-fit").disabled = true; $("fit-status").textContent = "The settings changed; fit again to update the fitted weights."; refresh(); });
  }

  // ---------- start ----------

  buildWeightRows();
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }],
      throwOnError: false
    });
  }
  refresh();

  // For testing from an automated browser.
  window.__analysis = { fit, score, leaveOnePairOut, parseCsv, loadText, get fitted() { return fitted; }, get hidden() { return hidden; }, observations };
})();
