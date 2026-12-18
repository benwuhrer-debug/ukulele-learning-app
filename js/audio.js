/* ==========================================================================
   audio.js - a small nylon-string ukulele, synthesised in the browser.
   No recordings: each note is a stack of harmonics that fade at different
   speeds (bright attack, warm tail), plus a short finger-noise transient,
   a body tone curve and a touch of room so it does not sound dry.
   ========================================================================== */

window.UKC = window.UKC || {};

(function () {
  const OPEN_FREQS = [392.00, 261.63, 329.63, 440.00]; // G4, C4, E4, A4
  const STRING_TRIM = [0.9, 1.0, 0.95, 0.88];          // thin strings a little quieter

  let ctx = null;
  let master = null;
  let muted = false;
  let warmStarted = false;
  let warmPaused = false; // set while a count-in is running, so its frames stay smooth
  let warmTimer = null;
  const warmQueue = [];

  const buffers = new Map();
  const VARIANTS = 2; // two renderings per pitch, picked at random per strum

  // Optional microphone listener (the "Mic check" in the practice room).
  // It never feeds back to the speakers: mic -> analyser only.
  let micStream = null;
  let micSource = null;
  let micAnalyser = null;
  let micTime = null;
  let micFreq = null;

  /* ------------------------------------------------------------------ setup */

  function ensure() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;

    if (!ctx) {
      ctx = new AC();

      master = ctx.createGain();
      master.gain.value = 1.05;

      // Gentle glue so four ringing strings never clip.
      const glue = ctx.createDynamicsCompressor();
      glue.threshold.value = -12;
      glue.knee.value = 24;
      glue.ratio.value = 3;
      glue.attack.value = 0.005;
      glue.release.value = 0.25;
      glue.connect(ctx.destination);

      master.connect(glue);

      // Small, dark room. Wet level stays low, just enough to soften the edge.
      const room = ctx.createConvolver();
      room.buffer = makeImpulse(1.1, 2.6);
      const wet = ctx.createGain();
      wet.gain.value = 0.15;
      master.connect(room).connect(wet).connect(glue);
    }

    if (ctx.state === "suspended") ctx.resume();
    startWarmup();
    return ctx;
  }

  // Rendering a note takes a few dozen milliseconds the first time. Do it in
  // the background after the first tap, one buffer at a time, so the count-in
  // and the chord ring stay smooth while the other chords warm up.
  function startWarmup() {
    if (warmStarted) return;
    warmStarted = true;
    const chords = UKC.CHORDS || [];
    const seen = new Set();
    chords.forEach((chord) => {
      (chord.frets || []).forEach((fret, i) => {
        if (fret < 0) return;
        const freq = OPEN_FREQS[i] * Math.pow(2, fret / 12);
        const key = Math.round(freq * 100);
        if (!seen.has(key)) {
          seen.add(key);
          for (let v = 0; v < VARIANTS; v++) warmQueue.push({ freq: freq, variant: v });
        }
      });
    });

    // One buffer every so often, on an ordinary timer: the count-in and the
    // chord ring keep their frames between slices while the chords warm up.
    const pump = () => {
      warmTimer = null;
      if (!warmQueue.length || !ctx) return;
      if (muted || warmPaused) { warmTimer = setTimeout(pump, 150); return; }
      const job = warmQueue.shift();
      getBuffer(job.freq, job.variant);
      warmTimer = setTimeout(pump, 110);
    };
    warmTimer = setTimeout(pump, 150);
  }

  /* ------------------------------------------------------------- dsp helpers */

  // Biquad EQ applied straight to a rendered buffer. Values are gentle: the
  // point is warmth, not a filter sweep.
  function applyBiquad(data, type, freq, q, gainDb) {
    const sr = ctx.sampleRate;
    const w0 = (2 * Math.PI * freq) / sr;
    const cos = Math.cos(w0);
    const sin = Math.sin(w0);
    const alpha = sin / (2 * q);
    const A = Math.pow(10, (gainDb || 0) / 40);

    let b0, b1, b2, a0, a1, a2;
    if (type === "lowpass") {
      b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2;
      a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
    } else if (type === "highpass") {
      b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2;
      a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
    } else { // peaking
      b0 = 1 + alpha * A; b1 = -2 * cos; b2 = 1 - alpha * A;
      a0 = 1 + alpha / A; a1 = -2 * cos; a2 = 1 - alpha / A;
    }

    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;

    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < data.length; i++) {
      const x = data[i];
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x;
      y2 = y1; y1 = y;
      data[i] = y;
    }
  }

  function makeImpulse(seconds, decay) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(2, len, sr);
    const fadeIn = Math.floor(sr * 0.004);

    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        const inRamp = i < fadeIn ? i / fadeIn : 1;
        const white = Math.random() * 2 - 1;
        lp = lp * 0.55 + white * 0.45; // darken the tail, like a curtained room
        data[i] = lp * env * inRamp;
      }
    }
    return buf;
  }

  // Seeded random so the same pitch always renders the same two variants.
  function seededRandom(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* --------------------------------------------------------------- the string */

  function makeStringBuffer(freq, variant) {
    const sr = ctx.sampleRate;
    const duration = 3.0;
    const len = Math.floor(sr * duration);
    const out = new Float32Array(len);

    const maxHarm = Math.min(36, Math.floor((sr * 0.44) / freq));
    const B = 0.00002;                                   // tiny inharmonicity
    const baseTau = 1.28 * Math.pow(261.63 / freq, 0.42); // seconds, mid-string decay
    const pluckPos = 0.17 + variant * 0.035;             // where the thumb lands
    const rand = seededRandom(Math.round(freq * 100) + variant * 7919);

    // Fundamental and friends. Each harmonic is a rotating phasor with its own
    // exponential decay, which keeps the loop cheap and the pitch exact.
    for (let n = 1; n <= maxHarm; n++) {
      const fn = n * freq * Math.sqrt(1 + B * n * n);
      if (fn > sr * 0.45) break;

      let amp = Math.abs(Math.sin(Math.PI * n * pluckPos)) / Math.pow(n, 1.12);
      amp *= Math.exp(-n * 0.028); // nylon loses the brittle top end quickly

      const tau = baseTau / (1 + (n - 1) * 0.17);
      const decay = Math.exp(-1 / (tau * sr));
      const rot = (2 * Math.PI * fn) / sr;
      const re = Math.cos(rot) * decay;
      const im = Math.sin(rot) * decay;

      const phase = rand() * 2 * Math.PI;
      let c = Math.cos(phase) * amp;
      let s = Math.sin(phase) * amp;

      for (let i = 0; i < len; i++) {
        out[i] += c;
        const nc = c * re - s * im;
        s = c * im + s * re;
        c = nc;
      }
    }

    // Finger / nail touching the string: 20 ms of band-limited noise.
    let peak = 0;
    for (let i = 0; i < len; i++) {
      const v = Math.abs(out[i]);
      if (v > peak) peak = v;
    }
    const burstLen = Math.min(len, Math.floor(sr * 0.02));
    let lpFast = 0, lpSlow = 0;
    for (let i = 0; i < burstLen; i++) {
      const white = Math.random() * 2 - 1;
      lpFast += (white - lpFast) * 0.55; // up to roughly 5 kHz
      lpSlow += (white - lpSlow) * 0.12; // up to roughly 1 kHz
      const band = lpFast - lpSlow;
      const env = Math.exp(-i / (sr * 0.005));
      out[i] += band * env * peak * 0.16;
    }

    // Ukulele body: lift the low-mids, tame the nasal top, cut the rumble.
    applyBiquad(out, "highpass", 170, 0.7, 0);
    applyBiquad(out, "peaking", 290, 1.3, 4.5);
    applyBiquad(out, "peaking", 560, 1.5, 2.5);
    applyBiquad(out, "peaking", 1150, 1.1, 2);
    applyBiquad(out, "peaking", 2300, 1.0, -2);
    applyBiquad(out, "lowpass", 7800, 0.7, 0);

    // Normalise, then fade in and out so the buffer never clicks.
    let max = 0;
    for (let i = 0; i < len; i++) {
      const v = Math.abs(out[i]);
      if (v > max) max = v;
    }
    const norm = max > 0 ? 0.9 / max : 1;
    const fadeIn = Math.max(1, Math.floor(sr * 0.002));
    const fadeOut = Math.floor(sr * 0.45);
    for (let i = 0; i < len; i++) {
      let v = out[i] * norm;
      if (i < fadeIn) v *= i / fadeIn;
      if (i > len - fadeOut) {
        const t = (len - i) / fadeOut;
        v *= t * t * (3 - 2 * t); // smooth cosine-ish tail
      }
      out[i] = v;
    }

    const buf = ctx.createBuffer(1, len, sr);
    buf.copyToChannel(out, 0);
    return buf;
  }

  function getBuffer(freq, variant) {
    const key = Math.round(freq * 100) + ":" + variant;
    let buf = buffers.get(key);
    if (!buf) {
      buf = makeStringBuffer(freq, variant);
      buffers.set(key, buf);
    }
    return buf;
  }

  function noteFreq(openFreq, fret) {
    return openFreq * Math.pow(2, fret / 12);
  }

  function pluck(freq, when, gainValue, variant) {
    const v = variant === undefined ? Math.floor(Math.random() * VARIANTS) : variant;
    const src = ctx.createBufferSource();
    src.buffer = getBuffer(freq, v);
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    src.connect(gain).connect(master);
    src.start(when);
    return src;
  }

  /* ------------------------------------------------------------------ public */

  const audio = {
    get muted() { return muted; },
    setMuted(value) {
      muted = !!value;
    },

    /* Strum a chord object from data.js. order down: G, C, E, A. */
    strum(chord, when, opts) {
      const options = opts || {};
      if (muted || !chord) return;
      if (!ensure()) return;
      const t0 = Math.max(ctx.currentTime + 0.01, when || 0);
      const dir = options.up ? -1 : 1;
      const spread = options.spread === undefined ? 0.028 : options.spread;
      const level = options.gain === undefined ? 0.34 : options.gain;
      const variant = Math.floor(Math.random() * VARIANTS);

      chord.frets.forEach((fret, i) => {
        const freq = noteFreq(OPEN_FREQS[i], fret);
        const order = dir === 1 ? i : 3 - i;
        const jitter = (Math.random() - 0.5) * 0.006;
        pluck(freq, t0 + order * spread + jitter, level * STRING_TRIM[i], variant);
      });
    },

    /* One open string, used by the tuner. */
    pluckOpen(freq, when) {
      if (muted) return;
      if (!ensure()) return;
      const t0 = Math.max(ctx.currentTime + 0.01, when || 0);
      pluck(freq, t0, 0.62, 0);
    },

    /* Open strings G C E A, one relaxed down-strum. */
    strumOpen(when) {
      if (muted) return;
      if (!ensure()) return;
      const t0 = Math.max(ctx.currentTime + 0.01, when || 0);
      const variant = Math.floor(Math.random() * VARIANTS);
      OPEN_FREQS.forEach((freq, i) => {
        pluck(freq, t0 + i * 0.032, 0.36 * STRING_TRIM[i], variant);
      });
    },

    /* Playable ukulele: one string (0..3, tuned G C E A) at any fret up to 25.
       opts.openFreqs is the tuning in Hz for each string; without it the
       ukulele plays standard high-G tuning. */
    ukePluck(stringIndex, fret, when, opts) {
      const options = opts || {};
      if (muted) return;
      if (!ensure()) return;
      const i = Math.max(0, Math.min(3, Math.round(Number(stringIndex) || 0)));
      const f = Math.max(0, Math.min(25, Math.round(Number(fret) || 0)));
      const t0 = Math.max(ctx.currentTime + 0.008, when || 0);
      const gain = options.gain === undefined ? 0.5 : options.gain;
      const tuned = options.openFreqs ? Number(options.openFreqs[i]) : NaN;
      const open = tuned > 25 && tuned < 4000 ? tuned : OPEN_FREQS[i];
      pluck(noteFreq(open, f), t0, gain * STRING_TRIM[i], Math.floor(Math.random() * VARIANTS));
    },

    /* Playable ukulele: strum four frets (G, C, E, A order) down or up.
       opts.openFreqs carries the current tuning, as in ukePluck. */
    ukeStrum(frets, when, opts) {
      const options = opts || {};
      if (muted || !Array.isArray(frets)) return;
      if (!ensure()) return;
      const t0 = Math.max(ctx.currentTime + 0.01, when || 0);
      const up = !!options.up;
      const spread = options.spread === undefined ? 0.026 : options.spread;
      const gain = options.gain === undefined ? 0.44 : options.gain;
      const variant = Math.floor(Math.random() * VARIANTS);
      for (let order = 0; order < 4; order++) {
        const i = up ? 3 - order : order;
        const f = Math.max(0, Math.min(25, Math.round(Number(frets[i]) || 0)));
        const tuned = options.openFreqs ? Number(options.openFreqs[i]) : NaN;
        const open = tuned > 25 && tuned < 4000 ? tuned : OPEN_FREQS[i];
        const jitter = (Math.random() - 0.5) * 0.006;
        pluck(noteFreq(open, f), t0 + order * spread + jitter, gain * STRING_TRIM[i], variant);
      }
    },

    /* A chuck: a muted, percussive slap across the strings (the "X" in a
       strum pattern). Short band-passed noise for the string slap plus a
       soft low thump for the body, gone in a tenth of a second. */
    chuck(when) {
      if (muted) return;
      if (!ensure()) return;
      const t0 = Math.max(ctx.currentTime + 0.005, when || 0);
      const dur = 0.11;
      const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frames; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frames, 3.2);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.setValueAtTime(1700, t0);
      band.frequency.exponentialRampToValueAtTime(900, t0 + dur);
      band.Q.value = 0.9;
      const slap = ctx.createGain();
      slap.gain.setValueAtTime(0.0001, t0);
      slap.gain.exponentialRampToValueAtTime(0.42, t0 + 0.004);
      slap.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(band).connect(slap).connect(master);
      src.start(t0);
      src.stop(t0 + dur + 0.02);

      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(190, t0);
      thump.frequency.exponentialRampToValueAtTime(90, t0 + 0.07);
      thumpGain.gain.setValueAtTime(0.0001, t0);
      thumpGain.gain.exponentialRampToValueAtTime(0.15, t0 + 0.005);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
      thump.connect(thumpGain).connect(master);
      thump.start(t0);
      thump.stop(t0 + 0.1);
    },

    /* Metronome click: a soft wooden tock, accent on the first beat. */
    tick(when, accent) {
      if (muted) return;
      if (!ensure()) return;
      const t = Math.max(ctx.currentTime + 0.005, when || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const top = accent ? 1320 : 940;
      osc.frequency.setValueAtTime(top, t);
      osc.frequency.exponentialRampToValueAtTime(top * 0.72, t + 0.045);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(accent ? 0.17 : 0.09, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (accent ? 0.07 : 0.05));
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + 0.085);
    },

    /* Heads-up before a chord change: a soft rising two-note "ding-ding". */
    cue(when) {
      if (muted) return;
      if (!ensure()) return;
      const t = Math.max(ctx.currentTime + 0.005, when || 0);
      [[880, 0, 0.07, 0.075], [1174.66, 0.085, 0.09, 0.095]].forEach((note) => {
        const freq = note[0], delay = note[1], level = note[2], len = note[3];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + delay);
        gain.gain.setValueAtTime(0.0001, t + delay);
        gain.gain.exponentialRampToValueAtTime(level, t + delay + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + len + 0.05);
        osc.connect(gain).connect(master);
        osc.start(t + delay);
        osc.stop(t + delay + len + 0.07);
      });
    },

    now() {
      if (!ctx) return 0;
      return ctx.currentTime;
    },

    /* Hold the background warming (during the 4, 3, 2, 1 count-in) and let it go again. */
    holdWarm(hold) {
      warmPaused = !!hold;
    },

    /* Render one chord's notes right now, so it is ready the moment the count-in ends. */
    prepareChord(chord) {
      if (muted || !chord) return;
      if (!ensure()) return;
      chord.frets.forEach((fret, i) => {
        if (fret < 0) return;
        const freq = OPEN_FREQS[i] * Math.pow(2, fret / 12);
        for (let v = 0; v < VARIANTS; v++) getBuffer(freq, v);
      });
    },

    /* True once there is an audio clock to schedule against. */
    hasClock() {
      return !!ctx;
    },

    /* Call from a user gesture so the browser lets sound out. */
    unlock() {
      ensure();
    },

    /* ---------------------------------------------------------- microphone */

    micSupported() {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
    },

    /* Opens the microphone and attaches a spectrum analyser. Call from a click. */
    async micStart() {
      if (!audio.micSupported()) throw new Error("mic-unsupported");
      const c = ensure();
      if (!c) throw new Error("mic-unsupported");
      audio.micStop();
      if (c.state === "suspended") {
        try { await c.resume(); } catch (err) { /* the browser will complain below */ }
      }

      const musicConstraints = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(musicConstraints);
      } catch (err) {
        const name = err && err.name;
        if (name === "OverconstrainedError" || name === "TypeError" || name === "NotSupportedError") {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw err;
        }
      }

      micStream = stream;
      micSource = c.createMediaStreamSource(stream);
      micAnalyser = c.createAnalyser();
      micAnalyser.fftSize = 8192;
      micAnalyser.smoothingTimeConstant = 0.35;
      micAnalyser.minDecibels = -100;
      micAnalyser.maxDecibels = -10;
      micTime = new Float32Array(micAnalyser.fftSize);
      micFreq = new Float32Array(micAnalyser.frequencyBinCount);
      micSource.connect(micAnalyser);
      return { sampleRate: c.sampleRate, fftSize: micAnalyser.fftSize, binCount: micAnalyser.frequencyBinCount };
    },

    micStop() {
      if (micSource) {
        try { micSource.disconnect(); } catch (err) { /* already gone */ }
        micSource = null;
      }
      if (micStream) {
        micStream.getTracks().forEach((track) => {
          try { track.stop(); } catch (err) { /* already stopped */ }
        });
        micStream = null;
      }
      micAnalyser = null;
      micTime = null;
      micFreq = null;
    },

    micActive() {
      return !!micAnalyser;
    },

    /* One snapshot: loudness (RMS 0..1) plus the dB spectrum. Reused arrays, read at once. */
    micRead() {
      if (!micAnalyser || !ctx) return null;
      micAnalyser.getFloatTimeDomainData(micTime);
      let sum = 0;
      for (let i = 0; i < micTime.length; i++) sum += micTime[i] * micTime[i];
      const rms = Math.sqrt(sum / micTime.length);
      micAnalyser.getFloatFrequencyData(micFreq);
      return { rms: rms, freq: micFreq, sampleRate: ctx.sampleRate, fftSize: micAnalyser.fftSize };
    }
  };

  UKC.audio = audio;
})();
