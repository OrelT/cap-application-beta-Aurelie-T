// Application pédagogique bêta — La structuration de la couleur (3e TQ)
// Stockage 100 % local (localStorage) — zéro serveur, zéro compte, zéro frustration

(function () {
  "use strict";

  // ==================== STATE & LOCAL STORAGE (RGPD) ====================
  const TEXT_SCALES = [90, 100, 115, 130, 145];

  const defaultState = () => ({
    unlocked: false,
    largeText: false,
    textScale: 100,
    highContrast: false,
    flashcards: {}, // { 1: "ok" | "review", ... }
    qcmBest: {},    // { "qcm-1": { score, total, pct }, ... }
    qcmMissed: [],  // [cardId, ...]
    qcmSaved: null, // { lvlId, questions, idx, score, wrongQuestions, isRetryErrors, savedAt } — valid 2 hours!
    laboBest: {},   // { "labo-cercle-1": { score, total, pct }, ... }
    laboMissed: [], // [{ label, cardId, paperRef }, ...]
    history: []     // [{ label, pct, date }]
  });

  const QCM_SAVE_TTL_MS = 2 * 60 * 60 * 1000; // 2 heures

  function getValidSavedQcm() {
    if (!state.qcmSaved) return null;
    if (Date.now() - state.qcmSaved.savedAt > QCM_SAVE_TTL_MS) {
      state.qcmSaved = null;
      saveState();
      return null;
    }
    return state.qcmSaved;
  }

  function persistActiveQcm() {
    if (!activeQcm) return;
    state.qcmSaved = {
      lvlId: activeQcm.lvl.id,
      questions: activeQcm.questions,
      idx: activeQcm.idx,
      score: activeQcm.score,
      wrongQuestions: activeQcm.wrongQuestions,
      isRetryErrors: activeQcm.isRetryErrors,
      savedAt: Date.now()
    };
    saveState();
  }

  function clearSavedQcm() {
    state.qcmSaved = null;
    saveState();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKey);
      if (!raw) return defaultState();
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
    } catch (e) {}
  }

  let state = loadState();

  function colorByName(name) {
    return WHEEL_COLORS.find((c) => c.name === name);
  }

  function cardRefText(cardId) {
    const c = FLASHCARDS.find((x) => x.id === cardId);
    return c ? `Flashcard ${c.id} (${c.title}) • Cours papier : ${c.paperRef}` : "Théorie 3.5.9 & Fiches 3.5.8";
  }

  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/['’]/g, " ");
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getTrackedLaboIds() {
    // Excludes optional "duo" bonus from mastery score!
    return [
      ...LABO_CONFIG.cercle.map((x) => x.id),
      ...LABO_CONFIG.melanges.map((x) => x.id),
      ...LABO_CONFIG.temperatures.map((x) => x.id),
      ...LABO_CONFIG.duel.map((x) => x.id),
      ...LABO_CONFIG.detective.map((x) => x.id),
      ...LABO_CONFIG.commandes.map((x) => x.id)
    ];
  }

  function computeGlobalStats() {
    const fcOk = FLASHCARDS.filter((c) => state.flashcards[c.id] === "ok").length;
    const qcmSum = QCM_LEVELS.reduce((acc, l) => acc + ((state.qcmBest[l.id] && state.qcmBest[l.id].score) || 0), 0);
    const qcmTot = QCM_LEVELS.reduce((acc, l) => acc + l.questions.length, 0);

    const allLaboIds = getTrackedLaboIds();
    let laboValidated = 0;
    let laboPctSum = 0;
    allLaboIds.forEach((id) => {
      const b = state.laboBest[id];
      if (b) {
        laboPctSum += b.pct;
        if (b.pct >= 70) laboValidated++;
      }
    });

    const fcPct = (fcOk / FLASHCARDS.length) * 100;
    const qcmPct = (qcmSum / qcmTot) * 100;
    const laboPct = laboPctSum / allLaboIds.length;
    const globalPct = Math.round((fcPct * 0.25) + (qcmPct * 0.30) + (laboPct * 0.45));
    return { fcOk, qcmSum, qcmTot, laboValidated, laboTotal: allLaboIds.length, globalPct };
  }

  function recordHistory(label, pct) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    state.history.push({ label, pct, date: `${now.getDate()}/${now.getMonth() + 1} ${hh}h${mm}` });
    if (state.history.length > 10) state.history = state.history.slice(-10);
    saveState();
  }

  function starsForPct(pct) {
    if (pct === undefined || pct === null) return "☆☆☆";
    if (pct >= 90) return "★★★";
    if (pct >= 70) return "★★☆";
    if (pct >= 40) return "★☆☆";
    return "☆☆☆";
  }

  // ==================== 1. UNLOCK & ACCESS CONTROL ====================
  function checkInitialAccess() {
    applyAccessibilityPrefs();
    const params = new URLSearchParams(window.location.search);
    const token = (params.get("acces") || params.get("code") || "").trim().toUpperCase();
    if (token === APP_CONFIG.accessCode.toUpperCase()) {
      state.unlocked = true;
      saveState();
    }
    renderLockState();
  }

  function renderLockState() {
    const lockEl = document.getElementById("lock-screen");
    const shellEl = document.getElementById("app-shell");
    if (state.unlocked) {
      lockEl.hidden = true;
      shellEl.hidden = false;
      applyAccessibilityPrefs();
      updateHomeView();
    } else {
      lockEl.hidden = false;
      shellEl.hidden = true;
    }
  }

  document.getElementById("unlock-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("access-code-input").value.trim().toUpperCase();
    const err = document.getElementById("lock-error");
    if (val === APP_CONFIG.accessCode.toUpperCase()) {
      err.hidden = true;
      state.unlocked = true;
      saveState();
      renderLockState();
    } else {
      err.hidden = false;
    }
  });

  // ==================== 2. NAVIGATION & ACCESSIBILITY ====================
  function getNormalizedScale() {
    if (typeof state.textScale === "number" && TEXT_SCALES.includes(state.textScale)) {
      return state.textScale;
    }
    return state.largeText ? 115 : 100;
  }

  function applyAccessibilityPrefs() {
    const scale = getNormalizedScale();
    state.textScale = scale;
    const root = document.documentElement;
    root.dataset.textScale = String(scale);
    root.classList.toggle("high-contrast", !!state.highContrast);

    const lbl = document.getElementById("btn-font-reset");
    const btnDec = document.getElementById("btn-font-dec");
    const btnInc = document.getElementById("btn-font-inc");
    const btnContrast = document.getElementById("btn-contrast-toggle");

    if (lbl) lbl.textContent = `${scale}%`;
    if (btnDec) btnDec.disabled = scale <= TEXT_SCALES[0];
    if (btnInc) btnInc.disabled = scale >= TEXT_SCALES[TEXT_SCALES.length - 1];
    if (btnContrast) {
      btnContrast.classList.toggle("active", !!state.highContrast);
      btnContrast.setAttribute("aria-pressed", state.highContrast ? "true" : "false");
    }
  }

  document.getElementById("btn-font-dec").addEventListener("click", () => {
    const idx = TEXT_SCALES.indexOf(getNormalizedScale());
    if (idx > 0) {
      state.textScale = TEXT_SCALES[idx - 1];
      state.largeText = state.textScale > 100;
      saveState();
      applyAccessibilityPrefs();
    }
  });

  document.getElementById("btn-font-inc").addEventListener("click", () => {
    const idx = TEXT_SCALES.indexOf(getNormalizedScale());
    if (idx >= 0 && idx < TEXT_SCALES.length - 1) {
      state.textScale = TEXT_SCALES[idx + 1];
      state.largeText = state.textScale > 100;
      saveState();
      applyAccessibilityPrefs();
    }
  });

  document.getElementById("btn-font-reset").addEventListener("click", () => {
    state.textScale = 100;
    state.largeText = false;
    saveState();
    applyAccessibilityPrefs();
  });

  document.getElementById("btn-contrast-toggle").addEventListener("click", () => {
    state.highContrast = !state.highContrast;
    saveState();
    applyAccessibilityPrefs();
  });

  let duoTimerInterval = null;
  let duoAutoNextTimeout = null;

  function clearDuoTimers() {
    if (duoTimerInterval) { clearInterval(duoTimerInterval); duoTimerInterval = null; }
    if (duoAutoNextTimeout) { clearTimeout(duoAutoNextTimeout); duoAutoNextTimeout = null; }
  }

  function switchView(viewName) {
    clearDuoTimers();
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.view === viewName);
    });
    const target = document.getElementById("view-" + viewName);
    if (target) target.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (viewName === "home") updateHomeView();
    if (viewName === "flashcards") renderFlashcard();
    if (viewName === "qcm") renderQcmPicker();
    if (viewName === "labo") renderLaboPicker();
    if (viewName === "bilan") renderBilanView();
  }

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.view));
  });

  document.getElementById("btn-home-logo").addEventListener("click", () => switchView("home"));
  document.getElementById("btn-home-goto-bilan").addEventListener("click", () => switchView("bilan"));

  document.querySelectorAll(".module-card").forEach((card) => {
    const go = () => switchView(card.dataset.goto);
    card.addEventListener("click", go);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  });

  function openFlashcardById(cardId) {
    fcFilter = "all";
    document.getElementById("fc-filter-all").classList.add("active");
    document.getElementById("fc-filter-review").classList.remove("active");
    const idx = FLASHCARDS.findIndex((c) => c.id === cardId);
    fcIndex = idx >= 0 ? idx : 0;
    fcFlipped = false;
    switchView("flashcards");
  }

  // ==================== 3. HOME VIEW ====================
  function updateHomeView() {
    const st = computeGlobalStats();
    document.getElementById("home-global-pct").textContent = st.globalPct + " %";
    document.getElementById("home-global-bar").style.width = st.globalPct + "%";
    document.getElementById("stat-fc").textContent = `${st.fcOk} / ${FLASHCARDS.length} maîtrisées`;
    document.getElementById("stat-qcm").textContent = `${st.qcmSum} / ${st.qcmTot} réussies`;
    document.getElementById("stat-labo").textContent = `${st.laboValidated} / ${st.laboTotal} défis validés`;

    const reviewCards = FLASHCARDS.filter((c) => state.flashcards[c.id] === "review" || state.qcmMissed.includes(c.id));
    const banner = document.getElementById("home-remediation-banner");
    if (reviewCards.length > 0) {
      banner.hidden = false;
      document.getElementById("home-remediation-text").textContent =
        reviewCards.slice(0, 3).map((c) => c.title).join(", ") + (reviewCards.length > 3 ? "…" : "") + ".";
    } else {
      banner.hidden = true;
    }
  }

  // ==================== 4. MODULE 1 : FLASHCARDS 3D + MICRO ====================
  let fcFilter = "all";
  let fcHideVisual = false; // false = Niv. 1 (avec visuels), true = Niv. 2 (sans visuels)
  let fcIndex = 0;
  let fcFlipped = false;
  let activeRec = null;

  function getFilteredCards() {
    if (fcFilter === "review") {
      const list = FLASHCARDS.filter((c) => state.flashcards[c.id] === "review");
      return list.length ? list : FLASHCARDS;
    }
    return FLASHCARDS;
  }

  function resetOralBox() {
    const inp = document.getElementById("fc-oral-input");
    const res = document.getElementById("fc-oral-result");
    if (inp) inp.value = "";
    if (res) { res.hidden = true; res.className = "feedback-box"; res.innerHTML = ""; }
  }

  function updateReturnToQcmBanner() {
    const saved = getValidSavedQcm();
    const banner = document.getElementById("fc-return-qcm-banner");
    if (!banner) return;
    if (saved) {
      const lvl = QCM_LEVELS.find((l) => l.id === saved.lvlId);
      banner.hidden = false;
      document.getElementById("fc-return-qcm-text").textContent =
        `${lvl ? lvl.title : "QCM"} — Question ${saved.idx + 1} / ${saved.questions.length} (sauvegardé 2 h).`;
    } else {
      banner.hidden = true;
    }
  }

  document.getElementById("btn-fc-return-qcm").addEventListener("click", () => {
    const saved = getValidSavedQcm();
    if (saved) resumeSavedQcm(saved);
    else switchView("qcm");
  });

  document.getElementById("fc-mode-visual").addEventListener("click", () => {
    fcHideVisual = false;
    fcFlipped = false;
    document.getElementById("fc-mode-visual").classList.add("active");
    document.getElementById("fc-mode-novisual").classList.remove("active");
    renderFlashcard();
  });

  document.getElementById("fc-mode-novisual").addEventListener("click", () => {
    fcHideVisual = true;
    fcFlipped = false;
    document.getElementById("fc-mode-novisual").classList.add("active");
    document.getElementById("fc-mode-visual").classList.remove("active");
    renderFlashcard();
  });

  document.getElementById("fc-kbd-btn").addEventListener("click", () => {
    const inp = document.getElementById("fc-oral-input");
    inp.focus();
    inp.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  function renderFlashcard() {
    updateReturnToQcmBanner();
    const reviewCount = FLASHCARDS.filter((c) => state.flashcards[c.id] === "review").length;
    document.getElementById("fc-review-count").textContent = reviewCount;
    if (fcFilter === "review" && reviewCount === 0) {
      fcFilter = "all";
      document.getElementById("fc-filter-all").classList.add("active");
      document.getElementById("fc-filter-review").classList.remove("active");
    }

    const list = getFilteredCards();
    if (fcIndex >= list.length) fcIndex = 0;
    const card = list[fcIndex];

    document.getElementById("fc-index-label").textContent = `Carte ${fcIndex + 1} / ${list.length}`;
    const stBadge = document.getElementById("fc-status-badge");
    const st = state.flashcards[card.id];
    stBadge.className = "status-badge" + (st === "ok" ? " ok" : st === "review" ? " review" : "");
    stBadge.textContent = st === "ok" ? "Maîtrisée ✓" : st === "review" ? "À revoir en priorité" : "À découvrir";

    document.getElementById("fc-card").classList.toggle("flipped", fcFlipped);
    document.getElementById("fc-front-bar").style.background = card.accent;
    document.getElementById("fc-back-bar").style.background = card.accent;
    document.getElementById("fc-front").style.borderColor = card.accent + "66";
    document.getElementById("fc-back").style.borderColor = card.accent + "66";

    const safeAccent = card.textAccent || card.accent;
    document.getElementById("fc-num").textContent = card.id;
    document.getElementById("fc-num").style.background = safeAccent;
    document.getElementById("fc-num-back").textContent = card.id;
    document.getElementById("fc-num-back").style.background = safeAccent;

    const img = document.getElementById("fc-img");
    const noVis = document.getElementById("fc-novisual-placeholder");
    const tagEl = document.getElementById("fc-front-tag");
    if (fcHideVisual) {
      img.hidden = true;
      noVis.hidden = false;
      tagEl.textContent = "NIVEAU 2 — MOT SEUL (SANS VISUEL)";
    } else {
      img.hidden = false;
      noVis.hidden = true;
      img.src = card.img;
      img.alt = card.title;
      tagEl.textContent = "NIVEAU 1 — MOT & VISUEL";
    }

    const tFront = document.getElementById("fc-title-front");
    tFront.textContent = card.title;
    tFront.style.color = safeAccent;

    const tBack = document.getElementById("fc-title-back");
    tBack.textContent = card.title;
    tBack.style.color = safeAccent;

    document.getElementById("fc-def-content").innerHTML = card.html;
    resetOralBox();

    const dots = document.getElementById("fc-dots");
    dots.innerHTML = "";
    list.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      const cst = state.flashcards[c.id];
      b.className = "fc-dot" + (i === fcIndex ? " active" : "") + (cst === "ok" ? " ok" : cst === "review" ? " review" : "");
      b.textContent = c.id;
      b.title = c.title;
      b.addEventListener("click", () => {
        fcIndex = i;
        fcFlipped = false;
        renderFlashcard();
      });
      dots.appendChild(b);
    });
  }

  function hasWordToken(norm, token) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9-])${escaped}([^a-z0-9-]|$)`).test(norm);
  }

  function matchConceptRule(norm, c) {
    if (c.requireAllGroups) {
      return c.requireAllGroups.every((grp) => grp.some((w) => hasWordToken(norm, w)));
    }
    let matched = false;
    if (c.any && c.any.some((w) => hasWordToken(norm, w))) {
      matched = true;
    }
    if (!matched && c.minCount) {
      const hits = c.minCount.words.filter((w) => hasWordToken(norm, w)).length;
      if (hits >= c.minCount.count) matched = true;
    }
    if (matched && c.requireAlso) {
      if (!c.requireAlso.some((w) => hasWordToken(norm, w))) matched = false;
    }
    return matched;
  }

  function evaluateOralExplanation() {
    const list = getFilteredCards();
    const card = list[fcIndex];
    const inp = document.getElementById("fc-oral-input");
    const res = document.getElementById("fc-oral-result");
    const raw = (inp.value || "").trim();
    if (!raw || raw.length < 4) {
      res.hidden = false;
      res.className = "feedback-box";
      res.innerHTML = `<div class="feedback-title">💬 Parle au micro ou écris une courte phrase avec tes mots avant de vérifier !</div>`;
      return;
    }

    const norm = normalizeText(raw).replace(/\s+/g, " ").trim();
    const rule = ORAL_RULES[card.id];
    const concepts = (rule && rule.concepts) || [];
    const redFlags = (rule && rule.redFlags) || [];

    // 1. Vérifier d'abord les contradictions / confusions de sens (prioritaire : ne JAMAIS valider une phrase fausse !)
    const detectedErrors = [];
    redFlags.forEach((rf) => {
      if (rf.regex.test(norm)) {
        if (!rf.unless || !rf.unless.test(norm)) {
          detectedErrors.push(rf.msg);
        }
      }
    });

    // Garde-fou supplémentaire : négation globale qui inverse une définition (hors carte 4 "ne peut pas être créée")
    if (card.id !== 4 && /\b(ce n est pas|n est pas|ne sont pas|n utilise pas|pas du tout)\b/.test(norm) && detectedErrors.length === 0) {
      if (!/\b(contraire|mais|plutot|alors que|tandis que|pas un noir|pas une tertiaire)\b/.test(norm)) {
        detectedErrors.push("Attention à la négation dans ta phrase : vérifie bien le sens exact par rapport à la définition officielle ci-dessous !");
      }
    }

    const found = [];
    const missing = [];
    concepts.forEach((c) => {
      if (matchConceptRule(norm, c)) found.push(c.label);
      else missing.push(c.label);
    });

    const summaryHtml = rule && rule.summary
      ? `<p style="margin:6px 0 4px; font-size:0.88rem;"><strong>Repère officiel (vérifie le sens) :</strong> ${rule.summary}</p>`
      : "";

    res.hidden = false;
    if (detectedErrors.length > 0) {
      res.className = "feedback-box ko";
      res.innerHTML = `
        <div class="feedback-title">❌ Erreur de sens repérée dans ta réponse</div>
        <p>${detectedErrors.map((m) => `• ${m}`).join("<br>")}</p>
        ${summaryHtml}
        <p style="margin:0; font-size:0.86rem;">📖 Retourne la carte pour relire la définition exacte ou consulte <strong>${card.paperRef}</strong>.</p>`;
      return;
    }

    if (found.length === concepts.length) {
      res.className = "feedback-box ok";
      res.innerHTML = `
        <div class="feedback-title">✅ Très bien (${found.length} / ${concepts.length} idées clés présentes) !</div>
        <p>Tu as bien abordé : <strong>${found.join(" ; ")}</strong>.</p>
        ${summaryHtml}
        <p style="margin:0; font-size:0.86rem;">Si ta phrase correspond bien au sens du repère officiel, clique sur « Je maîtrise ✓ » !</p>`;
    } else if (found.length >= 2) {
      res.className = "feedback-box";
      res.innerHTML = `
        <div class="feedback-title">💡 Presque complet (${found.length} / ${concepts.length} idées clés) !</div>
        <p>Bien pensé à : <strong>${found.join(" ; ")}</strong>.<br>Pour être complet(e), pense aussi à préciser : <strong>${missing.join(" ; ")}</strong>.</p>
        ${summaryHtml}
        <p style="margin:0; font-size:0.86rem;">📖 Cours papier : <strong>${card.paperRef}</strong>.</p>`;
    } else if (found.length === 1) {
      res.className = "feedback-box";
      res.innerHTML = `
        <div class="feedback-title">💡 Réponse partielle (${found.length} / ${concepts.length} idée trouvée) — à compléter</div>
        <p>Tu as donné un premier élément : <strong>${found[0]}</strong>, mais la définition n’est pas encore complète.<br>Il manque encore : <strong>${missing.join(" ; ")}</strong>.</p>
        ${summaryHtml}
        <p style="margin:0; font-size:0.86rem;">📖 Retourne la carte ou relis <strong>${card.paperRef}</strong>.</p>`;
    } else {
      res.className = "feedback-box ko";
      res.innerHTML = `
        <div class="feedback-title">❌ Pas encore (0 / ${concepts.length} idée clé) — voici les repères :</div>
        <p>Pour expliquer <strong>${card.title}</strong>, pense à préciser : <strong>${missing.join(" ; ")}</strong>.</p>
        ${summaryHtml}
        <p style="margin:0; font-size:0.86rem;">📖 Clique sur la carte pour lire le verso ou consulte <strong>${card.paperRef}</strong>.</p>`;
    }
  }

  document.getElementById("fc-oral-check").addEventListener("click", evaluateOralExplanation);
  document.getElementById("fc-oral-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); evaluateOralExplanation(); }
  });

  // Web Speech API (micro) — fr-FR + demande explicite d'autorisation micro sur mobile
  const micBtn = document.getElementById("fc-mic-btn");
  micBtn.addEventListener("click", async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const res = document.getElementById("fc-oral-result");
    if (!SR) {
      res.hidden = false;
      res.className = "feedback-box";
      res.innerHTML = `<div class="feedback-title">🎙️ Astuce dictée vocale sur GSM :</div>
        <p style="margin:0;">Ce navigateur ne supporte pas le micro web direct. <strong>Astuce qui marche sur tous les iPhone et Android :</strong> touche le champ texte ci-dessous puis appuie sur le petit <strong>micro 🎙️ de ton clavier téléphone</strong> pour dicter ta réponse à voix haute !</p>`;
      document.getElementById("fc-oral-input").focus();
      return;
    }

    if (activeRec) {
      try { activeRec.stop(); } catch (e) {}
      activeRec = null;
      micBtn.classList.remove("btn-mic-recording");
      micBtn.textContent = "🎤 Activer le micro";
      return;
    }

    // Demander explicitement l'accès micro au navigateur (déclenche la pop-up iOS/Android)
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch (permErr) {
        res.hidden = false;
        res.className = "feedback-box";
        res.innerHTML = `<div class="feedback-title">🎙️ Autorisation micro refusée sur ce navigateur</div>
          <p style="margin:0;">Autorise le micro dans les réglages du site, ou touche le champ texte ci-dessous puis utilise le <strong>micro 🎙️ intégré au clavier de ton GSM</strong> (il fonctionne toujours !).</p>`;
        document.getElementById("fc-oral-input").focus();
        return;
      }
    }

    const rec = new SR();
    rec.lang = "fr-FR";
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    activeRec = rec;

    const inp = document.getElementById("fc-oral-input");
    let finalTranscript = (inp.value || "").trim();
    if (finalTranscript) finalTranscript += " ";
    let silenceTimer = null;

    const resetSilenceTimer = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        try { rec.stop(); } catch (e) {}
      }, 7000); // s'arrête automatiquement après 7 secondes de silence
    };

    micBtn.classList.add("btn-mic-recording");
    micBtn.textContent = "⏹️ Arrêter le micro (j’écoute…)";
    res.hidden = false;
    res.className = "feedback-box";
    res.innerHTML = `<div class="feedback-title">🎙️ Micro actif — parle tranquillement !</div>
      <p style="margin:0;">Prends ton temps : le micro reste ouvert et s’arrêtera automatiquement après 7 secondes de silence (ou clique sur « ⏹️ Arrêter »).</p>`;
    resetSilenceTimer();

    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const piece = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalTranscript += piece + " ";
        else interim += piece;
      }
      inp.value = (finalTranscript + interim).trim();
      resetSilenceTimer();
    };
    rec.onerror = (ev) => {
      if (silenceTimer) clearTimeout(silenceTimer);
      if (ev && ev.error === "no-speech") return;
      res.hidden = false;
      res.className = "feedback-box";
      const code = (ev && ev.error) ? ` (${ev.error})` : "";
      res.innerHTML = `<div class="feedback-title">🎙️ Dictée web indisponible${code}</div>
        <p style="margin:0;">Ouvre le lien directement dans Safari/Chrome, ou touche le champ texte ci-dessous et utilise le <strong>micro 🎙️ de ton clavier GSM</strong> !</p>`;
    };
    rec.onend = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      activeRec = null;
      micBtn.classList.remove("btn-mic-recording");
      micBtn.textContent = "🎤 Activer le micro";
      if ((inp.value || "").trim()) {
        res.hidden = false;
        res.className = "feedback-box";
        res.innerHTML = `<div class="feedback-title">🎙️ Enregistrement terminé !</div>
          <p style="margin:0;">Relis (ou complète) ton explication ci-dessus, puis clique sur <strong>« ✓ Vérifier ma réponse »</strong> pour recevoir ton retour !</p>`;
      }
    };
    try { rec.start(); } catch (e) {}
  });

  const fcScene = document.getElementById("fc-scene");
  const toggleFlip = () => {
    fcFlipped = !fcFlipped;
    document.getElementById("fc-card").classList.toggle("flipped", fcFlipped);
  };
  fcScene.addEventListener("click", toggleFlip);
  fcScene.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleFlip(); }
  });

  document.getElementById("fc-prev").addEventListener("click", () => {
    const list = getFilteredCards();
    fcIndex = (fcIndex - 1 + list.length) % list.length;
    fcFlipped = false;
    renderFlashcard();
  });

  document.getElementById("fc-next").addEventListener("click", () => {
    const list = getFilteredCards();
    fcIndex = (fcIndex + 1) % list.length;
    fcFlipped = false;
    renderFlashcard();
  });

  function markCurrentFlashcard(status) {
    const list = getFilteredCards();
    const card = list[fcIndex];
    state.flashcards[card.id] = status;
    if (status === "ok") state.qcmMissed = state.qcmMissed.filter((id) => id !== card.id);
    saveState();
    const st = computeGlobalStats();
    if (status === "ok") recordHistory("Flashcards 3D", Math.round((st.fcOk / FLASHCARDS.length) * 100));
    fcFlipped = false;
    if (fcIndex < list.length - 1) fcIndex++;
    renderFlashcard();
  }

  document.getElementById("fc-mark-ok").addEventListener("click", () => markCurrentFlashcard("ok"));
  document.getElementById("fc-mark-review").addEventListener("click", () => markCurrentFlashcard("review"));

  document.getElementById("fc-filter-all").addEventListener("click", () => {
    fcFilter = "all"; fcIndex = 0; fcFlipped = false;
    document.getElementById("fc-filter-all").classList.add("active");
    document.getElementById("fc-filter-review").classList.remove("active");
    renderFlashcard();
  });

  document.getElementById("fc-filter-review").addEventListener("click", () => {
    const reviewCount = FLASHCARDS.filter((c) => state.flashcards[c.id] === "review").length;
    if (reviewCount === 0) return;
    fcFilter = "review"; fcIndex = 0; fcFlipped = false;
    document.getElementById("fc-filter-review").classList.add("active");
    document.getElementById("fc-filter-all").classList.remove("active");
    renderFlashcard();
  });

  // ==================== 5. MODULE 2 : QCM 3 NIVEAUX (AVEC PAUSE 2H & MÉLANGE) ====================
  let activeQcm = null;

  function shuffleQuestionOptions(qObj) {
    const pairs = qObj.options.map((txt, idx) => ({ txt, isCorrect: idx === qObj.ans }));
    const mixed = shuffle(pairs);
    return Object.assign({}, qObj, {
      options: mixed.map((p) => p.txt),
      ans: mixed.findIndex((p) => p.isCorrect)
    });
  }

  function renderQcmPicker() {
    const picker = document.getElementById("qcm-level-picker");
    document.getElementById("qcm-runner").hidden = true;
    document.getElementById("qcm-summary").hidden = true;
    picker.hidden = false;
    picker.innerHTML = "";

    const saved = getValidSavedQcm();
    const resBanner = document.getElementById("qcm-resume-banner");
    if (saved) {
      const lvl = QCM_LEVELS.find((l) => l.id === saved.lvlId);
      resBanner.hidden = false;
      document.getElementById("qcm-resume-text").textContent =
        `${lvl ? lvl.title : "QCM"} — Question ${saved.idx + 1} / ${saved.questions.length} (score actuel : ${saved.score}).`;
    } else {
      resBanner.hidden = true;
    }

    QCM_LEVELS.forEach((lvl) => {
      const best = state.qcmBest[lvl.id];
      const card = document.createElement("div");
      card.className = "level-card";
      card.innerHTML = `
        <div class="level-card-top">
          <span class="badge-level lvl-${lvl.level}">Niveau ${lvl.level}</span>
          <span class="stars">${starsForPct(best ? best.pct : null)}</span>
        </div>
        <h3>${lvl.title}</h3>
        <p>${lvl.desc}</p>
        <div class="level-best">${best ? `Meilleur score : ${best.score} / ${best.total} (${best.pct} %)` : "Pas encore tenté — 8 questions"}</div>
        <button class="btn btn-primary btn-full" type="button">${best ? "Rejouer ce niveau" : "Commencer"} →</button>
      `;
      card.querySelector("button").addEventListener("click", () => startQcmLevel(lvl, lvl.questions));
      picker.appendChild(card);
    });
  }

  function resumeSavedQcm(saved) {
    const lvl = QCM_LEVELS.find((l) => l.id === saved.lvlId) || QCM_LEVELS[0];
    activeQcm = {
      lvl,
      questions: saved.questions,
      idx: saved.idx,
      score: saved.score,
      wrongQuestions: saved.wrongQuestions || [],
      isRetryErrors: !!saved.isRetryErrors
    };
    switchView("qcm");
    document.getElementById("qcm-resume-banner").hidden = true;
    document.getElementById("qcm-level-picker").hidden = true;
    document.getElementById("qcm-summary").hidden = true;
    document.getElementById("qcm-runner").hidden = false;
    renderQcmQuestion();
  }

  document.getElementById("btn-qcm-resume").addEventListener("click", () => {
    const saved = getValidSavedQcm();
    if (saved) resumeSavedQcm(saved);
  });
  document.getElementById("btn-qcm-discard").addEventListener("click", () => {
    clearSavedQcm();
    renderQcmPicker();
  });

  function startQcmLevel(lvl, questionList, isRetryErrors = false) {
    activeQcm = {
      lvl,
      questions: questionList.map(shuffleQuestionOptions),
      idx: 0,
      score: 0,
      wrongQuestions: [],
      isRetryErrors
    };
    persistActiveQcm();
    document.getElementById("qcm-resume-banner").hidden = true;
    document.getElementById("qcm-level-picker").hidden = true;
    document.getElementById("qcm-summary").hidden = true;
    document.getElementById("qcm-runner").hidden = false;
    renderQcmQuestion();
  }

  function renderQcmQuestion() {
    const qObj = activeQcm.questions[activeQcm.idx];
    const total = activeQcm.questions.length;
    const badge = document.getElementById("qcm-level-badge");
    badge.className = `badge-level lvl-${activeQcm.lvl.level}`;
    badge.textContent = activeQcm.isRetryErrors ? `Niveau ${activeQcm.lvl.level} • Remédiation ciblée` : `Niveau ${activeQcm.lvl.level}`;

    document.getElementById("qcm-progress-text").textContent = `Question ${activeQcm.idx + 1} / ${total}`;
    document.getElementById("qcm-bar").style.width = `${Math.round((activeQcm.idx / total) * 100)}%`;
    document.getElementById("qcm-next-top").hidden = true;
    document.getElementById("qcm-save-toast").hidden = true;

    const ctxEl = document.getElementById("qcm-context");
    if (qObj.context) { ctxEl.hidden = false; ctxEl.textContent = qObj.context; }
    else ctxEl.hidden = true;

    document.getElementById("qcm-question").textContent = qObj.q;
    const optsEl = document.getElementById("qcm-options");
    optsEl.innerHTML = "";

    const fb = document.getElementById("qcm-feedback");
    fb.hidden = true;
    fb.className = "feedback-box";

    const letters = ["A", "B", "C", "D"];
    qObj.options.forEach((optText, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt";
      btn.innerHTML = `<strong>${letters[i]}.</strong> ${optText}`;
      btn.addEventListener("click", () => handleQcmAnswer(i, btn));
      optsEl.appendChild(btn);
    });
  }

  function handleQcmAnswer(chosenIdx, clickedBtn) {
    const qObj = activeQcm.questions[activeQcm.idx];
    document.querySelectorAll("#qcm-options .quiz-opt").forEach((b, i) => {
      b.disabled = true;
      if (i === qObj.ans) b.classList.add("correct");
    });

    const isRight = chosenIdx === qObj.ans;
    const fb = document.getElementById("qcm-feedback");
    const fbTitle = document.getElementById("qcm-feedback-title");
    const fbText = document.getElementById("qcm-feedback-text");
    const remBtn = document.getElementById("qcm-remediate-card");
    const card = FLASHCARDS.find((c) => c.id === qObj.cardId);

    if (isRight) {
      activeQcm.score++;
      fb.classList.add("ok");
      fbTitle.textContent = "✅ Bravo, c’est exactement ça !";
      remBtn.hidden = true;
      fbText.textContent = qObj.exp;
    } else {
      clickedBtn.classList.add("wrong");
      activeQcm.wrongQuestions.push(qObj);
      if (!state.qcmMissed.includes(qObj.cardId)) state.qcmMissed.push(qObj.cardId);
      if (state.flashcards[qObj.cardId] !== "ok") state.flashcards[qObj.cardId] = "review";
      saveState();

      fb.classList.add("ko");
      fbTitle.textContent = `💡 Presque ! La bonne réponse était : ${qObj.options[qObj.ans]}`;
      fbText.innerHTML = `${qObj.exp}<br><small>📖 <strong>À relire :</strong> ${cardRefText(qObj.cardId)}</small>`;
      if (card) {
        remBtn.hidden = false;
        remBtn.textContent = `🃏 Voir Flashcard ${card.id} (ton QCM reste en pause !)`;
        remBtn.onclick = () => {
          // Advance saved index if they already answered this question so returning lands cleanly on next question!
          const nextIdx = activeQcm.idx < activeQcm.questions.length - 1 ? activeQcm.idx + 1 : activeQcm.idx;
          state.qcmSaved = {
            lvlId: activeQcm.lvl.id,
            questions: activeQcm.questions,
            idx: nextIdx,
            score: activeQcm.score,
            wrongQuestions: activeQcm.wrongQuestions,
            isRetryErrors: activeQcm.isRetryErrors,
            savedAt: Date.now()
          };
          saveState();
          openFlashcardById(card.id);
        };
      }
    }

    persistActiveQcm();
    const isLast = activeQcm.idx >= activeQcm.questions.length - 1;
    const nextLabel = isLast ? "Résultat →" : "Suivante ›";
    document.getElementById("qcm-next-btn").textContent = isLast ? "Voir mon résultat →" : "Question suivante →";
    const topNext = document.getElementById("qcm-next-top");
    topNext.textContent = nextLabel;
    topNext.hidden = false;
    fb.hidden = false;
  }

  function advanceQcm() {
    if (!activeQcm) return;
    if (activeQcm.idx < activeQcm.questions.length - 1) {
      activeQcm.idx++;
      persistActiveQcm();
      renderQcmQuestion();
    } else {
      finishQcmLevel();
    }
  }

  document.getElementById("qcm-next-btn").addEventListener("click", advanceQcm);
  document.getElementById("qcm-next-top").addEventListener("click", advanceQcm);
  document.getElementById("qcm-save-pause").addEventListener("click", () => {
    persistActiveQcm();
    document.getElementById("qcm-save-toast").hidden = false;
  });
  document.getElementById("qcm-quit").addEventListener("click", () => {
    persistActiveQcm();
    renderQcmPicker();
  });

  function finishQcmLevel() {
    clearSavedQcm();
    const total = activeQcm.questions.length;
    const pct = Math.round((activeQcm.score / total) * 100);

    if (!activeQcm.isRetryErrors) {
      const prev = state.qcmBest[activeQcm.lvl.id];
      if (!prev || pct >= prev.pct) state.qcmBest[activeQcm.lvl.id] = { score: activeQcm.score, total, pct };
      recordHistory(`QCM Niv. ${activeQcm.lvl.level}`, pct);
    }

    document.getElementById("qcm-runner").hidden = true;
    const sumEl = document.getElementById("qcm-summary");
    sumEl.hidden = false;

    const enc = pct >= 85
      ? "Superbe maîtrise ! Tu es prêt(e) pour le niveau suivant !"
      : pct >= 60
      ? "Beau travail, tu progresses bien ! Regarde les repères ci-dessous pour consolider."
      : "Bon début ! Chaque erreur t’indique exactement quelle partie du cours relire.";

    const uniqueCardIds = [...new Set(activeQcm.wrongQuestions.map((q) => q.cardId))];
    const remHtml = uniqueCardIds.length === 0
      ? `<div class="rem-item all-good">🎉 Aucune erreur sur cette série : toutes les notions testées sont validées !</div>`
      : uniqueCardIds.map((cid) => {
          const c = FLASHCARDS.find((x) => x.id === cid);
          return `<div class="rem-item">
            <div><strong>À revoir :</strong> ${c.title} <br><small>📖 Cours papier : ${c.paperRef}</small></div>
            <button class="btn btn-outline-blue btn-sm" type="button" data-open-card="${c.id}">Ouvrir Flashcard ${c.id}</button>
          </div>`;
        }).join("");

    const nextLvl = QCM_LEVELS.find((l) => l.level === activeQcm.lvl.level + 1);

    sumEl.innerHTML = `
      <span class="badge-level lvl-${activeQcm.lvl.level}">${activeQcm.lvl.title}</span>
      <div class="summary-score-big">${activeQcm.score} / ${total} (${pct} %)  <span class="stars">${starsForPct(pct)}</span></div>
      <p>${enc}</p>
      <div class="remediation-list">${remHtml}</div>
      <div class="feedback-actions" style="margin-top:16px;">
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${activeQcm.wrongQuestions.length > 0 ? `<button id="btn-qcm-retry-wrong" class="btn btn-warm" type="button">🎯 Réentraîner uniquement mes erreurs (${activeQcm.wrongQuestions.length})</button>` : ""}
          <button id="btn-qcm-export-pdf" class="btn btn-outline-blue" type="button">📄 Enregistrer mon récap PDF</button>
          <button id="btn-qcm-back-picker" class="btn btn-secondary" type="button">Tous les niveaux</button>
        </div>
        ${nextLvl ? `<button id="btn-qcm-next-lvl" class="btn btn-primary" type="button">Passer au Niveau ${nextLvl.level} →</button>` : `<button id="btn-qcm-goto-labo" class="btn btn-primary" type="button">Essayer le Labo Chromatique →</button>`}
      </div>`;

    sumEl.querySelectorAll("[data-open-card]").forEach((b) => b.addEventListener("click", () => openFlashcardById(Number(b.dataset.openCard))));
    const retryBtn = document.getElementById("btn-qcm-retry-wrong");
    if (retryBtn) retryBtn.addEventListener("click", () => startQcmLevel(activeQcm.lvl, activeQcm.wrongQuestions, true));
    document.getElementById("btn-qcm-export-pdf").addEventListener("click", () => { switchView("bilan"); setTimeout(() => window.print(), 250); });
    document.getElementById("btn-qcm-back-picker").addEventListener("click", renderQcmPicker);
    const nextLvlBtn = document.getElementById("btn-qcm-next-lvl");
    if (nextLvlBtn) nextLvlBtn.addEventListener("click", () => startQcmLevel(nextLvl, nextLvl.questions));
    const gotoLaboBtn = document.getElementById("btn-qcm-goto-labo");
    if (gotoLaboBtn) gotoLaboBtn.addEventListener("click", () => switchView("labo"));
  }

  // ==================== 6. MODULE 3 : LE LABO CHROMATIQUE ====================
  let currentLaboTab = "cercle";
  let laboSession = null;

  document.querySelectorAll(".sub-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLaboTab = btn.dataset.labo;
      document.querySelectorAll(".sub-tab").forEach((t) => t.classList.toggle("active", t.dataset.labo === currentLaboTab));
      renderLaboPicker();
    });
  });

  function renderLaboPicker() {
    clearDuoTimers();
    const picker = document.getElementById("labo-level-picker");
    document.getElementById("labo-workspace").hidden = true;
    document.getElementById("labo-summary").hidden = true;
    picker.hidden = false;
    picker.innerHTML = "";

    const levels = LABO_CONFIG[currentLaboTab];
    levels.forEach((cfg) => {
      const best = state.laboBest[cfg.id];
      const isDuo = currentLaboTab === "duo";
      const card = document.createElement("div");
      card.className = "level-card";
      card.innerHTML = `
        <div class="level-card-top">
          <span class="badge-level lvl-${cfg.level}">${isDuo ? "Bonus facultatif" : `Niveau ${cfg.level}`}</span>
          <span class="stars">${isDuo ? "🎉" : starsForPct(best ? best.pct : null)}</span>
        </div>
        <h3>${cfg.title}</h3>
        <p>${cfg.desc}</p>
        <div class="level-best">${isDuo ? "Ne compte pas dans la maîtrise — juste pour s’amuser !" : (best ? `Meilleur score : ${best.score} / ${best.total} (${best.pct} %)` : "Prêt à relever le défi !")}</div>
        <button class="btn btn-primary btn-full" type="button">${isDuo ? "Lancer le match à 2 !" : (best ? "Rejouer" : "Lancer le défi")} →</button>
      `;
      card.querySelector("button").addEventListener("click", () => startLaboChallenge(currentLaboTab, cfg));
      picker.appendChild(card);
    });
  }

  function startLaboChallenge(tab, cfg, customTasks = null) {
    let tasks = customTasks;
    if (!tasks) {
      if (tab === "cercle") {
        if (cfg.level === 1) {
          tasks = shuffle(WHEEL_COLORS).slice(0, 6).map((c) => ({ color: c, anchorNum: null, rotation: 0, showAll: true }));
        } else if (cfg.level === 2) {
          // Random primary anchor (1 Magenta, 5 Cyan or 9 Jaune) with 0° rotation
          const anchors = [1, 5, 9];
          const chosenAnchor = anchors[Math.floor(Math.random() * anchors.length)];
          tasks = shuffle(WHEEL_COLORS.filter((c) => c.num !== chosenAnchor)).slice(0, 6)
            .map((c) => ({ color: c, anchorNum: chosenAnchor, rotation: 0, showAll: false }));
        } else {
          // Level 3 Boss: DIFFERENT RANDOM ROTATION ANGLE + random primary anchor on EVERY task!
          const angles = [30, 60, 90, 120, 150, 180, -150, -120, -90, -60, -30];
          const anchors = [1, 5, 9];
          tasks = shuffle(WHEEL_COLORS).slice(0, 6).map((c, idx) => {
            const availAnchors = anchors.filter((a) => a !== c.num);
            const anchor = availAnchors[idx % availAnchors.length];
            const rot = angles[Math.floor(Math.random() * angles.length)];
            return { color: c, anchorNum: anchor, rotation: rot, showAll: false };
          });
        }
      } else if (tab === "melanges") {
        if (cfg.level === 1) tasks = shuffle(WHEEL_COLORS.filter((c) => c.cat === "S")).map((c) => ({ color: c, mode: "direct" }));
        else if (cfg.level === 2) tasks = shuffle(WHEEL_COLORS.filter((c) => c.cat === "T")).map((c) => ({ color: c, mode: "direct" }));
        else tasks = shuffle(WHEEL_COLORS.filter((c) => c.mix !== null)).slice(0, 6).map((c) => ({ color: c, mode: "reverse" }));
      } else if (tab === "temperatures") {
        if (cfg.level === 1) {
          tasks = shuffle(["Jaune", "Orange", "Rouge-orangé", "Cyan", "Vert", "Bleu-violet"].map(colorByName)).map((c) => ({ color: c, mode: "classify" }));
        } else if (cfg.level === 2) {
          tasks = shuffle(["Jaune-vert", "Rouge-violet", "Jaune", "Violet", "Bleu-vert", "Magenta", "Jaune-orangé", "Bleu-violet"].map(colorByName)).map((c) => ({ color: c, mode: "classify" }));
        } else {
          tasks = shuffle(INTRUDER_CHALLENGES).map((ch) => ({ challenge: ch, mode: "intruder" }));
        }
      } else if (tab === "duel") {
        if (cfg.level === 1) tasks = shuffle(DUEL_RVB_CMJN).map((d) => ({ item: d, mode: "rvb-cmjn" }));
        else if (cfg.level === 2) tasks = shuffle(FLASHCARDS).map((c) => ({ card: c, mode: "visual-id" }));
        else tasks = shuffle(DUEL_VF_PRO).map((v) => ({ item: v, mode: "vf" }));
      } else if (tab === "detective") {
        if (cfg.level === 1 || cfg.level === 3) {
          tasks = shuffle(DETECTIVE_CASES[cfg.level]).map((d) => ({ item: d, mode: "swap-wheel" }));
        } else {
          tasks = shuffle(DETECTIVE_CASES[2]).map((d) => ({ item: d, mode: "legend-err" }));
        }
      } else if (tab === "commandes") {
        const cmd = STUDIO_COMMANDES[cfg.level];
        tasks = cmd.steps.map((st, idx) => ({ step: st, brief: cmd.brief, modelAnswer: cmd.modelAnswer, stepIndex: idx }));
      } else if (tab === "duo") {
        tasks = shuffle(DUO_QUESTIONS).map((q) => ({ q }));
      }
    }

    laboSession = {
      tab, cfg, tasks, idx: 0, score: 0,
      wrongTasks: [], missedNotes: [], isRetry: !!customTasks,
      duoScores: [0, 0]
    };
    document.getElementById("labo-level-picker").hidden = true;
    document.getElementById("labo-summary").hidden = true;
    document.getElementById("labo-workspace").hidden = false;
    renderLaboStep();
  }

  function buildWheelSvg({ showAll, anchorNum, rotationDeg, highlightNums = [], swapPair = null }) {
    const cx = 160, cy = 160, r = 112;
    let svg = `<svg class="wheel-svg" viewBox="0 0 320 320" role="img" aria-label="Cercle chromatique interactif à 12 couleurs">`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>`;

    // Central 3 subtractive drops reference
    svg += `<g opacity="0.92">
      <circle cx="160" cy="144" r="17" fill="${showAll || anchorNum === 1 ? "#941761" : "#e2e8f0"}" stroke="#94a3b8" stroke-width="1"/>
      <circle cx="148" cy="165" r="17" fill="${showAll || anchorNum === 9 ? "#EEEA76" : "#e2e8f0"}" stroke="#94a3b8" stroke-width="1"/>
      <circle cx="172" cy="165" r="17" fill="${showAll || anchorNum === 5 ? "#0F5494" : "#e2e8f0"}" stroke="#94a3b8" stroke-width="1"/>
    </g>`;

    WHEEL_COLORS.forEach((c, i) => {
      const angleDeg = -90 + i * 30 + rotationDeg;
      const rad = (angleDeg * Math.PI) / 180;
      const x = cx + Math.cos(rad) * r;
      const y = cy + Math.sin(rad) * r;

      let displayColor = c;
      if (swapPair) {
        if (c.num === swapPair[0]) displayColor = WHEEL_COLORS.find((w) => w.num === swapPair[1]);
        else if (c.num === swapPair[1]) displayColor = WHEEL_COLORS.find((w) => w.num === swapPair[0]);
      }

      const isColored = showAll || (anchorNum === c.num);
      const isHi = highlightNums.includes(c.num);
      const fill = isColored ? displayColor.hex : "#f8fafc";
      const stroke = isHi ? "#1f7a4c" : isColored ? "#ffffff" : "#64748b";
      const sw = isHi ? 4.5 : 2;
      const txtCol = isColored ? (displayColor.textLight ? "#ffffff" : "#182230") : "#334155";
      const anchorLetter = anchorNum === 1 ? "M" : anchorNum === 5 ? "C" : anchorNum === 9 ? "J" : String(c.num);
      const label = (!showAll && anchorNum === c.num) ? anchorLetter : String(c.num);

      svg += `<g class="wheel-dot" data-num="${c.num}">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
        <text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${txtCol}">${label}</text>
      </g>`;
    });

    svg += `</svg>`;
    return svg;
  }

  function renderLaboStep() {
    const ws = document.getElementById("labo-workspace");
    const task = laboSession.tasks[laboSession.idx];
    const total = laboSession.tasks.length;
    const headerHtml = `
      <div class="quiz-top">
        <span class="badge-level lvl-${laboSession.cfg.level}">${laboSession.isRetry ? "Remédiation ciblée" : laboSession.cfg.title}</span>
        <span>Étape ${laboSession.idx + 1} / ${total}</span>
        <button id="labo-quit" class="btn-link" type="button">Changer de défi</button>
      </div>
      <div class="progress-bar-track small">
        <div class="progress-bar-fill" style="width:${Math.round((laboSession.idx / total) * 100)}%"></div>
      </div>`;

    // ---- 1. LE CERCLE (avec rotations aléatoires !) ----
    if (laboSession.tab === "cercle") {
      const target = task.color;
      const catNames = { P: "Primaire (P)", S: "Secondaire (S)", T: "Tertiaire (T)" };
      const anchorObj = task.anchorNum ? WHEEL_COLORS.find((w) => w.num === task.anchorNum) : null;
      const hintText = anchorObj
        ? `Indice : pars du repère coloré <strong>${anchorObj.name}</strong> et avance dans le sens des aiguilles d’une montre : Magenta → Rouge-violet → Violet → Bleu-violet → Cyan → Bleu-vert → Vert → Jaune-vert → Jaune → Jaune-orangé → Orange → Rouge-orangé.`
        : `Indice : les 3 primaires (Magenta 1, Cyan 5, Jaune 9) forment un triangle équilatéral, avec les secondaires (3, 7, 11) pile entre elles !`;

      ws.innerHTML = headerHtml + `
        <div class="labo-split">
          <div class="wheel-svg-wrap" id="labo-wheel-box">
            ${buildWheelSvg({ showAll: task.showAll, anchorNum: task.anchorNum, rotationDeg: task.rotation })}
            <small style="color:var(--muted); text-align:center;">
              ${task.rotation !== 0 ? `Rotation aléatoire (${task.rotation}°) • Repère : ${anchorObj.name} !` : anchorObj ? `Repère coloré : ${anchorObj.name} (sens horaire)` : "Clique directement sur la bonne pastille !"}
            </small>
          </div>
          <div>
            <p class="eyebrow" style="color:var(--blue);">LOGIQUE CIRCULAIRE — 12 TEINTES EXACTES</p>
            <h3 class="quiz-question">Clique sur la pastille de : <span style="color:var(--blue);">${target.name}</span></h3>
            <p style="color:var(--muted); margin-top:-6px;">Catégorie : <strong>${catNames[target.cat]}</strong></p>
            <button id="labo-hint-btn" class="btn btn-secondary btn-sm" type="button">💡 Besoin d’un indice ?</button>
            <p id="labo-hint-box" style="display:none; margin-top:10px; padding:10px 12px; border-radius:10px; background:var(--blue-light); font-size:0.9rem;">${hintText}</p>
            <div id="labo-fb" class="feedback-box" hidden></div>
          </div>
        </div>`;

      document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);
      document.getElementById("labo-hint-btn").addEventListener("click", () => { document.getElementById("labo-hint-box").style.display = "block"; });

      let answered = false;
      ws.querySelectorAll(".wheel-dot").forEach((dot) => {
        dot.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const picked = Number(dot.dataset.num);
          const pickedColor = WHEEL_COLORS.find((c) => c.num === picked);
          const ok = picked === target.num;
          document.getElementById("labo-wheel-box").innerHTML = buildWheelSvg({ showAll: true, anchorNum: task.anchorNum, rotationDeg: task.rotation, highlightNums: [target.num] });

          const fb = document.getElementById("labo-fb");
          fb.hidden = false;
          if (ok) {
            laboSession.score++;
            fb.className = "feedback-box ok";
            fb.innerHTML = `<div class="feedback-title">✅ Exact ! ${target.name} est bien la pastille entourée en vert (${catNames[target.cat]}).</div>
              <p>Température : couleur <strong>${target.temp}</strong>${target.mix ? ` • Mélange : <strong>${target.mix[0]} + ${target.mix[1]}</strong>` : " (couleur primaire de base)"}.</p>
              <button id="labo-next" class="btn btn-primary" type="button">Défi suivant →</button>`;
          } else {
            laboSession.wrongTasks.push(task);
            laboSession.missedNotes.push({ label: `Position de ${target.name} (${catNames[target.cat]})`, cardId: 3 });
            fb.className = "feedback-box ko";
            fb.innerHTML = `<div class="feedback-title">💡 Tu as cliqué sur ${pickedColor.name} — la bonne réponse (${target.name}) est entourée en vert !</div>
              <p>Repère : ${target.mix ? `${target.name} se situe entre <strong>${target.mix[0]}</strong> et <strong>${target.mix[1]}</strong>.` : `${target.name} est l’une des 3 primaires équidistantes.`}<br><small>📖 <strong>À relire :</strong> ${cardRefText(3)}</small></p>
              <button id="labo-next" class="btn btn-primary" type="button">Défi suivant →</button>`;
          }
          document.getElementById("labo-next").addEventListener("click", advanceLabo);
        });
      });
      return;
    }

    // ---- 2. LES MÉLANGES ----
    if (laboSession.tab === "melanges") {
      const target = task.color;
      if (task.mode === "direct") {
        const c1 = colorByName(target.mix[0]);
        const c2 = colorByName(target.mix[1]);
        const pool = target.cat === "S"
          ? WHEEL_COLORS.filter((c) => c.cat === "S" || c.name === "Jaune-vert")
          : shuffle([target, ...shuffle(WHEEL_COLORS.filter((c) => c.cat === "T" && c.name !== target.name)).slice(0, 3)]);
        const choices = shuffle(pool);

        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">Quel résultat obtiens-tu avec ce mélange ?</h3>
          <div class="mix-equation">
            <span class="big-dot" style="background:${c1.hex}"></span> <span>${c1.name}</span>
            <span>+</span>
            <span class="big-dot" style="background:${c2.hex}"></span> <span>${c2.name}</span>
            <span>=</span><span style="color:var(--blue);">?</span>
          </div>
          <div class="swatch-grid" id="mix-choices"></div>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

        const grid = document.getElementById("mix-choices");
        let done = false;
        choices.forEach((ch) => {
          const btn = document.createElement("button");
          btn.type = "button"; btn.className = "swatch-btn";
          btn.innerHTML = `<span class="swatch-dot" style="background:${ch.hex}"></span><span>${ch.name}</span>`;
          btn.addEventListener("click", () => {
            if (done) return; done = true;
            const ok = ch.name === target.name;
            grid.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.textContent.trim() === target.name) b.classList.add("correct"); });
            const fb = document.getElementById("labo-fb"); fb.hidden = false;
            const cid = target.cat === "S" ? 5 : 6;
            if (ok) {
              laboSession.score++; fb.className = "feedback-box ok";
              fb.innerHTML = `<div class="feedback-title">✅ Parfait ! ${c1.name} + ${c2.name} = ${target.name} (${target.cat === "S" ? "Secondaire" : "Tertiaire"}).</div>
                <button id="labo-next" class="btn btn-primary" type="button">Mélange suivant →</button>`;
            } else {
              btn.classList.add("wrong");
              laboSession.wrongTasks.push(task);
              laboSession.missedNotes.push({ label: `Mélange : ${c1.name} + ${c2.name} = ${target.name}`, cardId: cid });
              fb.className = "feedback-box ko";
              fb.innerHTML = `<div class="feedback-title">💡 La bonne réponse est <strong>${target.name}</strong> (${c1.name} + ${c2.name}).</div>
                <p>Sur le cercle, le résultat se situe toujours pile entre les deux couleurs mélangées.<br><small>📖 <strong>À relire :</strong> ${cardRefText(cid)}</small></p>
                <button id="labo-next" class="btn btn-primary" type="button">Mélange suivant →</button>`;
            }
            document.getElementById("labo-next").addEventListener("click", advanceLabo);
          });
          grid.appendChild(btn);
        });
      } else {
        const ingredients = WHEEL_COLORS.filter((c) => c.cat === "P" || c.cat === "S");
        let selected = [];
        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">Recette à l’envers : clique sur les <strong>2 couleurs</strong> à mélanger pour obtenir :</h3>
          <div class="mix-equation">
            <span class="big-dot" style="background:${target.hex}"></span>
            <span>${target.name} (${target.cat === "S" ? "Secondaire" : "Tertiaire"})</span>
          </div>
          <div class="swatch-grid" id="rev-palette"></div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:8px;">
            <button id="rev-validate" class="btn btn-primary" type="button" disabled>Valider mon mélange (0 / 2)</button>
            <button id="labo-hint-btn" class="btn btn-secondary btn-sm" type="button">💡 Indice</button>
          </div>
          <p id="labo-hint-box" style="display:none; margin-top:10px; padding:10px 12px; border-radius:10px; background:var(--blue-light); font-size:0.9rem;">
            Indice : ${target.cat === "S" ? "Secondaire = 2 couleurs primaires !" : `Tertiaire = 1 primaire + 1 secondaire voisine (l’une des deux est ${target.mix[0]}).`}
          </p>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);
        document.getElementById("labo-hint-btn").addEventListener("click", () => { document.getElementById("labo-hint-box").style.display = "block"; });

        const pal = document.getElementById("rev-palette");
        const valBtn = document.getElementById("rev-validate");
        ingredients.forEach((ing) => {
          const btn = document.createElement("button");
          btn.type = "button"; btn.className = "swatch-btn";
          btn.innerHTML = `<span class="swatch-dot" style="background:${ing.hex}"></span><span>${ing.name} (${ing.cat})</span>`;
          btn.addEventListener("click", () => {
            if (selected.includes(ing.name)) { selected = selected.filter((n) => n !== ing.name); btn.classList.remove("selected"); }
            else if (selected.length < 2) { selected.push(ing.name); btn.classList.add("selected"); }
            valBtn.disabled = selected.length !== 2;
            valBtn.textContent = `Valider mon mélange (${selected.length} / 2)`;
          });
          pal.appendChild(btn);
        });

        valBtn.addEventListener("click", () => {
          valBtn.disabled = true;
          pal.querySelectorAll("button").forEach((b) => (b.disabled = true));
          const ok = target.mix.slice().sort().join("|") === selected.slice().sort().join("|");
          const fb = document.getElementById("labo-fb"); fb.hidden = false;
          const cid = target.cat === "S" ? 5 : 6;
          if (ok) {
            laboSession.score++; fb.className = "feedback-box ok";
            fb.innerHTML = `<div class="feedback-title">✅ Bravo chef(fe) coloriste ! ${target.mix[0]} + ${target.mix[1]} = ${target.name} !</div>
              <button id="labo-next" class="btn btn-primary" type="button">Défi suivant →</button>`;
          } else {
            laboSession.wrongTasks.push(task);
            laboSession.missedNotes.push({ label: `Recette inversée : ${target.name} = ${target.mix[0]} + ${target.mix[1]}`, cardId: cid });
            fb.className = "feedback-box ko";
            fb.innerHTML = `<div class="feedback-title">💡 Bonne réponse : <strong>${target.mix[0]} + ${target.mix[1]}</strong> = ${target.name}.</div>
              <p>Rappel : secondaire = 2 primaires ; tertiaire = primaire + secondaire voisine.<br><small>📖 <strong>À relire :</strong> ${cardRefText(cid)}</small></p>
              <button id="labo-next" class="btn btn-primary" type="button">Défi suivant →</button>`;
          }
          document.getElementById("labo-next").addEventListener("click", advanceLabo);
        });
      }
      return;
    }

    // ---- 3. CHAUDES / FROIDES ----
    if (laboSession.tab === "temperatures") {
      if (task.mode === "classify") {
        const target = task.color;
        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">À quelle famille de température appartient cette couleur ?</h3>
          <div class="mix-equation" style="justify-content:center; padding:22px;">
            <span class="big-dot" style="width:52px; height:52px; background:${target.hex}"></span>
            <span style="font-size:1.3rem;">${target.name}</span>
          </div>
          <div class="bilan-two-cols">
            <button id="pick-chaude" class="btn btn-warm" style="padding:18px; font-size:1.08rem;" type="button">🔥 Couleur CHAUDE</button>
            <button id="pick-froide" class="btn btn-outline-blue" style="padding:18px; font-size:1.08rem;" type="button">❄️ Couleur FROIDE</button>
          </div>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

        const checkTemp = (choice) => {
          document.getElementById("pick-chaude").disabled = true;
          document.getElementById("pick-froide").disabled = true;
          const ok = choice === target.temp;
          const cid = target.temp === "chaude" ? 7 : 8;
          let extra = target.temp === "chaude" ? "Les couleurs chaudes vont du Jaune au Rouge-violet inclus." : "Les couleurs froides vont du Violet au Jaune-vert inclus.";
          if (target.name === "Jaune-vert") extra = "Piège classique ! Le jaune est très sensible : dès une petite touche de cyan, il bascule dans les couleurs FROIDES.";
          else if (target.name === "Rouge-violet") extra = "Piège classique ! Dans le Rouge-violet, le magenta chaud est majoritaire (~2/3) face au cyan (~1/3) : il est donc CHAUD.";

          const fb = document.getElementById("labo-fb"); fb.hidden = false;
          if (ok) {
            laboSession.score++; fb.className = "feedback-box ok";
            fb.innerHTML = `<div class="feedback-title">✅ Bien joué ! ${target.name} est bien une couleur ${target.temp.toUpperCase()}.</div>
              <p>${extra}</p><button id="labo-next" class="btn btn-primary" type="button">Couleur suivante →</button>`;
          } else {
            laboSession.wrongTasks.push(task);
            laboSession.missedNotes.push({ label: `Température : ${target.name} = couleur ${target.temp}`, cardId: cid });
            fb.className = "feedback-box ko";
            fb.innerHTML = `<div class="feedback-title">💡 Bonne réponse : ${target.name} est une couleur <strong>${target.temp.toUpperCase()}</strong> !</div>
              <p>${extra}<br><small>📖 <strong>À relire :</strong> ${cardRefText(cid)}</small></p>
              <button id="labo-next" class="btn btn-primary" type="button">Couleur suivante →</button>`;
          }
          document.getElementById("labo-next").addEventListener("click", advanceLabo);
        };
        document.getElementById("pick-chaude").addEventListener("click", () => checkTemp("chaude"));
        document.getElementById("pick-froide").addEventListener("click", () => checkTemp("froide"));
      } else {
        const ch = task.challenge;
        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">${ch.prompt}</h3>
          <div class="palette-row" id="intruder-row"></div>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

        const row = document.getElementById("intruder-row");
        let done = false;
        shuffle(ch.colors).forEach((name) => {
          const c = colorByName(name);
          const btn = document.createElement("button");
          btn.type = "button"; btn.className = "palette-chip";
          btn.innerHTML = `<span class="palette-chip-circle" style="background:${c.hex}"></span><span>${c.name}</span>`;
          btn.addEventListener("click", () => {
            if (done) return; done = true;
            const ok = name === ch.intruder;
            row.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.textContent.trim() === ch.intruder) b.classList.add("correct"); });
            const fb = document.getElementById("labo-fb"); fb.hidden = false;
            if (ok) {
              laboSession.score++; fb.className = "feedback-box ok";
              fb.innerHTML = `<div class="feedback-title">✅ Œil de lynx ! L’intrus était bien ${ch.intruder}.</div>
                <p>${ch.exp}</p><button id="labo-next" class="btn btn-primary" type="button">Palette suivante →</button>`;
            } else {
              btn.classList.add("wrong");
              laboSession.wrongTasks.push(task);
              laboSession.missedNotes.push({ label: `Intrus manqué : ${ch.intruder}`, cardId: 8 });
              fb.className = "feedback-box ko";
              fb.innerHTML = `<div class="feedback-title">💡 Bonne réponse : l’intrus caché était <strong>${ch.intruder}</strong> !</div>
                <p>${ch.exp}<br><small>📖 <strong>À relire :</strong> ${cardRefText(8)}</small></p>
                <button id="labo-next" class="btn btn-primary" type="button">Palette suivante →</button>`;
            }
            document.getElementById("labo-next").addEventListener("click", advanceLabo);
          });
          row.appendChild(btn);
        });
      }
      return;
    }

    // ---- 4. DUEL RVB / CMJN & VISUELS ----
    if (laboSession.tab === "duel") {
      if (task.mode === "rvb-cmjn") {
        const it = task.item;
        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">À quelle synthèse correspond cette propriété ?</h3>
          <div class="quiz-context" style="font-size:1.1rem; font-weight:700;">« ${it.text} »</div>
          <div class="bilan-two-cols">
            <button id="d-rvb" class="btn btn-outline-blue" style="padding:18px;" type="button">💻 Synthèse ADDITIVE (RVB)</button>
            <button id="d-cmjn" class="btn btn-warm" style="padding:18px;" type="button">🖨️ Synthèse SOUSTRACTIVE (CMJ/CMJN)</button>
          </div>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

        const check = (side) => {
          document.getElementById("d-rvb").disabled = true;
          document.getElementById("d-cmjn").disabled = true;
          const ok = side === it.side;
          const rightName = it.side === "RVB" ? "Synthèse additive (RVB)" : "Synthèse soustractive (CMJ/CMJN)";
          const fb = document.getElementById("labo-fb"); fb.hidden = false;
          if (ok) {
            laboSession.score++; fb.className = "feedback-box ok";
            fb.innerHTML = `<div class="feedback-title">✅ Exact ! C’est bien la ${rightName}.</div><p>${it.exp}</p><button id="labo-next" class="btn btn-primary" type="button">Suivant →</button>`;
          } else {
            laboSession.wrongTasks.push(task);
            laboSession.missedNotes.push({ label: `Duel RVB/CMJN : ${it.text} → ${rightName}`, cardId: it.cardId });
            fb.className = "feedback-box ko";
            fb.innerHTML = `<div class="feedback-title">💡 Bonne réponse : <strong>${rightName}</strong>.</div>
              <p>${it.exp}<br><small>📖 <strong>À relire :</strong> ${cardRefText(it.cardId)}</small></p>
              <button id="labo-next" class="btn btn-primary" type="button">Suivant →</button>`;
          }
          document.getElementById("labo-next").addEventListener("click", advanceLabo);
        };
        document.getElementById("d-rvb").addEventListener("click", () => check("RVB"));
        document.getElementById("d-cmjn").addEventListener("click", () => check("CMJN"));
      } else if (task.mode === "visual-id") {
        const card = task.card;
        const distractors = shuffle(FLASHCARDS.filter((c) => c.id !== card.id)).slice(0, 3);
        const choices = shuffle([card, ...distractors]);
        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">Quelle notion du cours correspond à ce visuel ?</h3>
          <div style="text-align:center; padding:12px; background:#f8fafc; border-radius:14px; border:1.5px solid var(--border); margin-bottom:14px;">
            <img src="${card.img}" alt="Visuel à identifier" style="max-height:175px; max-width:100%; object-fit:contain;">
          </div>
          <div class="quiz-options" id="vis-opts"></div>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

        const opts = document.getElementById("vis-opts");
        let done = false;
        choices.forEach((ch) => {
          const btn = document.createElement("button");
          btn.type = "button"; btn.className = "quiz-opt";
          btn.textContent = ch.title;
          btn.addEventListener("click", () => {
            if (done) return; done = true;
            const ok = ch.id === card.id;
            opts.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.textContent === card.title) b.classList.add("correct"); });
            const fb = document.getElementById("labo-fb"); fb.hidden = false;
            if (ok) {
              laboSession.score++; fb.className = "feedback-box ok";
              fb.innerHTML = `<div class="feedback-title">✅ Reconnu instantanément : ${card.title} !</div><button id="labo-next" class="btn btn-primary" type="button">Visuel suivant →</button>`;
            } else {
              btn.classList.add("wrong");
              laboSession.wrongTasks.push(task);
              laboSession.missedNotes.push({ label: `Visuel à reconnaître : ${card.title}`, cardId: card.id });
              fb.className = "feedback-box ko";
              fb.innerHTML = `<div class="feedback-title">💡 Ce visuel représente : <strong>${card.title}</strong>.</div>
                <p><small>📖 <strong>À relire :</strong> ${cardRefText(card.id)}</small></p>
                <button id="labo-next" class="btn btn-primary" type="button">Visuel suivant →</button>`;
            }
            document.getElementById("labo-next").addEventListener("click", advanceLabo);
          });
          opts.appendChild(btn);
        });
      } else {
        const it = task.item;
        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">Vrai ou Faux (Pièges Pro) ?</h3>
          <div class="quiz-context" style="font-size:1.08rem; font-weight:700;">« ${it.stmt} »</div>
          <div class="bilan-two-cols">
            <button id="vf-t" class="btn btn-success" style="padding:16px;" type="button">✅ VRAI</button>
            <button id="vf-f" class="btn btn-warm" style="padding:16px;" type="button">❌ FAUX</button>
          </div>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

        const check = (val) => {
          document.getElementById("vf-t").disabled = true;
          document.getElementById("vf-f").disabled = true;
          const ok = val === it.isTrue;
          const fb = document.getElementById("labo-fb"); fb.hidden = false;
          if (ok) {
            laboSession.score++; fb.className = "feedback-box ok";
            fb.innerHTML = `<div class="feedback-title">✅ Bravo ! C’est bien ${it.isTrue ? "VRAI" : "FAUX"}.</div><p>${it.exp}</p><button id="labo-next" class="btn btn-primary" type="button">Suivant →</button>`;
          } else {
            laboSession.wrongTasks.push(task);
            laboSession.missedNotes.push({ label: `Piège manqué : ${it.exp}`, cardId: it.cardId });
            fb.className = "feedback-box ko";
            fb.innerHTML = `<div class="feedback-title">💡 Bonne réponse : c’était <strong>${it.isTrue ? "VRAI" : "FAUX"}</strong> !</div>
              <p>${it.exp}<br><small>📖 <strong>À relire :</strong> ${cardRefText(it.cardId)}</small></p>
              <button id="labo-next" class="btn btn-primary" type="button">Suivant →</button>`;
          }
          document.getElementById("labo-next").addEventListener("click", advanceLabo);
        };
        document.getElementById("vf-t").addEventListener("click", () => check(true));
        document.getElementById("vf-f").addEventListener("click", () => check(false));
      }
      return;
    }

    // ---- 5. DÉTECTIVE DU CERCLE SABOTÉ ----
    if (laboSession.tab === "detective") {
      if (task.mode === "swap-wheel") {
        const it = task.item;
        ws.innerHTML = headerHtml + `
          <div class="labo-split">
            <div class="wheel-svg-wrap" id="det-wheel-box">
              ${buildWheelSvg({ showAll: true, anchorNum: null, rotationDeg: it.rotation, swapPair: it.swap })}
              <small style="color:var(--muted); text-align:center;">${it.rotation !== 0 ? `Cercle pivoté (${it.rotation}°) + 2 couleurs inversées !` : "2 pastilles ont été échangées de place !"}</small>
            </div>
            <div>
              <p class="eyebrow" style="color:var(--orange);">🕵️ MISSION DÉTECTIVE</p>
              <h3 class="quiz-question">Un apprenti a inversé 2 couleurs sur ce cercle ! Clique sur l’une des 2 pastilles mal placées :</h3>
              <button id="labo-hint-btn" class="btn btn-secondary btn-sm" type="button">💡 Besoin d’un indice ?</button>
              <p id="labo-hint-box" style="display:none; margin-top:10px; padding:10px 12px; border-radius:10px; background:var(--blue-light); font-size:0.9rem;">
                Indice : suis les transitions de couleurs douces autour du cercle — deux pastilles créent une rupture brutale !
              </p>
              <div id="labo-fb" class="feedback-box" hidden></div>
            </div>
          </div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);
        document.getElementById("labo-hint-btn").addEventListener("click", () => { document.getElementById("labo-hint-box").style.display = "block"; });

        let done = false;
        ws.querySelectorAll(".wheel-dot").forEach((dot) => {
          dot.addEventListener("click", () => {
            if (done) return; done = true;
            const picked = Number(dot.dataset.num);
            const ok = it.swap.includes(picked);
            // Reveal corrected wheel with both swapped spots highlighted in green!
            document.getElementById("det-wheel-box").innerHTML =
              buildWheelSvg({ showAll: true, anchorNum: null, rotationDeg: it.rotation, highlightNums: it.swap }) +
              `<small style="color:var(--green); font-weight:700;">Cercle corrigé (les 2 positions remises au bon endroit en vert)</small>`;

            const fb = document.getElementById("labo-fb"); fb.hidden = false;
            if (ok) {
              laboSession.score++; fb.className = "feedback-box ok";
              fb.innerHTML = `<div class="feedback-title">✅ Enquête résolue ! Bien repéré !</div><p>${it.exp}</p><button id="labo-next" class="btn btn-primary" type="button">Enquête suivante →</button>`;
            } else {
              laboSession.wrongTasks.push(task);
              laboSession.missedNotes.push({ label: `Détective cercle : ${it.exp}`, cardId: 3 });
              fb.className = "feedback-box ko";
              fb.innerHTML = `<div class="feedback-title">💡 Voici les 2 pastilles qui étaient inversées (remises en place en vert) :</div>
                <p>${it.exp}<br><small>📖 <strong>À relire :</strong> ${cardRefText(3)}</small></p>
                <button id="labo-next" class="btn btn-primary" type="button">Enquête suivante →</button>`;
            }
            document.getElementById("labo-next").addEventListener("click", advanceLabo);
          });
        });
      } else {
        const it = task.item;
        ws.innerHTML = headerHtml + `
          <h3 class="quiz-question">🕵️ Repère l’erreur cachée dans cette fiche d’apprenti :</h3>
          <div class="quiz-context" style="font-size:1.08rem; font-weight:700;">Fiche étudiée : « ${it.card} »</div>
          <div class="quiz-options" id="leg-opts"></div>
          <div id="labo-fb" class="feedback-box" hidden></div>`;
        document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

        const opts = document.getElementById("leg-opts");
        let done = false;
        const shuffledLeg = shuffle(it.options.map((text, origIdx) => ({ text, isCorrect: origIdx === it.ans })));
        shuffledLeg.forEach((optObj) => {
          const btn = document.createElement("button");
          btn.type = "button"; btn.className = "quiz-opt";
          btn.textContent = optObj.text;
          btn.addEventListener("click", () => {
            if (done) return; done = true;
            const ok = optObj.isCorrect;
            opts.querySelectorAll("button").forEach((b, j) => { b.disabled = true; if (shuffledLeg[j].isCorrect) b.classList.add("correct"); });
            const fb = document.getElementById("labo-fb"); fb.hidden = false;
            if (ok) {
              laboSession.score++; fb.className = "feedback-box ok";
              fb.innerHTML = `<div class="feedback-title">✅ Erreur démasquée !</div><p>${it.fix}</p><button id="labo-next" class="btn btn-primary" type="button">Suivant →</button>`;
            } else {
              btn.classList.add("wrong");
              laboSession.wrongTasks.push(task);
              laboSession.missedNotes.push({ label: `Erreur légende : ${it.fix}`, cardId: it.cardId });
              fb.className = "feedback-box ko";
              fb.innerHTML = `<div class="feedback-title">💡 L’erreur était : <strong>${it.wrongPart}</strong></div>
                <p>${it.fix}<br><small>📖 <strong>À relire :</strong> ${cardRefText(it.cardId)}</small></p>
                <button id="labo-next" class="btn btn-primary" type="button">Suivant →</button>`;
            }
            document.getElementById("labo-next").addEventListener("click", advanceLabo);
          });
          opts.appendChild(btn);
        });
      }
      return;
    }

    // ---- 6. STUDIO COMMANDES CLIENTS (3 étapes + phrase modèle) ----
    if (laboSession.tab === "commandes") {
      const st = task.step;
      ws.innerHTML = headerHtml + `
        <div class="quiz-context"><strong>💼 ${task.brief}</strong></div>
        <h3 class="quiz-question">${st.q}</h3>
        <div class="quiz-options" id="cmd-opts"></div>
        <div id="labo-fb" class="feedback-box" hidden></div>`;
      document.getElementById("labo-quit").addEventListener("click", renderLaboPicker);

      const opts = document.getElementById("cmd-opts");
      let done = false;
      const shuffledCmd = shuffle(st.options.map((text, origIdx) => ({ text, isCorrect: origIdx === st.ans })));
      shuffledCmd.forEach((optObj) => {
        const btn = document.createElement("button");
        btn.type = "button"; btn.className = "quiz-opt";
        btn.textContent = optObj.text;
        btn.addEventListener("click", () => {
          if (done) return; done = true;
          const ok = optObj.isCorrect;
          opts.querySelectorAll("button").forEach((b, j) => { b.disabled = true; if (shuffledCmd[j].isCorrect) b.classList.add("correct"); });
          const fb = document.getElementById("labo-fb"); fb.hidden = false;
          const isLastStep = laboSession.idx === laboSession.tasks.length - 1;
          const modelBlock = isLastStep ? `<div class="model-box"><strong>✍️ Exemple de rédaction modèle pour l’évaluation :</strong><br>${task.modelAnswer}</div>` : "";
          if (ok) {
            laboSession.score++; fb.className = "feedback-box ok";
            fb.innerHTML = `<div class="feedback-title">✅ Choix professionnel validé !</div><p>${st.exp}</p>${modelBlock}<button id="labo-next" class="btn btn-primary" style="margin-top:10px;" type="button">${isLastStep ? "Terminer la commande →" : "Étape suivante →"}</button>`;
          } else {
            btn.classList.add("wrong");
            laboSession.wrongTasks.push(task);
            laboSession.missedNotes.push({ label: `Commande client : ${st.exp}`, cardId: st.cardId });
            fb.className = "feedback-box ko";
            fb.innerHTML = `<div class="feedback-title">💡 Bonne réponse attendue : ${st.options[st.ans]}</div>
              <p>${st.exp}<br><small>📖 <strong>À relire :</strong> ${cardRefText(st.cardId)}</small></p>${modelBlock}
              <button id="labo-next" class="btn btn-primary" style="margin-top:10px;" type="button">${isLastStep ? "Terminer la commande →" : "Étape suivante →"}</button>`;
          }
          document.getElementById("labo-next").addEventListener("click", advanceLabo);
        });
        opts.appendChild(btn);
      });
      return;
    }

    // ---- 7. MODE DUO (BONUS FUN À 2 SUR LE MÊME ÉCRAN + CHRONO INCLUSIF 65 s) ----
    if (laboSession.tab === "duo") {
      clearDuoTimers();
      const DUO_SECONDS = 65;
      let timeLeft = DUO_SECONDS;
      const turn = laboSession.idx % 2; // 0 = Joueur 1, 1 = Joueur 2
      const playerName = turn === 0 ? "Joueur 1" : "Joueur 2";
      const nextPlayerName = turn === 0 ? "Joueur 2" : "Joueur 1";
      const qObj = task.q;
      ws.innerHTML = headerHtml + `
        <div class="duo-scoreboard">
          <div class="duo-player ${turn === 0 ? "active-turn" : ""}">
            <strong>🎨 Joueur 1 ${turn === 0 ? "(À toi !)" : ""}</strong>
            <span>${laboSession.duoScores[0]} pts</span>
          </div>
          <div class="duo-player ${turn === 1 ? "active-turn" : ""}">
            <strong>🖌️ Joueur 2 ${turn === 1 ? "(À toi !)" : ""}</strong>
            <span>${laboSession.duoScores[1]} pts</span>
          </div>
        </div>
        <div class="duo-timer-wrap" aria-live="off">
          <div class="duo-timer-head">
            <span>⏱️ Temps de réflexion (inclusif — ${DUO_SECONDS} s)</span>
            <span id="duo-timer-text">${DUO_SECONDS} s</span>
          </div>
          <div class="duo-timer-track">
            <div id="duo-timer-bar" class="duo-timer-fill" style="width: 100%;"></div>
          </div>
        </div>
        <h3 class="quiz-question">Tour de ${playerName} : ${qObj.q}</h3>
        <div class="quiz-options" id="duo-opts"></div>
        <div id="labo-fb" class="feedback-box" hidden></div>`;
      document.getElementById("labo-quit").addEventListener("click", () => {
        clearDuoTimers();
        renderLaboPicker();
      });

      const opts = document.getElementById("duo-opts");
      const timerTxt = document.getElementById("duo-timer-text");
      const timerBar = document.getElementById("duo-timer-bar");
      const shuffledDuo = shuffle(qObj.opts.map((text, origIdx) => ({ text, isCorrect: origIdx === qObj.ans })));
      let done = false;

      const handleTimeout = () => {
        if (done) return;
        done = true;
        clearDuoTimers();
        opts.querySelectorAll("button").forEach((b, j) => {
          b.disabled = true;
          if (shuffledDuo[j].isCorrect) b.classList.add("correct");
        });
        const fb = document.getElementById("labo-fb");
        fb.hidden = false;
        fb.className = "feedback-box ko";
        fb.innerHTML = `<div class="feedback-title">⏱️ Temps écoulé pour ${playerName} ! Passage à ${nextPlayerName}…</div>
          <p>Bonne réponse : <strong>${qObj.opts[qObj.ans]}</strong>. ${qObj.tip}</p>
          <button id="labo-next" class="btn btn-primary" type="button">Passer maintenant →</button>`;
        document.getElementById("labo-next").addEventListener("click", () => {
          clearDuoTimers();
          advanceLabo();
        });
        duoAutoNextTimeout = setTimeout(() => {
          clearDuoTimers();
          advanceLabo();
        }, 3200);
      };

      const startedAt = Date.now();
      duoTimerInterval = setInterval(() => {
        if (done) { clearDuoTimers(); return; }
        const elapsed = (Date.now() - startedAt) / 1000;
        timeLeft = Math.max(0, DUO_SECONDS - elapsed);
        const pct = Math.max(0, (timeLeft / DUO_SECONDS) * 100);
        if (timerTxt) timerTxt.textContent = `${Math.ceil(timeLeft)} s`;
        if (timerBar) {
          timerBar.style.width = `${pct}%`;
          timerBar.classList.toggle("warn", timeLeft <= 20 && timeLeft > 10);
          timerBar.classList.toggle("danger", timeLeft <= 10);
        }
        if (timeLeft <= 0) handleTimeout();
      }, 200);

      shuffledDuo.forEach((optObj) => {
        const btn = document.createElement("button");
        btn.type = "button"; btn.className = "quiz-opt";
        btn.textContent = optObj.text;
        btn.addEventListener("click", () => {
          if (done) return;
          done = true;
          clearDuoTimers();
          const ok = optObj.isCorrect;
          opts.querySelectorAll("button").forEach((b, j) => { b.disabled = true; if (shuffledDuo[j].isCorrect) b.classList.add("correct"); });
          const fb = document.getElementById("labo-fb"); fb.hidden = false;
          if (ok) {
            laboSession.duoScores[turn]++;
            laboSession.score++;
            fb.className = "feedback-box ok";
            fb.innerHTML = `<div class="feedback-title">🎉 +1 point pour ${playerName} !</div><p>${qObj.tip}</p><button id="labo-next" class="btn btn-primary" type="button">Manche suivante →</button>`;
          } else {
            btn.classList.add("wrong");
            fb.className = "feedback-box ko";
            fb.innerHTML = `<div class="feedback-title">💡 Bonne réponse : <strong>${qObj.opts[qObj.ans]}</strong></div><p>${qObj.tip}</p><button id="labo-next" class="btn btn-primary" type="button">Manche suivante →</button>`;
          }
          document.getElementById("labo-next").addEventListener("click", advanceLabo);
        });
        opts.appendChild(btn);
      });
    }
  }

  function advanceLabo() {
    clearDuoTimers();
    if (laboSession.idx < laboSession.tasks.length - 1) { laboSession.idx++; renderLaboStep(); }
    else finishLabo();
  }

  function finishLabo() {
    clearDuoTimers();
    document.getElementById("labo-workspace").hidden = true;
    const sumEl = document.getElementById("labo-summary");
    sumEl.hidden = false;

    if (laboSession.tab === "duo") {
      const [s1, s2] = laboSession.duoScores;
      const verdict = s1 > s2 ? "🏆 Victoire amicale de Joueur 1 !" : s2 > s1 ? "🏆 Victoire amicale de Joueur 2 !" : "🤝 Égalité parfaite — bravo à tous les deux !";
      sumEl.innerHTML = `
        <span class="badge-level">Mode Duo — Bonus fun (facultatif)</span>
        <div class="summary-score-big">${verdict}</div>
        <div class="duo-scoreboard" style="margin-top:14px;">
          <div class="duo-player"><strong>🎨 Joueur 1</strong><span>${s1} / 4</span></div>
          <div class="duo-player"><strong>🖌️ Joueur 2</strong><span>${s2} / 4</span></div>
        </div>
        <p style="color:var(--muted);">Ce mode collaboratif est 100 % facultatif : il permet de réviser en s’amusant ensemble sans aucune pression !</p>
        <div class="feedback-actions">
          <button id="btn-duo-replay" class="btn btn-primary" type="button">🔄 Faire une revanche !</button>
          <button id="btn-labo-back" class="btn btn-secondary" type="button">Retour au Labo</button>
        </div>`;
      document.getElementById("btn-duo-replay").addEventListener("click", () => startLaboChallenge("duo", laboSession.cfg));
      document.getElementById("btn-labo-back").addEventListener("click", renderLaboPicker);
      return;
    }

    const total = laboSession.tasks.length;
    const pct = Math.round((laboSession.score / total) * 100);
    if (!laboSession.isRetry) {
      const prev = state.laboBest[laboSession.cfg.id];
      if (!prev || pct >= prev.pct) state.laboBest[laboSession.cfg.id] = { score: laboSession.score, total, pct };
      if (laboSession.missedNotes.length > 0) {
        laboSession.missedNotes.forEach((m) => {
          if (!state.laboMissed.some((x) => x.label === m.label)) state.laboMissed.push(m);
        });
        if (state.laboMissed.length > 8) state.laboMissed = state.laboMissed.slice(-8);
      }
      saveState();
      recordHistory(`Labo ${laboSession.tab} N.${laboSession.cfg.level}`, pct);
    }

    const remHtml = laboSession.missedNotes.length === 0
      ? `<div class="rem-item all-good">🎉 Sans faute ! Tu maîtrises ce défi du Labo Chromatique !</div>`
      : laboSession.missedNotes.map((m) => `
          <div class="rem-item">
            <div><strong>À consolider :</strong> ${m.label}<br><small>📖 ${cardRefText(m.cardId)}</small></div>
            <button class="btn btn-outline-blue btn-sm" type="button" data-open-card="${m.cardId}">Flashcard ${m.cardId}</button>
          </div>`).join("");

    const levels = LABO_CONFIG[laboSession.tab];
    const nextCfg = levels.find((l) => l.level === laboSession.cfg.level + 1);

    sumEl.innerHTML = `
      <span class="badge-level lvl-${laboSession.cfg.level}">${laboSession.cfg.title}</span>
      <div class="summary-score-big">${laboSession.score} / ${total} (${pct} %) <span class="stars">${starsForPct(pct)}</span></div>
      <p>${pct >= 80 ? "Bravo ! Tu gagnes en aisance et en rigueur pour l’évaluation." : "Super entraînement ! Réessaie uniquement tes erreurs pour ancrer ces repères sans stress."}</p>
      <div class="remediation-list">${remHtml}</div>
      <div class="feedback-actions" style="margin-top:16px;">
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${laboSession.wrongTasks.length > 0 ? `<button id="btn-labo-retry" class="btn btn-warm" type="button">🎯 Réentraîner uniquement mes erreurs (${laboSession.wrongTasks.length})</button>` : ""}
          <button id="btn-labo-export-pdf" class="btn btn-outline-blue" type="button">📄 Enregistrer mon récap PDF</button>
          <button id="btn-labo-back" class="btn btn-secondary" type="button">Choisir un autre défi</button>
        </div>
        ${nextCfg ? `<button id="btn-labo-next" class="btn btn-primary" type="button">Passer au Niveau ${nextCfg.level} →</button>` : `<button id="btn-labo-bilan" class="btn btn-primary" type="button">Voir mon bilan &amp; PDF →</button>`}
      </div>`;

    sumEl.querySelectorAll("[data-open-card]").forEach((b) => b.addEventListener("click", () => openFlashcardById(Number(b.dataset.openCard))));
    const retry = document.getElementById("btn-labo-retry");
    if (retry) retry.addEventListener("click", () => startLaboChallenge(laboSession.tab, laboSession.cfg, laboSession.wrongTasks));
    document.getElementById("btn-labo-export-pdf").addEventListener("click", () => { switchView("bilan"); setTimeout(() => window.print(), 250); });
    document.getElementById("btn-labo-back").addEventListener("click", renderLaboPicker);
    const nextBtn = document.getElementById("btn-labo-next");
    if (nextBtn) nextBtn.addEventListener("click", () => startLaboChallenge(laboSession.tab, nextCfg));
    const bilanBtn = document.getElementById("btn-labo-bilan");
    if (bilanBtn) bilanBtn.addEventListener("click", () => switchView("bilan"));
  }

  // ==================== 7. MODULE 4 : BILAN & EXPORT PDF ====================
  function renderBilanView() {
    const st = computeGlobalStats();
    document.getElementById("bilan-global-pct").textContent = st.globalPct + " %";
    document.getElementById("bilan-fc-score").textContent = `${st.fcOk} / ${FLASHCARDS.length}`;
    document.getElementById("bilan-qcm-score").textContent = `${st.qcmSum} / ${st.qcmTot}`;
    document.getElementById("bilan-labo-score").textContent = `${st.laboValidated} / ${st.laboTotal} défis`;

    const now = new Date();
    document.getElementById("print-date-line").textContent =
      `Bilan généré localement le ${now.toLocaleDateString("fr-BE")} à ${now.toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" })} — Trace personnelle de révision (100 % RGPD).`;

    const histEl = document.getElementById("bilan-history-chart");
    if (state.history.length === 0) {
      histEl.innerHTML = `<p style="color:var(--muted); margin:0;">Termine ton premier exercice pour voir ta progression apparaître ici !</p>`;
    } else {
      histEl.innerHTML = state.history.slice(-6).map((h) => `
        <div class="hist-row">
          <span><strong>${h.label}</strong><br><small style="color:var(--muted)">${h.date}</small></span>
          <div class="hist-bar-bg"><div class="hist-bar-fg ${h.pct >= 75 ? "high" : ""}" style="width:${h.pct}%"></div></div>
          <strong>${h.pct} %</strong>
        </div>`).join("");
    }

    const remEl = document.getElementById("bilan-remediation-list");
    const items = [];
    FLASHCARDS.forEach((c) => {
      if (state.flashcards[c.id] === "review" || state.qcmMissed.includes(c.id)) {
        items.push({ text: `À revoir : ${c.title} — Cours papier : ${c.paperRef}`, cardId: c.id });
      }
    });
    state.laboMissed.slice(0, 5).forEach((m) => {
      items.push({ text: `${m.label} — ${cardRefText(m.cardId)}`, cardId: m.cardId });
    });

    if (items.length === 0) {
      remEl.innerHTML = `<div class="rem-item all-good">🌟 Aucun point bloquant détecté ! Poursuis les niveaux 2 et 3 pour être 100 % prêt(e) pour l’évaluation.</div>`;
    } else {
      remEl.innerHTML = items.map((it) => `
        <div class="rem-item">
          <span>${it.text}</span>
          <button class="btn btn-outline-blue btn-sm no-print" type="button" data-open-card="${it.cardId}">Flashcard ${it.cardId}</button>
        </div>`).join("");
      remEl.querySelectorAll("[data-open-card]").forEach((b) => b.addEventListener("click", () => openFlashcardById(Number(b.dataset.openCard))));
    }

    const lvlEl = document.getElementById("bilan-levels-table");
    const blocks = [
      ...QCM_LEVELS.map((l) => ({ name: `QCM — Niv. ${l.level}`, best: state.qcmBest[l.id] })),
      ...LABO_CONFIG.cercle.map((l) => ({ name: `Cercle — Niv. ${l.level}`, best: state.laboBest[l.id] })),
      ...LABO_CONFIG.melanges.map((l) => ({ name: `Mélanges — Niv. ${l.level}`, best: state.laboBest[l.id] })),
      ...LABO_CONFIG.temperatures.map((l) => ({ name: `Chaud/Froid — Niv. ${l.level}`, best: state.laboBest[l.id] })),
      ...LABO_CONFIG.duel.map((l) => ({ name: `Duel RVB/CMJN — Niv. ${l.level}`, best: state.laboBest[l.id] })),
      ...LABO_CONFIG.detective.map((l) => ({ name: `Détective Cercle — Niv. ${l.level}`, best: state.laboBest[l.id] })),
      ...LABO_CONFIG.commandes.map((l) => ({ name: `Commandes — Niv. ${l.level}`, best: state.laboBest[l.id] }))
    ];
    lvlEl.innerHTML = blocks.map((b) => `
      <div class="lvl-sum-box">
        <strong>${b.name}</strong>
        <span>${b.best ? `${b.best.score} / ${b.best.total} (${b.best.pct} %) ${starsForPct(b.best.pct)}` : "Non encore réalisé"}</span>
      </div>`).join("");
  }

  document.getElementById("btn-export-pdf").addEventListener("click", () => {
    renderBilanView();
    window.print();
  });

  document.getElementById("btn-reset-data").addEventListener("click", () => {
    if (confirm("Effacer toute ta progression locale sur cet appareil ? (Ton accès via le QR code restera actif.)")) {
      const keepUnlock = state.unlocked;
      const keepFont = state.largeText;
      state = defaultState();
      state.unlocked = keepUnlock;
      state.largeText = keepFont;
      saveState();
      renderBilanView();
      updateHomeView();
    }
  });

  checkInitialAccess();
})();
