// Audio + Web Audio AnalyserNode Lip-Sync + Android Chrome Accent Studio Recorder
window.GAME_AUDIO = (function () {
  let muted = false;
  let currentAudio = null;
  let audioCtx = null;
  let ambientGain = null;
  let ambientStarted = false;
  let onSpeakState = () => {};
  let onMouthLevel = () => {};
  let analyser = null;
  let analyserData = null;
  let lipRaf = null;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function startAmbient() {
    if (ambientStarted || muted) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    ambientStarted = true;
    try {
      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.015;
      ambientGain.connect(ctx.destination);
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 196;
      const lpf = ctx.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = 250;
      osc.connect(lpf);
      lpf.connect(ambientGain);
      osc.start();
    } catch (_) {}
  }

  function duckAmbient(duck) {
    if (!ambientGain || !audioCtx) return;
    const now = audioCtx.currentTime;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.linearRampToValueAtTime(muted ? 0 : (duck ? 0.003 : 0.015), now + 0.12);
  }

  function playSfx(kind) {
    if (muted) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g);
    g.connect(ctx.destination);

    if (kind === "tap") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.07);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (kind === "bell") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(1174, now);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.46);
    } else if (kind === "success") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const gn = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, now + i * 0.075);
        gn.gain.setValueAtTime(0.09, now + i * 0.075);
        gn.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.28);
        o.connect(gn);
        gn.connect(ctx.destination);
        o.start(now + i * 0.075);
        o.stop(now + i * 0.075 + 0.3);
      });
    } else if (kind === "gentle") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(290, now + 0.14);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    }
  }

  function startLipLoop(useAnalyser) {
    stopLipLoop();
    const t0 = performance.now();
    function step() {
      if (!currentAudio) {
        onMouthLevel(0);
        return;
      }
      let lvl = 0;
      if (useAnalyser && analyser && analyserData) {
        analyser.getByteTimeDomainData(analyserData);
        let sum = 0;
        for (let i = 0; i < analyserData.length; i++) {
          const v = (analyserData[i] - 128) / 128;
          sum += v * v;
        }
        lvl = Math.min(1, Math.sqrt(sum / analyserData.length) * 4.5);
      } else {
        // Fallback smooth syllable pulse
        const dt = (performance.now() - t0) * 0.015;
        lvl = Math.max(0.15, Math.abs(Math.sin(dt) * Math.cos(dt * 0.43)));
      }
      onMouthLevel(lvl);
      lipRaf = requestAnimationFrame(step);
    }
    lipRaf = requestAnimationFrame(step);
  }

  function stopLipLoop() {
    if (lipRaf) {
      cancelAnimationFrame(lipRaf);
      lipRaf = null;
    }
    onMouthLevel(0);
  }

  function speakFallback(text, rate) {
    if (muted || !("speechSynthesis" in window)) return Promise.resolve();
    return new Promise((resolve) => {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "fr-FR";
        u.rate = rate || 1.0;
        const voices = window.speechSynthesis.getVoices();
        const fr = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("fr"));
        if (fr) u.voice = fr;
        onSpeakState(true);
        duckAmbient(true);
        const iv = setInterval(() => onMouthLevel(0.35 + Math.random() * 0.55), 100);
        const done = () => { clearInterval(iv); onMouthLevel(0); onSpeakState(false); duckAmbient(false); resolve(); };
        u.onend = done;
        u.onerror = done;
        window.speechSynthesis.speak(u);
      } catch (_) {
        onSpeakState(false);
        resolve();
      }
    });
  }

  function playClip(key, opts = {}) {
    const rate = opts.slow ? 0.78 : 1.0;
    const fallbackText = opts.fallbackText || "";
    if (muted) return Promise.resolve();
    startAmbient();

    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (_) {}
      currentAudio = null;
      stopLipLoop();
    }

    const src = `audio/${key}.mp3`;
    return new Promise((resolve) => {
      const a = new Audio(src);
      a.crossOrigin = "anonymous";
      a.playbackRate = rate;
      if ("preservesPitch" in a) a.preservesPitch = true;
      currentAudio = a;
      onSpeakState(true);
      duckAmbient(true);

      let wiredAnalyser = false;
      try {
        const ctx = ensureCtx();
        if (ctx) {
          const srcNode = ctx.createMediaElementSource(a);
          if (!analyser) {
            analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            analyserData = new Uint8Array(analyser.frequencyBinCount);
          }
          srcNode.connect(analyser);
          analyser.connect(ctx.destination);
          wiredAnalyser = true;
        }
      } catch (_) {
        wiredAnalyser = false;
      }

      const finish = () => {
        if (currentAudio === a) currentAudio = null;
        stopLipLoop();
        onSpeakState(false);
        duckAmbient(false);
        resolve();
      };

      a.onended = finish;
      a.onerror = () => {
        if (currentAudio === a) currentAudio = null;
        stopLipLoop();
        onSpeakState(false);
        duckAmbient(false);
        if (fallbackText) speakFallback(fallbackText, rate).then(resolve);
        else resolve();
      };

      a.play().then(() => {
        startLipLoop(wiredAnalyser);
      }).catch(() => {
        if (currentAudio === a) currentAudio = null;
        stopLipLoop();
        onSpeakState(false);
        duckAmbient(false);
        if (fallbackText) speakFallback(fallbackText, rate).then(resolve);
        else resolve();
      });
    });
  }

  function setMuted(m) {
    muted = m;
    if (muted && currentAudio) {
      try { currentAudio.pause(); } catch (_) {}
      currentAudio = null;
      stopLipLoop();
      onSpeakState(false);
    }
    duckAmbient(false);
  }

  function isMuted() { return muted; }
  function setSpeakListener(fn) { onSpeakState = fn; }
  function setMouthListener(fn) { onMouthLevel = fn; }

  // === ACCENT RECORDER + SPEECH RECOGNITION ===
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let lastRecordingUrl = null;
  let activeStream = null;
  let rafId = null;
  let activeRecog = null;

  function normalizeFr(s) {
    return (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function scoreTranscript(transcript, keywords) {
    const norm = normalizeFr(transcript);
    if (!norm) return { pass: false, ratio: 0 };
    const words = norm.split(" ");
    let hits = 0;
    for (const kw of keywords) {
      const k = normalizeFr(kw);
      if (norm.includes(k) || words.some(w => w.startsWith(k.slice(0, 3)) && k.length >= 3)) {
        hits++;
      }
    }
    const ratio = hits / Math.max(1, keywords.length);
    return { pass: ratio >= 0.5, ratio };
  }

  async function startAccentCapture({ canvas, keywords, onTranscript, onDone, onError }) {
    stopAccentCapture();
    let recognizedText = "";
    let gotSpeechResult = false;

    if (SpeechRec) {
      try {
        const recog = new SpeechRec();
        recog.lang = "fr-FR";
        recog.interimResults = true;
        recog.maxAlternatives = 3;
        recog.onresult = (ev) => {
          let best = "";
          for (let i = 0; i < ev.results.length; i++) {
            best += ev.results[i][0].transcript + " ";
          }
          recognizedText = best.trim();
          gotSpeechResult = true;
          if (onTranscript) onTranscript(recognizedText);
        };
        recog.onerror = () => {};
        recog.start();
        activeRecog = recog;
      } catch (_) {}
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      activeStream = stream;
      recordedChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recordedChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        if (recordedChunks.length > 0) {
          const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
          lastRecordingUrl = URL.createObjectURL(blob);
        }
        const scored = scoreTranscript(recognizedText, keywords || []);
        if (onDone) {
          onDone({
            transcript: recognizedText,
            gotSpeechResult,
            pass: gotSpeechResult ? scored.pass : true,
            hasRecording: !!lastRecordingUrl
          });
        }
      };
      mediaRecorder.start();

      // Live waveform
      if (canvas) {
        const ctx = ensureCtx();
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        const data = new Uint8Array(an.frequencyBinCount);
        const c2 = canvas.getContext("2d");
        const draw = () => {
          if (!activeStream) return;
          an.getByteTimeDomainData(data);
          c2.clearRect(0, 0, canvas.width, canvas.height);
          c2.lineWidth = 3;
          c2.strokeStyle = "#ffd97d";
          c2.beginPath();
          const slice = canvas.width / data.length;
          let x = 0;
          for (let i = 0; i < data.length; i++) {
            const y = (data[i] / 128.0) * (canvas.height / 2);
            if (i === 0) c2.moveTo(x, y);
            else c2.lineTo(x, y);
            x += slice;
          }
          c2.stroke();
          rafId = requestAnimationFrame(draw);
        };
        draw();
      }
    } catch (err) {
      if (onError) onError(err);
    }
  }

  function stopAccentCapture() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (activeRecog) { try { activeRecog.stop(); } catch (_) {} activeRecog = null; }
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try { mediaRecorder.stop(); } catch (_) {}
    }
    if (activeStream) {
      activeStream.getTracks().forEach(t => t.stop());
      activeStream = null;
    }
  }

  function playUserRecording() {
    if (!lastRecordingUrl) return;
    const a = new Audio(lastRecordingUrl);
    a.play().catch(() => {});
  }

  return {
    playClip, playSfx, setMuted, isMuted,
    setSpeakListener, setMouthListener,
    startAccentCapture, stopAccentCapture, playUserRecording
  };
})();
