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
    el.wordText.innerHTML = obj.html || obj.word;
    el.wordEn.textContent = obj.en || "";
    el.wordEn.classList.remove("peeked");
    el.genderDot.className = "gender-dot " + (obj.gender || "m");
    el.wordPill.classList.add("show");
    clearTimeout(wordTimer);
    wordTimer = setTimeout(() => el.wordPill.classList.remove("show"), 4600);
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

  // === ACCENT STUDIO ===
  function openAccentStudio(quest) {
    const loc = getLoc();
    const q = quest || loc.quests.find(x => x.type === "speak");
    if (!q) return;
    state.activeSpeakQuest = q;
    const cue = DATA.accentCues[q.cue] || DATA.accentCues.nasal;

    el.accentPhrase.innerHTML = q.targetHtml || q.targetPhrase;
    el.accentPhraseEn.textContent = q.targetEn || "";
    el.mouthWrap.innerHTML = cue.svg;
    el.cueBadge.textContent = cue.badge;
    el.cueTipEn.textContent = cue.tipEn || "";
    el.cueExamples.innerHTML = cue.examples.map(ex => `<span class="cue-ex">${ex}</span>`).join("");

    // Melody rhythm dots
    const beats = cue.beats || [1, 1, 1, 1.35];
    const step = 300 / Math.max(1, beats.length);
    el.accentMelody.innerHTML = beats.map((b, i) => {
      const cx = 24 + i * step + step * 0.35;
      const r = b > 1.1 ? 8 : 5;
      const col = b > 1.1 ? "#f5c04e" : "#8ec5ff";
      return `<circle cx="${cx.toFixed(1)}" cy="17" r="${r}" fill="${col}"/>`;
    }).join("");

    el.accentFeedback.textContent = DATA.ui.accentGuide.fr;
    el.accentFeedbackEn.textContent = DATA.ui.accentGuide.en;
    el.accentPlayback.disabled = true;
    el.accentModal.classList.add("open");
    AUDIO.playClip(q.targetClip, { fallbackText: q.targetPhrase });
  }

  function closeAccentStudio() {
    AUDIO.stopAccentCapture();
    state.recording = false;
    el.accentMic.classList.remove("rec");
    el.accentModal.classList.remove("open");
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
  el.btnMicOpen.addEventListener("click", () => openAccentStudio());

  el.accentClose.addEventListener("click", closeAccentStudio);
  el.accentModal.addEventListener("click", (e) => { if (e.target === el.accentModal) closeAccentStudio(); });
  el.accentListen.addEventListener("click", () => {
    const q = state.activeSpeakQuest;
    if (q) AUDIO.playClip(q.targetClip, { fallbackText: q.targetPhrase });
  });
  el.accentSlow.addEventListener("click", () => {
    const q = state.activeSpeakQuest;
    if (q) AUDIO.playClip(q.targetClip, { slow: true, fallbackText: q.targetPhrase });
  });
  el.accentPlayback.addEventListener("click", () => AUDIO.playUserRecording());

  el.accentMic.addEventListener("click", () => {
    const q = state.activeSpeakQuest;
    if (!q) return;
    if (state.recording) {
      AUDIO.stopAccentCapture();
      state.recording = false;
      el.accentMic.classList.remove("rec");
      return;
    }
    state.recording = true;
    el.accentMic.classList.add("rec");
    el.accentFeedback.textContent = DATA.ui.recording.fr;
    el.accentFeedbackEn.textContent = DATA.ui.recording.en;

    AUDIO.startAccentCapture({
      canvas: el.waveCanvas,
      keywords: q.keywords,
      onTranscript: (txt) => {
        el.accentFeedback.textContent = `“${txt}”`;
      },
      onDone: (res) => {
        state.recording = false;
        el.accentMic.classList.remove("rec");
        el.accentPlayback.disabled = !res.hasRecording;
        const loc = getLoc();
        if (res.pass) {
          el.accentFeedback.textContent = `✓ ${q.okText}`;
          el.accentFeedbackEn.textContent = q.okEn || "";
          setTimeout(() => {
            closeAccentStudio();
            completeQuest(loc, q);
          }, 900);
        } else {
          AUDIO.playSfx("gentle");
          el.accentFeedback.textContent = q.retryText;
          el.accentFeedbackEn.textContent = q.retryEn || "";
          AUDIO.playClip(q.retryClip, { fallbackText: q.retryText });
        }
      },
      onError: () => {
        state.recording = false;
        el.accentMic.classList.remove("rec");
        el.accentFeedback.textContent = "🎙️ Micro indisponible — écoute et clique ✓";
        el.accentFeedbackEn.textContent = "Microphone unavailable — listen, practice aloud, and tap ✓";
      }
    });
  });

  el.accentCheck.addEventListener("click", () => {
    const q = state.activeSpeakQuest;
    const loc = getLoc();
    closeAccentStudio();
    if (q && !state.completedQuests[q.id]) {
      completeQuest(loc, q);
    }
  });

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
