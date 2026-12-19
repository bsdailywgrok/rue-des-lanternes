// Rue des Lanternes — Main Game Controller (3D Stage + Immersion Dial + Accent Studio)
(function () {
  const DATA = window.GAME_DATA;
  const ART = window.GAME_ART;
  const AUDIO = window.GAME_AUDIO;
  const STAGE3D = window.STAGE3D;

  const STORAGE_KEY = "rdl_state_v3";
  const IMMERSION_KEY = "rdl_immersion_v3";

  const state = {
    locIdx: 0,
    timeIdx: 1, // Golden Hour default
    rainOn: false,
    immersion: localStorage.getItem(IMMERSION_KEY) || "training",
    completedQuests: {},
    discovered: {},
    carrying: null,
    lastTappedObj: null,
    currentSpeech: { clip: "", text: "", en: "" },
    hintObjId: null,
    recording: false,
    activeSpeakQuest: null
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved) {
      state.completedQuests = saved.completedQuests || {};
      state.discovered = saved.discovered || {};
      state.carrying = saved.carrying || null;
    }
  } catch (_) {}

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        completedQuests: state.completedQuests,
        discovered: state.discovered,
        carrying: state.carrying
      }));
    } catch (_) {}
  }

  const el = {
    bgCanvas: document.getElementById("bg-canvas"),
    svg: document.getElementById("scene-svg"),
    locIcon: document.getElementById("loc-icon"),
    locName: document.getElementById("loc-name"),
    locEn: document.getElementById("loc-en"),
    starCount: document.getElementById("star-count"),
    journalBtn: document.getElementById("journal-btn"),
    journalBadge: document.getElementById("journal-badge"),
    immersionBtn: document.getElementById("immersion-btn"),
    dialBadge: document.getElementById("dial-badge"),
    dialLabel: document.getElementById("dial-label"),
    timeBtn: document.getElementById("time-btn"),
    rainBtn: document.getElementById("rain-btn"),
    muteBtn: document.getElementById("mute-btn"),
    wordPill: document.getElementById("word-pill"),
    genderDot: document.getElementById("gender-dot"),
    wordText: document.getElementById("word-text"),
    wordEn: document.getElementById("word-en"),
    wordPeekBtn: document.getElementById("word-peek-btn"),
    speechSpeaker: document.getElementById("speech-speaker"),
    speechText: document.getElementById("speech-text"),
    speechEn: document.getElementById("speech-en"),
    speechPeekBtn: document.getElementById("speech-peek-btn"),
    btnReplay: document.getElementById("btn-replay"),
    btnSlow: document.getElementById("btn-slow"),
    btnHint: document.getElementById("btn-hint"),
    btnMicOpen: document.getElementById("btn-mic-open"),
    pipRow: document.getElementById("pip-row"),
    satchelPill: document.getElementById("satchel-pill"),
    streetNav: document.getElementById("street-nav"),
    toast: document.getElementById("celebrate-toast"),
    toastIco: document.getElementById("celebrate-ico"),
    toastTxt: document.getElementById("celebrate-txt"),
    toastEn: document.getElementById("celebrate-en"),
    accentModal: document.getElementById("accent-modal"),
    accentClose: document.getElementById("accent-close"),
    accentPhrase: document.getElementById("accent-phrase"),
    accentPhraseEn: document.getElementById("accent-phrase-en"),
    accentMelody: document.getElementById("accent-melody"),
    mouthWrap: document.getElementById("mouth-svg-wrap"),
    cueBadge: document.getElementById("cue-badge"),
    cueTipEn: document.getElementById("cue-tip-en"),
    cueExamples: document.getElementById("cue-examples"),
    waveCanvas: document.getElementById("wave-canvas"),
    accentListen: document.getElementById("accent-listen"),
    accentSlow: document.getElementById("accent-slow"),
    accentMic: document.getElementById("accent-mic"),
    accentPlayback: document.getElementById("accent-playback"),
    accentCheck: document.getElementById("accent-check"),
    accentFeedback: document.getElementById("accent-feedback"),
    accentFeedbackEn: document.getElementById("accent-feedback-en"),
    accentBody: document.getElementById("accent-body"),
    accentStop: document.getElementById("accent-stop"),
    accentCompare: document.getElementById("accent-compare"),
    recTimer: document.getElementById("rec-timer"),
    recTimerFill: document.getElementById("rec-timer-fill"),
    waveLabel: document.getElementById("wave-label"),
    gradePanel: document.getElementById("grade-panel"),
    scoreRing: document.getElementById("score-ring"),
    scoreRingFg: document.getElementById("score-ring-fg"),
    scoreNum: document.getElementById("score-num"),
    gradeLabel: document.getElementById("grade-label"),
    gradeLabelEn: document.getElementById("grade-label-en"),
    heardLine: document.getElementById("heard-line"),
    gradeNote: document.getElementById("grade-note"),
    wordChips: document.getElementById("word-chips"),
    chipsHint: document.getElementById("chips-hint"),
    audioNotes: document.getElementById("audio-notes"),
    coachPanel: document.getElementById("coach-panel"),
    coachTabs: document.getElementById("coach-tabs"),
    coachCard: document.getElementById("coach-card"),
    coachPeekBtn: document.getElementById("coach-peek-btn"),
    accentCheckTxt: document.getElementById("accent-check-txt"),
    wordMicBtn: document.getElementById("word-mic-btn"),
    journalModal: document.getElementById("journal-modal"),
    journalClose: document.getElementById("journal-close"),
    journalBody: document.getElementById("journal-body"),
    titleOverlay: document.getElementById("title-overlay"),
    titleModePicker: document.getElementById("title-mode-picker"),
    playBtn: document.getElementById("play-btn")
  };

  function getLoc() { return DATA.locations[state.locIdx]; }

  function getActiveQuest(loc) {
    return loc.quests.find(q => !state.completedQuests[q.id]) || null;
  }

  function applyImmersionMode(mode) {
    if (!["training", "peek", "immersion"].includes(mode)) mode = "training";
    state.immersion = mode;
    localStorage.setItem(IMMERSION_KEY, mode);
    document.body.setAttribute("data-immersion", mode);

    const cfg = DATA.immersionModes.find(m => m.id === mode) || DATA.immersionModes[0];
    el.dialBadge.textContent = cfg.badge;
    el.dialLabel.textContent = mode === "immersion" ? cfg.fr : cfg.en;

    // Reset peeked states when switching
    el.speechEn.classList.remove("peeked");
    el.wordEn.classList.remove("peeked");
    studio.coachPeeked = false;
    const cpEl = document.getElementById("coach-panel"); if (cpEl) cpEl.classList.remove("peeked");
    const cbEl = document.getElementById("coach-peek-btn"); if (cbEl) cbEl.classList.remove("on");

    // Sync title chips
    if (el.titleModePicker) {
      el.titleModePicker.querySelectorAll(".mode-chip").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.mode === mode);
      });
    }
  }

  function updateHudCounters() {
    const totalDone = Object.keys(state.completedQuests).length;
    el.starCount.textContent = `${totalDone} / 12`;
    el.journalBadge.textContent = `${Object.keys(state.discovered).length}/32`;

    const loc = getLoc();
    el.locIcon.textContent = loc.icon;
    el.locName.textContent = loc.name;
    el.locEn.textContent = loc.en;

    // Rain button only shown where rain makes sense (Café & Parc)
    el.rainBtn.style.display = loc.hasRain ? "inline-flex" : "none";
    el.rainBtn.classList.toggle("active-fx", state.rainOn && loc.hasRain);

    // Quest pips
    const activeQ = getActiveQuest(loc);
    el.pipRow.innerHTML = loc.quests.map(q => {
      const done = !!state.completedQuests[q.id];
      const act = activeQ && activeQ.id === q.id;
      return `<div class="pip ${done ? "done" : act ? "active" : ""}"></div>`;
    }).join("");

    // Carrying satchel pill
    if (state.carrying) {
      el.satchelPill.textContent = `${state.carrying.icon} ${state.carrying.word}`;
      el.satchelPill.classList.add("show");
    } else {
      el.satchelPill.classList.remove("show");
    }

    // Street nav
    el.streetNav.innerHTML = DATA.locations.map((l, idx) => {
      const doneCnt = l.quests.filter(q => state.completedQuests[q.id]).length;
      const shortName = l.name.replace("La Petite ", "").replace("La ", "").replace("Le ", "");
      return `<button class="nav-stop ${idx === state.locIdx ? "active" : ""}" data-loc="${idx}">
        <span class="ni">${l.icon}</span>
        <span class="nl">${shortName}</span>
        <span class="ns">${doneCnt}/3 🏮</span>
      </button>`;
    }).join("");
    el.streetNav.querySelectorAll(".nav-stop").forEach(btn => {
      btn.addEventListener("click", () => switchLocation(Number(btn.dataset.loc)));
    });
  }

  function renderScene() {
    const loc = getLoc();
    const npc = loc.npc;
    const objMarkup = loc.objects.map(obj => {
      const disc = !!state.discovered[obj.id];
      const isHinted = state.hintObjId === obj.id;
      const sc = obj.scale || 1;
      return `<g class="scene-obj ${disc ? "discovered" : ""} ${isHinted ? "hint-glow" : ""}" data-obj="${obj.id}" transform="translate(${obj.x}, ${obj.y}) scale(${sc})">
        <circle class="obj-hit" cx="0" cy="0" r="44"/>
        <circle class="obj-aura" cx="0" cy="2" r="36" filter="url(#goldAura)"/>
        <g class="obj-body">${ART.objectSvg(obj.id)}</g>
      </g>`;
    }).join("");

    el.svg.innerHTML = `
      ${ART.defsSvg()}
      <g id="scene-npc" transform="translate(${npc.x}, ${npc.y}) scale(1.12)">
        ${ART.npcSvg(npc.id)}
      </g>
      <g id="scene-objects">${objMarkup}</g>
    `;

    el.svg.querySelectorAll(".scene-obj").forEach(g => {
      g.addEventListener("click", () => handleObjectTap(g.dataset.obj));
    });

    const npcNode = document.getElementById("scene-npc");
    if (npcNode) {
      npcNode.style.cursor = "pointer";
      npcNode.addEventListener("click", () => handleNpcTap());
    }
  }

  // NPC Gaze, Pointing, Lip-Sync & Reactions
  function lookAndPointAt(tx, ty) {
    const loc = getLoc();
    const dx = tx - loc.npc.x;
    const dy = ty - (loc.npc.y - 100);
    const pupils = document.getElementById("npc-pupils");
    if (pupils) {
      const gx = Math.max(-3.2, Math.min(3.2, dx * 0.008));
      const gy = Math.max(-2.2, Math.min(2.2, dy * 0.006));
      pupils.setAttribute("transform", `translate(${gx.toFixed(1)}, ${gy.toFixed(1)})`);
    }
    const arm = document.getElementById("npc-arm");
    if (arm) {
      const ang = Math.max(-52, Math.min(28, Math.atan2(dy, Math.max(80, dx)) * 180 / Math.PI - 12));
      arm.setAttribute("transform", `translate(30, -48) rotate(${ang.toFixed(1)})`);
    }
  }

  function setNpcMouth(level) {
    const open = document.getElementById("npc-mouth-open");
    const path = document.getElementById("npc-mouth-path");
    if (!open || !path) return;
    if (level > 0.08) {
      const ry = Math.min(8.5, 2.2 + level * 7.5);
      const rx = Math.min(8.2, 4.5 + level * 3.8);
      open.setAttribute("ry", ry.toFixed(1));
      open.setAttribute("rx", rx.toFixed(1));
      open.setAttribute("opacity", "1");
      path.setAttribute("opacity", "0.25");
    } else {
      open.setAttribute("opacity", "0");
      path.setAttribute("opacity", "1");
    }
  }

  function triggerNpcReaction(kind) {
    const root = el.svg.querySelector(".npc-root");
    const badge = document.getElementById("npc-react-badge");
    const txt = document.getElementById("npc-react-txt");
    if (!root || !badge || !txt) return;
    txt.textContent = kind === "joy" ? "✨" : "?";
    badge.setAttribute("opacity", "1");
    if (kind === "joy") root.classList.add("joy");
    setTimeout(() => {
      badge.setAttribute("opacity", "0");
      root.classList.remove("joy");
    }, 1500);
  }

  let wordTimer = null;
  function showWordPill(obj) {
    state.pillObj = obj;
    el.wordText.innerHTML = obj.html || obj.word;
    el.wordEn.textContent = obj.en || "";
    el.wordEn.classList.remove("peeked");
    el.genderDot.className = "gender-dot " + (obj.gender || "m");
    el.wordPill.classList.add("show");
    clearTimeout(wordTimer);
    wordTimer = setTimeout(() => el.wordPill.classList.remove("show"), 7000);
  }

  function setSpeech(speaker, clip, text, en, autoPlay = true) {
    state.currentSpeech = { clip, text, en: en || "" };
    el.speechSpeaker.textContent = speaker;
    el.speechText.textContent = text;
    el.speechEn.textContent = en || "";
    el.speechEn.classList.remove("peeked");
    if (autoPlay && clip) {
      AUDIO.playClip(clip, { fallbackText: text });
    }
  }

  let toastTimer = null;
  function showCelebrate(ico, fr, en) {
    el.toastIco.textContent = ico;
    el.toastTxt.textContent = fr;
    el.toastEn.textContent = en || "";
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2200);
  }

  function handleNpcTap() {
    const loc = getLoc();
    const q = getActiveQuest(loc);
    // If carrying croissant for Mme Solange's errand!
    if (q && q.type === "errand" && state.carrying && state.carrying.objId === q.targetObj) {
      completeQuest(loc, q);
      state.carrying = null;
      saveState();
      updateHudCounters();
      return;
    }
    if (q) {
      setSpeech(loc.npc.name, q.promptClip, q.promptText, q.promptEn, true);
      if (q.type === "speak") openAccentStudio(q);
    } else {
      setSpeech(loc.npc.name, loc.npc.doneClip, loc.npc.doneText, loc.npc.doneEn, true);
    }
  }

  function handleObjectTap(objId) {
    const loc = getLoc();
    const obj = loc.objects.find(o => o.id === objId);
    if (!obj) return;

    AUDIO.playSfx(obj.id === "cloche" ? "bell" : "tap");
    lookAndPointAt(obj.x, obj.y);

    const gEl = el.svg.querySelector(`.scene-obj[data-obj="${obj.id}"]`);
    if (gEl) {
      gEl.classList.add("tapped", "discovered");
      setTimeout(() => gEl.classList.remove("tapped"), 360);
    }

    const isSecondTap = state.lastTappedObj === obj.id;
    state.discovered[obj.id] = { heard: true, phrase: isSecondTap || (state.discovered[obj.id] && state.discovered[obj.id].phrase) };
    state.lastTappedObj = obj.id;
    saveState();
    updateHudCounters();

    showWordPill(obj);

    // Check cross-location errand pickup (croissant for Mme Solange)
    const boutique = DATA.locations.find(l => l.id === "boutique");
    const boutiqueQ = getActiveQuest(boutique);
    if (
      loc.id === "boulangerie" &&
      boutiqueQ &&
      boutiqueQ.type === "errand" &&
      obj.id === boutiqueQ.targetObj &&
      !state.carrying
    ) {
      state.carrying = { objId: obj.id, icon: "🥐", word: obj.word };
      saveState();
      updateHudCounters();
      showCelebrate("🥐", "Dans ton sac !", "In your satchel! Bring it to Mme Solange");
    }

    // Check current location's active 'give' quest
    const q = getActiveQuest(loc);
    if (q && q.type === "give" && obj.id === q.targetObj) {
      completeQuest(loc, q);
      return;
    }

    // Otherwise play word clip (or full everyday phrase on 2nd tap!)
    if (isSecondTap) {
      setSpeech(loc.npc.name, obj.phraseClip, obj.phraseText, obj.phraseEn, true);
    } else {
      AUDIO.playClip(obj.wordClip, { fallbackText: obj.word });
    }
  }

  function completeQuest(loc, q) {
    state.completedQuests[q.id] = true;
    state.hintObjId = null;
    saveState();
    AUDIO.playSfx("success");
    triggerNpcReaction("joy");
    setSpeech(loc.npc.name, q.okClip, q.okText, q.okEn, true);
    showCelebrate("🏮", DATA.ui.bravo.fr, DATA.ui.bravo.en);
    updateHudCounters();
    renderScene();

    setTimeout(() => {
      const nextQ = getActiveQuest(loc);
      if (nextQ) {
        promptQuest(loc, nextQ, false);
      } else if (Object.keys(state.completedQuests).length === 12) {
        showCelebrate("✨", DATA.ui.allDone.fr, DATA.ui.allDone.en);
      }
    }, 2800);
  }

  function promptQuest(loc, q, playAudio = true) {
    setSpeech(loc.npc.name, q.promptClip, q.promptText, q.promptEn, playAudio);
    if (q.pointAtStart && q.targetObj) {
      const target = loc.objects.find(o => o.id === q.targetObj);
      if (target) {
        lookAndPointAt(target.x, target.y);
        state.hintObjId = target.id;
        renderScene();
      }
    }
  }

  function switchLocation(idx, playIntro = true) {
    state.locIdx = idx;
    state.hintObjId = null;
    state.lastTappedObj = null;
    el.wordPill.classList.remove("show");
    const loc = getLoc();
    STAGE3D.setLocation(loc);
    updateHudCounters();
    renderScene();

    const q = getActiveQuest(loc);
    if (q && q.type === "errand" && state.carrying && state.carrying.objId === q.targetObj) {
      completeQuest(loc, q);
      state.carrying = null;
      saveState();
      updateHudCounters();
      return;
    }

    if (q) {
      promptQuest(loc, q, playIntro);
    } else {
      setSpeech(loc.npc.name, loc.npc.doneClip, loc.npc.doneText, loc.npc.doneEn, playIntro);
    }
  }

  // === ACCENT STUDIO (record · listen back · grade · mouth & tongue coach) ===
  const COACH = window.ACCENT_COACH;
  const studio = {
    target: null,       // { phrase, html, en, clip, quest }
    result: null,
    samples: [],
    hasRecording: false,
    coachItems: [],     // [{sound, word, next, status, polish}]
    activeCoach: 0,
    coachPeeked: false,
    recStart: 0,
    timerRaf: null,
    busy: false
  };

  const L = {
    listen:   { fr: "Écoute le modèle, puis appuie sur 🎙️ et parle", en: "Listen to the model, then tap 🎙️ and say it" },
    recording:{ fr: "🎙️ Je t'écoute… parle, puis appuie sur ■ Stop", en: "Listening… speak, then tap ■ Stop" },
    analyzing:{ fr: "⏳ Analyse…", en: "Analyzing…" },
    recorded: { fr: "🎧 Écoute-toi, compare avec le modèle, puis regarde les conseils", en: "Play yourself back, compare with the model, then check the tips" },
    micErr:   { fr: "🎙️ Micro indisponible — autorise le micro dans le navigateur", en: "Microphone unavailable — allow mic access in your browser" },
    noSR:     { fr: "Ce navigateur ne peut pas transcrire la parole : pas de note. Écoute ta voix, compare, et touche un mot pour voir la bouche.", en: "This browser can't transcribe speech, so there's no score. Play your voice, compare, and tap a word to see the mouth shape." },
    heardNone:{ fr: "La reconnaissance vocale n'a rien entendu : pas de note. Réécoute ta voix et touche un mot pour voir la bouche.", en: "Speech recognition heard nothing, so there's no score. Play your voice back and tap a word to see the mouth." },
    srErr:    { fr: "La reconnaissance vocale a échoué : pas de note. Tu peux quand même comparer ta voix au modèle.", en: "Speech recognition failed, so there's no score. You can still compare your voice with the model." },
    tapChip:  { fr: "Touche un mot pour voir la bouche et la langue", en: "Tap any word to see its mouth & tongue shape" },
    polish:   { fr: "✨ Finition native", en: "✨ Native polish" },
    focus:    { fr: "À travailler", en: "Work on this" }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function setStatus(key) {
    el.accentFeedback.textContent = key.fr;
    el.accentFeedbackEn.textContent = key.en;
  }

  function findObjectAnywhere(objId) {
    for (const loc of DATA.locations) {
      const o = loc.objects.find(x => x.id === objId);
      if (o) return o;
    }
    return null;
  }

  function openAccentStudio(arg) {
    const loc = getLoc();
    let target = null;
    if (arg && arg.kind === "word") {
      const o = arg.obj;
      target = { phrase: o.word, html: o.html || esc(o.word), en: o.en || "", clip: o.wordClip, quest: null };
    } else if (arg && arg.kind === "line") {
      const sp = state.currentSpeech;
      const speakQ = loc.quests.find(x => x.type === "speak" && x.promptText === sp.text);
      if (speakQ) target = questTarget(speakQ);
      else target = { phrase: sp.text, html: esc(sp.text), en: sp.en || "", clip: sp.clip, quest: null };
    } else if (arg && arg.id) {
      target = questTarget(arg);
    } else {
      const q = loc.quests.find(x => x.type === "speak");
      if (q) target = questTarget(q);
      else if (state.currentSpeech && state.currentSpeech.text) {
        const sp = state.currentSpeech;
        target = { phrase: sp.text, html: esc(sp.text), en: sp.en || "", clip: sp.clip, quest: null };
      }
    }
    if (!target || !target.phrase) return;
    studio.target = target;
    studio.result = null;
    studio.samples = [];
    studio.hasRecording = false;
    studio.coachPeeked = false;
    state.activeSpeakQuest = target.quest;
    AUDIO.clearUserRecording();
    AUDIO.stopUserPlayback();

    el.accentPhrase.innerHTML = target.html || esc(target.phrase);
    el.accentPhraseEn.textContent = target.en || "";
    drawMelody(target.phrase);

    resetStudioUI();
    renderCoach(null);
    el.accentModal.classList.add("open");
    el.accentBody.scrollTop = 0;
    requestAnimationFrame(() => AUDIO.drawIdleWave(el.waveCanvas));
    if (target.clip) AUDIO.playClip(target.clip, { fallbackText: target.phrase });
  }

  function questTarget(q) {
    return { phrase: q.targetPhrase, html: q.targetHtml || esc(q.targetPhrase), en: q.targetEn || "", clip: q.targetClip, quest: q };
  }

  function drawMelody(phrase) {
    const ws = COACH.words(phrase);
    const beats = [];
    ws.forEach(w => { const n = Math.max(1, Math.round(w.replace(/[^aeiouyàâéèêëîïôûùœ]/gi, "").length / 1.6)); for (let i = 0; i < n; i++) beats.push(1); });
    if (beats.length) beats[beats.length - 1] = 1.35;
    const step = 300 / Math.max(1, beats.length);
    el.accentMelody.innerHTML = beats.map((b, i) => {
      const cx = 24 + i * step + step * 0.35;
      const r = b > 1.1 ? 8 : 5;
      const col = b > 1.1 ? "#f5c04e" : "#8ec5ff";
      return `<circle cx="${cx.toFixed(1)}" cy="17" r="${r}" fill="${col}"/>`;
    }).join("");
  }

  function resetStudioUI() {
    state.recording = false;
    el.accentMic.classList.remove("rec");
    el.accentMic.hidden = false;
    el.accentStop.hidden = true;
    el.recTimer.hidden = true;
    el.gradePanel.hidden = true;
    el.accentPlayback.disabled = true;
    el.accentCompare.disabled = true;
    el.waveLabel.textContent = "〰️";
    setStatus(L.listen);
    const q = studio.target && studio.target.quest;
    el.accentCheckTxt.textContent = q && !state.completedQuests[q.id] ? "J'ai fini" : "Fermer";
  }

  function closeAccentStudio() {
    AUDIO.cancelAccentCapture();
    AUDIO.stopUserPlayback();
    state.recording = false;
    stopRecTimer();
    el.accentMic.classList.remove("rec");
    el.accentModal.classList.remove("open");
  }

  function startRecTimer() {
    studio.recStart = performance.now();
    el.recTimer.hidden = false;
    const tick = () => {
      const p = Math.min(1, (performance.now() - studio.recStart) / 7000);
      el.recTimerFill.style.width = (p * 100).toFixed(1) + "%";
      if (state.recording && p < 1) studio.timerRaf = requestAnimationFrame(tick);
    };
    studio.timerRaf = requestAnimationFrame(tick);
  }
  function stopRecTimer() {
    if (studio.timerRaf) cancelAnimationFrame(studio.timerRaf);
    studio.timerRaf = null;
    el.recTimer.hidden = true;
  }

  function beginRecording() {
    if (!studio.target || state.recording || AUDIO.isCapturing()) return;
    AUDIO.stopUserPlayback();
    state.recording = true;
    el.accentMic.classList.add("rec");
    el.accentStop.hidden = false;
    el.gradePanel.hidden = true;
    el.waveLabel.textContent = "● REC";
    el.waveLabel.classList.add("live");
    setStatus(L.recording);
    startRecTimer();

    AUDIO.startAccentCapture({
      canvas: el.waveCanvas,
      onTranscript: (txt) => {
        if (state.recording) el.accentFeedback.textContent = "🎙️ « " + txt + " »";
      },
      onDone: (res) => {
        state.recording = false;
        stopRecTimer();
        el.accentMic.classList.remove("rec");
        el.accentStop.hidden = true;
        el.waveLabel.classList.remove("live");
        el.waveLabel.textContent = res.hasRecording ? "🎧 Ma voix" : "〰️";
        studio.samples = res.samples || [];
        studio.hasRecording = !!res.hasRecording;
        el.accentPlayback.disabled = !res.hasRecording;
        el.accentCompare.disabled = !res.hasRecording;
        const result = COACH.grade({
          target: studio.target.phrase,
          alternatives: res.alternatives || [],
          recognition: res.recognition,
          audio: res.audio
        });
        studio.result = result;
        renderGrade(result);
        renderCoach(result);
        setStatus(L.recorded);
        if (result.scored && result.score >= 85) AUDIO.playSfx("bell");
      },
      onError: () => {
        state.recording = false;
        stopRecTimer();
        el.accentMic.classList.remove("rec");
        el.accentStop.hidden = true;
        el.waveLabel.classList.remove("live");
        setStatus(L.micErr);
      }
    });
  }

  function endRecording() {
    if (!state.recording) return;
    AUDIO.stopAccentCapture("user");
    setStatus(L.analyzing);
  }

  // ---------- grade rendering ----------
  function scoreColor(score) {
    if (score >= 85) return "#5be09d";
    if (score >= 60) return "#f5c04e";
    return "#ff7a6b";
  }

  function renderGrade(result) {
    el.gradePanel.hidden = false;
    const ring = el.scoreRing;
    const C = 2 * Math.PI * 34;
    el.scoreRingFg.style.strokeDasharray = C.toFixed(2);
    if (result.scored) {
      ring.classList.remove("unscored");
      el.scoreNum.textContent = result.score + "%";
      el.scoreRingFg.style.stroke = scoreColor(result.score);
      el.scoreRingFg.style.strokeDashoffset = (C * (1 - result.score / 100)).toFixed(2);
      el.gradeLabel.textContent = result.score + "% · " + result.label.fr;
      el.gradeLabelEn.textContent = result.label.en;
      el.gradeLabelEn.hidden = (result.label.en === result.label.fr);
      el.gradeLabel.style.color = scoreColor(result.score);
      el.heardLine.innerHTML = `<span class="heard-k">Entendu :</span> « ${esc(result.heard)} »`;
      el.gradeNote.innerHTML = `<span class="en-cue grade-note-en">Graded by word recognition (what the speech engine heard), plus mic level &amp; pacing — not a lab accent measurement.</span>`;
    } else {
      ring.classList.add("unscored");
      el.scoreNum.textContent = "–";
      el.scoreRingFg.style.stroke = "rgba(255,255,255,0.25)";
      el.scoreRingFg.style.strokeDashoffset = C.toFixed(2);
      el.gradeLabel.textContent = "Pas de note";
      el.gradeLabel.style.color = "var(--gold-soft)";
      el.gradeLabelEn.textContent = "No score";
      el.gradeLabelEn.hidden = false;
      const note = result.recognition === "unsupported" ? L.noSR : (result.recognition === "error" ? L.srErr : L.heardNone);
      el.heardLine.innerHTML = "";
      el.gradeNote.innerHTML = `<span class="note-fr">${esc(note.fr)}</span><span class="en-cue grade-note-en">${esc(note.en)}</span>`;
    }

    // Word chips: use analysis words so chip index maps to sounds
    const analysis = COACH.analyzePhrase(studio.target.phrase);
    el.wordChips.innerHTML = analysis.map((a, i) => {
      const wr = result.words[i] || { status: "neutral" };
      const st = result.scored ? wr.status : "neutral";
      const ico = st === "green" ? "✓" : st === "amber" ? "≈" : st === "coral" ? "✗" : "👄";
      const heard = result.scored && wr.heard && COACH.normWord(wr.heard) !== COACH.normWord(a.word) ? `<small class="chip-heard">${esc(wr.heard)}</small>` : "";
      return `<button class="word-chip ${st}" data-idx="${i}"><span class="chip-ico">${ico}</span><span class="chip-w">${esc(a.word)}</span>${heard}</button>`;
    }).join("");
    el.wordChips.querySelectorAll(".word-chip").forEach(btn => {
      btn.addEventListener("click", () => showCoachForWord(Number(btn.dataset.idx)));
    });
    el.chipsHint.innerHTML = `<span class="hint-fr">👆 ${esc(L.tapChip.fr)}</span><span class="en-cue hint-en">${esc(L.tapChip.en)}</span>`;

    el.audioNotes.innerHTML = (result.notes || []).map(n =>
      `<div class="audio-note"><span class="note-fr">🔈 ${esc(n.fr)}</span><span class="en-cue grade-note-en">${esc(n.en)}</span></div>`
    ).join("");
  }

  // ---------- coach rendering ----------
  function renderCoach(result) {
    if (!studio.target) return;
    const { plan, analysis } = COACH.coachingPlan(studio.target.phrase, result);
    studio.analysis = analysis;
    let items = plan.slice();
    if (!items.length) {
      // phrase with no special target: show steady-vowel basics
      items = [{ sound: "e_closed", word: analysis[0] ? analysis[0].word : "", status: "neutral" }];
    }
    studio.coachItems = items;
    studio.activeCoach = 0;
    drawCoachTabs();
    drawCoachCard();
  }

  function showCoachForWord(idx) {
    const a = studio.analysis && studio.analysis[idx];
    if (!a) return;
    const status = studio.result && studio.result.scored && studio.result.words[idx] ? studio.result.words[idx].status : "neutral";
    let sounds = a.sounds.map(s => s.id);
    if (!sounds.length) {
      // No special trouble sound: if next word starts with vowel and liaison applies it's covered; else show vowel steadiness
      sounds = ["e_closed"];
    }
    const pri = (id) => { const k = COACH.PRIORITY.indexOf(id); return k < 0 ? 99 : k; };
    sounds.sort((x, y) => pri(x) - pri(y));
    studio.coachItems = sounds.map(id => ({ sound: id, word: a.word, next: a.next, status, fromChip: true }));
    studio.activeCoach = 0;
    el.wordChips.querySelectorAll(".word-chip").forEach(b => b.classList.toggle("selected", Number(b.dataset.idx) === idx));
    drawCoachTabs();
    drawCoachCard();
    el.coachPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    AUDIO.playSfx("tap");
  }

  function drawCoachTabs() {
    el.coachTabs.innerHTML = studio.coachItems.map((it, i) => {
      const s = COACH.SOUNDS[it.sound];
      const st = it.status && it.status !== "neutral" ? it.status : "";
      const w = it.sound === "liaison" && it.next ? `${it.word} ${it.next}` : it.word;
      return `<button class="coach-tab ${i === studio.activeCoach ? "active" : ""} ${st}" data-i="${i}"><span class="ct-sound">${esc(s.short)}</span><span class="ct-word">${esc(w)}</span></button>`;
    }).join("");
    el.coachTabs.querySelectorAll(".coach-tab").forEach(b => {
      b.addEventListener("click", () => { studio.activeCoach = Number(b.dataset.i); drawCoachTabs(); drawCoachCard(); });
    });
  }

  function tipRow(icon, labelFr, labelEn, tip) {
    return `<div class="tip-row">
      <div class="tip-ico">${icon}</div>
      <div class="tip-txt">
        <div class="tip-label">${labelFr} <span class="en-cue tip-label-en">· ${labelEn}</span></div>
        <div class="tip-fr">${esc(tip.fr)}</div>
        <div class="coach-en tip-en">${esc(tip.en)}</div>
      </div>
    </div>`;
  }

  function drawCoachCard() {
    const it = studio.coachItems[studio.activeCoach];
    if (!it) { el.coachCard.innerHTML = ""; return; }
    const s = COACH.SOUNDS[it.sound];
    const wordLabel = it.sound === "liaison" && it.next ? `${it.word}‿${it.next}` : it.word;
    let tag = "";
    if (it.polish) tag = `<span class="coach-tag polish">${L.polish.fr} <span class="en-cue">· ${L.polish.en}</span></span>`;
    else if (it.status === "coral" || it.status === "amber") tag = `<span class="coach-tag ${it.status}">${L.focus.fr} <span class="en-cue">· ${L.focus.en}</span></span>`;
    el.coachCard.innerHTML = `
      <div class="coach-svg">${COACH.mouthSvg(it.sound)}</div>
      <div class="coach-info">
        <div class="coach-badges"><span class="cue-badge">${esc(s.badge)}</span>${wordLabel ? `<span class="coach-word">${esc(wordLabel)}</span>` : ""}${tag}</div>
        <div class="coach-title-fr">${esc(s.title.fr)}</div>
        <div class="coach-en coach-title-en">${esc(s.title.en)}</div>
        ${tipRow("👅", "Langue", "Tongue", s.tongue)}
        ${tipRow("👄", "Lèvres", "Lips", s.lips)}
        ${tipRow("💨", "Air", "Air", s.air)}
        <div class="cue-examples">${s.examples.map(ex => `<span class="cue-ex">${esc(ex)}</span>`).join("")}</div>
      </div>`;
    el.coachPanel.classList.toggle("peeked", studio.coachPeeked);
  }

  function syncCoachPeekBtn() {
    el.coachPeekBtn.classList.toggle("on", studio.coachPeeked);
  }

  // === STICKER JOURNAL ===
  function openJournal() {
    el.journalBody.innerHTML = DATA.locations.map(loc => {
      const cards = loc.objects.map(obj => {
        const found = !!state.discovered[obj.id];
        return `<div class="sticker-card ${found ? "" : "locked"}" data-clip="${obj.wordClip}" data-word="${obj.word}">
          <div class="sticker-ico"><svg viewBox="-42 -42 84 84" width="48" height="44">${ART.defsSvg()}${ART.objectSvg(obj.id)}</svg></div>
          <div class="sticker-word">${found ? obj.word : "???"}</div>
          <div class="sticker-en en-cue">${found ? obj.en : ""}</div>
        </div>`;
      }).join("");
      return `<div>
        <div class="j-section-title">${loc.icon} ${loc.name} <span class="en-cue" style="display:inline;opacity:0.75;font-weight:600">· ${loc.en}</span></div>
        <div class="j-grid">${cards}</div>
      </div>`;
    }).join("");

    el.journalBody.querySelectorAll(".sticker-card:not(.locked)").forEach(c => {
      c.addEventListener("click", () => {
        AUDIO.playSfx("tap");
        AUDIO.playClip(c.dataset.clip, { fallbackText: c.dataset.word });
      });
    });
    el.journalModal.classList.add("open");
  }

  // === WIRE EVENTS ===
  el.immersionBtn.addEventListener("click", () => {
    const order = ["training", "peek", "immersion"];
    const next = order[(order.indexOf(state.immersion) + 1) % order.length];
    AUDIO.playSfx("tap");
    applyImmersionMode(next);
  });

  el.speechPeekBtn.addEventListener("click", () => {
    el.speechEn.classList.toggle("peeked");
  });
  el.wordPeekBtn.addEventListener("click", () => {
    el.wordEn.classList.toggle("peeked");
  });

  el.timeBtn.addEventListener("click", () => {
    state.timeIdx = (state.timeIdx + 1) % DATA.times.length;
    const t = DATA.times[state.timeIdx];
    el.timeBtn.textContent = t.icon;
    STAGE3D.setTime(t.mix);
    AUDIO.playSfx("tap");
  });

  el.rainBtn.addEventListener("click", () => {
    state.rainOn = !state.rainOn;
    STAGE3D.setRain(state.rainOn);
    updateHudCounters();
    AUDIO.playSfx("tap");
  });

  el.muteBtn.addEventListener("click", () => {
    const m = !AUDIO.isMuted();
    AUDIO.setMuted(m);
    el.muteBtn.textContent = m ? "🔇" : "🔊";
  });

  el.journalBtn.addEventListener("click", openJournal);
  el.journalClose.addEventListener("click", () => el.journalModal.classList.remove("open"));
  el.journalModal.addEventListener("click", (e) => { if (e.target === el.journalModal) el.journalModal.classList.remove("open"); });

  el.btnReplay.addEventListener("click", () => {
    if (state.currentSpeech.clip) AUDIO.playClip(state.currentSpeech.clip, { fallbackText: state.currentSpeech.text });
  });
  el.btnSlow.addEventListener("click", () => {
    if (state.currentSpeech.clip) AUDIO.playClip(state.currentSpeech.clip, { slow: true, fallbackText: state.currentSpeech.text });
  });
  el.btnHint.addEventListener("click", () => {
    const loc = getLoc();
    const q = getActiveQuest(loc);
    if (!q) return;
    if (q.type === "speak") {
      openAccentStudio(q);
      return;
    }
    setSpeech(loc.npc.name, q.hintClip, q.hintText, q.hintEn, true);
    if (q.targetObj) {
      const t = loc.objects.find(o => o.id === q.targetObj);
      if (t) {
        lookAndPointAt(t.x, t.y);
        state.hintObjId = t.id;
        renderScene();
      }
    }
  });
  el.btnMicOpen.addEventListener("click", () => openAccentStudio({ kind: "line" }));

  el.accentClose.addEventListener("click", closeAccentStudio);
  el.accentModal.addEventListener("click", (e) => { if (e.target === el.accentModal) closeAccentStudio(); });

  function playNative(slow) {
    const t = studio.target;
    if (!t) return Promise.resolve();
    if (t.clip) return AUDIO.playClip(t.clip, { slow, fallbackText: t.phrase });
    return Promise.resolve();
  }
  el.accentListen.addEventListener("click", () => { AUDIO.stopUserPlayback(); playNative(false); });
  el.accentSlow.addEventListener("click", () => { AUDIO.stopUserPlayback(); playNative(true); });
  el.accentPlayback.addEventListener("click", () => {
    if (!studio.hasRecording) return;
    AUDIO.playUserRecording({ canvas: el.waveCanvas, samples: studio.samples });
  });
  el.accentCompare.addEventListener("click", async () => {
    if (!studio.hasRecording || studio.busy) return;
    studio.busy = true;
    el.accentCompare.classList.add("playing");
    try {
      await AUDIO.playCompare(() => playNative(false), { canvas: el.waveCanvas, samples: studio.samples });
    } finally {
      studio.busy = false;
      el.accentCompare.classList.remove("playing");
    }
  });

  el.accentMic.addEventListener("click", () => {
    if (state.recording) endRecording();
    else beginRecording();
  });
  el.accentStop.addEventListener("click", () => endRecording());

  el.coachPeekBtn.addEventListener("click", () => {
    studio.coachPeeked = !studio.coachPeeked;
    el.coachPanel.classList.toggle("peeked", studio.coachPeeked);
    syncCoachPeekBtn();
  });

  el.accentCheck.addEventListener("click", () => {
    const q = studio.target && studio.target.quest;
    const loc = getLoc();
    closeAccentStudio();
    if (q && !state.completedQuests[q.id]) {
      completeQuest(loc, q);
    }
  });

  // Word pill quick-practice mic
  el.wordMicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const obj = state.pillObj;
    if (!obj) return;
    clearTimeout(wordTimer);
    el.wordPill.classList.remove("show");
    openAccentStudio({ kind: "word", obj });
  });
  // Keep the pill on screen longer so the mic is easy to tap
  el.wordPill.addEventListener("pointerdown", () => {
    clearTimeout(wordTimer);
    wordTimer = setTimeout(() => el.wordPill.classList.remove("show"), 7000);
  });

  // Test hook for automated verification (simulated recognition results; never used in normal play)
  window.__RDL_TEST__ = {
    openStudioForWord(objId) {
      const o = findObjectAnywhere(objId);
      if (o) openAccentStudio({ kind: "word", obj: o });
      return !!o;
    },
    openStudioForQuest() { openAccentStudio(); },
    showPill(objId) {
      const loc = getLoc();
      const o = loc.objects.find(x => x.id === objId) || findObjectAnywhere(objId);
      if (!o) return false;
      state.pillObj = o;
      showWordPill(o);
      clearTimeout(wordTimer);
      return true;
    },
    simulateAttempt(alternatives, opts = {}) {
      if (!studio.target) return null;
      const samples = opts.samples || Array.from({ length: 160 }, (_, i) => {
        const env = Math.sin(Math.PI * Math.min(1, Math.max(0, (i - 12) / 120)));
        return Math.max(0.004, env * (0.25 + 0.2 * Math.abs(Math.sin(i * 0.37))) * (i > 132 ? 0 : 1));
      });
      studio.samples = samples;
      studio.hasRecording = true;
      AUDIO.drawBars(el.waveCanvas, samples, {});
      el.waveLabel.textContent = "🎧 Ma voix";
      el.accentPlayback.disabled = false;
      el.accentCompare.disabled = false;
      const result = COACH.grade({
        target: studio.target.phrase,
        alternatives: alternatives || [],
        recognition: opts.recognition || ((alternatives && alternatives.length) ? "ok" : "none"),
        audio: opts.audio || { duration: 2.6, peak: 0.32, voicedDuration: 1.7, cutStart: false, cutEnd: false }
      });
      studio.result = result;
      renderGrade(result);
      renderCoach(result);
      setStatus(L.recorded);
      return result;
    },
    setMode(m) { applyImmersionMode(m); },
    goTo(i) { switchLocation(i, false); },
    start() { el.titleOverlay.classList.add("hidden"); },
    state: () => ({ target: studio.target, result: studio.result, recording: state.recording })
  };
  // Title mode chips
  el.titleModePicker.querySelectorAll(".mode-chip").forEach(btn => {
    btn.addEventListener("click", () => applyImmersionMode(btn.dataset.mode));
  });

  el.playBtn.addEventListener("click", () => {
    el.titleOverlay.classList.add("hidden");
    AUDIO.playSfx("tap");
    switchLocation(state.locIdx, true);
  });

  // Wire Audio Lip-Sync + 3D Stage Init
  AUDIO.setMouthListener(setNpcMouth);
  STAGE3D.init(el.bgCanvas, (sx, sy) => {
    el.svg.style.transform = `translate3d(${(-sx * 4).toFixed(1)}px, ${(-sy * 3).toFixed(1)}px, 0)`;
  });
  STAGE3D.setTime(DATA.times[state.timeIdx].mix);
  applyImmersionMode(state.immersion);
  switchLocation(0, false);
})();
