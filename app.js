// The comparison study: shows pairs of proofs, records which one each reader
// finds more beautiful, and sends each answer to the Google Sheet as it is given.
// Proofs and features live in pairs.js; settings live in config.js.

(function () {
  "use strict";

  const CONFIG = window.SURVEY_CONFIG || {};
  const DATA = window.BEAUTY;
  const $ = (id) => document.getElementById(id);

  const PAIRS_PER_SESSION = Math.max(1, Math.floor(Number(CONFIG.pairsPerSession) || 10));

  // Background answers, and the hardest tier of pairs each one is shown.
  //   tier 1: nothing beyond high school; 2: calculus, linear algebra, first proofs;
  //   3: advanced undergraduate.
  const LEVELS = [
    ["school", "High school or below", 1],
    ["ug-early", "Early undergraduate (calculus, linear algebra, a first proofs course)", 2],
    ["ug-advanced", "Advanced undergraduate (analysis, abstract algebra, topology)", 3],
    ["grad", "Graduate student", 3],
    ["phd", "PhD or faculty", 3],
    ["other", "Something else", 2]
  ];
  const NO_ANSWER_TIER = 1;
  const AREAS = DATA.fields.map((f) => [f.key, f.label]);

  // ---------- small helpers ----------

  function randomInt(n) {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % n;
  }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function newId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const a = new Uint32Array(4);
    crypto.getRandomValues(a);
    return Array.from(a, (x) => x.toString(16).padStart(8, "0")).join("-");
  }
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function renderMath(el) {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false
    });
  }
  // A displayed formula wider than its page is scaled down to fit, so no part
  // of a proof is hidden behind a scroll bar.
  function fitDisplays(root) {
    // On narrow screens short inline formulas are kept on one line (see style.css);
    // a formula too long for that is allowed to break, as TeX would break it.
    for (const el of root.querySelectorAll(".page-body .katex, .theorem .katex")) {
      if (el.closest(".katex-display")) continue;
      el.classList.remove("breakable");
      const box = el.closest("p, li");
      if (box && el.getBoundingClientRect().width > box.clientWidth * 0.6) el.classList.add("breakable");
    }
    for (const el of root.querySelectorAll(".katex-display")) {
      el.style.fontSize = "";
      let scale = 1;
      for (let i = 0; i < 4; i++) {   // a few passes, since not every part of a formula scales exactly
        const ratio = el.scrollWidth / el.clientWidth;
        if (!(ratio > 1.005) || scale <= 0.6) break;
        scale = Math.max(0.6, (scale * 0.98) / ratio);
        el.style.fontSize = scale + "em";
      }
    }
  }
  // KaTeX loads some fonts only when a formula first needs them, which changes widths.
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", () => fitDisplays(document.body));
  }
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => fitDisplays(document.body), 150);
  });

  function show(screenId) {
    for (const el of document.querySelectorAll(".screen")) el.hidden = el.id !== screenId;
    window.scrollTo(0, 0);
  }

  // ---------- choosing the pairs for this reader ----------
  // 1. Only pairs at or below the reader's tier are eligible.
  // 2. For each area the reader picked, one pair from that area, at the hardest
  //    tier available to them.
  // 3. The rest are drawn at random from the eligible pairs, favouring the
  //    reader's own tier (weight 3), then the tier below (2), then the rest (1).
  // 4. The chosen pairs are shown in random order, each with its two proofs
  //    randomly assigned to A and B.

  function tierFor(level) {
    const row = LEVELS.find((l) => l[0] === level);
    return row ? row[2] : NO_ANSWER_TIER;
  }

  function choosePairs(level, areas, n) {
    const maxTier = tierFor(level);
    const eligible = DATA.pairs.filter((p) => p.tier <= maxTier);
    const chosen = [];
    const matched = new Set();
    for (const area of shuffle(areas)) {
      if (chosen.length >= n) break;
      const inField = eligible.filter((p) => p.field === area && !chosen.includes(p));
      if (!inField.length) continue;
      const best = Math.max(...inField.map((p) => p.tier));
      const pick = shuffle(inField.filter((p) => p.tier === best))[0];
      chosen.push(pick);
      matched.add(pick.id);
    }
    const pool = eligible.filter((p) => !chosen.includes(p));
    while (chosen.length < n && pool.length) {
      const weights = pool.map((p) => (p.tier === maxTier ? 3 : p.tier === maxTier - 1 ? 2 : 1));
      let r = randomInt(weights.reduce((a, b) => a + b, 0));
      let i = 0;
      while (r >= weights[i]) { r -= weights[i]; i += 1; }
      chosen.push(pool[i]);
      pool.splice(i, 1);
    }
    return { pairs: shuffle(chosen), matched, maxTier };
  }

  function buildTrials(level, areas) {
    const { pairs, matched } = choosePairs(level, areas, PAIRS_PER_SESSION);
    const order = pairs.slice();
    // The repeat pair, if any, goes in the first half so that its second showing is far away.
    const r = order.findIndex((p) => p.id === DATA.repeatPair);
    const half = Math.floor(order.length / 2);
    if (r >= half && half > 0) {
      const k = randomInt(half);
      [order[r], order[k]] = [order[k], order[r]];
    }
    const trials = order.map((pair) => {
      const flip = randomInt(2) === 1;
      return {
        pair,
        proofs: flip ? [pair.proofs[1], pair.proofs[0]] : pair.proofs.slice(),
        repeat: false,
        matched: matched.has(pair.id)
      };
    });
    const first = trials.find((t) => t.pair.id === DATA.repeatPair);
    if (first) trials.push({ pair: first.pair, proofs: [first.proofs[1], first.proofs[0]], repeat: true, matched: first.matched });
    return trials;
  }

  // ---------- state ----------

  const session = newId();
  let trials = [];
  const records = [];
  const background = { level: "", areas: [] };
  let index = 0;
  let view = "full";           // "full" or "steps"; one switch governs both proofs
  let chosen = null;           // 0 or 1
  let strength = "";           // "slightly" or "clearly"
  let toggles = 0;
  let trialStart = 0;
  let modeStart = 0;
  let msInMode = { full: 0, steps: 0 };
  let finished = false;

  // ---------- screen 1: consent ----------

  $("n-pairs").textContent = PAIRS_PER_SESSION;
  $("minutes").textContent = CONFIG.minutes || `${Math.round(PAIRS_PER_SESSION * 1.5)} to ${PAIRS_PER_SESSION * 2}`;
  if (CONFIG.researcher) $("byline-researcher").textContent = ", run by " + CONFIG.researcher;
  if (CONFIG.contact) $("contact-line").textContent = " Questions can go to " + CONFIG.contact + ".";
  $("consent-box").addEventListener("change", (e) => { $("start").disabled = !e.target.checked; });
  $("start").addEventListener("click", () => {
    if (!$("consent-box").checked) return;
    show("screen-background");
  });

  // ---------- screen 2: background ----------

  for (const [value, label] of LEVELS) {
    const l = document.createElement("label");
    l.className = "check";
    l.innerHTML = `<input type="radio" name="level" value="${value}"><span>${escapeHtml(label)}</span>`;
    $("level-choices").appendChild(l);
  }
  for (const [value, label] of AREAS) {
    const l = document.createElement("label");
    l.className = "check";
    l.innerHTML = `<input type="checkbox" name="area" value="${value}"><span>${escapeHtml(label)}</span>`;
    $("area-choices").appendChild(l);
  }
  $("to-pairs").addEventListener("click", () => {
    if (trials.length) return;   // already started
    const lv = document.querySelector('input[name="level"]:checked');
    background.level = lv ? lv.value : "";
    background.areas = [...document.querySelectorAll('input[name="area"]:checked')].map((x) => x.value);
    trials = buildTrials(background.level, background.areas);
    show("screen-compare");
    startTrial();
  });

  // ---------- screen 3: a single comparison ----------

  function proofHtml(proof, letter) {
    const qed = '<span class="qed" aria-label="end of proof">\\(\\square\\)</span>';
    if (view === "full") {
      const paras = proof.full.trim().split(/\n\s*\n/).map((p) => escapeHtml(p.trim()));
      paras[0] = `<em class="runin">Proof ${letter}.</em> ` + paras[0];
      paras[paras.length - 1] += qed;
      return paras.map((p) => `<p>${p}</p>`).join("");
    }
    const items = proof.steps.map((s) => `<li>${escapeHtml(s)}</li>`);
    items[items.length - 1] = items[items.length - 1].replace(/<\/li>$/, qed + "</li>");
    return `<p><em class="runin">Proof ${letter}, in steps.</em></p><ol class="steps">${items.join("")}</ol>`;
  }

  function drawProofs() {
    const t = trials[index];
    ["A", "B"].forEach((letter, i) => {
      const body = $("body-" + i);
      body.innerHTML = proofHtml(t.proofs[i], letter);
      body.classList.toggle("is-steps", view === "steps");
      renderMath(body);
      fitDisplays(body);
    });
  }

  function startTrial() {
    const t = trials[index];
    chosen = null;
    strength = "";
    toggles = 0;
    msInMode = { full: 0, steps: 0 };
    trialStart = modeStart = performance.now();

    $("progress").textContent = `Pair ${index + 1} of ${trials.length}`;
    $("progress-bar").style.width = `${(index / trials.length) * 100}%`;
    $("theorem").innerHTML = `<strong>Theorem.</strong> <em>${escapeHtml(t.pair.theorem)}</em>`;
    renderMath($("theorem"));
    drawProofs();

    for (const i of [0, 1]) {
      $("choose-" + i).setAttribute("aria-pressed", "false");
      $("page-" + i).classList.remove("is-chosen", "is-other");
    }
    for (const b of ["strength-slightly", "strength-clearly"]) $(b).setAttribute("aria-pressed", "false");
    $("reason").value = "";
    $("familiar").checked = false;
    $("verdict").hidden = true;
    $("next").disabled = true;
    $("next").textContent = index === trials.length - 1 ? "Finish" : "Next pair";
    window.scrollTo(0, 0);
  }

  function setView(mode) {
    if (mode === view) return;
    const now = performance.now();
    msInMode[view] += now - modeStart;
    modeStart = now;
    view = mode;
    toggles += 1;
    $("view-full").setAttribute("aria-pressed", String(mode === "full"));
    $("view-steps").setAttribute("aria-pressed", String(mode === "steps"));
    drawProofs();
  }
  $("view-full").addEventListener("click", () => setView("full"));
  $("view-steps").addEventListener("click", () => setView("steps"));

  function choose(i) {
    if (finished) return;
    chosen = i;
    for (const j of [0, 1]) {
      $("choose-" + j).setAttribute("aria-pressed", String(j === i));
      $("page-" + j).classList.toggle("is-chosen", j === i);
      $("page-" + j).classList.toggle("is-other", j !== i);
    }
    $("strength-legend").textContent = `How much more beautiful is proof ${i === 0 ? "A" : "B"}?`;
    const wasHidden = $("verdict").hidden;
    $("verdict").hidden = false;
    $("next").disabled = !strength;
    if (wasHidden) $("verdict").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  }
  $("choose-0").addEventListener("click", () => choose(0));
  $("choose-1").addEventListener("click", () => choose(1));

  function setStrength(s) {
    strength = s;
    $("strength-slightly").setAttribute("aria-pressed", String(s === "slightly"));
    $("strength-clearly").setAttribute("aria-pressed", String(s === "clearly"));
    $("next").disabled = chosen === null;
  }
  $("strength-slightly").addEventListener("click", () => setStrength("slightly"));
  $("strength-clearly").addEventListener("click", () => setStrength("clearly"));

  function finishTrial(cantFollow) {
    if (finished || !trials.length) return;
    // A complete answer needs a proof and a strength.
    if (!cantFollow && (chosen === null || !strength)) return;
    // Ignore a second click that lands on the next pair before the reader could see it.
    if (performance.now() - trialStart < 600) return;
    const t = trials[index];
    const now = performance.now();
    msInMode[view] += now - modeStart;
    const record = {
      timestamp: new Date().toISOString(),
      session,
      version: DATA.version,
      trial: index + 1,
      pair: t.pair.id,
      field: t.pair.field,
      tier: t.pair.tier,
      matched: t.matched,
      proofA: t.proofs[0].id,
      proofB: t.proofs[1].id,
      chosen: cantFollow ? "" : t.proofs[chosen].id,
      strength: cantFollow ? "" : strength,
      cantFollow: cantFollow,
      familiar: $("familiar").checked,
      reason: cantFollow ? "" : $("reason").value.trim().slice(0, 1500),
      view: view,
      toggles: toggles,
      msFull: Math.round(msInMode.full),
      msSteps: Math.round(msInMode.steps),
      ms: Math.round(now - trialStart),
      repeat: t.repeat,
      level: background.level,
      areas: background.areas.join("; ")
    };
    records.push(record);
    send(record);
    index += 1;
    if (index < trials.length) startTrial();
    else finish();
  }
  $("next").addEventListener("click", () => finishTrial(false));
  $("cant-follow").addEventListener("click", () => finishTrial(true));

  // Each answer is sent on its own, so a reader who stops halfway still counts.
  // "no-cors" is how a static page talks to Apps Script: the answer is written
  // to the sheet, but the page is not allowed to read the reply.
  function send(record) {
    if (!CONFIG.endpoint) return;
    try {
      fetch(CONFIG.endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(record),
        keepalive: true
      }).catch(() => {});
    } catch (e) { /* a failed send should never block the reader */ }
  }

  // ---------- screen 4: thanks ----------

  function priorScore(proofId) {
    for (const p of DATA.pairs) for (const q of p.proofs) {
      if (q.id === proofId) return DATA.features.reduce((s, f) => s + f.prior * (q.features[f.key] || 0), 0);
    }
    return 0;
  }

  function finish() {
    finished = true;
    $("next").disabled = true;
    show("screen-done");
    const judged = records.filter((r) => !r.cantFollow && !r.repeat);
    let agree = 0;
    for (const r of judged) {
      const other = r.chosen === r.proofA ? r.proofB : r.proofA;
      if (priorScore(r.chosen) > priorScore(other)) agree += 1;
    }
    let text = "";
    if (judged.length) {
      text = `A scoring rule built from the philosophical literature on mathematical beauty picked the same proof as you in ${agree} of ${judged.length} pair${judged.length === 1 ? "" : "s"}.`;
    }
    const rep = records.filter((r) => r.pair === DATA.repeatPair && !r.cantFollow);
    if (rep.length === 2) {
      text += rep[0].chosen === rep[1].chosen
        ? " One pair was shown twice, and you chose the same proof both times."
        : " One pair was shown twice, and you chose differently the second time, which is common when two proofs are close.";
    }
    $("agreement").textContent = text;

    if (!CONFIG.endpoint) {
      $("done-message").textContent = "That is the last pair.";
      $("preview-box").hidden = false;
      $("download").addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(records, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `responses-${session.slice(0, 8)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    }
  }

  // For testing: lets an automated browser read the answers so far.
  window.__survey = {
    records,
    get trials() { return trials; },
    choosePairs,
    tierFor
  };
})();
