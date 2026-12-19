// Audio + Web Audio AnalyserNode Lip-Sync + Accent Studio Recorder (MediaRecorder + Analyser + SpeechRecognition)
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
        const dt = (performance.now() - t0) * 0.015;
        lvl = Math.max(0.15, Math.abs(Math.sin(dt) * Math.cos(dt * 0.43)));
      }
      onMouthLevel(lvl);
      lipRaf = requestAnimationFrame(step);
    }
    lipRaf = requestAnimationFrame(step);
  }

  function stopLipLoop() {
    if (lipRaf) cancelAnimationFrame(lipRaf);
    lipRaf = null;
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
    // While the mic is recording, never play audio into it.
    if (muted || capture.active) return Promise.resolve();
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

  // =====================================================================
  // === ACCENT RECORDER: MediaRecorder + AnalyserNode waveform + SpeechRecognition
  // =====================================================================
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const MAX_RECORD_MS = 7000;
  const SILENCE_AFTER_SPEECH_MS = 1100;

  const capture = {
    active: false,
    starting: false,
    recorder: null,
    stream: null,
    chunks: [],
    mime: "",
    analyser: null,
    srcNode: null,
    raf: null,
    recog: null,
    recogSupported: !!SpeechRec,
    recogError: null,
    alternatives: [],
    interim: "",
    samples: [],      // {t, rms, peak}
    startedAt: 0,
    lastVoiceAt: 0,
    voiced: false,
    maxTimer: null,
    canvas: null,
    cb: {},
    stopReason: null,
    finishing: false,
    session: 0
  };

  let lastRecordingUrl = null;
  let lastRecordingBlob = null;
  let lastStats = null;
  let userAudio = null;

  function pickMimeType() {
    if (typeof MediaRecorder === "undefined") return "";
    const list = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
    for (const t of list) {
      try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t; } catch (_) {}
    }
    return "";
  }

  function fitCanvas(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width || canvas.clientWidth || 320));
    const h = Math.max(40, Math.round(rect.height || 64));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, w, h };
  }

  function drawWaveBackground(c, w, h) {
    c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(245,192,78,0.06)");
    g.addColorStop(1, "rgba(98,195,255,0.04)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,0.08)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, h / 2 + 0.5);
    c.lineTo(w, h / 2 + 0.5);
    c.stroke();
  }

  // Draw amplitude bars. samples: array of rms. progress: 0..1 highlight for playback
  function drawBars(canvas, samples, opts = {}) {
    if (!canvas) return;
    const { c, w, h } = fitCanvas(canvas);
    drawWaveBackground(c, w, h);
    const n = Math.max(24, Math.floor((w - 12) / 5));
    const bars = [];
    if (samples.length <= n) {
      for (let i = 0; i < n; i++) bars.push(i < samples.length ? samples[i] : 0);
      if (opts.live) {
        // right-align live samples so newest is at the right
        bars.length = 0;
        const pad = n - samples.length;
        for (let i = 0; i < n; i++) bars.push(i >= pad ? samples[i - pad] : 0);
      }
    } else {
      const step = samples.length / n;
      for (let i = 0; i < n; i++) {
        let m = 0;
        for (let k = Math.floor(i * step); k < Math.floor((i + 1) * step); k++) m = Math.max(m, samples[k] || 0);
        bars.push(m);
      }
    }
    const bw = (w - 12) / n;
    const maxAmp = Math.max(0.08, ...bars);
    bars.forEach((v, i) => {
      const amp = Math.min(1, v / Math.max(maxAmp, 0.25));
      const bh = Math.max(3, amp * (h - 14));
      const x = 6 + i * bw;
      const voiced = v > 0.03;
      let col;
      if (opts.live) col = voiced ? "#ff8a7a" : "rgba(255,217,125,0.35)";
      else col = voiced ? "#ffd97d" : "rgba(255,217,125,0.28)";
      if (opts.progress != null && (i / n) <= opts.progress) col = "#7fe0a8";
      c.fillStyle = col;
      const r = Math.min(2, bw / 3);
      const y = (h - bh) / 2;
      c.beginPath();
      if (c.roundRect) c.roundRect(x + 0.8, y, Math.max(1.5, bw - 1.8), bh, r);
      else c.rect(x + 0.8, y, Math.max(1.5, bw - 1.8), bh);
      c.fill();
    });
    if (opts.live) {
      c.fillStyle = "#ff5f6d";
      c.beginPath();
      c.arc(w - 10, 10, 4, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawIdleWave(canvas) {
    drawBars(canvas || capture.canvas, [], {});
  }

  function computeStats(samples, duration, stopReason) {
    if (!samples.length) return { duration, peak: 0, voicedDuration: 0, cutStart: false, cutEnd: false, empty: true };
    let peak = 0;
    samples.forEach(s => { peak = Math.max(peak, s.rms); });
    const thr = Math.max(0.02, peak * 0.18);
    let voicedMs = 0;
    let firstVoice = -1, lastVoice = -1;
    for (let i = 0; i < samples.length; i++) {
      const dt = i === 0 ? 16 : samples[i].t - samples[i - 1].t;
      if (samples[i].rms > thr) {
        voicedMs += dt;
        if (firstVoice < 0) firstVoice = samples[i].t;
        lastVoice = samples[i].t;
      }
    }
    const clip = samples.some(s => s.peak > 0.985);
    const cutStart = firstVoice >= 0 && firstVoice < 70 && samples[0].rms > thr;
    const cutEnd = lastVoice >= 0 && (duration * 1000 - lastVoice) < 90 && (stopReason === "max" || stopReason === "user");
    return {
      duration,
      peak,
      voicedDuration: voicedMs / 1000,
      speechStart: firstVoice / 1000,
      speechEnd: lastVoice / 1000,
      clipped: clip,
      cutStart,
      cutEnd: cutEnd && stopReason === "max",
      stopReason
    };
  }

  function startRecognition(session) {
    if (!SpeechRec) return;
    try {
      const recog = new SpeechRec();
      recog.lang = "fr-FR";
      recog.interimResults = true;
      recog.continuous = false;
      recog.maxAlternatives = 5;
      recog.onresult = (ev) => {
        if (session !== capture.session) return;
        const finals = [];
        let interim = "";
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          if (res.isFinal) {
            for (let k = 0; k < res.length && k < 5; k++) finals.push({ idx: i, alt: k, text: res[k].transcript });
          } else {
            interim += res[0].transcript + " ";
          }
        }
        if (finals.length) {
          // group by result index; keep alternatives of the last segment, prefix earlier segments' best
          const byIdx = {};
          finals.forEach(f => { (byIdx[f.idx] = byIdx[f.idx] || []).push(f); });
          const keys = Object.keys(byIdx);
          const prefix = keys.slice(0, -1).map(k => byIdx[k][0].text).join(" ");
          const lastKey = keys[keys.length - 1];
          capture.alternatives = byIdx[lastKey].map(f => (prefix ? prefix + " " : "") + f.text).map(s => s.trim());
        }
        capture.interim = interim.trim();
        const shown = (capture.alternatives[0] || "") + (capture.interim ? " " + capture.interim : "");
        if (capture.cb.onTranscript && shown.trim()) capture.cb.onTranscript(shown.trim());
      };
      recog.onerror = (ev) => {
        if (session !== capture.session) return;
        capture.recogError = (ev && ev.error) || "error";
      };
      recog.onend = () => {
        if (session !== capture.session) return;
        // If recognition ends by itself after speech while still recording, finish shortly after.
        if (capture.active && capture.alternatives.length && !capture.interim) {
          setTimeout(() => { if (capture.active && session === capture.session) stopAccentCapture("speech-end"); }, 450);
        }
      };
      recog.start();
      capture.recog = recog;
    } catch (e) {
      capture.recogError = "start-failed";
    }
  }

  async function startAccentCapture(opts = {}) {
    cancelAccentCapture();
    const session = ++capture.session;
    capture.cb = opts;
    capture.canvas = opts.canvas || null;
    capture.chunks = [];
    capture.samples = [];
    capture.alternatives = [];
    capture.interim = "";
    capture.recogError = null;
    capture.voiced = false;
    capture.stopReason = null;
    capture.finishing = false;
    capture.starting = true;

    let stream;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no-getusermedia");
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (err) {
      capture.starting = false;
      if (opts.onError) opts.onError(err);
      return false;
    }
    if (session !== capture.session) {
      stream.getTracks().forEach(t => t.stop());
      return false;
    }
    capture.stream = stream;
    capture.active = true;
    capture.starting = false;

    try {
      const mime = pickMimeType();
      capture.mime = mime;
      capture.recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch (_) {
      try { capture.recorder = new MediaRecorder(stream); } catch (e) { capture.recorder = null; }
    }

    if (capture.recorder) {
      capture.recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) capture.chunks.push(e.data); };
      capture.recorder.onstop = () => finishCapture(session);
      try { capture.recorder.start(100); } catch (_) { try { capture.recorder.start(); } catch (__) {} }
    }

    // Analyser for waveform + amplitude stats
    try {
      const ctx = ensureCtx();
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      capture.srcNode = src;
      capture.analyser = an;
      const data = new Float32Array(an.fftSize);
      capture.startedAt = performance.now();
      capture.lastVoiceAt = 0;
      const tick = () => {
        if (!capture.active || session !== capture.session) return;
        an.getFloatTimeDomainData(data);
        let sum = 0, pk = 0;
        for (let i = 0; i < data.length; i++) {
          const v = data[i];
          sum += v * v;
          pk = Math.max(pk, Math.abs(v));
        }
        const rms = Math.sqrt(sum / data.length);
        const t = performance.now() - capture.startedAt;
        capture.samples.push({ t, rms, peak: pk });
        if (rms > 0.035) {
          capture.voiced = true;
          capture.lastVoiceAt = t;
        }
        drawBars(capture.canvas, capture.samples.map(s => s.rms), { live: true });
        if (opts.onLevel) opts.onLevel(rms, t);
        if (capture.voiced && capture.lastVoiceAt && (t - capture.lastVoiceAt) > SILENCE_AFTER_SPEECH_MS && t > 1200) {
          stopAccentCapture("silence");
          return;
        }
        capture.raf = requestAnimationFrame(tick);
      };
      capture.raf = requestAnimationFrame(tick);
    } catch (_) {}

    capture.maxTimer = setTimeout(() => stopAccentCapture("max"), MAX_RECORD_MS);
    startRecognition(session);
    if (opts.onStart) opts.onStart({ recognitionSupported: !!SpeechRec, mime: capture.mime });
    return true;
  }

  function stopAccentCapture(reason) {
    if (!capture.active) return;
    capture.active = false;
    capture.stopReason = reason || "user";
    if (capture.maxTimer) { clearTimeout(capture.maxTimer); capture.maxTimer = null; }
    if (capture.raf) { cancelAnimationFrame(capture.raf); capture.raf = null; }
    if (capture.recog) { try { capture.recog.stop(); } catch (_) {} }
    if (capture.recorder && capture.recorder.state !== "inactive") {
      try { capture.recorder.stop(); } catch (_) { finishCapture(capture.session); }
    } else {
      finishCapture(capture.session);
    }
    if (capture.stream) {
      capture.stream.getTracks().forEach(t => t.stop());
    }
  }

  function finishCapture(session) {
    if (capture.finishing || session !== capture.session) return;
    capture.finishing = true;
    const duration = (performance.now() - capture.startedAt) / 1000;
    const samples = capture.samples.slice();
    const stats = computeStats(samples, duration, capture.stopReason);
    lastStats = stats;

    if (capture.chunks.length > 0) {
      const type = (capture.recorder && capture.recorder.mimeType) || capture.mime || "audio/webm";
      const blob = new Blob(capture.chunks, { type });
      if (lastRecordingUrl) { try { URL.revokeObjectURL(lastRecordingUrl); } catch (_) {} }
      lastRecordingUrl = URL.createObjectURL(blob);
      lastRecordingBlob = blob;
    }
    if (capture.srcNode) { try { capture.srcNode.disconnect(); } catch (_) {} capture.srcNode = null; }
    capture.stream = null;

    const deliver = () => {
      if (session !== capture.session) return;
      let recognition = "ok";
      const alts = capture.alternatives.slice();
      if (!SpeechRec) recognition = "unsupported";
      else if (!alts.length && capture.interim) { alts.push(capture.interim); }
      if (SpeechRec && !alts.length) {
        recognition = (capture.recogError && !["no-speech", "aborted"].includes(capture.recogError)) ? "error" : "none";
      }
      drawBars(capture.canvas, samples.map(s => s.rms), {});
      const cb = capture.cb;
      capture.recog = null;
      if (cb.onDone) {
        cb.onDone({
          alternatives: alts,
          transcript: alts[0] || "",
          recognition,
          recognitionError: capture.recogError,
          hasRecording: !!lastRecordingUrl,
          recordingUrl: lastRecordingUrl,
          audio: stats,
          samples: samples.map(s => s.rms),
          stopReason: capture.stopReason
        });
      }
    };

    // Give speech recognition a brief moment to deliver its final result after stop.
    if (SpeechRec && capture.recog && !capture.alternatives.length) {
      let waited = 0;
      const poll = () => {
        waited += 100;
        if (capture.alternatives.length || waited >= 1400 || session !== capture.session) deliver();
        else setTimeout(poll, 100);
      };
      setTimeout(poll, 100);
    } else {
      setTimeout(deliver, 60);
    }
  }

  // Abort without delivering a result (e.g., closing the studio)
  function cancelAccentCapture() {
    capture.session++;
    if (capture.maxTimer) { clearTimeout(capture.maxTimer); capture.maxTimer = null; }
    if (capture.raf) { cancelAnimationFrame(capture.raf); capture.raf = null; }
    if (capture.recog) { try { capture.recog.abort ? capture.recog.abort() : capture.recog.stop(); } catch (_) {} capture.recog = null; }
    if (capture.recorder && capture.recorder.state !== "inactive") {
      capture.recorder.onstop = null;
      try { capture.recorder.stop(); } catch (_) {}
    }
    if (capture.stream) { capture.stream.getTracks().forEach(t => t.stop()); capture.stream = null; }
    capture.active = false;
    capture.starting = false;
  }

  function isCapturing() { return capture.active || capture.starting; }
  function recognitionSupported() { return !!SpeechRec; }

  function stopUserPlayback() {
    if (userAudio) {
      try { userAudio.pause(); } catch (_) {}
      userAudio = null;
    }
  }

  function playUserRecording(opts = {}) {
    if (!lastRecordingUrl) return Promise.resolve(false);
    stopUserPlayback();
    return new Promise((resolve) => {
      const a = new Audio(lastRecordingUrl);
      userAudio = a;
      let raf = null;
      const t0 = performance.now();
      const anim = () => {
        if (userAudio !== a) return;
        if (opts.canvas && lastStats && lastStats.duration) {
          const p = Math.min(1, (performance.now() - t0) / 1000 / Math.max(0.2, a.duration && isFinite(a.duration) ? a.duration : lastStats.duration));
          drawBars(opts.canvas, (opts.samples || []), { progress: p });
        }
        raf = requestAnimationFrame(anim);
      };
      const done = (ok) => {
        if (raf) cancelAnimationFrame(raf);
        if (userAudio === a) userAudio = null;
        if (opts.canvas) drawBars(opts.canvas, (opts.samples || []), {});
        resolve(ok);
      };
      a.onended = () => done(true);
      a.onerror = () => done(false);
      a.play().then(() => { if (opts.canvas) anim(); }).catch(() => done(false));
    });
  }

  async function playCompare(nativePlayer, opts = {}) {
    await nativePlayer();
    await new Promise(r => setTimeout(r, 350));
    return playUserRecording(opts);
  }

  function hasUserRecording() { return !!lastRecordingUrl; }
  function getLastRecordingUrl() { return lastRecordingUrl; }
  function clearUserRecording() {
    stopUserPlayback();
    if (lastRecordingUrl) { try { URL.revokeObjectURL(lastRecordingUrl); } catch (_) {} }
    lastRecordingUrl = null;
    lastRecordingBlob = null;
    lastStats = null;
  }

  // Test hook: inject a fake "recording" waveform so UI can be exercised without a mic.
  function _testSetRecording(samples, stats) {
    if (lastRecordingUrl) { try { URL.revokeObjectURL(lastRecordingUrl); } catch (_) {} }
    lastRecordingUrl = null;
    lastRecordingBlob = null;
    lastStats = stats || null;
    capture.canvas = capture.canvas;
    return samples;
  }

  return {
    playClip, playSfx, setMuted, isMuted,
    setSpeakListener, setMouthListener,
    startAccentCapture, stopAccentCapture, cancelAccentCapture, isCapturing,
    playUserRecording, playCompare, stopUserPlayback, hasUserRecording, clearUserRecording,
    recognitionSupported, drawBars, drawIdleWave, pickMimeType,
    _testSetRecording
  };
})();
