/* ==========================================================================
   app.js - Ukulele Center for Boob
   Everything is drawn from data.js, sound comes from audio.js, progress is
   kept in this browser's localStorage. No build step, no server needed.
   ========================================================================== */

(function () {
  "use strict";

  const { CHORDS, PROGRESSIONS, SONGS, TUNING, BELTS, LEVELS, LEVELS_PER_BELT, STRUM_PATTERNS, STRUM_LIBRARY, STRING_NAMES, OPEN_NOTES, NOTE_SCALE, FINGER_NAMES, SPECIAL_CHORDS, SPECIAL_FAMILIES, audio } = UKC;
  const byId = Object.fromEntries(CHORDS.map((c) => [c.id, c]));
  const specialById = Object.fromEntries(SPECIAL_CHORDS.map((c) => [c.id, c]));

  // Private songs come from the optional, git-ignored songs-local.js next to
  // index.html. They stay on this computer; the public site has none of them.
  const LOCAL_SONGS = (Array.isArray(UKC.LOCAL_SONGS) ? UKC.LOCAL_SONGS : [])
    .filter((song) => song && song.id && song.title && Array.isArray(song.lines))
    .map((song) => Object.assign({}, song, { collection: "mine" }));
  const ALL_SONGS = LOCAL_SONGS.concat(SONGS);
  const STORAGE_KEY = "ukc-for-boob-v1";
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prefersTouch = typeof window.matchMedia === "function" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  /* ------------------------------------------------------------------ store */

  const LAYOUT = 2; // belt path layout: 8 varied levels per belt (layout 1 had 15)

  /* ---- UKE Points and the three belt runs ---- */
  // 0 = the normal belt path (White to Black), 1 = Very Hard (restarted from
  // White after the normal Black belt), 2 = Master Hard (restarted from White
  // after the Very Hard Black belt). Each run keeps its own stars: normal
  // levels use "unit-level" keys, Very Hard "vh:unit-level", Master Hard
  // "mh:unit-level", so restarting never wipes what came before.
  const TIERS = [
    { id: "normal", name: "Belt path", keyPrefix: "" },
    { id: "veryHard", name: "Very Hard", keyPrefix: "vh:" },
    { id: "masterHard", name: "Master Hard", keyPrefix: "mh:" }
  ];
  const MAX_UKE_POINTS = 15;
  const VERY_HARD_POINT = 1;      // passing the normal Black belt
  const MASTER_HARD_POINT = 15;   // passing the Very Hard Black belt
  const STAR_KEY_RE = /^(?:(?:vh|mh):)?\d+-\d+$/;
  // Ukulele room tuning: one MIDI note per string in G, C, E, A order.
  const UKE_DEFAULT_TUNING = [67, 60, 64, 69]; // G4 C4 E4 A4 (standard high G)
  const UKE_MIDI_MIN = 43;        // lowest a string can be tuned: G2
  const UKE_MIDI_MAX = 84;        // highest: C6

  function cleanUkeTuning(value) {
    if (!Array.isArray(value) || value.length !== 4) return UKE_DEFAULT_TUNING.slice();
    const notes = value.map((n) => Math.round(Number(n)));
    if (notes.some((n) => !Number.isFinite(n) || n < UKE_MIDI_MIN || n > UKE_MIDI_MAX)) return UKE_DEFAULT_TUNING.slice();
    return notes;
  }

  /* ---- daily quests & Belt EXP ---- */

  const BELT_EXP_MAX = 100;        // Belt EXP needed to max a belt's quest meter
  const BONUS_PER_OVERFLOW = 20;   // every 20 quest EXP past a maxed bar = 1 Bonus Star
  const MAXED_BONUS_STARS = 2;     // Bonus Stars paid on top when a quest maxes a belt
  const QUEST_METRICS = ["levels", "stars", "seconds", "memory"];
  const QUEST_ORDER = ["easy", "medium", "hard"];

  // Three quest sets, picked once a day. Each finished quest pays its EXP into
  // the belt you are earning: an Easy day moves the 100 EXP bar nicely, a
  // Medium day fills it, a Hard day can max it in one go.
  const QUESTS = {
    easy: {
      label: "Easy", blurb: "A light warm-up for a busy day", time: "about 6 minutes",
      tasks: [
        { id: "e-first", title: "First strum of the day", desc: "Finish any 1 level in the belt path.", metric: "levels", target: 1, exp: 15 },
        { id: "e-minutes", title: "Six sweet minutes", desc: "Practise for 6 minutes. Levels, Free strum and the Strum room all count.", metric: "seconds", target: 360, exp: 20 },
        { id: "e-stars", title: "Four-star start", desc: "Collect 4 stars by finishing levels. Replays count.", metric: "stars", target: 4, exp: 25 }
      ]
    },
    medium: {
      label: "Medium", blurb: "A proper session with a real push", time: "about 12 minutes",
      tasks: [
        { id: "m-levels", title: "Triple feature", desc: "Finish 3 levels in the belt path.", metric: "levels", target: 3, exp: 35 },
        { id: "m-minutes", title: "Twelve minutes strong", desc: "Practise for 12 minutes today.", metric: "seconds", target: 720, exp: 40 },
        { id: "m-stars", title: "Nine stars shining", desc: "Collect 9 stars by finishing levels. Replays count.", metric: "stars", target: 9, exp: 45 }
      ]
    },
    hard: {
      label: "Hard", blurb: "For the obsessed: a big session, a big payout", time: "about 30 minutes",
      tasks: [
        { id: "h-levels", title: "Level avalanche", desc: "Finish 8 levels in the belt path.", metric: "levels", target: 8, exp: 65 },
        { id: "h-minutes", title: "Marathon fingers", desc: "Practise for 25 minutes today.", metric: "seconds", target: 1500, exp: 70 },
        { id: "h-memory", title: "From memory maverick", desc: "Finish a level with From memory switched on.", metric: "memory", target: 1, exp: 65 },
        { id: "h-stars", title: "Star storm", desc: "Collect 20 stars by finishing levels. Replays count.", metric: "stars", target: 20, exp: 80 }
      ]
    }
  };

  const defaults = {
    layout: LAYOUT,
    seconds: 0,
    sessions: 0,
    learned: [],
    streak: 0,
    lastDay: null,
    muted: false,
    bpm: 72,
    bars: 2,
    progression: "four",
    mingle: true,
    showNext: true,
    custom: ["C", "G", "Am", "F"],
    practiceTab: "belts",   // "belts" or "free"
    advanced: false,        // Advanced access: every belt and level is open for practice
    easy: false,            // Easy mode (Advanced panel only): every belt open, every level short, slow, Am C G F and lenient
    focusBelt: null,        // belt picked in Advanced access or Easy mode (0..19), or null for the first unearned one
    specialView: "shelf",   // Special tab display: "shelf" (books on shelves) or "cards" (chord cards)
    specialPick: null,      // Special chords picked for the shelf: null = every special chord, or an array of chord ids
    ukeMode: "desktop",     // Ukulele room controls: "desktop" (mouse) or "mobile" (swipe and tap the fretboard)
    ukeTuning: UKE_DEFAULT_TUNING.slice(), // Ukulele room tuning: MIDI note for each string, G C E A order
    tier: 0,                // current belt run: 0 normal, 1 Very Hard, 2 Master Hard
    ukePoints: 0,           // UKE Points: 0 at the start, 1 after the normal Black belt, 15 after the Very Hard Black belt
    pathComplete: false,    // true once the Master Hard Black belt is finished
    stars: {},              // level key ("unit-level" or "vh:" / "mh:" + "unit-level") -> best stars 0-3
    micCheck: false,        // next belt-path level listens to the microphone instead of trusting
    verified: {},           // level keys finished with the mic check passed
    beltExp: {},            // belt index -> Belt EXP earned from daily quests (0..100)
    bonusStars: 0,          // Bonus Stars: extra rewards from maxed belts and overflow EXP
    polish: 0,              // Star Polish tokens ready: +1 star on the next finished level
    quests: null,           // today's quest board: { day, difficulty, counters, done }
    strum: {                // the Strum room: what is picked, how it plays, saved custom strums
      pick: "island",       // "island" (a popular pattern), "draft" (the builder) or "my-..." (saved)
      bpm: 80,
      bars: 1,              // bars per chord when a chord loop is chosen
      chords: "one:C",      // "one:<chord>" for a single chord or "prog:<id>" for a loop
      metronome: true,      // soft tick on every beat
      guide: true,          // the app strums the pattern so you can copy it
      draft: ["", "", "", "", "", "", "", ""], // the builder: 8 steps, "" or D/U/X
      mine: []              // saved custom patterns: { id: "my-...", name, slots }
    }
  };

  /* ---- Strum room helpers ---- */

  const STRUM_SLOTS = 8;        // one bar of eighth notes: 1 & 2 & 3 & 4 &
  const STRUM_MAX_MINE = 12;    // how many custom patterns can be saved
  const STRUM_BPM_MIN = 40;
  const STRUM_BPM_MAX = 160;

  // A slot keeps only the strokes that make sense for its place in the bar:
  // beats (even slots) take a down-strum or a chuck, the "and"s (odd slots)
  // take an up-strum or a chuck. Anything else becomes an empty step.
  function cleanStrumSlots(raw) {
    const out = new Array(STRUM_SLOTS).fill("");
    if (!Array.isArray(raw)) return out;
    for (let i = 0; i < STRUM_SLOTS; i++) {
      const code = raw[i];
      if (i % 2 === 0 && (code === "D" || code === "X")) out[i] = code;
      else if (i % 2 === 1 && (code === "U" || code === "X")) out[i] = code;
    }
    return out;
  }

  function cleanStrumConfig(raw) {
    const base = {
      pick: "island", bpm: 80, bars: 1, chords: "one:C", metronome: true, guide: true,
      draft: new Array(STRUM_SLOTS).fill(""), mine: []
    };
    if (!raw || typeof raw !== "object") return base;

    const mine = [];
    const seen = new Set();
    if (Array.isArray(raw.mine)) {
      raw.mine.forEach((item) => {
        if (!item || typeof item !== "object" || mine.length >= STRUM_MAX_MINE) return;
        const id = typeof item.id === "string" && /^my-[a-z0-9]{1,24}$/.test(item.id) ? item.id : null;
        const name = typeof item.name === "string" ? item.name.trim().replace(/\s+/g, " ").slice(0, 28) : "";
        const slots = cleanStrumSlots(item.slots);
        if (!id || !name || seen.has(id) || !slots.some(Boolean)) return;
        seen.add(id);
        mine.push({ id: id, name: name, slots: slots });
      });
    }

    const draft = cleanStrumSlots(raw.draft);
    const pickOk = raw.pick === "draft" || STRUM_LIBRARY.some((p) => p.id === raw.pick) || mine.some((p) => p.id === raw.pick);
    const bpm = Math.max(STRUM_BPM_MIN, Math.min(STRUM_BPM_MAX, Math.round((Number(raw.bpm) || base.bpm) / 2) * 2));
    const barsOk = raw.bars === 1 || raw.bars === 2 || raw.bars === 4;
    let chordsOk = false;
    if (typeof raw.chords === "string") {
      if (raw.chords.startsWith("one:")) chordsOk = !!byId[raw.chords.slice(4)];
      else if (raw.chords.startsWith("prog:")) chordsOk = PROGRESSIONS.some((p) => `prog:${p.id}` === raw.chords);
    }
    return {
      pick: pickOk ? raw.pick : base.pick,
      bpm: bpm,
      bars: barsOk ? raw.bars : base.bars,
      chords: chordsOk ? raw.chords : base.chords,
      metronome: raw.metronome !== false,
      guide: raw.guide !== false,
      draft: draft,
      mine: mine
    };
  }

  function cleanStars(raw) {
    const clean = {};
    if (!raw || typeof raw !== "object") return clean;
    Object.keys(raw).forEach((key) => {
      if (STAR_KEY_RE.test(key)) {
        const value = Math.max(0, Math.min(3, Math.floor(Number(raw[key]) || 0)));
        if (value > 0) clean[key] = value;
      }
    });
    return clean;
  }

  function cleanVerified(raw) {
    const clean = {};
    if (!raw || typeof raw !== "object") return clean;
    Object.keys(raw).forEach((key) => {
      if (STAR_KEY_RE.test(key) && raw[key]) clean[key] = true;
    });
    return clean;
  }

  // Layout 1 had 15 near-identical levels per belt. Layout 2 has 8 varied ones.
  // Carry every earned belt over in full, and scale partial progress in the belt
  // the learner was working on so nothing feels lost.
  function migrateLegacyProgress(stars, verified) {
    const oldPer = 15;
    const newPer = LEVELS_PER_BELT;
    let totalOld = 0;
    Object.keys(stars).forEach((key) => { if (stars[key] >= 2) totalOld += 1; });
    const beltsOld = Math.floor(totalOld / oldPer);
    const nextStars = {};
    const nextVerified = {};
    for (let u = 0; u < BELTS.length; u++) {
      let oldMastered = 0;
      for (let i = 0; i < oldPer; i++) if ((stars[`${u}-${i}`] || 0) >= 2) oldMastered += 1;
      if (oldMastered === 0) continue;
      const newMastered = (oldMastered >= oldPer || u < beltsOld)
        ? newPer
        : Math.floor((oldMastered * newPer) / oldPer);
      for (let i = 0; i < newMastered; i++) {
        nextStars[`${u}-${i}`] = 2;
        if (verified[`${u}-${i}`]) nextVerified[`${u}-${i}`] = true;
      }
    }
    return { stars: nextStars, verified: nextVerified };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaults, stars: {}, verified: {}, beltExp: {}, strum: cleanStrumConfig(null) };
      const parsed = JSON.parse(raw);
      let stars = cleanStars(parsed.stars);
      let verified = cleanVerified(parsed.verified);
      if (parsed.layout !== LAYOUT) {
        const migrated = migrateLegacyProgress(stars, verified);
        stars = migrated.stars;
        verified = migrated.verified;
      }
      const beltExp = {};
      if (parsed.beltExp && typeof parsed.beltExp === "object") {
        Object.keys(parsed.beltExp).forEach((key) => {
          if (/^\d+$/.test(key) && Number(key) < BELTS.length) {
            const value = Math.max(0, Math.min(BELT_EXP_MAX, Math.floor(Number(parsed.beltExp[key]) || 0)));
            if (value > 0) beltExp[key] = value;
          }
        });
      }
      // Belt runs and UKE Points. A save from before UKE Points that already
      // has all twenty normal belts earned has passed the Black belt, so it
      // wakes up at Very Hard with 1 UKE Point.
      let tier = parsed.tier === 1 || parsed.tier === 2 ? parsed.tier : 0;
      let pathComplete = parsed.pathComplete === true;
      let ukePoints = Math.max(0, Math.min(MAX_UKE_POINTS, Math.floor(Number(parsed.ukePoints) || 0)));
      if (!tier && !pathComplete) {
        const need = parsed.easy === true ? 1 : 2;
        let allNormal = true;
        for (let u = 0; u < BELTS.length && allNormal; u++) {
          for (let i = 0; i < LEVELS_PER_BELT; i++) {
            if ((stars[`${u}-${i}`] || 0) < need) { allNormal = false; break; }
          }
        }
        if (allNormal) { tier = 1; ukePoints = Math.max(ukePoints, VERY_HARD_POINT); }
      }
      if (pathComplete) tier = 2;
      if (tier >= 1 && !pathComplete) ukePoints = Math.max(ukePoints, VERY_HARD_POINT);
      if (tier === 2) ukePoints = Math.max(ukePoints, MASTER_HARD_POINT);
      // Chords picked for the Special shelf. Missing or every chord means the full shelf.
      let specialPick = null;
      if (Array.isArray(parsed.specialPick)) {
        const kept = new Set(parsed.specialPick.filter((id) => specialById[id]));
        specialPick = kept.size >= SPECIAL_CHORDS.length ? null : SPECIAL_CHORDS.filter((c) => kept.has(c.id)).map((c) => c.id);
      }
      return {
        ...defaults,
        ...parsed,
        layout: LAYOUT,
        learned: Array.isArray(parsed.learned) ? parsed.learned.filter((id) => byId[id]) : [],
        custom: Array.isArray(parsed.custom) ? parsed.custom.filter((id) => byId[id]) : defaults.custom,
        practiceTab: parsed.practiceTab === "free" ? "free" : "belts",
        advanced: parsed.advanced === true,
        easy: parsed.easy === true,
        focusBelt: Number.isInteger(parsed.focusBelt) && parsed.focusBelt >= 0 && parsed.focusBelt < BELTS.length ? parsed.focusBelt : null,
        specialView: parsed.specialView === "cards" ? "cards" : "shelf",
        specialPick: specialPick,
        ukeMode: parsed.ukeMode === "mobile" || parsed.ukeMode === "desktop" ? parsed.ukeMode : (prefersTouch ? "mobile" : "desktop"),
        ukeTuning: cleanUkeTuning(parsed.ukeTuning),
        tier: tier,
        ukePoints: ukePoints,
        pathComplete: pathComplete,
        stars: stars,
        micCheck: parsed.micCheck === true,
        verified: verified,
        beltExp: beltExp,
        bonusStars: Math.max(0, Math.floor(Number(parsed.bonusStars) || 0)),
        polish: Math.max(0, Math.min(50, Math.floor(Number(parsed.polish) || 0))),
        quests: parsed.quests && typeof parsed.quests === "object" ? parsed.quests : null,
        strum: cleanStrumConfig(parsed.strum)
      };
    } catch (err) {
      return { ...defaults, stars: {}, verified: {}, beltExp: {}, strum: cleanStrumConfig(null) };
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (err) {
      /* private mode or blocked storage: the app still works, just forgets */
    }
  }

  const store = loadStore();
  ensureQuestDay(); // a saved quest board from another day starts fresh
  saveStore(); // keep cleaned fields and any progress migration persisted straight away

  /* ------------------------------------------------------------------ helpers */

  function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function localDay(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, "0")}`;
  }

  const qualityLabel = { major: "major", minor: "minor", seventh: "7th", suspended: "suspended", added: "added" };
  const badgeClass = { major: "badge-major", minor: "badge-minor", seventh: "badge-seventh", suspended: "badge-suspended", added: "badge-added" };

  let toastTimer = null;
  let toastLastAt = 0;
  let toastLastText = "";
  // Toasts that arrive together (for example a quest reward followed at once
  // by "session saved") are joined into one message instead of replacing one another.
  function toast(message) {
    const el = $("#toast");
    const now = Date.now();
    const merged = now - toastLastAt < 200 && toastLastText && toastLastText !== message && !toastLastText.includes(message)
      ? `${toastLastText} ${message}`
      : message;
    el.textContent = merged;
    el.classList.add("is-on");
    toastLastAt = now;
    toastLastText = merged;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-on");
      toastLastText = "";
    }, merged.length > 90 ? 5200 : 2400);
  }

  /* ------------------------------------------------------------- chord diagram */

  function chordSVG(chord, opts) {
    const options = opts || {};
    const labels = options.labels !== false;
    const xs = [30, 50, 70, 90];
    const nutY = 36;
    const gap = 21;
    // Chords near the nut show the nut and frets 1 to 5. Chords further up the
    // neck start at their base fret, show four frets, and mark the position
    // ("3fr") on the left, the way a chord book does.
    const base = Math.max(1, Number(chord.baseFret) || 1);
    // Most shapes fit in four rows further up the neck; a shape with a
    // four-fret reach gets a fifth row so no dot is ever pushed into the
    // wrong fret. Low-position shapes always show frets 1 to 5.
    const topFret = Math.max.apply(null, chord.frets.concat([base + 3]));
    const rows = base > 1 ? Math.max(4, topFret - base + 1) : 5;
    const bottomY = nutY + rows * gap;
    const height = labels ? 158 : 146;
    const parts = [];

    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 ${height}" role="img" aria-label="${escapeHtml(chord.id)} chord diagram: ${chord.frets.map((f) => (f === 0 ? "open" : `fret ${f}`)).join(", ")} from G to A">`);

    // strings
    xs.forEach((x, i) => {
      parts.push(`<line class="dg-string${i === 0 ? " is-top" : ""}" x1="${x}" y1="9" x2="${x}" y2="${bottomY}"/>`);
    });
    // frets
    for (let f = 0; f <= rows; f++) {
      const y = nutY + f * gap;
      parts.push(`<line class="dg-fret" x1="21" y1="${y}" x2="99" y2="${y}"/>`);
    }
    // nut: thick at fret 1, just a fret line when the shape starts further up
    parts.push(`<line class="dg-nut" x1="21" y1="${nutY}" x2="99" y2="${nutY}" stroke-width="${base === 1 ? 5 : 2}"/>`);
    if (base > 1) {
      parts.push(`<text class="dg-basefret" x="16" y="${nutY + 15}" text-anchor="end">${base}fr</text>`);
    }

    // markers
    chord.frets.forEach((fret, i) => {
      const x = xs[i];
      if (fret === 0) {
        parts.push(`<circle class="dg-open" cx="${x}" cy="20" r="4.4"/>`);
      } else {
        const row = Math.max(0, Math.min(rows - 1, fret - base));
        const cy = nutY + (row + 0.5) * gap;
        parts.push(`<circle class="dg-dot-ring" cx="${x}" cy="${cy}" r="12.5"/>`);
        parts.push(`<circle class="dg-dot" cx="${x}" cy="${cy}" r="9.6"/>`);
        const finger = chord.fingers[i];
        if (finger) parts.push(`<text class="dg-finger" x="${x}" y="${cy + 4}">${finger}</text>`);
      }
    });

    if (labels) {
      const labelY = base > 1 ? bottomY + 9 : bottomY + 12;
      STRING_NAMES.forEach((name, i) => {
        parts.push(`<text class="dg-string-label" x="${xs[i]}" y="${labelY}">${name}</text>`);
      });
    }
    parts.push("</svg>");
    return parts.join("");
  }

  function chordNotes(chord) {
    const seen = [];
    chord.frets.forEach((fret, i) => {
      const base = NOTE_SCALE.indexOf(OPEN_NOTES[i]);
      const name = NOTE_SCALE[(base + fret) % 12];
      if (!seen.includes(name)) seen.push(name);
    });
    return seen;
  }

  /* ------------------------------------------------------------------ stats UI */

  function updateStats() {
    const known = store.learned.length;
    const total = CHORDS.length;
    const pct = Math.round((known / total) * 100);
    const minutes = store.seconds > 0 ? Math.max(1, Math.round(store.seconds / 60)) : 0;

    $("#statStreak").textContent = store.streak;
    $("#statMinutes").textContent = minutes;
    $("#statChords").textContent = known;

    const label = $("#knownLabel");
    if (label) {
      label.textContent = known === 0 ? `0 of ${total} chords under your belt` : known === total ? `All ${total} chords under your belt. Show-off.` : `${known} of ${total} chords under your belt`;
      $("#knownPct").textContent = `${pct}%`;
      $("#knownFill").style.width = `${pct}%`;
    }
    updateMiniBelt();
    updateAdvancedButton();
  }

  function updateSoundButton() {
    const btn = $("#soundToggle");
    btn.setAttribute("aria-pressed", String(!store.muted));
    btn.title = store.muted ? "Sound off. Click to unmute." : "Sound on. Click to mute.";
    audio.setMuted(store.muted);
  }

  /* ------------------------------------------------------------------ daily quests & Belt EXP */

  // Today's board. It rolls over at local midnight: counters, done and the
  // difficulty pick all start again. Returns true when a new day began.
  function ensureQuestDay() {
    const today = localDay(new Date());
    const fresh = { day: today, difficulty: null, counters: { levels: 0, stars: 0, seconds: 0, memory: 0 }, done: {} };
    const q = store.quests;
    if (!q || typeof q !== "object" || q.day !== today) {
      store.quests = fresh;
      return true;
    }
    if (!QUESTS[q.difficulty]) q.difficulty = null;
    if (!q.counters || typeof q.counters !== "object") q.counters = fresh.counters;
    QUEST_METRICS.forEach((key) => { q.counters[key] = Math.max(0, Math.floor(Number(q.counters[key]) || 0)); });
    if (!q.done || typeof q.done !== "object") q.done = {};
    if (!q.difficulty) q.done = {};
    return false;
  }

  function questBoard() {
    return store.quests && typeof store.quests === "object"
      ? store.quests
      : { day: null, difficulty: null, counters: { levels: 0, stars: 0, seconds: 0, memory: 0 }, done: {} };
  }

  function questTotalExp(id) {
    return QUESTS[id].tasks.reduce((sum, task) => sum + task.exp, 0);
  }

  function todayTasks() {
    const q = questBoard();
    return q.difficulty && QUESTS[q.difficulty] ? QUESTS[q.difficulty].tasks : [];
  }

  // Quest EXP always goes to the belt you are working on right now: the belt
  // you picked in Advanced access, or the first belt you have not earned yet.
  function questTargetUnit() {
    return Math.max(0, Math.min(BELTS.length - 1, workingUnitIndex()));
  }

  function beltExpOf(unit) {
    return Math.max(0, Math.min(BELT_EXP_MAX, Math.floor(Number(store.beltExp && store.beltExp[unit]) || 0)));
  }

  // During finishLevel, completed-quest news is gathered here and shown on the
  // result card instead of popping a toast underneath it.
  let questCapture = null;

  // Completes one quest: pays its EXP into the target belt, maxes the belt if
  // the bar fills (Star Polish + Bonus Stars), and turns EXP past a maxed bar
  // into Bonus Stars.
  function completeQuest(task) {
    const q = questBoard();
    q.done[task.id] = true;
    const unit = questTargetUnit();
    const belt = BELTS[unit];
    const before = beltExpOf(unit);
    const toBar = Math.min(BELT_EXP_MAX - before, task.exp);
    const overflow = task.exp - toBar;
    const after = before + toBar;
    store.beltExp[unit] = after;
    const ev = {
      id: task.id, title: task.title, exp: task.exp, expToBar: toBar, overflow: overflow,
      unit: unit, beltName: belt.name, expBefore: before, expAfter: after,
      maxedNow: before < BELT_EXP_MAX && after >= BELT_EXP_MAX,
      polish: 0, bonusStars: 0, maxBonus: 0, overflowBonus: 0
    };
    if (ev.maxedNow) {
      ev.polish = 1;
      ev.maxBonus = MAXED_BONUS_STARS;
      store.polish = (store.polish || 0) + 1;
    }
    if (overflow > 0) ev.overflowBonus = Math.max(1, Math.floor(overflow / BONUS_PER_OVERFLOW));
    ev.bonusStars = ev.maxBonus + ev.overflowBonus;
    if (ev.bonusStars > 0) store.bonusStars = (store.bonusStars || 0) + ev.bonusStars;
    const bonusText = ev.maxBonus ? ` +1 Star Polish and ${ev.maxBonus} Bonus Stars for maxing the bar!` : "";
    const overText = ev.overflowBonus ? ` ${ev.overflow} EXP past the maxed bar becomes ${ev.overflowBonus} Bonus Star${ev.overflowBonus === 1 ? "" : "s"}.` : "";
    ev.toast = ev.expToBar > 0
      ? `Quest complete: ${task.title}. +${ev.expToBar} EXP for ${belt.name} belt.${bonusText}${overText}`
      : `Quest complete: ${task.title}. ${belt.name} belt EXP is already maxed:${overText}`;
    saveStore();
    return ev;
  }

  // Adds to today's quest counters and finishes any task whose target is met.
  function bumpQuests(metric, amount) {
    const events = [];
    if (!(amount > 0)) return events;
    ensureQuestDay();
    const q = questBoard();
    if (!q.difficulty) return events;
    q.counters[metric] = (Number(q.counters[metric]) || 0) + amount;
    todayTasks().forEach((task) => {
      if (task.metric !== metric || q.done[task.id]) return;
      if (q.counters[metric] >= task.target) events.push(completeQuest(task));
    });
    saveStore();
    return events;
  }

  // A finished level run feeds the quests: one level, the stars it earned (a
  // Star Polish counts) and From memory when the diagrams were switched off.
  function recordFinishedLevel(starsAwarded, fromMemory) {
    return bumpQuests("levels", 1)
      .concat(bumpQuests("stars", starsAwarded))
      .concat(fromMemory ? bumpQuests("memory", 1) : []);
  }

  // Completion news outside the result card: show a toast and refresh the board.
  function handleQuestEvents(events) {
    if (!events || !events.length) return;
    if (questCapture) { events.forEach((ev) => questCapture.push(ev)); return; }
    events.forEach((ev) => toast(ev.toast));
    refreshQuestUI();
  }

  function refreshQuestUI() {
    renderQuestBoard();
    renderBeltPath();
    renderBeltPanel();
  }

  // Pick today's difficulty. Changing your mind is fine until you bank the
  // first reward of the day; progress counters are kept across a switch.
  function chooseQuestDifficulty(id) {
    if (!QUESTS[id]) return;
    ensureQuestDay();
    const q = questBoard();
    if (q.difficulty === id) {
      closeQuestDialog();
      refreshQuestUI();
      return;
    }
    if (q.difficulty && Object.keys(q.done).length) {
      closeQuestDialog();
      refreshQuestUI();
      toast(`Today's quests are already set to ${QUESTS[q.difficulty].label}. A new pick arrives tomorrow.`);
      return;
    }
    q.difficulty = id;
    q.done = {};
    saveStore();
    closeQuestDialog();
    refreshQuestUI();
    toast(`${QUESTS[id].label} quests locked in for today. Rewards go to the ${BELTS[questTargetUnit()].name} belt.`);
  }

  function questProgressText(task, counters) {
    const value = Math.min(task.target, Number(counters[task.metric]) || 0);
    if (task.metric === "seconds") return `${formatClock(value)} / ${formatClock(task.target)}`;
    if (task.metric === "stars") return `${value} / ${task.target} ★`;
    return `${value} / ${task.target}`;
  }

  function renderQuestBoard() {
    const board = $("#questBoard");
    if (!board) return;
    ensureQuestDay();
    const q = questBoard();
    const diff = q.difficulty ? QUESTS[q.difficulty] : null;
    const unit = questTargetUnit();
    const belt = BELTS[unit];
    const exp = beltExpOf(unit);
    const maxed = exp >= BELT_EXP_MAX;
    const bonusStars = store.bonusStars || 0;
    const polish = store.polish || 0;
    const expPct = Math.round((exp / BELT_EXP_MAX) * 100);
    const prizes = [];
    if (polish > 0) prizes.push(`<span class="quest-prize is-polish" title="Star Polish ready: +1 star on your next finished level">✦ Star Polish ×${polish}</span>`);
    prizes.push(`<span class="quest-prize" title="Bonus Stars from maxed belts and overflow EXP">★ ${bonusStars} Bonus Star${bonusStars === 1 ? "" : "s"}</span>`);
    const expLine = `
      <div class="quest-exp" style="--belt:${belt.colour}">
        <div class="quest-exp-top">
          <span class="quest-exp-name"><span class="quest-exp-dot" aria-hidden="true"></span>${escapeHtml(belt.name)} belt EXP <b>${maxed ? "MAX" : `${exp} / ${BELT_EXP_MAX}`}</b></span>
          <span class="quest-exp-prizes">${prizes.join("")}</span>
        </div>
        <div class="quest-exp-bar" role="img" aria-label="${escapeHtml(belt.name)} belt EXP: ${exp} of ${BELT_EXP_MAX}${maxed ? ", maxed" : ""}"><div class="quest-exp-fill${maxed ? " is-max" : ""}" style="width:${expPct}%"></div></div>
      </div>`;

    let body = "";
    let titleRow = `<h2 class="quest-title">Today's challenge</h2>`;
    if (!diff) {
      titleRow += `<span class="quest-diff is-none">Not picked yet</span>`;
      body = `
        <div class="quest-chooser">
          <p class="quest-chooser-copy"><strong>Pick today's challenge to start earning Belt EXP.</strong> Every finished quest fills the ${escapeHtml(belt.name)} belt's EXP bar; maxing it pays out Bonus Stars and a Star Polish for your next level.</p>
          <div class="quest-choose-row">
            ${QUEST_ORDER.map((id) => {
              const d = QUESTS[id];
              return `<button class="quest-choose-btn is-${id}" type="button" data-quest-pick="${id}"><span class="quest-choose-name">${d.label}</span><small>${d.tasks.length} quests · ${questTotalExp(id)} EXP</small></button>`;
            }).join("")}
          </div>
        </div>`;
    } else {
      const cleared = diff.tasks.filter((task) => q.done[task.id]).length;
      const allDone = cleared === diff.tasks.length;
      titleRow += `<span class="quest-diff is-${q.difficulty}">${diff.label}</span>`;
      if (cleared === 0 && !practice.running) titleRow += `<button class="link-btn quest-change" type="button" data-quest-change>Change difficulty</button>`;
      titleRow += `<span class="quest-cleared">${allDone ? "All done today. Bravo!" : `${cleared} of ${diff.tasks.length} cleared`}</span>`;
      body = `
        <div class="quest-tasks${diff.tasks.length === 4 ? " is-four" : ""}">
          ${diff.tasks.map((task) => {
            const done = q.done[task.id] === true;
            const rawValue = Number(q.counters[task.metric]) || 0;
            const pct = done ? 100 : Math.max(0, Math.min(100, Math.round((rawValue / task.target) * 100)));
            return `
              <article class="quest-task${done ? " is-done" : ""}" data-quest="${task.id}">
                <div class="quest-task-head">
                  <span class="quest-task-state" aria-hidden="true">${done ? "✓" : ""}</span>
                  <h3 class="quest-task-title">${escapeHtml(task.title)}</h3>
                </div>
                <p class="quest-task-desc">${escapeHtml(task.desc)}</p>
                <div class="quest-task-foot">
                  <div class="quest-task-progress">
                    <div class="quest-task-track" role="img" aria-label="${done ? "Complete" : `${pct}% complete`}"><div class="quest-task-fill" style="width:${pct}%"></div></div>
                    <span class="quest-task-count">${done ? "Done" : questProgressText(task, q.counters)}</span>
                  </div>
                  <span class="quest-task-reward">${done ? `+${task.exp} EXP banked` : `+${task.exp} EXP`}</span>
                </div>
              </article>`;
          }).join("")}
        </div>`;
    }

    board.innerHTML = `
      <div class="quest-head">
        <div class="quest-title-wrap">
          <p class="quest-kicker">Daily quests <span class="quest-kicker-dot" aria-hidden="true">·</span> <span class="quest-reset">Resets every day</span></p>
          <div class="quest-title-row">${titleRow}</div>
        </div>
        ${expLine}
      </div>
      ${body}`;
  }

  let lastQuestFocus = null;

  function openQuestDialog() {
    if (practice.running) return;
    const dialog = $("#questDialog");
    if (!dialog || !dialog.hidden) return;
    ensureQuestDay();
    const q = questBoard();
    const chosen = q.difficulty ? QUESTS[q.difficulty] : null;
    const canSwitch = !chosen || Object.keys(q.done).length === 0;
    const today = new Date();
    let dateLabel = localDay(today);
    try { dateLabel = today.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }); } catch (err) { /* keep the plain date */ }
    lastQuestFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    dialog.innerHTML = `
      <div class="result-card quest-card" role="dialog" aria-modal="true" aria-labelledby="questDialogTitle">
        <button class="result-close" type="button" data-quest-close aria-label="Close quest picker">×</button>
        <p class="result-kicker">${escapeHtml(dateLabel)} · Daily quests</p>
        <h2 class="result-title" id="questDialogTitle">Pick today's challenge</h2>
        <p class="quest-card-lede">Finish quests to earn <strong>Belt EXP</strong> for the belt you are working on. Fill its bar to ${BELT_EXP_MAX} to max the belt: that pays a <strong>Star Polish</strong> (+1 star on your next finished level) and <strong>${MAXED_BONUS_STARS} Bonus Stars</strong>. Any EXP past a maxed bar turns into more Bonus Stars.</p>
        <div class="quest-options">
          ${QUEST_ORDER.map((id) => {
            const d = QUESTS[id];
            const isChosen = !!chosen && q.difficulty === id;
            const locked = !!chosen && !isChosen && !canSwitch;
            const cta = isChosen ? "Chosen for today ✓" : chosen ? (canSwitch ? `Switch to ${d.label}` : "Locked in for today") : `Choose ${d.label}`;
            return `
              <button class="quest-option is-${id}${isChosen ? " is-chosen" : ""}" type="button" data-quest-pick="${id}" ${locked ? "disabled" : ""} aria-pressed="${isChosen}">
                <span class="quest-option-top"><span class="quest-option-name">${d.label}</span><span class="quest-option-exp">${questTotalExp(id)} EXP</span></span>
                <span class="quest-option-blurb">${escapeHtml(d.blurb)} · ${d.time}</span>
                <ul class="quest-option-tasks">${d.tasks.map((task) => `<li>${escapeHtml(task.title)} <em>+${task.exp} EXP</em></li>`).join("")}</ul>
                <span class="quest-option-cta">${cta}</span>
              </button>`;
          }).join("")}
        </div>
        <p class="quest-card-note">${chosen ? (canSwitch ? "You can still switch difficulty until you bank your first quest reward today." : "Today's quests are locked in. A new pick arrives tomorrow.") : "One difficulty per day. If you close this, you can pick from the Daily quests card in the Practice room."}</p>
      </div>`;
    dialog.hidden = false;
    const focusTarget = $(".quest-option.is-chosen", dialog) || $(".quest-option:not([disabled])", dialog) || $("[data-quest-close]", dialog);
    if (focusTarget) focusTarget.focus();
  }

  function closeQuestDialog() {
    const dialog = $("#questDialog");
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    dialog.innerHTML = "";
    if (lastQuestFocus && document.contains(lastQuestFocus) && typeof lastQuestFocus.focus === "function") lastQuestFocus.focus();
    lastQuestFocus = null;
  }

  function maybeOpenDailyQuests() {
    ensureQuestDay();
    const q = questBoard();
    if (!q.difficulty && !practice.running) openQuestDialog();
  }

  // Midnight can pass while the app stays open. Roll the board over and, when
  // the learner is back in the app, offer the new day's picker.
  function checkQuestRollover(showPicker) {
    const today = localDay(new Date());
    const q = store.quests;
    if (q && q.day === today) return false;
    ensureQuestDay();
    saveStore();
    refreshQuestUI();
    if (showPicker) maybeOpenDailyQuests();
    return true;
  }

  /* ------------------------------------------------------------------ LEARN view */

  let selectedChord = "C";
  let activeFilter = "all";

  function spotlightMarkup(chord) {
    const known = store.learned.includes(chord.id);
    const fingers = [];
    const openStrings = [];

    chord.frets.forEach((fret, i) => {
      if (fret === 0) openStrings.push(STRING_NAMES[i]);
      else fingers.push({ finger: chord.fingers[i], string: STRING_NAMES[i], fret });
    });

    let fingerHtml = fingers
      .map((f) => `<li><span class="dot">${f.finger || "•"}</span><span><strong>${FINGER_NAMES[f.finger] || "Finger"}</strong> on the ${f.string} string, fret ${f.fret}</span></li>`)
      .join("");
    if (openStrings.length) {
      const s = openStrings.join(", ");
      fingerHtml += `<li><span class="dot open">○</span><span><strong>${s}</strong> ${openStrings.length > 1 ? "strings ring" : "string rings"} open</span></li>`;
    }

    return `
      <div class="spot-head">
        <span class="spot-kicker">Chord spotlight</span>
        <span class="badge ${badgeClass[chord.quality]}">${qualityLabel[chord.quality]}</span>
      </div>
      <div class="spot-name-row">
        <div class="spot-name">${chord.id}</div>
        <div class="spot-sub">${chord.id} ${qualityLabel[chord.quality]}</div>
      </div>
      <div class="spot-diagram pulse">${chordSVG(chord, { labels: true })}</div>
      <div class="spot-notes">${chordNotes(chord).map((n) => `<span>${n}</span>`).join("")}</div>
      <ul class="finger-list">${fingerHtml}</ul>
      <p class="spot-tip"><strong>Try this:</strong> ${chord.tip}</p>
      <div class="spot-actions">
        <button class="btn btn-primary" type="button" data-action="hear">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8h2.6L10 5.2v9.6L6.6 12H4z" fill="currentColor"/><path d="M12.6 7.6a3.4 3.4 0 0 1 0 4.8M14.6 5.6a6.2 6.2 0 0 1 0 8.8" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>
          Hear it
        </button>
        <button class="btn btn-known" type="button" data-action="know" aria-pressed="${known}">${known ? "✓ You know this" : "I know this"}</button>
      </div>`;
  }

  function renderSpotlight(animate) {
    const chord = byId[selectedChord];
    const el = $("#spotlight");
    el.innerHTML = spotlightMarkup(chord);
    if (!animate) {
      const diagram = $(".spot-diagram", el);
      if (diagram) diagram.classList.remove("pulse");
    }
  }

  function renderGrid() {
    const grid = $("#chordGrid");
    const list = CHORDS.filter((c) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "colour") return c.quality === "suspended" || c.quality === "added";
      return c.quality === activeFilter;
    });
    if (!list.length) {
      grid.innerHTML = `<div class="library-empty">No chords in this family yet. Try another filter.</div>`;
      return;
    }
    grid.innerHTML = list
      .map((c, i) => {
        const known = store.learned.includes(c.id);
        const selected = c.id === selectedChord;
        return `
        <button class="chord-card${selected ? " is-selected" : ""}${known ? " is-known" : ""}" type="button" data-chord="${c.id}" aria-pressed="${selected}" style="animation-delay:${Math.min(i * 22, 330)}ms" title="Hear ${c.id} and see the fingering">
          <span class="card-flag" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.2 8.4 3.1 3.1 6.5-6.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          ${chordSVG(c, { labels: false })}
          <span class="chord-card-name">${c.id}</span>
          <span class="chord-card-type">${qualityLabel[c.quality]}</span>
        </button>`;
      })
      .join("");
  }

  function selectChord(id, opts) {
    const options = opts || {};
    if (!byId[id]) return;
    selectedChord = id;
    renderSpotlight(true);
    $$(".chord-card").forEach((card) => {
      const on = card.dataset.chord === id;
      card.classList.toggle("is-selected", on);
      card.setAttribute("aria-pressed", String(on));
    });
    if (options.play) {
      audio.unlock();
      audio.strum(byId[id]);
    }
    if (options.reveal) {
      const spot = $("#spotlight");
      const r = spot.getBoundingClientRect();
      if (r.top < 70 || r.bottom < 120) spot.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
  }

  function toggleKnown(id) {
    const idx = store.learned.indexOf(id);
    if (idx === -1) {
      store.learned.push(id);
      toast(`${id} added to your known chords`);
    } else {
      store.learned.splice(idx, 1);
      toast(`${id} moved back to the learning pile`);
    }
    saveStore();
    updateStats();
    // Re-render the spotlight quietly so the badge and buttons match, without replaying the pop animation.
    if (id === selectedChord) renderSpotlight(false);
    $$(".chord-card").forEach((card) => card.classList.toggle("is-known", store.learned.includes(card.dataset.chord)));
  }

  /* ------------------------------------------------------------------ SPECIAL view */
  // A reference shelf of 336 extra chords: 28 families in all twelve keys.
  // It has its own selection and filter, separate from the 22-chord library
  // and the belt path.

  let specialFamily = "all";
  let selectedSpecial = "C";
  let specialView = store.specialView === "cards" ? "cards" : "shelf";

  // Chords picked for the shelf, in shelf order. null in the store means every chord.
  function specialPickedIds() {
    if (!Array.isArray(store.specialPick)) return SPECIAL_CHORDS.map((c) => c.id);
    const kept = new Set(store.specialPick);
    return SPECIAL_CHORDS.filter((c) => kept.has(c.id)).map((c) => c.id);
  }

  // The Customise button: a count badge appears while a custom shelf is on.
  function renderSpecialCustomise() {
    const btn = $("#specialCustomiseBtn");
    const count = $("#specialCustomiseCount");
    if (!btn) return;
    const custom = Array.isArray(store.specialPick);
    const n = custom ? store.specialPick.length : SPECIAL_CHORDS.length;
    btn.classList.toggle("is-custom", custom);
    if (count) count.textContent = String(n);
    btn.setAttribute("aria-label", custom
      ? `Customise your shelf. ${n} of ${SPECIAL_CHORDS.length} chords picked.`
      : `Customise your shelf. All ${SPECIAL_CHORDS.length} chords picked.`);
  }

  // Finger-by-finger steps for a special chord. Strings held by the same
  // finger become one step: a barre for the index, or a small squeeze for the
  // other fingers. Open strings are listed at the end.
  function specialFingerSteps(chord) {
    const groups = [];
    const open = [];
    chord.frets.forEach((fret, i) => {
      if (fret === 0) { open.push({ name: STRING_NAMES[i], index: i }); return; }
      const finger = chord.fingers[i] || 1;
      let g = groups.find((x) => x.finger === finger);
      if (!g) { g = { finger: finger, fret: fret, strings: [] }; groups.push(g); }
      g.strings.push({ name: STRING_NAMES[i], index: i });
    });
    groups.sort((a, b) => a.finger - b.finger);
    const steps = groups.map((g) => {
      const fingerName = FINGER_NAMES[g.finger] || "finger";
      const capital = fingerName.charAt(0).toUpperCase() + fingerName.slice(1);
      if (g.strings.length > 1) {
        const names = g.strings.map((s) => s.name);
        const list = names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
        const contiguous = g.strings.every((s, k) => k === 0 || s.index === g.strings[k - 1].index + 1);
        if (g.finger === 1 && !contiguous) {
          return { dot: 1, open: false, html: `<strong>Lay your index finger across all four strings</strong> at fret ${g.fret} for a full barre` };
        }
        const html = g.finger === 1
          ? `<strong>Lay your index finger</strong> across the ${list} strings at fret ${g.fret}`
          : `<strong>Use your ${fingerName} finger</strong> across the ${list} strings at fret ${g.fret}`;
        return { dot: g.finger, open: false, html: html };
      }
      return { dot: g.finger, open: false, html: `<strong>${capital} finger</strong> on the ${g.strings[0].name} string, fret ${g.fret}` };
    });
    if (open.length) {
      const names = open.map((s) => s.name);
      steps.push({ dot: "○", open: true, html: `<strong>${names.join(", ")}</strong> ${open.length > 1 ? "strings ring" : "string rings"} open` });
    }
    return steps;
  }

  function specialFamilyTitle(family) {
    return family.label === family.badge ? family.label : `${family.label} · ${family.badge}`;
  }

  // Pulling a book off the shelf: the book hooks at its base, tips forward
  // toward the reader (perspective), lifts and settles in the pulled pose.
  // Uses the same amounts as the CSS pulled pose so the hand-off is seamless.
  function pullBookOut(book) {
    const cs = getComputedStyle(book);
    const y = parseFloat(cs.getPropertyValue("--pull-y")) || -20;
    const rx = parseFloat(cs.getPropertyValue("--pull-rx")) || -17;
    const rz = parseFloat(cs.getPropertyValue("--pull-rz")) || -2.4;
    const sc = parseFloat(cs.getPropertyValue("--pull-sc")) || 1.04;
    const pose = (ky, kx, kz, ks) => `perspective(720px) translateY(${(y * ky).toFixed(2)}px) rotateX(${(rx * kx).toFixed(2)}deg) rotateZ(${(rz * kz).toFixed(2)}deg) scale(${ks.toFixed(3)})`;
    return book.animate([
      { transform: pose(0, 0, 0, 1) },
      { offset: 0.38, transform: pose(1.7, 1.7, 2, 1.09) },
      { offset: 0.68, transform: pose(0.72, 0.6, 0.4, sc - 0.012) },
      { transform: pose(1, 1, 1, sc) }
    ], { duration: 620, easing: "cubic-bezier(0.22, 0.8, 0.3, 1)" });
  }

  let specialPullAnim = null;

  function specialSpotlightMarkup(chord) {
    const family = SPECIAL_FAMILIES.find((f) => f.id === chord.family) || SPECIAL_FAMILIES[0];
    const steps = specialFingerSteps(chord).map((s) => `<li><span class="dot${s.open ? " open" : ""}">${s.dot}</span><span>${s.html}</span></li>`).join("");
    const notes = chordNotes(chord).map((n) => `<span>${n}</span>`).join("");
    return `
      <div class="spot-head">
        <span class="spot-kicker">Special chord</span>
        <span class="special-family-chip special-family-badge is-${family.id}">${escapeHtml(specialFamilyTitle(family))}</span>
      </div>
      <div class="special-spot-name-row">
        <div class="spot-name">${escapeHtml(chord.id)}</div>
        <div class="spot-sub">${escapeHtml(chord.rootName)} ${escapeHtml(chord.familyLong)}</div>
      </div>
      <div class="spot-diagram pulse">${chordSVG(chord, { labels: true })}</div>
      <div class="spot-notes" aria-label="Notes in this chord">${notes}</div>
      <ul class="finger-list">${steps}</ul>
      <p class="spot-tip"><strong>Try this:</strong> ${escapeHtml(chord.tip)}</p>
      <div class="spot-actions">
        <button class="btn btn-primary" type="button" data-special-hear="${escapeHtml(chord.id)}">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8h2.6L10 5.2v9.6L6.6 12H4z" fill="currentColor"/><path d="M12.6 7.6a3.4 3.4 0 0 1 0 4.8M14.6 5.6a6.2 6.2 0 0 1 0 8.8" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>
          Hear it
        </button>
      </div>`;
  }

  function renderSpecialSpotlight(animate) {
    const el = $("#specialSpotlight");
    const chord = specialById[selectedSpecial] || SPECIAL_CHORDS[0];
    if (!el || !chord) return;
    el.innerHTML = specialSpotlightMarkup(chord);
    if (!animate) {
      const diagram = $(".spot-diagram", el);
      if (diagram) diagram.classList.remove("pulse");
    }
  }

  // One chord in the current display: a card in the grid, or a book on the
  // shelf whose name runs down the spine. The ribbon marks the open chord.
  function specialChordMarkup(chord, family, index) {
    const on = chord.id === selectedSpecial;
    const id = escapeHtml(chord.id);
    const badge = escapeHtml(family.badge);
    if (specialView === "cards") {
      return `
        <button type="button" class="special-card${on ? " is-selected" : ""}" data-special-chord="${id}" aria-pressed="${on}" aria-label="${id}, ${badge}. ${escapeHtml(family.blurb)}">
          ${chordSVG(chord, { labels: true })}
          <span class="special-card-name">${id}</span>
          <span class="special-card-type">${badge}</span>
        </button>`;
    }
    return `
      <button type="button" class="book${on ? " is-selected" : ""}" data-special-chord="${id}" aria-pressed="${on}" aria-label="${id}, ${badge}. Open this book for the fingering and sound." style="--i:${index}">
        <span class="book-ribbon" aria-hidden="true"></span>
        <span class="book-name">${id}</span>
      </button>`;
  }

  function specialEmptyMarkup(hasAny, family, pickedCount) {
    const label = family ? ` ${escapeHtml(family.badge)}` : "";
    const art = `
      <svg class="special-empty-art" viewBox="0 0 190 84" aria-hidden="true">
        <rect x="10" y="62" width="170" height="10" rx="3" fill="#c99163"/>
        <rect x="10" y="71" width="170" height="10" rx="4" fill="#8b5834"/>
        <rect x="26" y="20" width="17" height="42" rx="3" fill="none" stroke="#d6c1ab" stroke-width="2" stroke-dasharray="4 4"/>
        <rect x="51" y="28" width="17" height="34" rx="3" fill="none" stroke="#d6c1ab" stroke-width="2" stroke-dasharray="4 4"/>
        <rect x="76" y="14" width="17" height="48" rx="3" fill="none" stroke="#d6c1ab" stroke-width="2" stroke-dasharray="4 4"/>
        <rect x="101" y="26" width="17" height="36" rx="3" fill="none" stroke="#d6c1ab" stroke-width="2" stroke-dasharray="4 4"/>
        <rect x="126" y="20" width="17" height="42" rx="3" fill="none" stroke="#d6c1ab" stroke-width="2" stroke-dasharray="4 4"/>
        <circle cx="158" cy="34" r="3" fill="#e0d0bf"/><circle cx="42" cy="46" r="2.4" fill="#e0d0bf"/>
      </svg>`;
    const heading = hasAny ? `No${label} chords on your shelf` : "Your shelf is empty";
    const copy = hasAny
      ? `You have ${plural(pickedCount, "chord")} on your shelf, just none from this family. Pick a few here or jump back to everything you kept.`
      : `There are no chords on your shelf right now. Open Customise to pick the ones you want, or bring all ${SPECIAL_CHORDS.length} back.`;
    const second = hasAny
      ? `<button class="btn btn-ghost" type="button" data-special-show-all>Show my shelf</button>`
      : `<button class="btn btn-ghost" type="button" data-special-reset-pick>Show all ${SPECIAL_CHORDS.length}</button>`;
    return `
      <div class="special-empty">
        ${art}
        <h3>${heading}</h3>
        <p>${copy}</p>
        <div class="special-empty-actions">
          <button class="btn btn-primary" type="button" data-special-open-picker>Customise shelf</button>
          ${second}
        </div>
      </div>`;
  }

  function renderSpecialGrid() {
    const holder = $("#specialSections");
    const title = $("#specialShelfTitle");
    if (!holder) return;
    renderSpecialCustomise();
    const pickedIds = specialPickedIds();
    const picked = new Set(pickedIds);
    const custom = Array.isArray(store.specialPick);
    const families = specialFamily === "all" ? SPECIAL_FAMILIES : SPECIAL_FAMILIES.filter((f) => f.id === specialFamily);
    const totals = {};
    SPECIAL_FAMILIES.forEach((f) => { totals[f.id] = 0; });
    pickedIds.forEach((id) => { totals[specialById[id].family] += 1; });
    if (title) {
      if (specialFamily === "all") title.textContent = custom ? `My shelf · ${plural(pickedIds.length, "chord")}` : `All ${SPECIAL_CHORDS.length} chords`;
      else title.textContent = custom ? `${families[0].badge} · ${totals[families[0].id]} on my shelf` : `${families[0].badge} chords`;
    }
    const allCount = $("#specialFilters [data-special-family='all'] .filter-count");
    if (allCount) allCount.textContent = String(pickedIds.length);
    const shelfView = specialView !== "cards";
    $$("#specialViewSwitch [data-special-view]").forEach((btn) => {
      const on = btn.dataset.specialView === specialView;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    holder.classList.toggle("is-shelf-view", shelfView);
    const sections = families.map((family) => {
      const chords = SPECIAL_CHORDS.filter((c) => c.family === family.id && picked.has(c.id));
      if (!chords.length) return "";
      const items = chords.map((chord, i) => specialChordMarkup(chord, family, i)).join("");
      const heading = family.label === family.badge
        ? `<span class="special-family-chip is-${family.id}">${escapeHtml(family.label)}</span>`
        : `<span class="special-family-chip is-${family.id}">${escapeHtml(family.label)}</span>${escapeHtml(family.badge)}`;
      const familyTotal = SPECIAL_CHORDS.filter((c) => c.family === family.id).length;
      const countLabel = custom ? `${chords.length} of ${familyTotal} chords` : `${chords.length} chords`;
      const body = shelfView
        ? `<div class="book-shelf is-${family.id}">
            <div class="shelf-books" role="group" aria-label="${escapeHtml(family.badge)} chords on the shelf">${items}</div>
            <div class="shelf-plank" aria-hidden="true"></div>
          </div>`
        : `<div class="special-grid">${items}</div>`;
      return `
        <section class="special-section" aria-labelledby="specialFam-${family.id}">
          <div class="special-section-head">
            <h3 class="special-section-title" id="specialFam-${family.id}">${heading}</h3>
            <p class="special-section-sub">${escapeHtml(family.blurb)} <span class="special-count">${countLabel}</span></p>
          </div>
          ${body}
        </section>`;
    }).join("");
    if (sections) {
      holder.innerHTML = sections;
      return;
    }
    // Nothing to show for this filter: either the shelf is empty or this family
    // has no chords on it yet.
    const shown = families.reduce((sum, f) => sum + totals[f.id], 0);
    if (shown === 0) {
      holder.innerHTML = specialEmptyMarkup(pickedIds.length > 0, specialFamily === "all" ? null : families[0], pickedIds.length);
    }
  }

  // Switch the Special tab between the bookshelf and the chord cards.
  function setSpecialView(mode) {
    const next = mode === "cards" ? "cards" : "shelf";
    if (specialView === next) return;
    specialView = next;
    store.specialView = next;
    saveStore();
    renderSpecialGrid();
  }

  /* ---- Customise shelf: pick which special chords stay on the page ----
     Edits happen on a draft copy; Save shelf writes it to the store. */
  let specialPickDraft = null;
  let lastSpecialFocus = null;

  function specialPickSummary() {
    const n = specialPickDraft ? specialPickDraft.size : 0;
    if (n === 0) return "No chords picked yet";
    if (n === SPECIAL_CHORDS.length) return `All ${n} chords on your shelf`;
    return `${plural(n, "chord")} on your shelf`;
  }

  function specialPickerFamilyMarkup(family) {
    const chords = SPECIAL_CHORDS.filter((c) => c.family === family.id);
    const chips = chords.map((chord) => {
      const on = specialPickDraft.has(chord.id);
      return `<button class="picker-chip is-${family.id}${on ? " is-on" : ""}" type="button" data-pick-chord="${escapeHtml(chord.id)}" aria-pressed="${on}">${escapeHtml(chord.id)}</button>`;
    }).join("");
    const allOn = chords.every((c) => specialPickDraft.has(c.id));
    return `
      <section class="picker-family" data-picker-family="${family.id}" aria-label="${escapeHtml(family.badge)} chords">
        <div class="picker-family-head">
          <span class="picker-family-name"><span class="special-family-chip is-${family.id}">${escapeHtml(family.label)}</span>${escapeHtml(family.badge)}</span>
          <button class="picker-family-all" type="button" data-pick-family="${family.id}" aria-label="${allOn ? `Remove all ${escapeHtml(family.badge)} chords` : `Pick all ${escapeHtml(family.badge)} chords`}">${allOn ? "Clear" : "Pick all"}</button>
        </div>
        <div class="picker-grid">${chips}</div>
      </section>`;
  }

  function specialPickerMarkup() {
    const n = specialPickDraft.size;
    const total = SPECIAL_CHORDS.length;
    return `
      <div class="result-card special-picker" role="dialog" aria-modal="true" aria-labelledby="specialPickerTitle">
        <button class="result-close" type="button" data-pick-close aria-label="Close chord picker">×</button>
        <div class="special-picker-head">
          <p class="result-kicker">Special room · Your shelf</p>
          <h2 class="result-title" id="specialPickerTitle">Pick your chords</h2>
          <p class="special-picker-lede">Choose which chords sit on your bookshelf and Special page. Tap a chord to add or remove it. <strong id="specialPickCount">${n} of ${total} picked</strong></p>
          <div class="special-picker-tools">
            <button class="picker-tool" type="button" data-pick-all${n === total ? " disabled" : ""}>Pick all ${total}</button>
            <button class="picker-tool" type="button" data-pick-none${n === 0 ? " disabled" : ""}>Clear all</button>
          </div>
        </div>
        <div class="special-picker-list" id="specialPickerList">
          ${SPECIAL_FAMILIES.map(specialPickerFamilyMarkup).join("")}
        </div>
        <div class="special-picker-foot">
          <p class="special-picker-summary" id="specialPickSummary" aria-live="polite">${specialPickSummary()}</p>
          <div class="special-picker-actions">
            <button class="btn btn-ghost" type="button" data-pick-cancel>Cancel</button>
            <button class="btn btn-primary" type="button" data-pick-save>${n === total ? "Save shelf" : `Save shelf (${n})`}</button>
          </div>
        </div>
      </div>`;
  }

  // Refresh every control in the open picker after the draft changes.
  function syncSpecialPicker() {
    const dialog = $("#specialDialog");
    if (!dialog || dialog.hidden || !specialPickDraft) return;
    $$("[data-pick-chord]", dialog).forEach((chip) => {
      const on = specialPickDraft.has(chip.dataset.pickChord);
      chip.classList.toggle("is-on", on);
      chip.setAttribute("aria-pressed", String(on));
    });
    SPECIAL_FAMILIES.forEach((family) => {
      const chords = SPECIAL_CHORDS.filter((c) => c.family === family.id);
      const allOn = chords.every((c) => specialPickDraft.has(c.id));
      const btn = $('[data-pick-family="' + family.id + '"]', dialog);
      if (!btn) return;
      btn.textContent = allOn ? "Clear" : "Pick all";
      btn.setAttribute("aria-label", allOn ? `Remove all ${family.badge} chords` : `Pick all ${family.badge} chords`);
    });
    const n = specialPickDraft.size;
    const total = SPECIAL_CHORDS.length;
    const count = $("#specialPickCount", dialog);
    if (count) count.textContent = `${n} of ${total} picked`;
    const summary = $("#specialPickSummary", dialog);
    if (summary) summary.textContent = specialPickSummary();
    const all = $("[data-pick-all]", dialog);
    if (all) all.disabled = n === total;
    const none = $("[data-pick-none]", dialog);
    if (none) none.disabled = n === 0;
    const save = $("[data-pick-save]", dialog);
    if (save) save.textContent = n === total ? "Save shelf" : `Save shelf (${n})`;
  }

  function focusQuietly(el) {
    if (!el || typeof el.focus !== "function") return;
    try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
  }

  function openSpecialPicker() {
    const dialog = $("#specialDialog");
    if (!dialog || !dialog.hidden) return;
    specialPickDraft = new Set(specialPickedIds());
    lastSpecialFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    dialog.innerHTML = specialPickerMarkup();
    dialog.hidden = false;
    const first = $(".picker-chip.is-on", dialog) || $(".picker-chip", dialog) || $("[data-pick-close]", dialog);
    focusQuietly(first);
  }

  function closeSpecialPicker() {
    const dialog = $("#specialDialog");
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    dialog.innerHTML = "";
    specialPickDraft = null;
    const back = lastSpecialFocus && document.contains(lastSpecialFocus) ? lastSpecialFocus : $("#specialCustomiseBtn");
    lastSpecialFocus = null;
    focusQuietly(back);
  }

  // Save the draft as the shelf: fewer than every chord becomes a custom set,
  // all of them clears the custom set so the full shelf is back.
  function applySpecialPick() {
    const dialog = $("#specialDialog");
    if (!specialPickDraft || !dialog || dialog.hidden) return;
    const n = specialPickDraft.size;
    store.specialPick = n === SPECIAL_CHORDS.length ? null : SPECIAL_CHORDS.filter((c) => specialPickDraft.has(c.id)).map((c) => c.id);
    saveStore();
    const saved = specialPickedIds();
    if (saved.length && !saved.includes(selectedSpecial)) {
      selectedSpecial = saved[0];
      renderSpecialSpotlight(false);
    }
    closeSpecialPicker();
    renderSpecialGrid();
    focusQuietly($("#specialCustomiseBtn"));
    toast(store.specialPick
      ? `${plural(n, "chord")} on your shelf. The Special page now shows only those.`
      : n === 0
        ? "Shelf cleared. Customise picks the chords you want."
        : `All ${SPECIAL_CHORDS.length} chords are back on your shelf.`);
  }

  // Empty-state shortcut: put every special chord back on the shelf.
  function resetSpecialPick() {
    if (!Array.isArray(store.specialPick)) return;
    store.specialPick = null;
    saveStore();
    if (specialFamily !== "all") setSpecialFamily("all");
    else renderSpecialGrid();
    toast(`All ${SPECIAL_CHORDS.length} chords are back on your shelf.`);
  }

  function setSpecialFamily(id) {
    const next = id === "all" || SPECIAL_FAMILIES.some((f) => f.id === id) ? id : "all";
    specialFamily = next;
    $$("#specialFilters .filter").forEach((btn) => {
      const on = btn.dataset.specialFamily === next;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    renderSpecialGrid();
  }

  function selectSpecialChord(id, opts) {
    const options = opts || {};
    const chord = specialById[id];
    if (!chord) return;
    selectedSpecial = id;
    let pulledBook = null;
    $$("#specialSections [data-special-chord]").forEach((card) => {
      const on = card.dataset.specialChord === id;
      card.classList.toggle("is-selected", on);
      card.setAttribute("aria-pressed", String(on));
      if (on && card.classList.contains("book")) pulledBook = card;
    });
    // Restart the pull from rest on every tap, so the book visibly comes out
    // of the shelf even when it was already the open one.
    if (specialPullAnim) { specialPullAnim.cancel(); specialPullAnim = null; }
    if (pulledBook && typeof pulledBook.animate === "function" && !reduceMotion) specialPullAnim = pullBookOut(pulledBook);
    renderSpecialSpotlight(true);
    if (options.play) {
      audio.unlock();
      audio.strum(chord);
    }
    if (options.reveal) {
      const spot = $("#specialSpotlight");
      const r = spot.getBoundingClientRect();
      if (r.top < 70 || r.bottom < 120) spot.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
  }

  /* ------------------------------------------------------------------ UKULELE view */
  // A playable 25-fret ukulele lying on its side: the four strings run left
  // to right, top to bottom. On a computer the mouse strums by crossing
  // strings up or down and clicking a fret fingers it. On Mobile a finger
  // swipes across the strings and the fretboard grid fingers a string. Each
  // string can be retuned (well-known tunings or a semitone at a time); the
  // note names, chord names, drawing and sound all follow the tuning.

  const UKE_SY = [195, 225, 255, 285];              // string lines in the drawing (viewBox units)
  const UKE_NUT_X = 164;                            // where the strings leave the nut
  const UKE_BRIDGE_X = 882;                         // the saddle
  const UKE_SCALE = UKE_BRIDGE_X - UKE_NUT_X;       // sounding length of the strings
  const UKE_LAST_FRET = 25;
  // Like a real fretboard, fret n sits at 1 - 2^(-n/12) of the scale length.
  // Index 0 is the nut, then the wire of frets 1 to 25.
  const UKE_FRET_X = [UKE_NUT_X];
  for (let ukeF = 1; ukeF <= UKE_LAST_FRET; ukeF++) {
    UKE_FRET_X.push(UKE_NUT_X + UKE_SCALE * (1 - Math.pow(2, -ukeF / 12)));
  }
  const UKE_INLAY_SINGLE = [3, 5, 7, 9, 15, 17, 19, 21];
  const UKE_INLAY_DOUBLE = [12, 24];
  const UKE_VIEW_DESKTOP = "0 84 1000 390";
  const UKE_VIEW_MOBILE = "592 60 400 360"; // zoomed to the body, starting right where the strings meet the wood

  const UKE_TUNING_PRESETS = [
    { id: "standard", name: "Standard", notes: "G C E A", hint: "High G, the classic ukulele sound", midi: [67, 60, 64, 69] },
    { id: "lowg", name: "Low G", notes: "g C E A", hint: "The top string an octave lower, for a warmer bass", midi: [55, 60, 64, 69] },
    { id: "d", name: "D tuning", notes: "A D F# B", hint: "Brighter, the traditional British tuning", midi: [69, 62, 66, 71] },
    { id: "baritone", name: "Baritone", notes: "D G B E", hint: "Deep and guitar-like", midi: [50, 55, 59, 64] },
    { id: "slack", name: "Slack key", notes: "G C E G", hint: "Open C: the bottom string tuned down to G", midi: [67, 60, 64, 67] }
  ];

  let ukeMode = store.ukeMode === "mobile" ? "mobile" : "desktop";
  let ukeTuning = store.ukeTuning.slice();
  let ukeTuneOpen = false;
  let ukeFrets = [0, 0, 0, 0];
  let ukeChordIndex = null;
  let ukeSwipe = null;
  let ukeLastY = null;
  const ukePulseTimers = [0, 0, 0, 0];

  function ukeMidiName(midi) {
    const m = Math.max(0, Math.round(Number(midi) || 0));
    return `${NOTE_SCALE[m % 12]}${Math.floor(m / 12) - 1}`;
  }

  // One letter per string, as currently tuned (G, C, E, A when standard).
  function ukeLetters() {
    return ukeTuning.map((midi) => NOTE_SCALE[((midi % 12) + 12) % 12]);
  }

  function ukeTuningFreqs() {
    return ukeTuning.map((midi) => 440 * Math.pow(2, (midi - 69) / 12));
  }

  function ukePreset() {
    return UKE_TUNING_PRESETS.find((p) => p.midi.every((m, i) => m === ukeTuning[i])) || null;
  }

  // Low G and other octave changes keep the standard note names, so chords
  // are read straight off the shape, exactly as with high G.
  function ukeStandardPitch() {
    return ukeTuning.every((midi, i) => (((midi - UKE_DEFAULT_TUNING[i]) % 12) + 12) % 12 === 0);
  }

  function ukeStringNote(stringIndex, fret) {
    return NOTE_SCALE[(((ukeTuning[stringIndex] || 0) + fret) % 12 + 12) % 12];
  }

  // Every named shape the app knows (the 22 library chords first, then all
  // the special chords) that the 25-fret board can make. byFrets reads tunings
  // with the standard note names; byPitch finds the chord a fingering really
  // sounds in any other tuning, so a C shape in D tuning is named D.
  function ukeShapeIndex() {
    if (ukeChordIndex) return ukeChordIndex;
    const byFrets = new Map();
    const byPitch = new Map();
    const standardOpen = UKE_DEFAULT_TUNING.map((m) => m % 12);
    const add = (chord, detail) => {
      if (!chord || !Array.isArray(chord.frets) || chord.frets.length !== 4) return;
      if (chord.frets.some((f) => !Number.isInteger(f) || f < 0 || f > UKE_LAST_FRET)) return;
      const key = chord.frets.join("-");
      if (!byFrets.has(key)) byFrets.set(key, { name: chord.id, detail: detail });
      const pcs = chord.frets.map((f, i) => (standardOpen[i] + f) % 12);
      const pitchKey = Array.from(new Set(pcs)).sort((a, b) => a - b).join(",");
      if (!byPitch.has(pitchKey)) byPitch.set(pitchKey, { name: chord.id, detail: detail });
    };
    CHORDS.forEach((chord) => add(chord, `${chord.id} ${qualityLabel[chord.quality] || ""}`.trim()));
    SPECIAL_CHORDS.forEach((chord) => add(chord, `${chord.rootName} ${chord.familyLong}`));
    ukeChordIndex = { byFrets: byFrets, byPitch: byPitch };
    return ukeChordIndex;
  }

  function ukeCurrentShape() {
    const isOpen = ukeFrets.every((f) => f === 0);
    let match = null;
    if (!isOpen) {
      const index = ukeShapeIndex();
      if (ukeStandardPitch()) {
        match = index.byFrets.get(ukeFrets.join("-")) || null;
      } else {
        const pcs = ukeFrets.map((f, i) => (ukeTuning[i] + f) % 12);
        const pitchKey = Array.from(new Set(pcs)).sort((a, b) => a - b).join(",");
        match = index.byPitch.get(pitchKey) || null;
      }
    }
    return { isOpen: isOpen, match: match };
  }

  function updateUkeReadout() {
    const shape = ukeCurrentShape();
    const isOpen = shape.isOpen;
    const match = shape.match;
    const letters = ukeLetters();
    const kicker = $("#ukeNowKicker");
    const name = $("#ukeChordName");
    const sub = $("#ukeChordSub");
    const readout = $("#ukeReadout");
    if (kicker) kicker.textContent = isOpen ? "Nothing pressed yet" : match ? "Chord recognised" : "Custom fingering";
    if (name) name.textContent = isOpen ? "Open strings" : match ? match.name : "Your own shape";
    if (sub) sub.textContent = isOpen ? `${letters[0]}, ${letters[1]}, ${letters[2]} and ${letters[3]} ringing free` : match ? match.detail : "No chord name for these fingers, but it still plays";
    if (readout) {
      readout.classList.toggle("is-open", isOpen);
      readout.classList.toggle("is-chord", !isOpen && !!match);
    }
    const notes = $("#ukeNotes");
    if (notes) {
      notes.innerHTML = ukeFrets.map((fret, i) => {
        const note = ukeStringNote(i, fret);
        return `<span class="uke-note" title="${letters[i]} string: ${note}" aria-label="${letters[i]} string: ${note}"><em>${letters[i]}</em>${note}</span>`;
      }).join("");
    }
    const dots = $("#ukeDots");
    if (dots) {
      dots.innerHTML = ukeFrets.map((fret, i) => {
        if (!fret) return "";
        const x = (UKE_FRET_X[fret - 1] + UKE_FRET_X[fret]) / 2;
        const width = UKE_FRET_X[fret] - UKE_FRET_X[fret - 1];
        // Finger dots shrink as the frets get closer together near the body.
        const r = Math.max(5.2, Math.min(13.5, width * 0.4));
        const y = UKE_SY[i];
        return `<g class="uke-dot"><circle cx="${x.toFixed(1)}" cy="${y}" r="${r.toFixed(1)}"/><circle class="uke-dot-shine" cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.32).toFixed(1)}" r="${(r * 0.25).toFixed(1)}"/></g>`;
      }).join("");
    }
    syncUkeFretboard();
  }

  // Frets and inlay dots on the drawing, spaced like a real fretboard.
  function renderUkeNeck() {
    const frets = $("#ukeFrets");
    if (frets) {
      let html = "";
      for (let f = 1; f <= UKE_LAST_FRET; f++) {
        const x = UKE_FRET_X[f].toFixed(1);
        html += `<line x1="${x}" y1="186" x2="${x}" y2="294" stroke-width="${f > 15 ? 1.9 : 2.4}"/>`;
      }
      frets.innerHTML = html;
    }
    const inlays = $("#ukeInlays");
    if (inlays) {
      const marker = (f, cy) => {
        const x = ((UKE_FRET_X[f - 1] + UKE_FRET_X[f]) / 2).toFixed(1);
        return `<circle cx="${x}" cy="${cy}" r="3.4"/>`;
      };
      let html = "";
      UKE_INLAY_SINGLE.forEach((f) => { html += marker(f, 240); });
      UKE_INLAY_DOUBLE.forEach((f) => { html += marker(f, 210) + marker(f, 270); });
      inlays.innerHTML = html;
    }
  }

  // The touch fretboard shown under the zoomed body on Mobile: open plus 25 frets.
  function renderUkeFretboard() {
    const grid = $("#ukeFretGrid");
    if (!grid) return;
    const marks = UKE_INLAY_SINGLE.concat(UKE_INLAY_DOUBLE);
    let html = `<div class="uke-fret-corner" aria-hidden="true"></div><div class="uke-fret-colhead is-open" aria-hidden="true">Open</div>`;
    for (let f = 1; f <= UKE_LAST_FRET; f++) html += `<div class="uke-fret-colhead${marks.includes(f) ? " is-mark" : ""}" aria-hidden="true">${f}</div>`;
    const letters = ukeLetters();
    for (let s = 0; s < 4; s++) {
      const letter = letters[s];
      html += `<span class="uke-fret-string" data-uke-row="${s}" aria-hidden="true">${letter}</span>`;
      html += `<button class="uke-cell is-open" type="button" data-uke-s="${s}" data-uke-f="0" aria-pressed="true" aria-label="${letter} string open: play the chord"><span class="sr-only">Open</span></button>`;
      for (let f = 1; f <= UKE_LAST_FRET; f++) {
        html += `<button class="uke-cell" type="button" data-uke-s="${s}" data-uke-f="${f}" aria-pressed="false" aria-label="${letter} string, fret ${f}: play the chord"><span class="sr-only">Fret ${f}</span></button>`;
      }
    }
    grid.innerHTML = html;
  }

  function syncUkeFretboard() {
    $$("#ukeFretGrid .uke-cell").forEach((cell) => {
      const on = ukeFrets[Number(cell.dataset.ukeS)] === Number(cell.dataset.ukeF);
      cell.classList.toggle("is-on", on);
      cell.setAttribute("aria-pressed", String(on));
    });
  }

  /* ---- Ukulele tuning panel ---- */

  function renderUkeTunePanel() {
    const presets = $("#ukeTunePresets");
    if (presets && !presets.childElementCount) {
      presets.innerHTML = UKE_TUNING_PRESETS.map((p) => `<button class="uke-preset" type="button" data-uke-preset="${p.id}" aria-pressed="false" title="${p.hint}"><b>${p.name}</b><small>${p.notes}</small></button>`).join("");
    }
    const rows = $("#ukeTuneStrings");
    if (rows && !rows.childElementCount) {
      const ord = ["1st string", "2nd string", "3rd string", "4th string"];
      rows.innerHTML = ord.map((name, s) => `
        <div class="uke-tune-string" data-uke-tune-row="${s}">
          <span class="uke-tune-string-name"><em>${name}</em><b data-uke-tune-letter="${s}">${ukeLetters()[s]}</b></span>
          <span class="uke-stepper">
            <button class="uke-step-btn" type="button" data-uke-tune-down="${s}" aria-label="Tune the ${name} down one semitone">&minus;</button>
            <span class="uke-step-note" data-uke-tune-note="${s}">${ukeMidiName(ukeTuning[s])}</span>
            <button class="uke-step-btn" type="button" data-uke-tune-up="${s}" aria-label="Tune the ${name} up one semitone">+</button>
          </span>
        </div>`).join("");
    }
  }

  // Paint every place the tuning shows: the Tune button, the panel and the
  // string names on the drawing and the touch fretboard.
  function updateUkeTuningUI() {
    const preset = ukePreset();
    const letters = ukeLetters();
    const summary = $("#ukeTuneSummary");
    if (summary) summary.textContent = preset ? `${preset.name} · ${preset.notes}` : `Custom · ${letters.join(" ")}`;
    $$("#ukeTunePresets [data-uke-preset]").forEach((btn) => {
      const on = !!preset && preset.id === btn.dataset.ukePreset;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    const reset = $("#ukeTuneReset");
    if (reset) reset.hidden = !!preset && preset.id === "standard";
    const ord = ["1st", "2nd", "3rd", "4th"];
    $$("#ukeTuneStrings .uke-tune-string").forEach((row) => {
      const s = Number(row.dataset.ukeTuneRow);
      const midi = ukeTuning[s];
      const letter = letters[s];
      const label = $(`[data-uke-tune-letter="${s}"]`, row);
      const note = $(`[data-uke-tune-note="${s}"]`, row);
      const down = $(`[data-uke-tune-down="${s}"]`, row);
      const up = $(`[data-uke-tune-up="${s}"]`, row);
      if (label) label.textContent = letter;
      if (note) note.textContent = ukeMidiName(midi);
      if (down) {
        down.disabled = midi <= UKE_MIDI_MIN;
        down.setAttribute("aria-label", `Tune the ${ord[s]} string (${letter}) down one semitone to ${ukeMidiName(Math.max(UKE_MIDI_MIN, midi - 1))}`);
      }
      if (up) {
        up.disabled = midi >= UKE_MIDI_MAX;
        up.setAttribute("aria-label", `Tune the ${ord[s]} string (${letter}) up one semitone to ${ukeMidiName(Math.min(UKE_MIDI_MAX, midi + 1))}`);
      }
    });
    $$("[data-uke-tag]").forEach((tag) => { tag.textContent = letters[Number(tag.dataset.ukeTag)] || ""; });
    const svg = $("#ukeSvg");
    if (svg) svg.setAttribute("aria-label", `A ukulele lying on its side, tuned ${letters.join(" ")}, with four strings running from the tuning pegs across the 25-fret board to the bridge.`);
    $$("#ukeFretGrid .uke-fret-string").forEach((el) => { el.textContent = letters[Number(el.dataset.ukeRow)] || ""; });
    $$("#ukeFretGrid .uke-cell").forEach((cell) => {
      const s = Number(cell.dataset.ukeS);
      const f = Number(cell.dataset.ukeF);
      cell.setAttribute("aria-label", f ? `${letters[s]} string, fret ${f}: play the chord` : `${letters[s]} string open: play the chord`);
    });
  }

  function setUkeTuneOpen(open) {
    ukeTuneOpen = !!open;
    const panel = $("#ukeTunePanel");
    const toggle = $("#ukeTuneToggle");
    if (panel) panel.hidden = !ukeTuneOpen;
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(ukeTuneOpen));
      toggle.classList.toggle("is-open", ukeTuneOpen);
    }
  }

  // Change the tuning, remember it, repaint the readout and (optionally) play
  // the new tuning: "strum" for a preset, "string" to hear one changed string.
  function ukeSetTuning(next, opts) {
    const options = opts || {};
    const cleaned = UKE_DEFAULT_TUNING.map((fallback, i) => {
      const value = Math.round(Number(next && next[i]));
      return Math.max(UKE_MIDI_MIN, Math.min(UKE_MIDI_MAX, Number.isFinite(value) ? value : fallback));
    });
    ukeTuning = cleaned;
    store.ukeTuning = cleaned.slice();
    saveStore();
    updateUkeTuningUI();
    updateUkeReadout();
    const status = $("#ukeTuneStatus");
    if (status && options.status) status.textContent = options.status;
    if (options.sound === "strum") {
      audio.unlock();
      const now = audio.now ? audio.now() : 0;
      audio.ukeStrum([0, 0, 0, 0], now + 0.012, { openFreqs: ukeTuningFreqs() });
      for (let k = 0; k < 4; k++) ukePulseString(k, k * 26);
      setTimeout(updateUkeWake, 160);
    } else if (options.sound === "string") {
      const s = Math.max(0, Math.min(3, Number(options.string) || 0));
      audio.unlock();
      const now = audio.now ? audio.now() : 0;
      audio.ukePluck(s, 0, now + 0.012, { openFreqs: ukeTuningFreqs(), gain: 0.66 });
      ukePulseString(s, 0);
      setTimeout(updateUkeWake, 160);
    }
  }

  // Wobble a string when it is plucked. delay lets a strum ripple across the four strings.
  function ukePulseString(stringIndex, delay) {
    const g = $(`.uke-string[data-uke-string="${stringIndex}"]`);
    if (!g) return;
    g.classList.remove("is-plucked");
    g.style.animationDelay = `${delay || 0}ms`;
    void g.getBoundingClientRect();
    g.classList.add("is-plucked");
    clearTimeout(ukePulseTimers[stringIndex]);
    ukePulseTimers[stringIndex] = setTimeout(() => {
      g.classList.remove("is-plucked");
      g.style.animationDelay = "";
    }, 560 + (delay || 0));
  }

  // One string sounds on its own (a mouse crossing it, or a finger tap).
  function ukePluckString(stringIndex, opts) {
    const options = opts || {};
    const now = audio.now ? audio.now() : 0;
    const when = options.when === undefined ? now + 0.01 : options.when;
    const delay = Math.max(0, Math.min(120, Math.round((when - now) * 1000)));
    ukePulseString(stringIndex, delay);
    audio.ukePluck(stringIndex, ukeFrets[stringIndex], when, { openFreqs: ukeTuningFreqs() });
  }

  // All four strings strum together in the current fingering.
  function ukePlayChord(up) {
    audio.unlock();
    const now = audio.now ? audio.now() : 0;
    audio.ukeStrum(ukeFrets.slice(), now + 0.012, { up: !!up, openFreqs: ukeTuningFreqs() });
    for (let k = 0; k < 4; k++) {
      const i = up ? 3 - k : k;
      ukePulseString(i, k * 28);
    }
  }

  function ukeSetFret(stringIndex, fret, opts) {
    const options = opts || {};
    const s = Math.max(0, Math.min(3, Number(stringIndex) || 0));
    const f = Math.max(0, Math.min(UKE_LAST_FRET, Number(fret) || 0));
    ukeFrets[s] = f;
    updateUkeReadout();
    if (options.play !== false) {
      audio.unlock();
      ukePlayChord(false);
    }
  }

  // Map a pointer event into the drawing's own coordinates (works for both viewBoxes).
  function ukePoint(event) {
    const svg = $("#ukeSvg");
    if (!svg) return { x: 0, y: 0 };
    const r = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    if (!r.width || !r.height) return { x: 0, y: 0 };
    return {
      x: vb.x + ((event.clientX - r.left) / r.width) * vb.width,
      y: vb.y + ((event.clientY - r.top) / r.height) * vb.height
    };
  }

  function ukeStringAtY(y) {
    let best = -1;
    let bestDist = 14.5;
    for (let i = 0; i < UKE_SY.length; i++) {
      const d = Math.abs(y - UKE_SY[i]);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  }

  // On the neck: which string and fret (0 = the open string at the nut) sits under a point?
  function ukeFretAt(x, y) {
    if (y < 178 || y > 302) return null;
    const s = ukeStringAtY(y);
    if (s < 0) return null;
    if (x >= 138 && x < UKE_FRET_X[0]) return { string: s, fret: 0 };
    for (let f = 1; f <= UKE_LAST_FRET; f++) {
      if (x >= UKE_FRET_X[f - 1] && x < UKE_FRET_X[f]) return { string: s, fret: f };
    }
    return null;
  }

  // Strings a move crosses, in the order they are crossed (top to bottom going down, bottom to top going up).
  function ukeCrossings(fromY, toY) {
    const list = [];
    if (fromY === null || toY === fromY) return list;
    const down = toY > fromY;
    for (let i = 0; i < UKE_SY.length; i++) {
      const sy = UKE_SY[i];
      if (down ? (fromY < sy && toY >= sy) : (fromY > sy && toY <= sy)) list.push(i);
    }
    return down ? list : list.reverse();
  }

  function updateUkePick(x, y, show) {
    const pick = $("#ukePick");
    if (!pick) return;
    pick.setAttribute("opacity", show ? "1" : "0");
    if (show) {
      pick.setAttribute("cx", x.toFixed(1));
      pick.setAttribute("cy", y.toFixed(1));
    }
  }

  // A small fret badge floats above the neck under the mouse so the narrow
  // frets near the body are easy to pick.
  function updateUkeFretTip(hit) {
    const tip = $("#ukeFretTip");
    if (!tip) return;
    if (!hit) { tip.setAttribute("opacity", "0"); return; }
    const text = hit.fret > 0 ? `Fret ${hit.fret}` : "Open string";
    const label = $("#ukeFretTipText");
    const bg = $("#ukeFretTipBg");
    const w = Math.max(66, text.length * 8.8 + 24);
    const centre = hit.fret > 0 ? (UKE_FRET_X[hit.fret - 1] + UKE_FRET_X[hit.fret]) / 2 : 150;
    const x = Math.max(w / 2 + 8, Math.min(992 - w / 2, centre));
    if (bg) {
      bg.setAttribute("x", (-w / 2).toFixed(1));
      bg.setAttribute("width", w.toFixed(1));
    }
    if (label) label.textContent = text;
    tip.setAttribute("transform", `translate(${x.toFixed(1)} 174)`);
    tip.setAttribute("opacity", "1");
  }

  // Browsers block sound until the first click or tap. When the room opens
  // without one (a direct #ukulele link, or a mouse-only visit), offer a nudge.
  function updateUkeWake() {
    const wake = $("#ukeWake");
    if (!wake) return;
    wake.hidden = audio.hasClock() && (audio.now() > 0 || audio.muted);
  }

  function applyUkeMode(persist) {
    const desktop = ukeMode !== "mobile";
    const svg = $("#ukeSvg");
    if (svg) svg.setAttribute("viewBox", desktop ? UKE_VIEW_DESKTOP : UKE_VIEW_MOBILE);
    const stage = $("#ukeStage");
    if (stage) stage.classList.toggle("is-mobile", !desktop);
    $$("#ukeModeSwitch [data-uke-mode]").forEach((btn) => {
      const on = btn.dataset.ukeMode === ukeMode;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    const hint = $("#ukeHint");
    if (hint) {
      hint.textContent = desktop
        ? "Move your mouse up and down across the strings to strum. Click a fret on the neck to play a chord."
        : "Swipe the strings to strum, or press the fretboard below to play a chord.";
    }
    const mobileOnly = $("#ukeMobileOnly");
    if (mobileOnly) mobileOnly.hidden = desktop;
    const strumLabel = $("#ukeStrumLabel");
    if (strumLabel) strumLabel.hidden = desktop;
    // Stop any swipe in progress and hide the mouse pick when the mode changes.
    const instrument = $("#ukeInstrument");
    if (instrument) {
      if (ukeSwipe) {
        try { if (instrument.hasPointerCapture && instrument.hasPointerCapture(ukeSwipe.id)) instrument.releasePointerCapture(ukeSwipe.id); } catch (err) { /* ignore */ }
      }
      instrument.classList.remove("is-swiping", "is-over-fret");
    }
    ukeSwipe = null;
    ukeLastY = null;
    updateUkePick(0, 0, false);
    updateUkeFretTip(null);
    if (persist) {
      store.ukeMode = ukeMode;
      saveStore();
    }
  }

  function setUkeMode(mode) {
    const next = mode === "mobile" ? "mobile" : "desktop";
    if (next === ukeMode) return;
    ukeMode = next;
    applyUkeMode(true);
  }

  function initUkulele() {
    renderUkeNeck();
    renderUkeFretboard();
    renderUkeTunePanel();
    applyUkeMode(false);
    updateUkeTuningUI();
    setUkeTuneOpen(false);
    updateUkeReadout();
    updateUkeWake();
  }

  // Called whenever the Ukulele tab is opened (the click is also our chance to wake sound).
  function onUkuleleShown() {
    applyUkeMode(false);
    updateUkeReadout();
    if (!audio.muted) audio.unlock();
    setTimeout(updateUkeWake, 260);
  }

  function onUkePointerDown(event) {
    audio.unlock();
    const instrument = $("#ukeInstrument");
    if (!instrument) return;
    const p = ukePoint(event);
    if (ukeMode === "desktop") {
      const hit = ukeFretAt(p.x, p.y);
      updateUkeFretTip(hit);
      if (hit) {
        event.preventDefault();
        ukeSetFret(hit.string, hit.fret, { play: true });
      }
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (ukeSwipe) return;
    ukeSwipe = { id: event.pointerId, lastY: p.y, crossings: 0 };
    try { instrument.setPointerCapture(event.pointerId); } catch (err) { /* older browsers */ }
    instrument.classList.add("is-swiping");
    event.preventDefault();
  }

  function onUkePointerMove(event) {
    const instrument = $("#ukeInstrument");
    if (!instrument) return;
    const p = ukePoint(event);
    if (ukeMode === "mobile") {
      if (!ukeSwipe || event.pointerId !== ukeSwipe.id) return;
      const prev = ukeSwipe.lastY;
      ukeSwipe.lastY = p.y;
      const crossed = ukeCrossings(prev, p.y);
      if (crossed.length) {
        ukeSwipe.crossings += crossed.length;
        const base = audio.now ? audio.now() : 0;
        crossed.forEach((i, k) => ukePluckString(i, { when: base + 0.012 + k * 0.016 }));
      }
      event.preventDefault();
      return;
    }
    // Computer: the mouse is a pick. Glide up or down across a string to pluck it.
    const svg = $("#ukeSvg");
    const r = svg.getBoundingClientRect();
    const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
    updateUkePick(p.x, p.y, inside);
    if (!inside) { ukeLastY = null; instrument.classList.remove("is-over-fret"); updateUkeFretTip(null); return; }
    const overFret = ukeFretAt(p.x, p.y);
    instrument.classList.toggle("is-over-fret", !!overFret);
    if (event.pointerType && event.pointerType !== "mouse") { ukeLastY = p.y; return; }
    updateUkeFretTip(overFret);
    if (ukeLastY === null) { ukeLastY = p.y; return; }
    const crossed = ukeCrossings(ukeLastY, p.y);
    ukeLastY = p.y;
    if (crossed.length) {
      audio.unlock();
      const base = audio.now ? audio.now() : 0;
      crossed.forEach((i, k) => ukePluckString(i, { when: base + 0.012 + k * 0.014 }));
      setTimeout(updateUkeWake, 150);
    }
  }

  function onUkePointerLeave() {
    if (ukeMode !== "desktop" || ukeSwipe) return;
    const instrument = $("#ukeInstrument");
    updateUkePick(0, 0, false);
    updateUkeFretTip(null);
    ukeLastY = null;
    if (instrument) instrument.classList.remove("is-over-fret");
  }

  function onUkePointerUp(event) {
    if (!ukeSwipe) return;
    if (event.pointerId !== undefined && event.pointerId !== ukeSwipe.id) return;
    const swipe = ukeSwipe;
    ukeSwipe = null;
    const instrument = $("#ukeInstrument");
    if (instrument) {
      instrument.classList.remove("is-swiping");
      try { if (instrument.hasPointerCapture && instrument.hasPointerCapture(swipe.id)) instrument.releasePointerCapture(swipe.id); } catch (err) { /* ignore */ }
    }
    // A tap on a string (no swipe) plucks just that string.
    if (event.type === "pointerup" && swipe.crossings === 0 && ukeMode === "mobile") {
      const i = ukeStringAtY(swipe.lastY);
      if (i >= 0) { audio.unlock(); ukePluckString(i, { when: (audio.now ? audio.now() : 0) + 0.012 }); }
    }
  }

  /* ------------------------------------------------------------------ navigation */

  const VIEWS = ["main", "learn", "practice", "songs", "strum", "tune", "special", "ukulele"];
  let currentView = "main";

  function go(view) {
    if (!VIEWS.includes(view)) return;
    if (currentView === "practice" && view !== "practice" && practice.running) stopPractice(true);
    if (currentView === "strum" && view !== "strum" && strumRoom.running) stopStrum(true);
    currentView = view;

    $$(".view").forEach((section) => section.classList.toggle("is-active", section.id === `view-${view}`));
    document.body.classList.toggle("is-main", view === "main");
    $$(".tab").forEach((tab) => {
      const on = tab.dataset.go === view;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
    });

    if (view === "practice") {
      refreshPracticeUI();
      maybeOpenDailyQuests();
    }
    if (view === "songs") closeSong();
    if (view === "strum" && !strumRoom.running) renderStrumRoom();
    if (view === "ukulele") onUkuleleShown();

    try {
      history.replaceState(null, "", `#${view}`);
    } catch (err) { /* some browsers block on file://, harmless */ }
    if (!reduceMotion) window.scrollTo({ top: 0, behavior: "smooth" });
    else window.scrollTo(0, 0);
  }


  /* ------------------------------------------------------------------ PRACTICE view */

  const practice = {
    running: false,
    mode: "free",          // "free" or "level"
    chords: [],
    bpm: 72,
    bars: 2,
    beatCounter: 0,
    totalBeats: 0,
    nextTime: 0,
    startTime: 0,
    endTime: 0,
    events: [],
    timerId: null,
    micTimerId: null,
    rafId: null,
    startedAt: 0,
    lastEvent: null,
    lastNoteTime: 0,
    labelTick: 0,
    level: null,
    memory: false,
    pattern: "down",       // strum feel for the current run: down, beats or island
    micRun: null,          // listening state while a mic-checked level is playing
    countStart: 0,         // when the "4" of the count-in sounds
    countBeat: 0.8,        // seconds per count
    countStarts: [],       // clock times of the 4, 3, 2, 1 beats
    countScheduled: 0,     // how many count ticks have gone to the audio clock
    countShown: 0,         // number currently on screen (0 when counting is over)
    countDone: false
  };
  const BEATS_PER_BAR = 4;

  let viewUnit = 0;            // which belt unit the left panel is showing
  let selectedLevelKey = null; // level currently loaded on the stage
  let memoryMode = false;      // hide the diagrams to play for a third star
  let micBusy = false;         // waiting for the browser's microphone permission

  // Once the audio clock exists everything is timed against it, even at 0,
  // so beats and progress never mix two different clocks.
  function clock() {
    return audio.hasClock() ? audio.now() : performance.now() / 1000;
  }

  function formatSeconds(total) {
    if (total < 60) return `${total}s`;
    const m = Math.floor(total / 60);
    const s = total % 60;
    return s ? `${m}m ${s}s` : `${m}m`;
  }

  function plural(n, word) {
    return `${n} ${word}${n === 1 ? "" : "s"}`;
  }

  /* ---- belts, units and levels ---- */

  function beltInk(hex) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16) / 255;
    const g = parseInt(value.slice(2, 4), 16) / 255;
    const b = parseInt(value.slice(4, 6), 16) / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 0.58 ? "#2d1d28" : "#fffaf2";
  }

  function levelBest(key) { return store.stars[key] || 0; }

  /* ---- belt runs: Belt path, Very Hard and Master Hard ---- */

  function currentTier() {
    return store.tier === 1 ? 1 : store.tier === 2 ? 2 : 0;
  }

  function tierInfo(tier) {
    return TIERS[tier === undefined ? currentTier() : tier];
  }

  function keyTier(key) {
    return key.startsWith("vh:") ? 1 : key.startsWith("mh:") ? 2 : 0;
  }

  // How each harder run bends a level:
  // - chords: the level keeps its own chords, then borrows more from the
  //   belt's full chord set (Very Hard uses at least 4, Master Hard at least 6)
  // - bars: at least 2 bars per chord, so every chord rings longer (belt tests
  //   keep their one-bar changes)
  // - rounds: one extra pass through the loop where the beat budget allows;
  //   belt tests always get one extra round
  // - tempo: a fifth faster in Very Hard, about two fifths faster in Master Hard
  const HARD_RUNS = {
    1: { speed: 1.2, minChords: 4, minBars: 2, extraRounds: 1, beatBudget: 128 },
    2: { speed: 1.42, minChords: 6, minBars: 2, extraRounds: 1, beatBudget: 140 }
  };

  function buildTierLevels(tier) {
    const rule = HARD_RUNS[tier];
    const prefix = TIERS[tier].keyPrefix;
    const list = [];
    BELTS.forEach((belt, unitIndex) => {
      const vocab = belt.plan[LEVELS_PER_BELT - 1].chords;
      for (let i = 0; i < LEVELS_PER_BELT; i++) {
        const base = LEVELS[unitIndex * LEVELS_PER_BELT + i];
        const chords = base.chords.slice();
        const want = Math.min(vocab.length, Math.max(rule.minChords, chords.length));
        vocab.forEach((id) => { if (chords.length < want && !chords.includes(id)) chords.push(id); });
        const bars = base.isTest ? base.bars : Math.max(base.bars, rule.minBars);
        let rounds = base.rounds;
        if (base.isTest) {
          rounds = base.rounds + 1;
        } else {
          for (let k = 0; k < rule.extraRounds; k++) {
            if (chords.length * bars * (rounds + 1) * 4 > rule.beatBudget) break;
            rounds += 1;
          }
        }
        const bpm = Math.max(60, Math.min(184, Math.round((base.bpm * rule.speed) / 2) * 2));
        const pattern = tier === 2 && !base.isTest && base.pattern === "down" ? "beats" : base.pattern;
        const beats = rounds * chords.length * bars * 4;
        list.push(Object.assign({}, base, {
          key: `${prefix}${base.key}`,
          tier: tier,
          chords: chords,
          bpm: bpm,
          bars: bars,
          rounds: rounds,
          pattern: pattern,
          beats: beats,
          seconds: Math.round((beats * 60) / bpm)
        }));
      }
    });
    return list;
  }

  const TIER_LEVELS = [LEVELS, buildTierLevels(1), buildTierLevels(2)];

  function tierLevels(tier) {
    return TIER_LEVELS[tier === undefined ? currentTier() : tier];
  }

  // Finishing a Black belt at the end of a run moves the belt path on:
  // normal Black -> UKE Point 1 and Very Hard from White belt; Very Hard Black
  // -> UKE Point 15 and Master Hard from White belt; Master Hard Black -> the
  // belt path is complete. Returns a small summary for the result card, or null.
  function advanceAfterBlack(lv) {
    if (!lv || lv.unitIndex !== BELTS.length - 1) return null;
    const tier = currentTier();
    if (tier === 0) {
      store.tier = 1;
      store.ukePoints = Math.max(store.ukePoints || 0, VERY_HARD_POINT);
      store.focusBelt = null;
      return {
        kind: "veryHard", points: VERY_HARD_POINT,
        kicker: "UKE Point 1 earned", title: "Very Hard begins",
        sub: "Black belt earned. The belt path restarts at White belt, and this time every level is Very Hard."
      };
    }
    if (tier === 1) {
      store.tier = 2;
      store.ukePoints = MASTER_HARD_POINT;
      store.focusBelt = null;
      return {
        kind: "masterHard", points: MASTER_HARD_POINT,
        kicker: "UKE Point 15 reached", title: "Master Hard begins",
        sub: "Very Hard Black belt finished. The belt path restarts at White belt for the final run: Master Hard."
      };
    }
    if (!store.pathComplete) {
      store.pathComplete = true;
      return {
        kind: "complete", points: MASTER_HARD_POINT,
        kicker: "Belt path complete", title: "Master Hard Black belt finished",
        sub: "Every belt in every run is yours, from White to Black three times over. Extraordinary."
      };
    }
    return null;
  }

  /* ---- Easy mode (switched on only from the Advanced panel) ---- */

  const EASY_TEMPO = 0.75;     // Easy mode plays every level a quarter slower
  const EASY_MIN_BPM = 40;
  const EASY_CHORDS = ["Am", "C", "G", "F"]; // the four friendly chords every Easy level uses

  // Advanced access or Easy mode: every belt and level is open, and the belt
  // picked in the belt path is the one you are working on.
  function openAccess() {
    return store.advanced === true || store.easy === true;
  }

  // Stars a level needs to count towards its belt: 2 normally, 1 in Easy mode.
  function masteryNeed() {
    return store.easy ? 1 : 2;
  }

  // The chords an Easy level plays: the first two, three or four of
  // Am, C, G and F, never more than the level had before. On Black belt that
  // means Am, C, G and F from the first level to the last, belt test included.
  function easyChordsFor(lv) {
    const count = Math.max(2, Math.min(EASY_CHORDS.length, lv.chords.length));
    return EASY_CHORDS.slice(0, count);
  }

  // Easy mode turns every level into one short, slower round: one bar per
  // chord, one pass through Am, C, G and F, and the belt test trimmed to those
  // same four chords. The key and level stay the same, so stars, quests and
  // Belt EXP still land on the right level.
  function levelForRun(lv) {
    if (!lv || !store.easy) return lv;
    const bpm = Math.max(EASY_MIN_BPM, Math.round((lv.bpm * EASY_TEMPO) / 2) * 2);
    const chords = easyChordsFor(lv);
    const bars = 1;
    const rounds = 1;
    const beats = rounds * chords.length * bars * 4;
    return Object.assign({}, lv, { chords: chords, bpm: bpm, bars: bars, rounds: rounds, beats: beats, seconds: Math.round((beats * 60) / bpm) });
  }

  function masteredCount() {
    const need = masteryNeed();
    let n = 0;
    tierLevels().forEach((lv) => { if (levelBest(lv.key) >= need) n += 1; });
    return n;
  }

  // A belt is earned when all 8 of its levels in the current run have 2 stars
  // or more. In normal play that is always a tidy run from White upwards; with
  // Advanced access a player can earn belts out of order, so every belt is
  // counted on its own.
  function beltEarned(unit) {
    return unitMastered(unit) >= LEVELS_PER_BELT;
  }

  function beltsEarned() {
    let n = 0;
    for (let u = 0; u < BELTS.length; u++) if (beltEarned(u)) n += 1;
    return n;
  }

  // The highest belt earned so far in this run (the one shown in the top bar), or -1.
  function highestEarnedUnit() {
    for (let u = BELTS.length - 1; u >= 0; u--) if (beltEarned(u)) return u;
    return -1;
  }

  // The first belt still waiting to be earned in this run (Black once all 20 are done).
  function activeUnitIndex() {
    for (let u = 0; u < BELTS.length; u++) if (!beltEarned(u)) return u;
    return BELTS.length - 1;
  }

  // The belt the learner is working on: the one they picked in the belt path
  // while Advanced access or Easy mode is on, otherwise the first belt not
  // yet earned in the current run.
  function workingUnitIndex() {
    if (openAccess() && viewUnit >= 0 && viewUnit < BELTS.length) return viewUnit;
    return activeUnitIndex();
  }

  function unitLevels(u) {
    return tierLevels().slice(u * LEVELS_PER_BELT, (u + 1) * LEVELS_PER_BELT);
  }

  function unitMastered(u) {
    const need = masteryNeed();
    return unitLevels(u).filter((lv) => levelBest(lv.key) >= need).length;
  }

  function isLevelUnlocked(lv) {
    if (openAccess()) return true;
    const active = activeUnitIndex();
    if (lv.unitIndex < active) return true;
    if (lv.unitIndex > active) return false;
    if (beltsEarned() >= BELTS.length) return true;
    if (lv.index === 0) return true;
    const list = tierLevels();
    const previous = list[lv.unitIndex * LEVELS_PER_BELT + lv.index - 1];
    return levelBest(previous.key) >= masteryNeed();
  }

  function defaultLevelForUnit(u) {
    const list = unitLevels(u);
    const need = masteryNeed();
    for (let i = 0; i < list.length; i++) {
      if (isLevelUnlocked(list[i]) && levelBest(list[i].key) < need) return list[i].key;
    }
    return list[0].key;
  }

  // Jump to the level a learner should do next (first unmastered one in the active belt).
  // With Advanced access or Easy mode the belt picked in the belt path is kept.
  function ensureSelection() {
    if (openAccess() && Number.isInteger(store.focusBelt) && store.focusBelt >= 0 && store.focusBelt < BELTS.length) {
      viewUnit = store.focusBelt;
    } else {
      viewUnit = activeUnitIndex();
    }
    selectedLevelKey = defaultLevelForUnit(viewUnit);
  }

  function activeLevel() {
    const list = tierLevels();
    if (selectedLevelKey) {
      const found = list.find((lv) => lv.key === selectedLevelKey);
      if (found) return found;
    }
    return list.find((lv) => lv.key === defaultLevelForUnit(viewUnit)) || list[0];
  }

  function starRow(count, extraClass) {
    const cls = extraClass ? ` ${extraClass}` : "";
    let html = "";
    for (let i = 1; i <= 3; i++) html += `<span class="${i <= count ? "is-lit" : ""}">★</span>`;
    return `<span class="stars${cls}" role="img" aria-label="${count} of 3 stars">${html}</span>`;
  }

  /* ---- mic check: listening for chord fundamentals ---- */

  // Where the four open strings sit (G4 C4 E4 A4), same as audio.js.
  const MIC_OPEN = [392.00, 261.63, 329.63, 440.00];
  const MIC_NOTE_PCS = [7, 0, 4, 9];        // G, C, E, A as pitch classes (C = 0)
  const MIC_BAND = { lo: 248, hi: 545 };    // every chord fundamental in the library sits in here
  const MIC_CENTS = 50;                     // how far a spectral peak may sit from the exact note
  const COUNT_BEATS = 4;                    // "4, 3, 2, 1" before the first chord (at least 2s, so the mic also gets its quiet tuning-in time)
  const MIC_SETTLE = 0.2;                   // skip the strum attack at the start of each chord
  const MIC_TAIL = 0.06;                    // and the string change at the very end
  const MIC_PASS_RATIO = 0.65;              // lenient: about two thirds of the changes
  const MIC_MIN_SIM = 0.5;                  // the sound has to resemble the chord's recipe at all
  const MIC_MIN_MARGIN = 0.02;              // and beat the runner-up by this much
  const micTemplates = {};

  function isVerified(key) { return store.verified[key] === true; }

  function micTemplate(id) {
    if (micTemplates[id]) return micTemplates[id];
    const chord = byId[id];
    const vec = new Float64Array(12);
    if (chord) {
      chord.frets.forEach((fret, i) => {
        if (fret < 0) return;
        const pc = ((MIC_NOTE_PCS[i] + fret) % 12 + 12) % 12;
        vec[pc] += 1;
      });
    }
    let norm = 0;
    for (let i = 0; i < 12; i++) norm += vec[i] * vec[i];
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < 12; i++) vec[i] /= norm;
    micTemplates[id] = vec;
    return vec;
  }

  // A tiny slice of spectrum -> the pitch-class recipe of what is ringing right now.
  function micChroma(freqDb, sampleRate, fftSize) {
    const chroma = new Float64Array(12);
    const binHz = sampleRate / fftSize;
    const lo = Math.max(1, Math.ceil(MIC_BAND.lo / binHz));
    const hi = Math.min(freqDb.length - 1, Math.floor(MIC_BAND.hi / binHz));
    for (let b = lo; b <= hi; b++) {
      const db = freqDb[b];
      if (!(db > -92)) continue;
      const mag = Math.pow(10, db / 20);
      const f = b * binHz;
      const m = 69 + 12 * Math.log2(f / 440);
      const nearest = Math.round(m);
      const cents = Math.abs(m - nearest) * 100;
      if (cents > MIC_CENTS) continue;
      const w = Math.cos((cents / MIC_CENTS) * Math.PI / 2);
      const pc = ((nearest % 12) + 12) % 12;
      chroma[pc] += mag * w * w;
    }
    let norm = 0;
    for (let i = 0; i < 12; i++) norm += chroma[i] * chroma[i];
    norm = Math.sqrt(norm);
    if (norm > 0) for (let i = 0; i < 12; i++) chroma[i] /= norm;
    return chroma;
  }

  function micCompare(chroma, candidates) {
    let best = null;
    let second = null;
    candidates.forEach((id) => {
      const tpl = micTemplate(id);
      let sim = 0;
      for (let i = 0; i < 12; i++) sim += chroma[i] * tpl[i];
      if (!best || sim > best.sim) { second = best; best = { id, sim }; }
      else if (!second || sim > second.sim) second = { id, sim };
    });
    return { best, second };
  }

  function micSlotTitle(slot) {
    const head = `Change ${slot.index + 1}: `;
    if (slot.status === "ok") return `${head}${slot.chordId}, heard clearly`;
    if (slot.status === "unsure") {
      if (slot.heard && slot.heard !== slot.chordId) return `${head}expected ${slot.chordId}, sounded like ${slot.heard}`;
      if (slot.heard === slot.chordId) return `${head}${slot.chordId}, heard but too muddled to count`;
      return `${head}expected ${slot.chordId}, not sure what that was`;
    }
    if (slot.status === "silent") return `${head}expected ${slot.chordId}, no strum heard`;
    return `${head}${slot.chordId}`;
  }

  function micFinalizeSlot(run, slot) {
    if (slot.result) return;
    let status = "silent";
    let heard = null;
    let ok = false;
    if (slot.frames >= 2 && slot.weight > 0) {
      const mean = new Float64Array(12);
      let norm = 0;
      for (let i = 0; i < 12; i++) { mean[i] = slot.acc[i] / slot.weight; norm += mean[i] * mean[i]; }
      norm = Math.sqrt(norm);
      if (norm > 0) {
        for (let i = 0; i < 12; i++) mean[i] /= norm;
        const { best, second } = micCompare(mean, run.candidates);
        heard = best ? best.id : null;
        const margin = best && second ? best.sim - second.sim : 1;
        if (best && best.id === slot.chordId && best.sim >= MIC_MIN_SIM && margin >= MIC_MIN_MARGIN) {
          status = "ok";
          ok = true;
        } else {
          status = "unsure";
        }
      }
    }
    slot.status = status;
    slot.ok = ok;
    slot.heard = heard;
    slot.result = { heard, ok, status, frames: slot.frames };
    run.finalized += 1;
    if (ok) run.verified += 1;

    const dot = $(`#micDots [data-slot="${slot.index}"]`);
    if (dot) {
      dot.classList.remove("is-current", "is-pending");
      dot.classList.add(`is-${status}`);
      dot.title = micSlotTitle(slot);
    }
    const count = $("#micCount");
    if (count) count.textContent = `${run.verified} of ${run.slots.length} heard`;
    const read = $("#micRead");
    if (read) {
      if (status === "ok") read.textContent = `Heard ${slot.chordId} ✓`;
      else if (status === "unsure" && heard && heard !== slot.chordId) read.textContent = `Sounded like ${heard} there, not ${slot.chordId}. Keep strumming ${slot.chordId}.`;
      else if (status === "unsure") read.textContent = `${slot.chordId} was close, just a little muddy. Strum it clearly and let it ring.`;
      else read.textContent = `Didn't hear a strum on ${slot.chordId}. Give each change a clear down-strum.`;
    }
  }

  function micCalibrate(run) {
    run.calibrated = true;
    const list = run.calibration.slice().sort((a, b) => a - b);
    run.noise = list.length ? list[Math.floor(list.length * 0.35)] : 0;
  }

  // Called every animation frame while a mic-checked level runs.
  function micSample(run, now) {
    const reading = audio.micRead();
    if (!reading) return;
    const rms = reading.rms;
    if (now < practice.startTime) {
      if (run.calibration.length < 150) run.calibration.push(rms);
      return;
    }
    if (!run.calibrated) micCalibrate(run);
    if (!run.started) {
      run.started = true;
      $("#stageLabel").textContent = `Playing · Level ${practice.level.index + 1} · ${BELTS[practice.level.unitIndex].name} belt`;
      $("#micTitle").textContent = "Mic check · listening";
    }
    const rel = now - practice.startTime;
    const idx = Math.floor(rel / run.slotDur);
    if (idx !== run.current) {
      if (run.current >= 0 && run.slots[run.current] && !run.slots[run.current].result) micFinalizeSlot(run, run.slots[run.current]);
      const prevDot = $("#micDots .is-current");
      if (prevDot) prevDot.classList.remove("is-current");
      run.current = idx;
      const current = run.slots[idx];
      if (current) {
        const dot = $(`#micDots [data-slot="${idx}"]`);
        if (dot) dot.classList.add("is-current");
        const read = $("#micRead");
        if (read && !current.result) read.textContent = `Listening for ${current.chordId}…`;
      }
    }
    const slot = run.slots[idx];
    if (!slot) return;
    const settle = Math.min(MIC_SETTLE, run.slotDur * 0.25);
    const tail = Math.min(MIC_TAIL, run.slotDur * 0.06);
    if (now < slot.start + settle || now > slot.end - tail) return;
    const threshold = Math.max(0.0035, run.noise * 2.4 + 0.0015);
    if (rms < threshold) return;
    const chroma = micChroma(reading.freq, reading.sampleRate, reading.fftSize);
    const w = rms;
    for (let i = 0; i < 12; i++) slot.acc[i] += chroma[i] * w;
    slot.weight += w;
    slot.frames += 1;
  }

  function micTick() {
    if (practice.running && practice.mode === "level" && practice.micRun) micSample(practice.micRun, clock());
  }

  function micVerdict(run) {
    run.slots.forEach((slot) => { if (!slot.result) micFinalizeSlot(run, slot); });
    const total = run.slots.length;
    const okCount = run.slots.filter((s) => s.ok).length;
    const need = Math.max(1, Math.ceil(total * MIC_PASS_RATIO));
    return { total, okCount, need, ok: okCount >= need, slots: run.slots };
  }

  function micRenderStart(run) {
    const panel = $("#micPanel");
    const dots = $("#micDots");
    if (!panel || !dots) return;
    dots.innerHTML = run.slots.map((s) => `<span class="is-pending" data-slot="${s.index}" title="${micSlotTitle(s)}"></span>`).join("");
    $("#micTitle").textContent = "Mic check · getting ready";
    $("#micCount").textContent = `0 of ${run.slots.length} heard`;
    $("#micRead").textContent = "Quiet for a second while I tune in to the room. Then strum each change; the demo strums are silent.";
    panel.hidden = false;
  }

  const MIC_ICON_OK = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
  const MIC_ICON_MISS = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M4 4l16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
  const MIC_TICK = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.6a2.1 2.1 0 0 1 2.1 2.1V8a2.1 2.1 0 0 1-4.2 0V4.7A2.1 2.1 0 0 1 8 2.6ZM4.3 7.6a3.7 3.7 0 0 0 7.4 0M8 11.3V14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

  function updateMiniBelt() {
    const band = $("#miniBeltBand");
    const text = $("#miniBeltText");
    if (!band || !text) return;
    const earned = beltsEarned();
    // The highest belt earned so far is the one shown in the top bar.
    const top = highestEarnedUnit();
    const belt = top >= 0 ? BELTS[top] : BELTS[0];
    band.style.background = belt.colour;
    band.style.borderColor = beltInk(belt.colour) === "#2d1d28" ? "rgba(70,37,63,.28)" : "transparent";
    text.textContent = top >= 0 ? `${belt.name} belt` : `Next: ${belt.name}`;
    const holder = $("#miniBelt");
    if (holder) {
      const tier = currentTier();
      const runName = tier > 0 ? `${tierInfo(tier).name} run. ` : "";
      const points = ` UKE Points: ${store.ukePoints || 0}.`;
      const label = runName + (top >= 0
        ? (earned >= BELTS.length ? `Your belt: ${belt.name}. All twenty belts earned.` : `Your belt: ${belt.name}. ${BELTS.length - earned} still to collect.`)
        : `Next belt: ${belt.name}.`) + points;
      holder.title = label;
      holder.setAttribute("aria-label", label);
    }
  }

  function renderBeltPath() {
    const track = $("#beltTrack");
    const next = $("#beltNext");
    if (!track || !next) return;

    const tier = currentTier();
    const info = tierInfo(tier);
    const earned = beltsEarned();
    const active = activeUnitIndex();
    const done = earned >= BELTS.length;
    const advanced = openAccess();
    // Normal play always looks at the belt being earned. With Advanced access
    // or Easy mode the header follows the belt picked in the strip, so the
    // title, the bar and the belt EXP target always describe the belt on screen.
    const focus = advanced ? Math.min(Math.max(viewUnit, 0), BELTS.length - 1) : active;
    const focusEarned = beltEarned(focus);
    const masteredHere = unitMastered(focus);
    const target = BELTS[focus];
    const topEarned = highestEarnedUnit();
    const owned = !advanced && topEarned >= 0 ? BELTS[topEarned] : null;
    const hero = owned || target;

    let kicker, title, sub;
    if (done) {
      kicker = "Belt path complete";
      title = "Master Hard Black belt. You did it.";
      sub = "Every belt in every run is yours. Keep playing for the joy of it.";
    } else if (advanced) {
      const baseKick = focusEarned ? "Your belt collection" : store.easy ? "Easy mode" : "Advanced access";
      kicker = tier > 0 ? `${baseKick} · ${info.name}` : baseKick;
      title = focusEarned ? `${target.name} belt earned` : `${target.name} belt is waiting`;
      sub = focusEarned
        ? `${LEVELS_PER_BELT} of ${LEVELS_PER_BELT} levels mastered in this belt`
        : `${masteredHere} of ${LEVELS_PER_BELT} levels towards ${target.name} belt`;
    } else if (owned) {
      kicker = tier > 0 ? `${info.name} · your belt collection` : "Your belt collection";
      title = `${owned.name} belt earned`;
      sub = `${masteredHere} of ${LEVELS_PER_BELT} levels towards ${target.name} belt`;
    } else {
      kicker = tier > 0 ? `${info.name} run` : "Your first belt";
      title = `${target.name} belt is waiting`;
      sub = `${masteredHere} of ${LEVELS_PER_BELT} levels towards ${target.name} belt`;
    }

    // UKE Points: 0 at the start, 1 after the normal Black belt, 15 after the
    // Very Hard Black belt, and the belt path is complete after Master Hard.
    const points = store.ukePoints || 0;
    const tierHint = store.pathComplete
      ? "Belt path complete. Every run, every belt."
      : tier === 0
        ? "Pass the Black belt to earn UKE Point 1 and restart on Very Hard."
        : tier === 1
          ? "Finish the Very Hard Black belt to reach UKE Point 15 and Master Hard."
          : "Finish the Master Hard Black belt to complete the belt path.";

    next.innerHTML = `
      <div class="tier-strip">
        <span class="tier-badge is-${info.id}">${info.name}</span>
        <span class="uke-chip${points >= MAX_UKE_POINTS ? " is-max" : ""}" title="UKE Points: ${points} of ${MAX_UKE_POINTS}"><span class="uke-chip-star" aria-hidden="true">★</span>UKE Points <b>${points}</b><small>/ ${MAX_UKE_POINTS}</small></span>
        <span class="tier-hint">${escapeHtml(tierHint)}</span>
      </div>
      <div class="belt-next-main">
        <span class="belt-swatch belt-swatch-lg" style="--belt:${hero.colour};--belt-ink:${beltInk(hero.colour)}" aria-hidden="true"><span class="belt-knot"></span></span>
        <div class="belt-next-copy">
          <p class="belt-next-kicker">${kicker}</p>
          <p class="belt-next-title">${title}</p>
          <p class="belt-next-sub">${sub}</p>
        </div>
      </div>
      <div class="belt-next-bar">
        <div class="track"><div class="fill" style="width:${done ? 100 : Math.round((masteredHere / LEVELS_PER_BELT) * 100)}%"></div></div>
        <span class="belt-next-count">${done ? `${BELTS.length} / ${BELTS.length}` : `${masteredHere} / ${LEVELS_PER_BELT}`}</span>
      </div>`;

    track.innerHTML = BELTS.map((b, i) => {
      const has = beltEarned(i);
      const current = advanced ? (i === focus && !done && !has) : (i === active && !done);
      const locked = !advanced && !has && !current;
      const selected = i === viewUnit;
      const maxed = beltExpOf(i) >= BELT_EXP_MAX;
      const state = has ? "Earned" : current ? "In progress" : locked ? "Locked" : "Open";
      return `
        <li class="belt-item">
          <button type="button" class="belt-btn${has ? " is-earned" : ""}${current ? " is-current" : ""}${locked ? " is-locked" : ""}${selected ? " is-selected" : ""}${maxed ? " is-maxed" : ""}" data-belt="${i}" style="--belt:${b.colour};--belt-ink:${beltInk(b.colour)}" aria-label="${b.name} belt, unit ${i + 1}: ${escapeHtml(b.title)}. ${state}.${maxed ? " Belt EXP maxed." : ""}" aria-pressed="${selected}" title="${b.name} belt: ${escapeHtml(b.title)}${maxed ? " · Max EXP ★" : ""}">
            <span class="belt-band" aria-hidden="true"><span class="belt-knot"></span>${has ? `<span class="belt-tick">✓</span>` : ""}${maxed ? `<span class="belt-crest">★</span>` : ""}</span>
            <span class="belt-name">${b.name}</span>
          </button>
        </li>`;
    }).join("");
  }

  function renderBeltPanel() {
    const panel = $("#beltPanel");
    if (!panel) return;

    const u = viewUnit;
    const belt = BELTS[u];
    const list = unitLevels(u);
    const mastered = unitMastered(u);
    const stars = list.reduce((n, lv) => n + levelBest(lv.key), 0);
    const earned = beltsEarned();
    const active = activeUnitIndex();
    const done = earned >= BELTS.length;
    const hasBelt = beltEarned(u);
    const isWorking = u === workingUnitIndex() && !done;
    const unitLocked = !openAccess() && !hasBelt && !isWorking && u > active;
    const need = masteryNeed();
    const tier = currentTier();
    const info = tierInfo(tier);

    // Belt EXP from daily quests. Maxing the bar earns the belt's golden crest
    // and a Star Polish token; while the belt is already maxed, further quest
    // EXP turns into Bonus Stars.
    const exp = beltExpOf(u);
    const expMaxed = exp >= BELT_EXP_MAX;
    const expPct = Math.round((exp / BELT_EXP_MAX) * 100);
    const expNote = isWorking
      ? (expMaxed ? ((store.polish || 0) > 0 ? "Maxed · Star Polish ready" : "Maxed · quests pay Bonus Stars") : "Daily quests fill this bar")
      : (expMaxed ? "Maxed · Belt Bonus earned" : "From daily quests");

    const selectedKey = activeLevel().key;

    const rows = list.map((lv) => {
      const best = levelBest(lv.key);
      const unlocked = isLevelUnlocked(lv);
      const selected = lv.key === selectedKey;
      const stateClassRow = !unlocked ? " is-locked" : best >= need ? " is-done" : " is-open";
      const run = levelForRun(lv);
      const pat = patternInfo(run.pattern);
      const title = lv.isTest ? "Belt test" : run.chords.join(" · ");
      const patNote = run.pattern !== "down" ? `${pat.label} · ` : "";
      const easyNote = store.easy ? "Easy · " : "";
      const meta = `${easyNote}${patNote}${run.bpm} BPM · ${run.bars} bar${run.bars === 1 ? "" : "s"} each · ${plural(run.rounds, "round")} · about ${formatSeconds(run.seconds)}`;
      const micOk = isVerified(lv.key);
      const end = best > 0
        ? `<span class="level-end-col">${starRow(best, "stars-sm")}${micOk ? `<span class="level-mic" title="Mic verified: the app heard you play this level">${MIC_TICK}Mic</span>` : ""}</span>`
        : unlocked
          ? `<span class="level-go">${selected ? "Ready" : "Play"}</span>`
          : `<span class="level-lock" aria-hidden="true"><svg viewBox="0 0 20 20"><rect x="4.5" y="9" width="11" height="8" rx="2.2" fill="currentColor"/><path d="M7 9V6.8a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span>`;
      const testTag = lv.isTest
        ? ` <em>${run.chords.length} chords</em>`
        : lv.name ? ` <em>${escapeHtml(lv.name)}</em>` : "";
      return `
        <li>
          <button type="button" class="level-row${stateClassRow}${lv.isTest ? " is-test" : ""}${selected ? " is-selected" : ""}" data-level="${lv.key}" aria-pressed="${selected}" ${unlocked ? "" : "disabled"} title="${unlocked ? `Level ${lv.index + 1}: ${escapeHtml(title)}${micOk ? " (mic verified)" : ""}` : "Finish the level before this one first"}">
            <span class="level-num">${lv.isTest ? "★" : lv.index + 1}</span>
            <span class="level-main">
              <span class="level-title">${escapeHtml(title)}${testTag}</span>
              <span class="level-meta">${meta}</span>
            </span>
            <span class="level-end">${end}</span>
          </button>
        </li>`;
    }).join("");

    panel.innerHTML = `
      <div class="unit-head">
        <div class="unit-head-row">
          <span class="belt-swatch belt-swatch-xl" style="--belt:${belt.colour};--belt-ink:${beltInk(belt.colour)}" aria-hidden="true"><span class="belt-knot"></span></span>
          <div class="unit-head-copy">
            <p class="unit-kicker">Unit ${u + 1} of ${BELTS.length} <span class="unit-dot">·</span> ${belt.name} belt${tier > 0 ? ` <span class="tier-pill is-${info.id}">${info.name}</span>` : ""}${store.easy ? ` <span class="easy-pill" title="Easy mode: any star counts, every level is short, slow and uses only Am, C, G and F">Easy</span>` : ""}</p>
            <h2 class="unit-title">${escapeHtml(belt.title)}</h2>
          </div>
        </div>
        <p class="unit-focus">${store.easy ? "Easy mode: every level uses only the four friendly chords Am, C, G and F, one bar each and one slow round." : escapeHtml(belt.focus)}</p>
        <div class="unit-progress">
          <div class="unit-progress-top">
            <span><strong>${mastered}</strong> of ${LEVELS_PER_BELT} levels mastered</span>
            <span class="unit-stars"><b>${stars}</b> of ${LEVELS_PER_BELT * 3} ★ collected</span>
          </div>
          <div class="track"><div class="fill" style="width:${Math.round((mastered / LEVELS_PER_BELT) * 100)}%"></div></div>
        </div>
        <div class="unit-exp${expMaxed ? " is-max" : ""}">
          <div class="unit-exp-top">
            <span class="unit-exp-label">${expMaxed ? `<span aria-hidden="true">★</span> ` : ""}Belt EXP <b>${expMaxed ? "MAX" : `${exp} / ${BELT_EXP_MAX}`}</b></span>
            <span class="unit-exp-note">${expNote}</span>
          </div>
          <div class="track unit-exp-track" role="img" aria-label="Belt EXP ${exp} of ${BELT_EXP_MAX}${expMaxed ? ", maxed" : ""}"><div class="fill unit-exp-fill" style="width:${expPct}%"></div></div>
        </div>
      </div>
      <ol class="level-list" aria-label="Levels in unit ${u + 1}, ${escapeHtml(belt.title)}">${rows}</ol>
      <p class="unit-foot">${unitLocked ? `Locked for now. Earn the ${BELTS[active].name} belt to open this unit.` : store.pathComplete && hasBelt ? "Belt path complete! Every belt in every run is earned. Replay any level to polish your stars." : done ? "All belts earned. Replay any level to polish your stars." : hasBelt ? "Belt earned. Replay any level to polish your stars, or pick the next belt above." : store.easy ? "Easy mode: any star counts towards this belt, even the 1 star for stopping halfway. Every level uses only Am, C, G and F, one short, slow round." : openAccess() && !isWorking ? "Open with Advanced access. Finish all 8 levels with two stars or more to earn this belt." : "In progress. Finish a level to unlock the next; two stars or more counts towards this belt."}</p>`;
  }

  /* ---- Advanced: unlock belts, Easy mode, jump to any belt, reset progress ---- */

  function updateAdvancedButton() {
    const btn = $("#advancedBtn");
    if (!btn) return;
    const easy = store.easy === true;
    const on = openAccess();
    btn.classList.toggle("is-on", on);
    btn.classList.toggle("is-easy", easy);
    btn.title = easy
      ? "Advanced. Easy mode is on: every belt is open and every level is short, slow and uses only Am, C, G and F."
      : on
        ? "Advanced. Advanced access is on: every belt and level is open."
        : "Advanced: unlock future belts, Easy mode, jump to any belt, or reset progress";
    btn.setAttribute("aria-label", easy ? "Advanced. Easy mode is on." : on ? "Advanced. Advanced access is on." : "Advanced");
  }

  let advancedConfirmReset = false;
  let lastAdvancedFocus = null;

  function openAdvancedDialog() {
    const dialog = $("#advancedDialog");
    if (!dialog || !dialog.hidden) return;
    if (practice.running) stopPractice(true);
    advancedConfirmReset = false;
    lastAdvancedFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    dialog.hidden = false;
    renderAdvancedDialog();
    focusAdvanced("#advancedUnlock");
  }

  function closeAdvancedDialog() {
    const dialog = $("#advancedDialog");
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    dialog.innerHTML = "";
    advancedConfirmReset = false;
    const back = lastAdvancedFocus && document.contains(lastAdvancedFocus) ? lastAdvancedFocus : $("#advancedBtn");
    if (back && typeof back.focus === "function") back.focus();
  }

  function focusAdvanced(selector) {
    const dialog = $("#advancedDialog");
    if (!dialog || dialog.hidden) return;
    const target = $(selector, dialog);
    if (target) target.focus();
  }

  function renderAdvancedDialog() {
    const dialog = $("#advancedDialog");
    if (!dialog || dialog.hidden) return;
    const focus = workingUnitIndex();
    const earnedCount = beltsEarned();
    const belts = BELTS.map((b, i) => {
      const has = beltEarned(i);
      const isFocus = i === focus;
      const state = isFocus ? "Current belt" : has ? "Earned" : `${unitMastered(i)} / ${LEVELS_PER_BELT} levels`;
      return `
        <button type="button" class="advanced-belt${has ? " is-earned" : ""}${isFocus ? " is-focus" : ""}" data-advanced-belt="${i}" style="--belt:${b.colour};--belt-ink:${beltInk(b.colour)}" aria-label="Set progress to ${b.name} belt${isFocus ? ", your current belt" : has ? ", already earned" : ""}" aria-pressed="${isFocus}" title="Set progress to ${b.name} belt">
          <span class="belt-band" aria-hidden="true"><span class="belt-knot"></span>${has ? `<span class="belt-tick">✓</span>` : ""}</span>
          <span class="belt-name">${b.name}</span>
          <span class="advanced-belt-state">${state}</span>
        </button>`;
    }).join("");

    const focusName = escapeHtml(BELTS[focus].name);
    const tier = currentTier();
    const runName = tier > 0 ? `${tierInfo(tier).name} run` : "normal belt path";
    const unlockNote = store.advanced
      ? `On. Every belt and level is open to practise. Quests and Belt EXP go to the <strong>${focusName}</strong> belt picked in the belt path.`
      : store.easy
        ? "Off, but Easy mode below keeps every belt and level open anyway."
        : "Off. Belts open in order: finish all 8 levels of a belt with two stars or more to earn it and open the next.";

    const easyNote = store.easy
      ? `On. Every belt is as easy as you like, and quests and Belt EXP go to the <strong>${focusName}</strong> belt picked in the belt path.`
      : "Off. Levels keep their full length and need two stars or more to count towards a belt.";

    const resetBlock = advancedConfirmReset
      ? `<div class="advanced-confirm" role="alertdialog" aria-label="Confirm reset">
           <p><strong>Reset all progress for good?</strong> Stars, earned belts, UKE Points, belt runs, Belt EXP, Bonus Stars, Star Polish, practice minutes, streak and known chords will be wiped. This cannot be undone.</p>
           <div class="advanced-confirm-actions">
             <button class="btn btn-primary advanced-danger-btn" type="button" data-advanced-reset-confirm>Yes, reset everything</button>
             <button class="btn btn-ghost" type="button" data-advanced-reset-cancel>Keep my progress</button>
           </div>
         </div>`
      : `<button class="btn btn-ghost advanced-reset-btn" type="button" data-advanced-reset>Reset progress</button>`;

    dialog.innerHTML = `
      <div class="result-card advanced-card" role="dialog" aria-modal="true" aria-labelledby="advancedTitle">
        <button class="result-close" type="button" data-advanced-close aria-label="Close Advanced">×</button>
        <p class="result-kicker">Practice room · Advanced</p>
        <h2 class="result-title" id="advancedTitle">Advanced</h2>
        <p class="advanced-lede">Already playing? Open every belt for practice, make every belt easy, jump to the belt that matches your level, or start again from scratch.</p>

        <section class="advanced-section">
          <h3 class="advanced-h">Unlock future belts</h3>
          <label class="switch advanced-switch">
            <input type="checkbox" id="advancedUnlock"${store.advanced ? " checked" : ""}>
            <span class="switch-ui" aria-hidden="true"></span>
            <span class="switch-text">Unlock every belt and level <small>All 20 belts and 160 levels open to practise, in any order</small></span>
          </label>
          <p class="advanced-note">${unlockNote}</p>
        </section>

        <section class="advanced-section">
          <h3 class="advanced-h">Easy mode</h3>
          <label class="switch advanced-switch advanced-switch-easy">
            <input type="checkbox" id="easyMode"${store.easy ? " checked" : ""}>
            <span class="switch-ui" aria-hidden="true"></span>
            <span class="switch-text">Easy <small>Every belt becomes as easy as you like</small></span>
          </label>
          <ul class="advanced-easy-list">
            <li>Every belt and level is open, in any order.</li>
            <li>Every level uses only the four friendly chords: Am, C, G and F. On Black belt that is Am, C, G and F the whole way through, belt test included.</li>
            <li>Every level is one short round: 1 bar per chord, one pass through the chords, a quarter slower.</li>
            <li>Any star counts towards the belt, even the 1 star for stopping halfway.</li>
          </ul>
          <p class="advanced-note">${easyNote}</p>
        </section>

        <section class="advanced-section">
          <h3 class="advanced-h">Set progress to any belt</h3>
          <p class="advanced-note">Tap the belt you are at. Belts before it count as earned with 2 stars per level; belts after it lock again and their stars are cleared. <strong>${earnedCount} of ${BELTS.length}</strong> belts earned in the ${runName} right now. UKE Points: <strong>${store.ukePoints || 0} of ${MAX_UKE_POINTS}</strong>.</p>
          <div class="advanced-belts" role="group" aria-label="Set progress to a belt">${belts}</div>
        </section>

        <section class="advanced-section advanced-reset">
          <h3 class="advanced-h">Reset progress</h3>
          <p class="advanced-note">Wipes stars, belts, UKE Points, the Very Hard and Master Hard runs, Belt EXP, Bonus Stars, Star Polish, practice minutes, streak and known chords, and switches Advanced access and Easy mode off. Your settings and saved strum patterns stay.</p>
          ${resetBlock}
        </section>
      </div>`;
  }

  // Advanced access: open every belt and level without marking anything earned.
  function setAdvancedAccess(on) {
    if (practice.running) stopPractice(true);
    store.advanced = !!on;
    if (store.advanced) {
      store.focusBelt = Math.min(Math.max(viewUnit, 0), BELTS.length - 1);
    } else {
      // Easy mode keeps belts open and keeps the belt picked in the belt path.
      store.focusBelt = store.easy ? Math.min(Math.max(viewUnit, 0), BELTS.length - 1) : null;
    }
    saveStore();
    ensureSelection();
    updateStats();
    refreshPracticeUI();
    renderAdvancedDialog();
    toast(store.advanced
      ? "Advanced access on. Every belt and level is open."
      : store.easy
        ? "Advanced access off. Easy mode keeps every belt open."
        : "Advanced access off. Belts unlock in order again.");
  }

  // Easy mode (only reachable from this panel): every belt and level is open,
  // every level is one short slow round, and any star counts towards the belt.
  function setEasyMode(on) {
    if (practice.running) stopPractice(true);
    if (!on) {
      // Belts earned while Easy mode was on stay earned: their 1-star levels
      // are lifted to 2 stars so they still count under the normal rules.
      for (let u = 0; u < BELTS.length; u++) {
        if (!beltEarned(u)) continue;
        unitLevels(u).forEach((lv) => { if (levelBest(lv.key) === 1) store.stars[lv.key] = 2; });
      }
    }
    store.easy = !!on;
    const validFocus = Number.isInteger(store.focusBelt) && store.focusBelt >= 0 && store.focusBelt < BELTS.length;
    if (store.easy) {
      if (!validFocus) store.focusBelt = Math.min(Math.max(viewUnit, 0), BELTS.length - 1);
    } else if (!store.advanced) {
      store.focusBelt = null;
    }
    saveStore();
    ensureSelection();
    updateStats();
    refreshPracticeUI();
    renderAdvancedDialog();
    toast(store.easy
      ? "Easy mode on. Every belt is open, every level is short, slow and uses only Am, C, G and F, and any star counts."
      : "Easy mode off. Levels are back to their full length; belts you earned stay yours.");
  }

  // Places the learner at the start of any belt: belts before it count as
  // earned (2 stars per level), that belt keeps any partial progress (or
  // starts fresh if it was already earned), and everything after it clears.
  function setProgressToBelt(n) {
    if (!(n >= 0 && n < BELTS.length)) return;
    if (practice.running) stopPractice(true);
    const tier = currentTier();
    const stars = {};
    const verified = {};
    // The other runs keep their stars; only the current run is rewritten.
    Object.keys(store.stars).forEach((key) => { if (keyTier(key) !== tier) stars[key] = store.stars[key]; });
    Object.keys(store.verified).forEach((key) => { if (keyTier(key) !== tier) verified[key] = store.verified[key]; });
    for (let u = 0; u < BELTS.length; u++) {
      const alreadyEarned = beltEarned(u);
      unitLevels(u).forEach((lv) => {
        const had = levelBest(lv.key);
        const wasVerified = isVerified(lv.key) && had >= 2;
        if (u < n) {
          stars[lv.key] = Math.max(2, had);
          if (wasVerified) verified[lv.key] = true;
        } else if (u === n && !alreadyEarned) {
          if (had > 0) stars[lv.key] = had;
          if (wasVerified) verified[lv.key] = true;
        }
      });
    }
    store.stars = stars;
    store.verified = verified;
    store.focusBelt = n;
    memoryMode = false;
    closeResult();
    ensureSelection();
    saveStore();
    updateStats();
    refreshPracticeUI();
    renderAdvancedDialog();
    focusAdvanced(`[data-advanced-belt="${n}"]`);
    const name = BELTS[n].name;
    const runNote = tier > 0 ? ` (${tierInfo(tier).name})` : "";
    toast(n === 0 ? `Progress set to White belt${runNote}. A fresh start from the top.` : `Progress set to ${name} belt${runNote}. ${plural(n, "belt")} before it now count as earned.`);
  }

  // Wipes learning progress only: settings, the free strum loop and saved
  // custom strum patterns stay.
  function resetProgress() {
    if (practice.running) stopPractice(true);
    if (strumRoom.running) stopStrum(true);
    store.stars = {};
    store.verified = {};
    store.learned = [];
    store.seconds = 0;
    store.sessions = 0;
    store.streak = 0;
    store.lastDay = null;
    store.beltExp = {};
    store.bonusStars = 0;
    store.polish = 0;
    store.advanced = false;
    store.easy = false;
    store.focusBelt = null;
    store.tier = 0;
    store.ukePoints = 0;
    store.pathComplete = false;
    store.quests = null;
    ensureQuestDay();
    viewUnit = 0;
    selectedLevelKey = null;
    memoryMode = false;
    closeResult();
    saveStore();
    updateStats();
    renderSpotlight(false);
    renderGrid();
    applyPracticeTab();
    toast("Progress reset. White belt, clean slate, 0 UKE Points.");
  }

  /* ---- free strum controls ---- */

  function activeProg() {
    if (store.progression === "custom") {
      return { id: "custom", name: "Your own loop", chords: store.custom.slice(), bpm: store.bpm, desc: "Hand-picked by you" };
    }
    const p = PROGRESSIONS.find((x) => x.id === store.progression) || PROGRESSIONS[0];
    return { ...p, bpm: store.bpm };
  }

  function renderProgList() {
    const list = $("#progList");
    if (!list) return;
    const html = PROGRESSIONS.map((p) => {
      const active = store.progression === p.id;
      return `
        <button class="prog-option${active ? " is-active" : ""}" type="button" role="radio" aria-checked="${active}" aria-label="${p.name}: ${p.chords.join(", ")}. ${p.desc}" title="${p.desc}" data-prog="${p.id}">
          <span class="prog-option-name">${p.name}</span>
          <span class="prog-option-chords" aria-hidden="true">${p.chords.map((c) => `<i>${c}</i>`).join("")}</span>
        </button>`;
    }).join("");

    const customActive = store.progression === "custom";
    const customChips = store.custom.length ? store.custom.map((c) => `<i>${c}</i>`).join("") : `<i>?</i>`;
    const customHtml = `
      <button class="prog-option prog-add${customActive ? " is-active" : ""}" type="button" role="radio" aria-checked="${customActive}" aria-label="Make your own loop. Tap chords in the builder to pick them." title="Tap chords in the builder to build your own loop" data-prog="custom">
        <span class="prog-option-name">Your own mix</span>
        <span class="prog-option-chords" aria-hidden="true">${customActive ? customChips : `<i>+</i><i>+</i><i>+</i>`}</span>
      </button>`;

    let builder = "";
    if (customActive) {
      const chips = CHORDS.map((c) => {
        const at = store.custom.indexOf(c.id);
        const on = at !== -1;
        return `<button class="custom-chip${on ? " is-in" : ""}" type="button" data-custom-chord="${c.id}" aria-pressed="${on}" title="${on ? `Remove ${c.id} from your loop` : `Add ${c.id} to your loop`}">${c.id}${on ? `<b>${at + 1}</b>` : ""}</button>`;
      }).join("");
      builder = `
        <div class="custom-builder">
          <div class="custom-builder-head">
            <span>Your loop, in order. Tap to add or remove.</span>
            <button type="button" class="link-btn" data-custom-clear>Clear</button>
          </div>
          <div class="custom-chips">${chips}</div>
        </div>`;
    }

    list.innerHTML = html + customHtml + builder;
  }

  /* ---- stage ---- */

  function dialMarkup(chord) {
    if (!chord) return "";
    return chordSVG(chord, { labels: true });
  }

  function updateDial(chord, hideDiagram) {
    const dialChord = $("#dialChord");
    if (!chord) {
      dialChord.textContent = "–";
      $("#dialDiagram").innerHTML = "";
      $("#dialSub").textContent = "Pick a couple of chords in the list";
      return;
    }
    dialChord.textContent = chord.id;
    if (hideDiagram) {
      $("#dialDiagram").innerHTML = `<div class="dial-memory" aria-hidden="true"><span class="dial-memory-mark">?</span><span class="dial-memory-text">from memory</span></div>`;
      $("#dialSub").textContent = "Trust your fingers";
      return;
    }
    $("#dialDiagram").innerHTML = dialMarkup(chord);
    const fingers = chord.fingers.filter((f) => f > 0).length;
    const openCount = chord.frets.filter((f) => f === 0).length;
    $("#dialSub").textContent = `${plural(fingers, "finger")} down · ${plural(openCount, "string")} open`;
  }

  function patternInfo(id) {
    return STRUM_PATTERNS[id] || STRUM_PATTERNS.down;
  }

  // Shows the strum pattern strip on pattern levels. barBeat (0 to 4, may be
  // fractional) lights the arrow being played; leave it out when idle.
  function updateStrumStrip(patternId, barBeat) {
    const strip = $("#strumStrip");
    if (!strip) return;
    const info = patternInfo(patternId);
    const show = !!patternId && patternId !== "down" && store.practiceTab !== "free";
    strip.hidden = !show;
    if (!show) {
      strip.dataset.pattern = "";
      return;
    }
    strip.title = info.hint;
    strip.setAttribute("aria-label", `Strum pattern: ${info.label}. ${info.hint}`);
    const arrows = $("#strumArrows");
    if (strip.dataset.pattern !== patternId) {
      strip.dataset.pattern = patternId;
      $("#strumLabel").textContent = info.label;
      arrows.innerHTML = info.arrows
        .map((a) => `<span class="strum-arrow${a === "↑" ? " is-up" : ""}">${a}</span>`)
        .join("");
    }
    let active = 0;
    if (barBeat !== undefined) {
      for (let i = 0; i < info.beats.length; i++) {
        if (info.beats[i] <= barBeat + 0.001) active = i;
      }
    }
    const nodes = arrows.children;
    for (let i = 0; i < nodes.length; i++) nodes[i].classList.toggle("is-on", i === active);
  }

  function updateNextPreview(chord, show) {
    const nextUp = $("#nextUp");
    const nextChord = $("#nextChord");
    nextUp.classList.toggle("is-blind", !show);
    if (nextChord) nextChord.setAttribute("aria-hidden", String(!show));
    if (!chord) return;
    $("#nextName").textContent = chord.id;
    $("#nextDiagram").innerHTML = chordSVG(chord, { labels: false });
  }

  // Counts the beats down to the next chord change. The card lights up one bar
  // before the change and pulses on the final beat; the strum arrows follow the bar.
  function updateChangeCue(now) {
    const nextUp = $("#nextUp");
    const when = $("#nextWhen");
    if (!nextUp || !when) return;
    if (now < practice.startTime) {
      when.textContent = "Get ready…";
      nextUp.classList.add("is-imminent");
      nextUp.classList.remove("is-last");
      return;
    }
    const beatSec = 60 / practice.bpm;
    const beatsPerChord = practice.bars * BEATS_PER_BAR;
    const pos = Math.max(0, (now - practice.startTime) / beatSec);
    const beatInChord = pos % beatsPerChord;
    const left = beatsPerChord - beatInChord;
    const n = Math.max(1, Math.ceil(left - 0.03));
    when.textContent = n === 1 ? "Change in 1 beat" : `Change in ${n} beats`;
    nextUp.classList.toggle("is-imminent", n <= 4);
    nextUp.classList.toggle("is-last", n <= 1);
    updateStrumStrip(practice.pattern, pos % BEATS_PER_BAR);
  }

  /* ---- 4, 3, 2, 1 count-in before the first chord ---- */

  // Each count lasts one beat, kept between half a second and a second so the
  // numbers stay readable at any tempo. Four counts always outlast the mic's
  // quiet tuning-in time (4 x 0.5s = 2s > 1.15s).
  function countInBeat(bpm) {
    return Math.min(1, Math.max(0.5, 60 / bpm));
  }

  const COUNT_RING = 2 * Math.PI * 94; // length of the count-in ring (matches the SVG circle r=94)

  // Big number over the page: 4, 3, 2, 1, then the veil lifts and the level begins.
  function updateCountIn(now) {
    const box = $("#countIn");
    if (!box) return;
    if (now < practice.startTime) {
      const index = Math.max(0, Math.min(COUNT_BEATS - 1, Math.floor((now - practice.countStart) / practice.countBeat)));
      const n = COUNT_BEATS - index;
      if (practice.countShown !== n) {
        practice.countShown = n;
        const num = $("#countInNum");
        num.textContent = String(n);
        num.classList.remove("is-pop");
        void num.offsetWidth;
        num.classList.add("is-pop");
        const live = $("#countLive");
        if (live) live.textContent = `${n}`;
      }
      box.hidden = false;
      // The ring fills once per count, like a little timer that restarts on each tick.
      const frac = Math.max(0, Math.min(1, (now - practice.countStarts[index]) / practice.countBeat));
      const ring = $("#countInRing");
      if (ring) ring.style.strokeDashoffset = String(COUNT_RING * (1 - frac));
      return;
    }
    if (!practice.countDone) {
      practice.countDone = true;
      practice.countShown = 0;
      box.hidden = true;
      audio.holdWarm(false);
      const live = $("#countLive");
      if (live) live.textContent = "Go";
      if (practice.mode === "level" && practice.level) {
        $("#stageLabel").textContent = `Playing · Level ${practice.level.index + 1} · ${BELTS[practice.level.unitIndex].name} belt`;
      } else {
        $("#stageLabel").textContent = `Playing · ${activeProg().name}`;
      }
    }
  }

  // Clears the count-in when a run is stopped (or restarted) mid-count.
  function hideCountIn() {
    practice.countShown = 0;
    practice.countDone = true;
    audio.holdWarm(false);
    const box = $("#countIn");
    if (box) box.hidden = true;
    const live = $("#countLive");
    if (live) live.textContent = "";
  }

  function setDots(activeBeat) {
    $$("#beatDots span").forEach((dot, i) => {
      dot.classList.toggle("is-on", i === activeBeat);
      dot.classList.toggle("is-first", i === 0);
    });
  }

  function updateLevelProgress(pct) {
    const fill = $("#levelProgressFill");
    if (!fill) return;
    const clamped = Math.max(0, Math.min(1, pct));
    fill.style.width = `${Math.round(clamped * 1000) / 10}%`;
  }

  function updateStageChrome() {
    const bpm = store.bpm;
    $("#bpmOut").innerHTML = `${bpm} <span>BPM</span>`;
    $("#bpm").value = bpm;
    $$("#barsSeg button").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.bars) === store.bars));
    $("#mingle").checked = store.mingle;
    $("#showNext").checked = store.showNext;
    $("#memoryMode").checked = memoryMode;

    const micSupported = audio.micSupported();
    const micLive = practice.running && practice.mode === "level" && !!practice.micRun;
    $("#micCheck").checked = micLive || (!practice.running && store.micCheck && micSupported);
    $("#micCheck").disabled = !micSupported || practice.running || micBusy;
    const micWrap = $("#micWrap");
    if (micWrap) micWrap.title = micSupported ? "" : "This browser can't open a microphone for this page.";

    if (practice.running) {
      const hideNext = !store.showNext || (practice.mode === "level" && practice.memory);
      $("#nextUp").classList.toggle("is-blind", hideNext);
      return;
    }

    // Idle: no change countdown ticking, just the selected chord and (if any) pattern.
    $("#nextUp").classList.remove("is-imminent", "is-last");
    $("#nextWhen").textContent = "";

    if (store.practiceTab === "free") {
      const prog = activeProg();
      const chords = prog.chords;
      $("#stageBpm").textContent = `${bpm} BPM`;
      $("#stageLabel").textContent = "Free strum";
      $("#levelProgress").hidden = true;
      updateDial(chords.length ? byId[chords[0]] : null, false);
      updateNextPreview(chords.length > 1 ? byId[chords[1 % chords.length]] : null, store.showNext);
      updateStrumStrip("down", undefined);
      $("#sessionNote").textContent = "Space bar starts and stops too. Free strum never changes your belts.";
    } else {
      const lv = levelForRun(activeLevel());
      const belt = BELTS[lv.unitIndex];
      const unlocked = isLevelUnlocked(lv);
      const pat = patternInfo(lv.pattern);
      const runTier = currentTier();
      $("#stageBpm").textContent = `${lv.bpm} BPM`;
      $("#stageLabel").textContent = `Level ${lv.index + 1} of ${LEVELS_PER_BELT} · ${belt.name} belt${runTier > 0 ? ` · ${tierInfo(runTier).name}` : ""}`;
      $("#levelProgress").hidden = false;
      updateLevelProgress(0);
      updateDial(byId[lv.chords[0]], memoryMode);
      updateNextPreview(byId[lv.chords[1 % lv.chords.length]], store.showNext && !memoryMode);
      updateStrumStrip(lv.pattern, undefined);
      const micOn = store.micCheck && micSupported;
      $("#sessionNote").textContent = unlocked
        ? micOn
          ? `About ${formatSeconds(lv.seconds)} · mic check is on: demo strums are silent, stars need the mic to hear you`
          : store.easy
            ? `About ${formatSeconds(lv.seconds)} · Easy mode: any star counts${lv.pattern !== "down" ? ` · ${pat.hint}` : ""}`
            : lv.pattern !== "down"
              ? `About ${formatSeconds(lv.seconds)} · ${pat.hint}`
              : `About ${formatSeconds(lv.seconds)} · ${memoryMode ? "from memory: finish it for 3 stars" : "finish it for 2 stars, or try from memory for 3"}`
        : "Locked for now. Earn the belt before it to open this level.";
    }
    syncTransportUi();
  }

  function refreshPracticeUI() {
    renderQuestBoard();
    renderProgList();
    renderBeltPath();
    renderBeltPanel();
    updateStageChrome();
  }

  function applyPracticeTab() {
    const free = store.practiceTab === "free";
    $$(".practice-switch [data-ptab]").forEach((btn) => {
      const on = (btn.dataset.ptab === "free") === free;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
    $("#freePanel").hidden = !free;
    $("#beltPanel").hidden = free;
    $("#beltPath").hidden = free;
    $("#questBoard").hidden = free;
    $("#memoryWrap").hidden = free;
    $("#micWrap").hidden = free;
    refreshPracticeUI();
  }

  function setPracticeTab(tab) {
    if (tab !== "belts" && tab !== "free") return;
    if (practice.running) stopPractice(true);
    store.practiceTab = tab;
    saveStore();
    applyPracticeTab();
  }

  function syncTransportUi() {
    const stage = $("#stage");
    const btn = $("#startBtn");
    if (micBusy) {
      stage.classList.remove("is-playing", "beat-pulse");
      btn.disabled = true;
      btn.title = "";
      btn.innerHTML = `<svg class="play-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 4.2 15 10l-8.5 5.8z" fill="currentColor"/></svg><span>Opening the mic…</span>`;
      return;
    }
    if (practice.running) {
      stage.classList.add("is-playing");
      btn.disabled = false;
      btn.title = "";
      btn.innerHTML = `<svg class="play-icon" viewBox="0 0 20 20" aria-hidden="true"><rect x="5.2" y="5" width="3.6" height="10" rx="1.1" fill="currentColor"/><rect x="11.2" y="5" width="3.6" height="10" rx="1.1" fill="currentColor"/></svg><span>Stop ${practice.mode === "level" ? "the level" : "the metronome"}</span>`;
    } else {
      stage.classList.remove("is-playing", "beat-pulse");
      const locked = store.practiceTab !== "free" && !isLevelUnlocked(activeLevel());
      btn.disabled = locked;
      btn.title = locked ? "Finish the earlier levels to open this one" : "";
      btn.innerHTML = `<svg class="play-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 4.2 15 10l-8.5 5.8z" fill="currentColor"/></svg><span>${store.practiceTab === "free" ? "Start the metronome" : "Start the level"}</span>`;
    }
  }

  /* ---- transport ---- */

  function scheduleAhead() {
    if (!practice.running) return;
    // The 25ms scheduler also ticks the count-in, so 4, 3, 2, 1 stays on time
    // even if an animation frame is late.
    updateCountIn(clock());
    const horizon = clock() + 0.14;
    const beatsPerChord = BEATS_PER_BAR * practice.bars;
    const loopBeats = beatsPerChord * practice.chords.length;
    const limit = practice.mode === "level" ? practice.totalBeats : Infinity;

    // Count-in ticks: "4" accented, then "3", "2" and "1" soft.
    while (practice.countScheduled < practice.countStarts.length && practice.countStarts[practice.countScheduled] < horizon) {
      if (store.mingle) audio.tick(practice.countStarts[practice.countScheduled], practice.countScheduled === 0);
      practice.countScheduled += 1;
    }

    while (practice.beatCounter < limit && practice.nextTime < horizon) {
      const pos = practice.beatCounter % loopBeats;
      const chordIdx = Math.floor(pos / beatsPerChord);
      const beatInChord = pos % beatsPerChord;
      const beatInBar = practice.beatCounter % BEATS_PER_BAR;
      const isChordStart = beatInChord === 0;

      // On the beat before each chord change, a soft rising cue replaces the plain tick.
      const beforeChange = practice.beatCounter % beatsPerChord === beatsPerChord - 1 && practice.beatCounter + 1 < limit;
      if (store.mingle) {
        if (beforeChange) audio.cue(practice.nextTime);
        else audio.tick(practice.nextTime, beatInBar === 0);
      }

      // Demo strums. With the mic listening they stay quiet, otherwise the mic
      // would hear the app play the chord for you.
      const demoQuiet = practice.mode === "level" && !!practice.micRun;
      if (!demoQuiet) {
        const chord = byId[practice.chords[chordIdx]];
        const pat = patternInfo(practice.pattern);
        if (chord) {
          if (pat.strums) {
            const secPerBeat = 60 / practice.bpm;
            pat.strums.forEach((s) => {
              if (s.at >= beatInBar && s.at < beatInBar + 1) {
                const when = practice.nextTime + (s.at - beatInBar) * secPerBeat + 0.012;
                audio.strum(chord, when, { up: s.up, gain: s.up ? 0.21 : 0.29, spread: s.up ? 0.022 : 0.028 });
              }
            });
          } else if (isChordStart) {
            audio.strum(chord, practice.nextTime + 0.012);
          }
        }
      }
      practice.events.push({ time: practice.nextTime, chordIdx, beatInBar, isChordStart });
      practice.nextTime += 60 / practice.bpm;
      practice.beatCounter += 1;
    }
  }

  function frame() {
    if (!practice.running) return;
    const now = clock();
    updateCountIn(now);
    while (practice.events.length && practice.events[0].time <= now) {
      const ev = practice.events.shift();
      practice.lastEvent = ev;
      practice.lastNoteTime = ev.time;

      if (ev.isChordStart) {
        const chord = byId[practice.chords[ev.chordIdx]];
        const hide = practice.mode === "level" && practice.memory;
        updateDial(chord, hide);
        const nextChord = byId[practice.chords[(ev.chordIdx + 1) % practice.chords.length]];
        updateNextPreview(nextChord, store.showNext && !hide);
        const stage = $("#stage");
        stage.classList.remove("beat-pulse");
        void stage.offsetWidth;
        stage.classList.add("beat-pulse");
      }
      setDots(ev.beatInBar);
    }

    // countdown to the next chord change, plus the moving strum-pattern arrow
    updateChangeCue(now);

    // smooth progress around the dial for the current beat (the count-in drives its own ring)
    if (now >= practice.startTime) {
      const beatSec = 60 / practice.bpm;
      const pct = Math.max(0, Math.min(1, (now - practice.lastNoteTime) / beatSec));
      $("#dial").style.setProperty("--progress", `${Math.round(pct * 360)}deg`);
    }

    if (practice.mode === "level") {
      const span = Math.max(0.001, practice.endTime - practice.startTime);
      updateLevelProgress((now - practice.startTime) / span);
      if (now >= practice.endTime) {
        finishLevel();
        return;
      }
    }

    const wall = (performance.now() - practice.startedAt) / 1000;
    if (performance.now() - practice.labelTick > 240) {
      practice.labelTick = performance.now();
      if (now < practice.startTime) {
        $("#sessionNote").textContent = practice.micRun
          ? "Mic check · tuning in to the room. Demo strums stay silent."
          : practice.memory
            ? "From memory · trust your fingers."
            : `Hands ready. First chord is ${practice.chords[0]}.`;
      } else if (practice.mode === "level" && practice.level) {
        const beatSec = 60 / practice.bpm;
        const loopBeats = BEATS_PER_BAR * practice.bars * practice.chords.length;
        const elapsedBeats = Math.max(0, Math.min(practice.totalBeats, Math.floor((now - practice.startTime) / beatSec)));
        const round = Math.min(practice.level.rounds, Math.floor(elapsedBeats / loopBeats) + 1);
        $("#sessionNote").textContent = `Round ${round} of ${practice.level.rounds} · ${formatClock(wall)} elapsed`;
      } else {
        $("#sessionNote").textContent = `Session time ${formatClock(wall)} · it saves when you stop`;
      }
    }
    practice.rafId = requestAnimationFrame(frame);
  }

  function beginTransport(chords, bpm, bars, mode, level, memory, totalBeats) {
    audio.unlock();
    practice.running = true;
    practice.mode = mode;
    practice.level = level || null;
    practice.memory = !!memory;
    practice.chords = chords.slice();
    practice.bpm = bpm;
    practice.bars = bars;
    practice.beatCounter = 0;
    practice.totalBeats = totalBeats || 0;
    practice.events = [];
    practice.lastEvent = null;
    practice.lastNoteTime = clock();
    practice.startedAt = performance.now();
    practice.labelTick = 0;
    // A 4, 3, 2, 1 count-in on the beat before the first chord. With mic check on
    // it also gives the mic its quiet tuning-in moment before the first strum.
    // The first chord is rendered up front and the rest of the sound library
    // waits for the count-in to finish, so the numbers never stutter.
    const firstChord = byId[chords[0]];
    if (firstChord) audio.prepareChord(firstChord);
    audio.holdWarm(true);
    const countStart = clock() + 0.12;
    const countBeat = countInBeat(bpm);
    practice.countStart = countStart;
    practice.countBeat = countBeat;
    practice.countStarts = [];
    for (let i = 0; i < COUNT_BEATS; i++) practice.countStarts.push(countStart + i * countBeat);
    practice.countScheduled = 0;
    practice.countShown = 0;
    practice.countDone = false;
    practice.nextTime = countStart + countBeat * COUNT_BEATS;
    practice.startTime = practice.nextTime;
    practice.endTime = totalBeats ? practice.startTime + totalBeats * (60 / bpm) : Infinity;
    const sub = $("#countInSub");
    if (sub) sub.textContent = memory ? "From memory · trust your fingers" : `First chord · ${chords[0]}`;
  }

  function startPractice() {
    if (practice.running || micBusy) return;
    if (store.practiceTab === "free") startFreePractice();
    else startLevelPractice();
  }

  function startFreePractice() {
    const prog = activeProg();
    if (prog.chords.length < 2) {
      toast("Add at least two chords to your loop first");
      return;
    }
    closeResult();
    practice.pattern = "down";
    beginTransport(prog.chords, store.bpm, store.bars, "free", null, false, 0);

    $("#stageLabel").textContent = "Get ready · Free strum";
    $("#levelProgress").hidden = true;
    setDots(-1);
    updateDial(byId[practice.chords[0]], false);
    updateNextPreview(byId[practice.chords[1 % practice.chords.length]], store.showNext);
    syncTransportUi();

    scheduleAhead();
    practice.timerId = setInterval(scheduleAhead, 25);
    practice.rafId = requestAnimationFrame(frame);
  }

  // One sampling slot per chord change in the level.
  function micBuildSlots(run, startTime) {
    const beatsPerChord = practice.bars * BEATS_PER_BAR;
    const slotDur = beatsPerChord * (60 / practice.bpm);
    const count = Math.max(1, Math.round(practice.totalBeats / beatsPerChord));
    run.slotDur = slotDur;
    run.slots = [];
    for (let k = 0; k < count; k++) {
      run.slots.push({
        index: k,
        chordId: practice.chords[k % practice.chords.length],
        start: startTime + k * slotDur,
        end: startTime + (k + 1) * slotDur,
        acc: new Float64Array(12),
        weight: 0,
        frames: 0,
        status: "pending",
        ok: false,
        heard: null,
        result: null
      });
    }
  }

  async function startLevelPractice() {
    if (micBusy) return;
    closeResult();
    // In Easy mode the level runs as one short, slower round; the key stays the same.
    const lv = levelForRun(activeLevel());
    if (!lv) return;
    if (!isLevelUnlocked(lv)) {
      toast("Finish the earlier levels to open this one");
      return;
    }

    let run = null;
    if (store.micCheck) {
      if (!audio.micSupported()) {
        store.micCheck = false;
        saveStore();
        toast("This browser can't open a microphone for this page, so mic check is off. The level still works as usual.");
        updateStageChrome();
      } else {
        micBusy = true;
        syncTransportUi();
        $("#stageLabel").textContent = "Opening the microphone…";
        try {
          audio.unlock();
          const info = await audio.micStart();
          run = {
            info: info,
            candidates: Array.from(new Set(lv.chords)),
            noise: 0,
            calibrated: false,
            started: false,
            calibration: [],
            slots: [],
            slotDur: 1,
            current: -1,
            finalized: 0,
            verified: 0
          };
        } catch (err) {
          micBusy = false;
          store.micCheck = false;
          saveStore();
          const name = (err && err.name) || "";
          toast(name === "NotAllowedError" || name === "SecurityError"
            ? "Mic permission was blocked, so mic check switched off. Allow the mic in the address bar to try again."
            : name === "NotFoundError" || name === "DevicesNotFoundError"
              ? "No microphone was found, so mic check switched off."
              : "The microphone wouldn't open, so mic check switched off.");
          updateStageChrome();
          return;
        }
        micBusy = false;
        // The permission prompt can sit there a while; make sure the learner still wants this level.
        if (currentView !== "practice" || store.practiceTab === "free" || activeLevel().key !== lv.key) {
          audio.micStop();
          syncTransportUi();
          updateStageChrome();
          return;
        }
      }
    }

    startLevelTransport(lv, run);
  }

  function startLevelTransport(lv, run) {
    practice.pattern = lv.pattern || "down";
    beginTransport(lv.chords, lv.bpm, lv.bars, "level", lv, memoryMode, lv.beats);
    practice.micRun = run || null;

    $("#stageLabel").textContent = `Get ready · Level ${lv.index + 1} · ${BELTS[lv.unitIndex].name} belt${lv.tier > 0 ? ` · ${tierInfo(lv.tier).name}` : ""}`;
    $("#memoryMode").disabled = true;
    $("#levelProgress").hidden = false;
    updateLevelProgress(0);
    setDots(-1);
    updateDial(byId[practice.chords[0]], practice.memory);
    updateNextPreview(byId[practice.chords[1 % practice.chords.length]], store.showNext && !practice.memory);
    if (run) {
      micBuildSlots(run, practice.startTime);
      micRenderStart(run);
    } else {
      $("#micPanel").hidden = true;
    }
    updateStageChrome();
    syncTransportUi();

    scheduleAhead();
    practice.timerId = setInterval(scheduleAhead, 25);
    // Listening runs on its own steady timer so a dropped animation frame never loses a strum.
    if (run) practice.micTimerId = setInterval(micTick, 35);
    practice.rafId = requestAnimationFrame(frame);
  }

  // opts.completed is set by finishLevel when the routine reached its natural end.
  function stopPractice(save, opts) {
    if (!practice.running) return;
    const options = opts || {};
    const wasMode = practice.mode;
    const wasMic = !!practice.micRun;
    const lv = practice.level;
    const wallSeconds = (performance.now() - practice.startedAt) / 1000;

    practice.running = false;
    clearInterval(practice.timerId);
    clearInterval(practice.micTimerId);
    cancelAnimationFrame(practice.rafId);
    practice.timerId = null;
    practice.micTimerId = null;
    practice.rafId = null;
    hideCountIn();

    if (wasMode === "level" && lv) {
      if (wallSeconds >= 4) recordPractice(wallSeconds);
      if (!options.completed) {
        const span = Math.max(0.001, practice.endTime - practice.startTime);
        const done = Math.min(1, Math.max(0, (clock() - practice.startTime) / span));
        if (wasMic) {
          // With the mic listening, only a played-through level can be judged; no half-level star.
          if (save) toast("Stopped early. With mic check on, finish the whole level for the mic to judge it.");
        } else if (done >= 0.5) {
          // Stopping early: half a level or more earns one consolation star.
          // In Easy mode that single star is enough to count towards the belt,
          // and a Black belt earned this way moves the belt path on as usual.
          const beltWasEarned = beltEarned(lv.unitIndex);
          if (levelBest(lv.key) < 1) store.stars[lv.key] = 1;
          const beltNowEarned = beltEarned(lv.unitIndex);
          const earnedNow = !beltWasEarned && beltNowEarned;
          const advance = earnedNow ? advanceAfterBlack(lv) : null;
          saveStore();
          if (advance) ensureSelection();
          updateStats();
          if (advance) {
            const base = store.easy ? "Halfway there: 1 star, and in Easy mode it counts." : "Halfway there: 1 star for effort.";
            const next = advance.kind === "veryHard"
              ? "UKE Point 1 earned. Very Hard restarts at White belt."
              : advance.kind === "masterHard"
                ? "UKE Point 15 reached. Master Hard begins at White belt."
                : "Belt path complete!";
            toast(`${base} ${BELTS[lv.unitIndex].name} belt earned! ${next}`);
          } else if (store.easy && earnedNow) toast(`Halfway there: 1 star, and in Easy mode it counts. ${BELTS[lv.unitIndex].name} belt earned!`);
          else if (store.easy) toast("Halfway there: 1 star for effort, and in Easy mode it counts towards your belt.");
          else toast("Halfway there: 1 star for effort. Finish the whole level for 2.");
        } else if (save) {
          toast("Stopped early. Give it a full run to earn stars.");
        }
      }
    } else if (save && wallSeconds >= 4) {
      recordPractice(wallSeconds);
      toast(`Lovely session: ${formatClock(wallSeconds)} of practice saved`);
    }

    practice.events = [];
    practice.mode = "free";
    practice.level = null;
    practice.memory = false;
    practice.pattern = "down";
    if (practice.micRun) {
      audio.micStop();
      practice.micRun = null;
    }
    const micPanel = $("#micPanel");
    if (micPanel) micPanel.hidden = true;
    $("#micDots").innerHTML = "";
    $("#memoryMode").disabled = false;
    $("#dial").style.setProperty("--progress", "0deg");
    setDots(-1);
    renderBeltPath();
    renderBeltPanel();
    updateStageChrome();
  }

  function finishLevel() {
    if (!practice.running || practice.mode !== "level" || !practice.level) return;
    const lv = practice.level;
    const fromMemory = practice.memory;
    const prev = levelBest(lv.key);
    const beltWasEarned = beltEarned(lv.unitIndex);
    const run = practice.micRun || null;
    const verdict = run ? micVerdict(run) : null;

    if (verdict && !verdict.ok) {
      // The mic didn't hear enough of the changes, so this run earns no stars
      // and doesn't count as a finished level for the daily quests.
      stopPractice(true, { completed: true });
      renderBeltPath();
      renderBeltPanel();
      updateStageChrome();
      showMicMissResult(lv, verdict, prev);
      return;
    }

    // Base stars: two for finishing with diagrams, three from memory. A Star
    // Polish token (a maxed-belt Belt Bonus) lifts a two-star run to three if
    // that actually beats the best already banked for this level.
    let stars = fromMemory ? 3 : 2;
    let polished = false;
    if (stars < 3 && (store.polish || 0) > 0 && stars + 1 > prev) {
      store.polish -= 1;
      stars += 1;
      polished = true;
    }

    // The result card collects any quests finished by this run (including a
    // "practise for N minutes" quest topped up by the time just played).
    questCapture = [];
    if (verdict) store.verified[lv.key] = true;
    if (stars > prev) store.stars[lv.key] = stars;
    stopPractice(true, { completed: true });
    const questEvents = questCapture || [];
    questCapture = null;
    const levelEvents = recordFinishedLevel(stars, fromMemory);
    const allQuestEvents = questEvents.concat(levelEvents);
    // A belt is newly earned when this run completes its 8th mastered level.
    // Checking the belt itself (not just the count) keeps this right when
    // Advanced access lets belts be earned out of order.
    const newlyEarnedBelt = !beltWasEarned && beltEarned(lv.unitIndex) ? BELTS[lv.unitIndex] : null;
    // Finishing the Black belt at the end of a run moves the belt path on:
    // normal Black -> UKE Point 1 and Very Hard; Very Hard Black -> UKE Point
    // 15 and Master Hard; Master Hard Black -> the belt path is complete.
    const tierAdvance = newlyEarnedBelt ? advanceAfterBlack(lv) : null;
    saveStore();
    updateStats();

    ensureSelection();
    renderQuestBoard();
    renderBeltPath();
    renderBeltPanel();
    updateStageChrome();
    showResult(lv, stars, prev, verdict, { polished: polished, questEvents: allQuestEvents, earnedBelt: newlyEarnedBelt, tierAdvance: tierAdvance });
  }

  function closeResult() {
    const overlay = $("#levelResult");
    if (overlay && !overlay.hidden) {
      overlay.hidden = true;
      overlay.innerHTML = "";
    }
    tutorialState = null;
  }

  function micResultBlock(verdict) {
    const pct = Math.round((verdict.okCount / Math.max(1, verdict.total)) * 100);
    return `
      <div class="result-mic is-ok">
        <span class="result-mic-icon" aria-hidden="true">${MIC_ICON_OK}</span>
        <div class="result-mic-copy">
          <p class="result-mic-title">Mic verified</p>
          <p class="result-mic-sub">Heard ${verdict.okCount} of ${verdict.total} chord changes clearly (${pct}%).</p>
        </div>
      </div>`;
  }

  // "Daily quests complete" block shown on the level result card.
  function resultQuestBlock(events) {
    if (!events || !events.length) return "";
    const rows = events.map((ev) => {
      const parts = [];
      if (ev.expToBar > 0) parts.push(`+${ev.expToBar} EXP`);
      if (ev.maxedNow) {
        parts.push("belt MAXED");
        parts.push("+1 Star Polish");
        parts.push(`+${ev.maxBonus} Bonus Stars`);
      }
      if (ev.overflowBonus > 0) parts.push(`+${ev.overflowBonus} overflow Bonus Star${ev.overflowBonus === 1 ? "" : "s"}`);
      const foot = ev.maxedNow
        ? `${ev.beltName} belt EXP is now maxed.`
        : ev.expToBar > 0
          ? `${ev.beltName} belt EXP: ${ev.expAfter} / ${BELT_EXP_MAX}`
          : `${ev.beltName} belt EXP is already maxed.`;
      return `<li><span class="result-quest-check" aria-hidden="true">✓</span><span><strong>${escapeHtml(ev.title)}</strong> <em>${escapeHtml(parts.join(" · "))}</em><small>${escapeHtml(foot)}</small></span></li>`;
    }).join("");
    return `
      <div class="result-quests">
        <p class="result-quests-title">Daily quest${events.length === 1 ? "" : "s"} complete</p>
        <ul>${rows}</ul>
      </div>`;
  }

  /* ---- next-chord tutorial shown at the end of a belt test ---- */

  // Each belt's belt test lists every chord the belt uses. A chord that has not
  // appeared in any earlier belt is new in that belt. Finishing a belt test
  // shows how to play the new chord(s) of the belt that comes next; if the next
  // belt brings no new chord (it mixes old chords in a new way), the tutorial is
  // a refresher on the first chord of its belt test. The Black belt test ends
  // the run, so it has no next belt and no tutorial.
  const NEXT_CHORD_TUTORIALS = (function () {
    const seen = new Set();
    const belts = BELTS.map((belt) => {
      const vocab = belt.plan[LEVELS_PER_BELT - 1].chords.filter((id) => byId[id]);
      const fresh = vocab.filter((id) => !seen.has(id));
      vocab.forEach((id) => seen.add(id));
      return { fresh: fresh, first: vocab[0] || "C" };
    });
    return BELTS.map((belt, u) => {
      if (u >= BELTS.length - 1) return null;
      const next = belts[u + 1];
      const nextBelt = BELTS[u + 1];
      const hasNew = next.fresh.length > 0;
      return {
        beltIndex: u + 1,
        beltName: nextBelt.name,
        fresh: hasNew,
        chords: hasNew ? next.fresh : [next.first]
      };
    });
  })();

  let tutorialState = null;

  function nextChordTutorial(lv) {
    if (!lv || !lv.isTest) return null;
    return NEXT_CHORD_TUTORIALS[lv.unitIndex] || null;
  }

  function tutorialMarkup() {
    const t = tutorialState;
    if (!t) return "";
    const chord = byId[t.chords[t.index]];
    if (!chord) return "";
    const fingers = [];
    const openStrings = [];
    chord.frets.forEach((fret, i) => {
      if (fret === 0) openStrings.push(STRING_NAMES[i]);
      else fingers.push({ finger: chord.fingers[i], string: STRING_NAMES[i], fret: fret });
    });
    let steps = fingers
      .map((f) => `<li><span class="dot">${f.finger || "•"}</span><span><strong>${FINGER_NAMES[f.finger] || "Finger"}</strong> on the ${f.string} string, fret ${f.fret}</span></li>`)
      .join("");
    if (openStrings.length) {
      const s = openStrings.join(", ");
      steps += `<li><span class="dot open">○</span><span><strong>${s}</strong> ${openStrings.length > 1 ? "strings ring" : "string rings"} open</span></li>`;
    }
    const multi = t.chords.length > 1;
    const nav = multi ? `
      <div class="result-tutorial-nav">
        <button class="result-tutorial-arrow" type="button" data-tut-prev ${t.index === 0 ? "disabled" : ""} aria-label="Previous chord">Back</button>
        <span class="result-tutorial-dots" role="group" aria-label="Chords to learn for the ${escapeHtml(t.beltName)} belt">${t.chords.map((id, i) => `<button type="button" class="result-tutorial-dot${i === t.index ? " is-on" : ""}" data-tut-step="${i}" aria-pressed="${i === t.index}" aria-label="Chord ${i + 1} of ${t.chords.length}: ${escapeHtml(id)}">${escapeHtml(id)}</button>`).join("")}</span>
        <button class="result-tutorial-arrow" type="button" data-tut-next ${t.index >= t.chords.length - 1 ? "disabled" : ""} aria-label="Next chord">Next chord</button>
      </div>` : "";
    return `
      <section class="result-tutorial" aria-label="Tutorial: how to play ${escapeHtml(chord.id)}">
        <div class="result-tutorial-head">
          <p class="result-tutorial-kicker"><span class="result-tutorial-tag">${t.fresh ? "Next chord" : "Chord refresher"}</span>${t.fresh ? `New in the ${escapeHtml(t.beltName)} belt` : `Coming up in the ${escapeHtml(t.beltName)} belt`}</p>
          <h3 class="result-tutorial-title">How to play <span class="result-tutorial-chord">${escapeHtml(chord.id)}</span></h3>
          ${multi ? `<p class="result-tutorial-count">Chord ${t.index + 1} of ${t.chords.length} for the ${escapeHtml(t.beltName)} belt</p>` : ""}
        </div>
        <div class="result-tutorial-body">
          <div class="result-tutorial-diagram">${chordSVG(chord, { labels: true })}</div>
          <div class="result-tutorial-info">
            <p class="result-tutorial-label">Where your fingers go</p>
            <ul class="result-tutorial-fingers">${steps}</ul>
            <p class="result-tutorial-tip"><strong>Try this:</strong> ${escapeHtml(chord.tip)}</p>
            <button class="btn btn-ghost result-tutorial-hear" type="button" data-tut-hear="${escapeHtml(chord.id)}">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8h2.6L10 5.2v9.6L6.6 12H4z" fill="currentColor"/><path d="M12.6 7.6a3.4 3.4 0 0 1 0 4.8M14.6 5.6a6.2 6.2 0 0 1 0 8.8" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>
              Hear ${escapeHtml(chord.id)}
            </button>
          </div>
        </div>
        ${nav}
      </section>`;
  }

  function renderTutorial(focusSelector) {
    const holder = $("#resultTutorial");
    if (!holder) return;
    holder.innerHTML = tutorialMarkup();
    if (focusSelector) {
      const target = $(focusSelector, holder);
      if (target) target.focus();
    }
  }

  function showResult(lv, stars, prev, verdict, bonus) {
    const overlay = $("#levelResult");
    if (!overlay) return;
    const belt = BELTS[lv.unitIndex];
    const extra = bonus || {};
    const earnedBelt = extra.earnedBelt || null;
    const tierAdvance = extra.tierAdvance || null;
    const doneAll = store.pathComplete === true || beltsEarned() >= BELTS.length;
    const runTier = lv.tier || 0;
    const runTierName = runTier > 0 ? ` · ${tierInfo(runTier).name}` : "";
    const polished = extra.polished === true;
    const questEvents = Array.isArray(extra.questEvents) ? extra.questEvents : [];
    const heading = stars === 3
      ? (polished ? "Three stars. Polished by your Belt Bonus!" : "Three stars. Played from memory!")
      : "Two stars. Level mastered!";
    const note = prev > stars ? ` · your best of ${prev} still counts` : "";
    // The progress bar under the result points at the belt just earned, the
    // next belt waiting in order, or the belt being played in Advanced access.
    const nextUnit = activeUnitIndex();
    const nextBelt = doneAll ? null : BELTS[nextUnit];
    const showUnit = !doneAll && !earnedBelt && openAccess() ? lv.unitIndex : nextUnit;
    const nextName = BELTS[showUnit].name;
    const masteredInUnit = doneAll ? LEVELS_PER_BELT : unitMastered(showUnit);

    // A finished belt test ends with a short tutorial on the next chord(s)
    // coming up in the next belt. It starts on the first chord every time.
    tutorialState = null;
    const tutorial = nextChordTutorial(lv);
    if (tutorial) {
      tutorialState = { chords: tutorial.chords.slice(), beltName: tutorial.beltName, fresh: tutorial.fresh, index: 0 };
    }

    overlay.innerHTML = `
      <div class="result-card" role="dialog" aria-modal="true" aria-labelledby="resultTitle">
        <button class="result-close" type="button" data-result-close aria-label="Close result">×</button>
        <p class="result-kicker">Unit ${lv.unitIndex + 1} · Level ${lv.index + 1} complete${runTierName}</p>
        ${starRow(stars, "stars-lg")}
        <h2 class="result-title" id="resultTitle">${heading}</h2>
        <p class="result-sub">${escapeHtml(lv.isTest ? `${belt.name} belt test` : lv.chords.join(" · "))} at ${lv.bpm} BPM${note}</p>
        ${verdict ? micResultBlock(verdict) : ""}
        ${polished ? `
          <div class="result-bonus">
            <span class="result-bonus-icon" aria-hidden="true">✦</span>
            <div class="result-bonus-copy">
              <p class="result-bonus-title">Star Polish applied: +1 star</p>
              <p class="result-bonus-sub">Your maxed belt bonus lifted this run to three stars${(store.polish || 0) > 0 ? ` · ${store.polish} more polish ${store.polish === 1 ? "token" : "tokens"} ready` : ""}.</p>
            </div>
          </div>` : ""}
        ${resultQuestBlock(questEvents)}
        ${!polished && (store.polish || 0) > 0 ? `<p class="result-polish-note"><span aria-hidden="true">✦</span> Star Polish ready: your next finished level earns +1 star (up to three).</p>` : ""}
        ${earnedBelt ? `
          <div class="result-belt" style="--belt:${earnedBelt.colour};--belt-ink:${beltInk(earnedBelt.colour)}">
            <span class="result-belt-band" aria-hidden="true"><span class="belt-knot"></span></span>
            <div class="result-belt-copy">
              <p class="result-belt-kicker">New belt unlocked</p>
              <p class="result-belt-name">${earnedBelt.name} belt</p>
              <p class="result-belt-sub">Unit ${lv.unitIndex + 1} complete: ${escapeHtml(earnedBelt.title)}</p>
            </div>
          </div>` : ""}
        ${tierAdvance ? `
          <div class="result-tier is-${tierAdvance.kind}">
            <span class="result-tier-medal" aria-hidden="true"><b>${tierAdvance.kind === "complete" ? "★" : tierAdvance.points}</b><small>${tierAdvance.kind === "complete" ? "Done" : "UKE Points"}</small></span>
            <div class="result-tier-copy">
              <p class="result-tier-kicker">${escapeHtml(tierAdvance.kicker)}</p>
              <p class="result-tier-title">${escapeHtml(tierAdvance.title)}</p>
              <p class="result-tier-sub">${escapeHtml(tierAdvance.sub)}</p>
            </div>
          </div>` : ""}
        ${tutorialState ? `<div id="resultTutorial">${tutorialMarkup()}</div>` : ""}
        ${doneAll ? `<p class="result-note">${store.pathComplete ? "The belt path is complete: White to Black, three runs, every belt earned." : "All twenty belts are yours, from White all the way to Black. Extraordinary."}</p>` : `
          <div class="result-progress">
            <div class="result-progress-top"><span>${earnedBelt ? "Next belt" : "Towards your next belt"}: ${escapeHtml(nextName)}</span><span>${masteredInUnit} / ${LEVELS_PER_BELT}</span></div>
            <div class="track"><div class="fill" style="width:${Math.round((masteredInUnit / LEVELS_PER_BELT) * 100)}%"></div></div>
          </div>`}
        <div class="result-actions">
          ${doneAll ? "" : `<button class="btn btn-primary" type="button" data-result-next>Next level
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m0 0-4.3-4.3M15 10l-4.3 4.3" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`}
          <button class="btn btn-ghost" type="button" data-result-replay="${lv.key}">Play this level again</button>
        </div>
      </div>`;
    overlay.hidden = false;
    const primary = $("[data-result-next]", overlay) || $("[data-result-replay]", overlay);
    if (primary) primary.focus();
  }

  // The mic listened but didn't hear enough of the changes: no stars this run.
  function showMicMissResult(lv, verdict, prev) {
    const overlay = $("#levelResult");
    if (!overlay) return;
    const belt = BELTS[lv.unitIndex];
    const pct = Math.round((verdict.okCount / Math.max(1, verdict.total)) * 100);
    const runTierName = lv.tier > 0 ? ` · ${tierInfo(lv.tier).name}` : "";
    const chips = verdict.slots.map((slot) => {
      const mark = slot.status === "ok" ? "✓" : slot.status === "silent" ? "·" : "?";
      return `<li class="is-${slot.status}" title="${escapeHtml(micSlotTitle(slot))}" aria-label="${escapeHtml(micSlotTitle(slot))}">${escapeHtml(slot.chordId)} ${mark}</li>`;
    }).join("");
    const bestNote = prev > 0 ? ` · your best of ${prev} ${prev === 1 ? "star" : "stars"} still stands` : "";

    overlay.innerHTML = `
      <div class="result-card" role="dialog" aria-modal="true" aria-labelledby="resultTitle">
        <button class="result-close" type="button" data-result-close aria-label="Close result">×</button>
        <p class="result-kicker">Unit ${lv.unitIndex + 1} · Level ${lv.index + 1} · Mic check${runTierName}</p>
        ${starRow(0, "stars-lg")}
        <h2 class="result-title" id="resultTitle">The mic wasn't convinced yet</h2>
        <p class="result-sub">${escapeHtml(lv.isTest ? `${belt.name} belt test` : lv.chords.join(" · "))} at ${lv.bpm} BPM${bestNote}</p>
        <div class="result-mic is-miss">
          <span class="result-mic-icon" aria-hidden="true">${MIC_ICON_MISS}</span>
          <div class="result-mic-copy">
            <p class="result-mic-title">No stars this run</p>
            <p class="result-mic-sub">Heard ${verdict.okCount} of ${verdict.total} chord changes (${pct}%). You need ${verdict.need} of ${verdict.total} for mic verified.</p>
          </div>
        </div>
        <ul class="result-mic-slots" aria-label="What the mic heard on each chord change">${chips}</ul>
        <p class="result-note">Keep the microphone near the ukulele, strum clearly on each new chord and let it ring. If the mic is being fussy, switch mic check off and the level counts on trust as before.</p>
        <div class="result-actions">
          <button class="btn btn-primary" type="button" data-result-replay="${lv.key}">Try this level again</button>
          <button class="btn btn-ghost" type="button" data-result-trust>Switch mic check off</button>
        </div>
      </div>`;
    overlay.hidden = false;
    const primary = $("[data-result-replay]", overlay);
    if (primary) primary.focus();
  }

  function recordPractice(seconds) {
    const whole = Math.round(seconds);
    if (whole < 4) return;
    store.seconds = (store.seconds || 0) + whole;
    store.sessions = (store.sessions || 0) + 1;

    const today = localDay(new Date());
    const yesterday = localDay(new Date(Date.now() - 86400000));
    if (store.lastDay === today) {
      // already counted today
    } else if (store.lastDay === yesterday) {
      store.streak = (store.streak || 0) + 1;
      store.lastDay = today;
    } else {
      store.streak = 1;
      store.lastDay = today;
    }
    // Daily quests: minutes on a level run or a Free strum session both count.
    const questEvents = bumpQuests("seconds", whole);
    saveStore();
    updateStats();
    handleQuestEvents(questEvents);
  }

  function chooseProgression(id) {
    if (id !== "custom" && !PROGRESSIONS.some((p) => p.id === id)) return;
    if (practice.running) stopPractice(true);
    store.progression = id;
    if (id !== "custom") {
      const p = PROGRESSIONS.find((x) => x.id === id);
      store.bpm = p.bpm;
    }
    saveStore();
    refreshPracticeUI();
  }

  /* ------------------------------------------------------------------ SONGS view */

  // Every chord name written in a sheet, in order of first appearance.
  function songChordNames(song) {
    const found = [];
    song.lines.forEach((line) => {
      const re = /\[([^\]]+)\]/g;
      let m;
      while ((m = re.exec(line))) {
        const name = m[1].trim();
        if (name && !found.includes(name)) found.push(name);
      }
    });
    return found;
  }

  // Chords the app has a diagram and a sound for; these are the ones it can loop.
  function songChords(song) {
    return songChordNames(song).filter((name) => !!byId[name]);
  }

  // Chords that appear in a sheet but are outside the chord library.
  function songExtraChords(song) {
    return songChordNames(song).filter((name) => !byId[name]);
  }

  let songFilter = "all"; // "all", "mine", "classic" or "modern"
  const SONG_HINTS = {
    all: LOCAL_SONGS.length
      ? "Your private songs first, then classics and modern originals. Private songs never leave this computer."
      : "Classics you already know, plus modern originals written for this app in pop, island, indie and country styles.",
    mine: "Your private songbook from songs-local.js. It lives only on this computer and is never uploaded to the public site.",
    classic: "Public-domain favourites and traditional tunes you can sing straight away.",
    modern: "Originals written for this app: fresh lyrics and modern pop chord loops you won't find anywhere else."
  };

  function songCollection(song) {
    if (song.collection === "mine") return "mine";
    return song.collection === "modern" ? "modern" : "classic";
  }

  function songOriginLabel(song) {
    const kind = songCollection(song);
    let label = kind === "modern" ? `Original · ${song.style || "Modern pop"}` : (song.origin || "Traditional");
    if (song.capo) label += ` · Capo ${song.capo}`;
    return label;
  }

  function songCardChords(song) {
    const known = songChords(song);
    const extras = songExtraChords(song);
    if (!known.length) {
      return extras.map((c) => `<i class="is-extra" title="${escapeHtml(c)} is not in the chord library yet">${escapeHtml(c)}</i>`).join("");
    }
    return known.map((c) => `<i>${c}</i>`).join("")
      + (extras.length ? `<i class="is-extra" title="${extras.length} more chord${extras.length === 1 ? "" : "s"} in the sheet, outside the chord library">+${extras.length}</i>` : "");
  }

  function renderSongs() {
    const grid = $("#songGrid");
    const counts = { all: ALL_SONGS.length, mine: 0, classic: 0, modern: 0 };
    ALL_SONGS.forEach((song) => { counts[songCollection(song)] += 1; });
    const mineBtn = $('#songFilters [data-sfilter="mine"]');
    if (mineBtn) mineBtn.hidden = counts.mine === 0;
    if (songFilter === "mine" && counts.mine === 0) songFilter = "all";
    $$("#songFilters [data-sfilter]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.sfilter === songFilter));
    $$("#songFilters [data-scount]").forEach((el) => { el.textContent = counts[el.dataset.scount] || 0; });
    const hint = $("#songHint");
    if (hint) hint.textContent = SONG_HINTS[songFilter] || "";
    const list = ALL_SONGS.filter((song) => songFilter === "all" || songCollection(song) === songFilter);
    if (!list.length) {
      grid.innerHTML = `<div class="library-empty">No songs in this set yet. Try another filter.</div>`;
      return;
    }
    grid.innerHTML = list.map((song, i) => {
      const diff = song.difficulty === "Medium" ? " medium" : (song.difficulty === "Hard" || song.difficulty === "Expert") ? " hard" : "";
      return `
        <button class="song-card" type="button" data-song="${escapeHtml(song.id)}" style="animation-delay:${Math.min(i * 45, 360)}ms">
          <span class="song-card-top">
            <span class="song-diff${diff}">${escapeHtml(song.difficulty || "Easy")}</span>
            <span class="song-origin">${escapeHtml(songOriginLabel(song))}</span>
          </span>
          <span class="song-title">${escapeHtml(song.title)}</span>
          <span class="song-chords">${songCardChords(song)}</span>
          <span class="song-open">Open the song sheet
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m0 0-4.3-4.3M15 10l-4.3 4.3" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </span>
        </button>`;
    }).join("");
  }

  // One lyric line as words. Each [Chord] sits above the text that follows it,
  // even in the middle of a word ("be[F]long" -> F over "long"), and a chord at
  // the end of a line gets its own little spacer so it is still shown.
  function renderSongLine(line) {
    if (!line.trim()) return `<p class="sheet-line is-break" aria-hidden="true">&nbsp;</p>`;
    const html = line.trim().split(/\s+/).map((word) => {
      const pieces = [];
      let pending = "";
      let text = "";
      word.split(/(\[[^\]]+\])/).forEach((part) => {
        if (!part) return;
        if (part[0] === "[" && part[part.length - 1] === "]") {
          if (text) { pieces.push({ chord: pending, text: text }); pending = ""; text = ""; }
          if (pending) pieces.push({ chord: pending, text: "\u00a0" });
          pending = part.slice(1, -1).trim();
        } else {
          text += part;
        }
      });
      if (text) pieces.push({ chord: pending, text: text });
      else if (pending) pieces.push({ chord: pending, text: "\u00a0" });
      return `<span class="wgroup">${pieces.map((p) => `<span class="chunk"><span class="chord">${escapeHtml(p.chord)}</span><span class="word">${escapeHtml(p.text)}</span></span>`).join("")}</span>`;
    }).join("");
    return `<p class="sheet-line">${html}</p>`;
  }

  function openSong(id) {
    const song = ALL_SONGS.find((s) => s.id === id);
    if (!song) return;
    const known = songChords(song);
    const extra = songExtraChords(song);
    const allNames = songChordNames(song);
    const sheet = $("#songSheet");
    const metaBits = [song.origin || "Traditional"];
    if (song.style) metaBits.push(song.style);
    if (song.capo) metaBits.push(`Capo ${song.capo}`);
    metaBits.push(song.difficulty || "Easy");
    metaBits.push(`${allNames.length} chord${allNames.length === 1 ? "" : "s"}`);
    const chipsHint = known.length && extra.length
      ? "Dashed chords are not in the chord library yet"
      : known.length ? "Tap a chord to hear it" : "Chords outside the chord library";
    sheet.innerHTML = `
      <div class="sheet-bar">
        <button class="back-btn" type="button" data-close-song>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10H5m0 0 4.3-4.3M5 10l4.3 4.3" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
          All songs
        </button>
        <button class="btn btn-primary sheet-practice" type="button" data-practice-song="${escapeHtml(song.id)}">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 4.2 15 10l-8.5 5.8z" fill="currentColor"/></svg>
          Practise these chords
        </button>
      </div>
      <article class="card sheet-card">
        <header class="sheet-head">
          <div>
            <h2 class="sheet-title">${escapeHtml(song.title)}</h2>
            <p class="sheet-meta">${metaBits.map((bit) => escapeHtml(bit)).join(" · ")}</p>
          </div>
          <div class="sheet-chips" aria-label="Chords used in this song">
            ${known.map((c) => `<button class="sheet-chip" type="button" data-hear-chord="${c}" title="Hear ${c}"><span aria-hidden="true">${chordSVG(byId[c], { labels: false })}</span>${c}</button>`).join("")}
            ${extra.map((c) => `<span class="sheet-chip is-extra" title="${escapeHtml(c)} is not in the chord library yet">${escapeHtml(c)}</span>`).join("")}
            <span class="sheet-chip-hint">${chipsHint}</span>
          </div>
        </header>
        <div class="sheet-body">
          ${song.lines.map(renderSongLine).join("")}
        </div>
      </article>`;

    const toolbar = $("#songToolbar");
    if (toolbar) toolbar.hidden = true;
    $("#songGrid").hidden = true;
    sheet.hidden = false;
  }

  function closeSong() {
    const sheet = $("#songSheet");
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    sheet.innerHTML = "";
    const grid = $("#songGrid");
    if (grid) grid.hidden = false;
    const toolbar = $("#songToolbar");
    if (toolbar) toolbar.hidden = false;
  }

  /* ------------------------------------------------------------------ STRUM view */

  // The Strum room plays a pattern of eight eighth-note steps (1 & 2 & 3 & 4 &)
  // over one chord or a chord loop. It has its own little transport, separate
  // from the Practice room, and borrows the shared 4, 3, 2, 1 count-in overlay.

  const strumRoom = {
    running: false,
    name: "",
    slots: [],
    chords: [],
    bpm: 80,
    bars: 1,
    step: 0,             // next eighth-note step to schedule
    nextTime: 0,
    startTime: 0,
    startedAt: 0,
    events: [],
    timerId: null,
    rafId: null,
    labelTick: 0,
    countStart: 0,
    countBeat: 0.8,
    countStarts: [],
    countScheduled: 0,
    countShown: 0,
    countDone: true
  };

  const STRUM_PLAY_ICON = `<svg class="play-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 4.2 15 10l-8.5 5.8z" fill="currentColor"/></svg>`;
  const STRUM_STOP_ICON = `<svg class="play-icon" viewBox="0 0 20 20" aria-hidden="true"><rect x="5.2" y="5" width="3.6" height="10" rx="1.1" fill="currentColor"/><rect x="11.2" y="5" width="3.6" height="10" rx="1.1" fill="currentColor"/></svg>`;

  function strumCodeName(code) {
    return code === "D" ? "down-strum" : code === "U" ? "up-strum" : code === "X" ? "chuck" : "empty";
  }

  function strumCodeGlyph(code) {
    return code === "D" ? "↓" : code === "U" ? "↑" : code === "X" ? "✕" : "·";
  }

  function strumCodeClass(code) {
    return code === "D" ? "is-down" : code === "U" ? "is-up" : code === "X" ? "is-chuck" : "is-rest";
  }

  // Shorthand for custom patterns: "D · D U · U D U".
  function strumMnemonic(slots) {
    return slots.map((code) => code || "·").join(" ");
  }

  // One bar as four beat boxes, each holding the beat and its "and".
  // Editable lanes are buttons; the stage lane is display only.
  function strumLaneMarkup(slots, editable) {
    let html = "";
    for (let beat = 0; beat < 4; beat++) {
      const steps = [beat * 2, beat * 2 + 1].map((i) => {
        const code = slots[i] || "";
        const cls = strumCodeClass(code);
        if (editable) {
          const label = `Beat ${beat + 1}${i % 2 === 1 ? " and" : ""}: ${strumCodeName(code)}. Tap to change.`;
          return `<button class="strum-step ${cls}" type="button" data-strum-step="${i}" aria-label="${label}" title="${label}">${code ? strumCodeGlyph(code) : "+"}</button>`;
        }
        return `<span class="strum-step ${cls}" data-step="${i}">${strumCodeGlyph(code)}</span>`;
      }).join("");
      html += `
        <div class="strum-beat">
          <div class="strum-beat-steps">${steps}</div>
          <div class="strum-beat-labels" aria-hidden="true"><span>${beat + 1}</span><span>&amp;</span></div>
        </div>`;
    }
    return html;
  }

  function strumMiniMarkup(slots, compact) {
    const cells = slots.map((code) => `<i class="strum-mini-step ${strumCodeClass(code)}">${strumCodeGlyph(code)}</i>`).join("");
    return `<span class="strum-mini${compact ? " is-compact" : ""}" aria-hidden="true">${cells}</span>`;
  }

  // The pattern on the stage right now: a popular one, a saved one, or the draft.
  function activeStrumPattern() {
    const pick = store.strum.pick;
    if (pick === "draft") {
      const draft = store.strum.draft;
      return {
        id: "draft", name: "Your pattern", level: "Custom", top: "", mnemonic: strumMnemonic(draft),
        blurb: "", tip: "Your own rhythm. Tap the steps below to change it.",
        slots: draft.slice(), custom: true
      };
    }
    const lib = STRUM_LIBRARY.find((p) => p.id === pick);
    if (lib) return lib;
    const mine = store.strum.mine.find((p) => p.id === pick);
    if (mine) {
      return {
        id: mine.id, name: mine.name, level: "Custom", top: "", mnemonic: strumMnemonic(mine.slots),
        blurb: "", tip: "Your saved pattern. Tap a step below to tweak it, then save.",
        slots: mine.slots.slice(), custom: true
      };
    }
    return STRUM_LIBRARY.find((p) => p.id === "island") || STRUM_LIBRARY[0];
  }

  function strumChordIds() {
    const value = store.strum.chords || "one:C";
    if (value.startsWith("one:")) {
      const id = value.slice(4);
      return [byId[id] ? id : "C"];
    }
    const prog = PROGRESSIONS.find((p) => `prog:${p.id}` === value);
    const chords = prog ? prog.chords.filter((id) => byId[id]) : [];
    return chords.length ? chords : ["C"];
  }

  function updateStrumDial(chord) {
    const name = $("#strumDialChord");
    if (!name) return;
    if (!chord) {
      name.textContent = "–";
      $("#strumDialDiagram").innerHTML = "";
      $("#strumDialSub").textContent = "Pick a chord";
      return;
    }
    name.textContent = chord.id;
    $("#strumDialDiagram").innerHTML = chordSVG(chord, { labels: true });
    const fingers = chord.fingers.filter((f) => f > 0).length;
    const openCount = chord.frets.filter((f) => f === 0).length;
    $("#strumDialSub").textContent = `${fingers} down · ${openCount} open`;
  }

  function highlightStrumStep(step) {
    $$("#strumLane .strum-step").forEach((el) => {
      el.classList.toggle("is-on", step >= 0 && Number(el.dataset.step) === step);
    });
  }

  function renderStrumChordOptions() {
    const select = $("#strumChords");
    if (!select) return;
    const one = CHORDS.map((c) => `<option value="one:${escapeHtml(c.id)}">${escapeHtml(c.id)}</option>`).join("");
    const loops = PROGRESSIONS.map((p) => `<option value="prog:${escapeHtml(p.id)}">${escapeHtml(p.name)} · ${escapeHtml(p.chords.join(" "))}</option>`).join("");
    select.innerHTML = `<optgroup label="One chord">${one}</optgroup><optgroup label="Chord loops">${loops}</optgroup>`;
  }

  function renderStrumLibrary() {
    const grid = $("#strumCards");
    if (!grid) return;
    grid.innerHTML = STRUM_LIBRARY.map((p) => {
      const on = store.strum.pick === p.id;
      return `
        <button class="strum-card${on ? " is-active" : ""}" type="button" data-strum-pick="${escapeHtml(p.id)}" aria-pressed="${on}">
          <span class="strum-card-top">
            <span class="strum-card-name">${escapeHtml(p.name)}</span>
            <span class="strum-card-check" aria-hidden="true">✓</span>
          </span>
          <span class="strum-card-tags">
            ${p.top ? `<span class="strum-badge is-pop">${escapeHtml(p.top)}</span>` : ""}
            <span class="strum-badge">${escapeHtml(p.level)}</span>
          </span>
          ${strumMiniMarkup(p.slots, false)}
          <span class="strum-card-blurb">${escapeHtml(p.blurb)}</span>
        </button>`;
    }).join("");

    const wrap = $("#strumMine");
    const list = $("#strumMineList");
    if (!wrap || !list) return;
    const mine = store.strum.mine;
    wrap.hidden = mine.length === 0;
    const count = $("#strumMineCount");
    if (count) count.textContent = String(mine.length);
    list.innerHTML = mine.map((p) => {
      const on = store.strum.pick === p.id;
      return `
        <li class="strum-mine-row${on ? " is-active" : ""}">
          <button class="strum-mine-pick" type="button" data-strum-pick="${escapeHtml(p.id)}" aria-pressed="${on}" title="Practise and tweak ${escapeHtml(p.name)}">
            ${strumMiniMarkup(p.slots, true)}
            <span class="strum-mine-name">${escapeHtml(p.name)}</span>
            <span class="strum-mine-cta" aria-hidden="true">${on ? "Selected" : "Edit"}</span>
          </button>
          <button class="strum-mine-del" type="button" data-strum-delete="${escapeHtml(p.id)}" aria-label="Delete ${escapeHtml(p.name)} from My patterns" title="Delete ${escapeHtml(p.name)}">×</button>
        </li>`;
    }).join("");
  }

  function renderStrumBuilder() {
    const editor = $("#strumEditor");
    if (!editor) return;
    const draft = store.strum.draft;
    editor.innerHTML = strumLaneMarkup(draft, true);
    // While a popular pattern is on the stage, the draft sits waiting in the
    // builder: offer a one-tap way back to it. A saved pattern is already in
    // the builder, so no extra button is needed there.
    const use = $("#strumUse");
    const onLibrary = STRUM_LIBRARY.some((p) => p.id === store.strum.pick);
    if (use) use.hidden = !(onLibrary && draft.some(Boolean));
  }

  function updateStrumNote() {
    const note = $("#strumNote");
    if (!note || strumRoom.running) return;
    const pat = activeStrumPattern();
    if (!pat.slots.some(Boolean)) {
      note.textContent = "Your pattern is empty. Tap a few steps in Build your own to add some strums.";
      return;
    }
    const how = store.strum.guide && store.strum.metronome
      ? "Guide strums play the rhythm for you, with a tick on every beat."
      : store.strum.guide
        ? "Guide strums play the rhythm for you to copy."
        : store.strum.metronome
          ? "The metronome keeps time; you supply the strums."
          : "Guide and metronome are off: follow the bouncing arrow.";
    note.textContent = `Space bar starts and stops too. ${how}`;
  }

  function syncStrumTransportUi() {
    const stage = $("#strumStage");
    const btn = $("#strumStart");
    if (!stage || !btn) return;
    const empty = !activeStrumPattern().slots.some(Boolean);
    if (strumRoom.running) {
      stage.classList.add("is-playing");
      btn.disabled = false;
      btn.title = "";
      btn.innerHTML = `${STRUM_STOP_ICON}<span>Stop strumming</span>`;
    } else {
      stage.classList.remove("is-playing", "beat-pulse");
      btn.disabled = empty;
      btn.title = empty ? "Tap some steps in Build your own to add strums" : "";
      btn.innerHTML = `${STRUM_PLAY_ICON}<span>${empty ? "Add strums to start" : "Start strumming"}</span>`;
      $("#strumStageLabel").textContent = "Strum room";
    }
  }

  function renderStrumStage() {
    const pat = activeStrumPattern();
    const cfg = store.strum;
    if (!$("#strumStage")) return;
    $("#strumPickName").textContent = pat.name;
    const badge = $("#strumPickBadge");
    badge.textContent = pat.top || pat.level;
    badge.classList.toggle("is-pop", !!pat.top);
    $("#strumPickMnemonic").textContent = pat.mnemonic;
    $("#strumTip").textContent = pat.tip || "";
    const lane = $("#strumLane");
    lane.innerHTML = strumLaneMarkup(pat.slots, false);
    lane.classList.toggle("is-empty", !pat.slots.some(Boolean));
    updateStrumDial(byId[strumChordIds()[0]]);
    $("#strumStageBpm").textContent = `${cfg.bpm} BPM`;
    $("#strumBpm").value = cfg.bpm;
    $("#strumBpmOut").innerHTML = `${cfg.bpm} <span>BPM</span>`;
    const select = $("#strumChords");
    if (select) select.value = cfg.chords;
    const barsWrap = $("#strumBarsWrap");
    if (barsWrap) barsWrap.hidden = !cfg.chords.startsWith("prog:");
    $$("#strumBarsSeg button").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.sbars) === cfg.bars));
    $("#strumMetronome").checked = cfg.metronome;
    $("#strumGuide").checked = cfg.guide;
    syncStrumTransportUi();
    updateStrumNote();
  }

  function renderStrumRoom() {
    renderStrumLibrary();
    renderStrumBuilder();
    renderStrumStage();
  }

  /* ---- choosing and building patterns ---- */

  function selectStrumPattern(id) {
    const lib = STRUM_LIBRARY.find((p) => p.id === id);
    const mine = store.strum.mine.find((p) => p.id === id);
    if (!lib && !mine) return;
    if (strumRoom.running) stopStrum(true);
    store.strum.pick = id;
    const nameInput = $("#strumName");
    if (mine) {
      // A saved pattern loads into the builder, ready to practise or tweak.
      store.strum.draft = mine.slots.slice();
      if (nameInput) nameInput.value = mine.name;
    } else if (nameInput) {
      nameInput.value = "";
    }
    saveStore();
    renderStrumRoom();
    // In the single-column layout the stage sits below the list: bring it up.
    if (window.matchMedia("(max-width: 1060px)").matches) {
      const stage = $("#strumStage");
      if (stage) stage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  function auditionStrumCode(code) {
    if (!code) return;
    const chord = byId[strumChordIds()[0]];
    audio.unlock();
    if (code === "D") audio.strum(chord, 0, { gain: 0.29, spread: 0.028 });
    else if (code === "U") audio.strum(chord, 0, { up: true, gain: 0.21, spread: 0.022 });
    else if (code === "X") audio.chuck(0);
  }

  function cycleStrumStep(index) {
    if (!(index >= 0 && index < STRUM_SLOTS)) return;
    if (strumRoom.running) stopStrum(true);
    const draft = store.strum.draft.slice();
    // Beats go empty -> down -> chuck -> empty; the "and"s empty -> up -> chuck -> empty.
    const order = index % 2 === 0 ? ["", "D", "X"] : ["", "U", "X"];
    const next = order[(order.indexOf(draft[index] || "") + 1) % order.length];
    draft[index] = next;
    store.strum.draft = draft;
    store.strum.pick = "draft";
    saveStore();
    renderStrumRoom();
    const again = $(`#strumEditor .strum-step[data-strum-step="${index}"]`);
    if (again) again.focus({ preventScroll: true });
    auditionStrumCode(next);
  }

  function useStrumDraft() {
    if (!store.strum.draft.some(Boolean)) {
      toast("Tap a few steps in Build your own to add some strums first");
      return;
    }
    if (strumRoom.running) stopStrum(true);
    store.strum.pick = "draft";
    saveStore();
    renderStrumRoom();
  }

  function clearStrumDraft() {
    if (strumRoom.running) stopStrum(true);
    store.strum.draft = new Array(STRUM_SLOTS).fill("");
    store.strum.pick = "draft";
    const nameInput = $("#strumName");
    if (nameInput) nameInput.value = "";
    saveStore();
    renderStrumRoom();
  }

  function saveStrumDraft() {
    const draft = store.strum.draft.slice();
    if (!draft.some(Boolean)) {
      toast("Tap a few steps in Build your own to add some strums first");
      return;
    }
    const input = $("#strumName");
    const name = (input && input.value ? input.value : "").trim().replace(/\s+/g, " ").slice(0, 28);
    if (!name) {
      toast("Give your pattern a name first");
      if (input) input.focus();
      return;
    }
    if (strumRoom.running) stopStrum(true);
    if (input) input.value = name;
    const existing = store.strum.mine.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      existing.slots = draft;
      store.strum.pick = existing.id;
      saveStore();
      renderStrumRoom();
      toast(`Updated "${existing.name}" in My patterns`);
      return;
    }
    if (store.strum.mine.length >= STRUM_MAX_MINE) {
      toast(`My patterns holds ${STRUM_MAX_MINE} saved strums. Delete one to save another.`);
      return;
    }
    const id = `my-${Date.now().toString(36)}${Math.floor(Math.random() * 36).toString(36)}`;
    store.strum.mine.push({ id: id, name: name, slots: draft });
    store.strum.pick = id;
    saveStore();
    renderStrumRoom();
    toast(`Saved "${name}" to My patterns`);
  }

  function deleteStrumPattern(id) {
    const at = store.strum.mine.findIndex((p) => p.id === id);
    if (at === -1) return;
    if (strumRoom.running) stopStrum(true);
    const removed = store.strum.mine.splice(at, 1)[0];
    if (store.strum.pick === id) {
      // The rhythm stays on the stage as the draft, so nothing is lost by accident.
      store.strum.pick = store.strum.draft.some(Boolean) ? "draft" : "island";
    }
    saveStore();
    renderStrumRoom();
    toast(`Deleted "${removed.name}" from My patterns`);
  }

  function chooseStrumChords(value) {
    const ok = value.startsWith("one:") ? !!byId[value.slice(4)] : PROGRESSIONS.some((p) => `prog:${p.id}` === value);
    if (!ok) return;
    if (strumRoom.running) stopStrum(true);
    store.strum.chords = value;
    saveStore();
    renderStrumStage();
  }

  function setStrumBars(value) {
    if (value !== 1 && value !== 2 && value !== 4) return;
    if (strumRoom.running) stopStrum(true);
    store.strum.bars = value;
    saveStore();
    renderStrumStage();
  }

  /* ---- strum transport ---- */

  // Mirrors the Practice count-in (4, 3, 2, 1) on the shared overlay, using the
  // Strum room's own clock.
  function updateStrumCountIn(now) {
    const box = $("#countIn");
    if (!box) return;
    if (now < strumRoom.startTime) {
      const index = Math.max(0, Math.min(COUNT_BEATS - 1, Math.floor((now - strumRoom.countStart) / strumRoom.countBeat)));
      const n = COUNT_BEATS - index;
      if (strumRoom.countShown !== n) {
        strumRoom.countShown = n;
        const num = $("#countInNum");
        num.textContent = String(n);
        num.classList.remove("is-pop");
        void num.offsetWidth;
        num.classList.add("is-pop");
        const live = $("#countLive");
        if (live) live.textContent = `${n}`;
      }
      box.hidden = false;
      const frac = Math.max(0, Math.min(1, (now - strumRoom.countStarts[index]) / strumRoom.countBeat));
      const ring = $("#countInRing");
      if (ring) ring.style.strokeDashoffset = String(COUNT_RING * (1 - frac));
      return;
    }
    if (!strumRoom.countDone) {
      strumRoom.countDone = true;
      strumRoom.countShown = 0;
      box.hidden = true;
      audio.holdWarm(false);
      const live = $("#countLive");
      if (live) live.textContent = "Go";
      $("#strumStageLabel").textContent = `Playing · ${strumRoom.name}`;
    }
  }

  function hideStrumCountIn() {
    strumRoom.countShown = 0;
    strumRoom.countDone = true;
    audio.holdWarm(false);
    const box = $("#countIn");
    if (box) box.hidden = true;
    const live = $("#countLive");
    if (live) live.textContent = "";
  }

  function strumScheduleAhead() {
    if (!strumRoom.running) return;
    // The 25 ms scheduler also drives the count-in, so 4, 3, 2, 1 stays on time.
    updateStrumCountIn(clock());
    const horizon = clock() + 0.14;

    while (strumRoom.countScheduled < strumRoom.countStarts.length && strumRoom.countStarts[strumRoom.countScheduled] < horizon) {
      audio.tick(strumRoom.countStarts[strumRoom.countScheduled], strumRoom.countScheduled === 0);
      strumRoom.countScheduled += 1;
    }

    const stepSec = 30 / strumRoom.bpm; // one eighth note
    const stepsPerChord = strumRoom.bars * STRUM_SLOTS;
    while (strumRoom.nextTime < horizon) {
      const step = strumRoom.step;
      const inBar = step % STRUM_SLOTS;
      const chordIdx = Math.floor(step / stepsPerChord) % strumRoom.chords.length;
      const chord = byId[strumRoom.chords[chordIdx]];
      const onBeat = inBar % 2 === 0;
      const code = strumRoom.slots[inBar];
      const when = strumRoom.nextTime;

      if (onBeat && store.strum.metronome) audio.tick(when, inBar === 0);
      if (chord && store.strum.guide) {
        if (code === "D") audio.strum(chord, when + 0.012, { gain: 0.29, spread: 0.028 });
        else if (code === "U") audio.strum(chord, when + 0.012, { up: true, gain: 0.21, spread: 0.022 });
        else if (code === "X") audio.chuck(when + 0.012);
      }

      strumRoom.events.push({ time: when, step: inBar, chordIdx: chordIdx, isChordStart: step % stepsPerChord === 0 });
      strumRoom.nextTime += stepSec;
      strumRoom.step += 1;
    }
  }

  function strumFrame() {
    if (!strumRoom.running) return;
    const now = clock();
    updateStrumCountIn(now);
    while (strumRoom.events.length && strumRoom.events[0].time <= now) {
      const ev = strumRoom.events.shift();
      if (ev.isChordStart) {
        const chord = byId[strumRoom.chords[ev.chordIdx]];
        updateStrumDial(chord);
        const stage = $("#strumStage");
        if (stage) {
          stage.classList.remove("beat-pulse");
          void stage.offsetWidth;
          stage.classList.add("beat-pulse");
        }
      }
      highlightStrumStep(ev.step);
    }

    const wall = (performance.now() - strumRoom.startedAt) / 1000;
    if (performance.now() - strumRoom.labelTick > 240) {
      strumRoom.labelTick = performance.now();
      if (now < strumRoom.startTime) {
        $("#strumNote").textContent = "Hands ready. The count-in is on its way.";
      } else {
        $("#strumNote").textContent = `Session time ${formatClock(wall)} · it saves when you stop`;
      }
    }
    strumRoom.rafId = requestAnimationFrame(strumFrame);
  }

  function startStrumPractice() {
    if (strumRoom.running) return;
    const pat = activeStrumPattern();
    const chords = strumChordIds();
    if (!pat.slots.some(Boolean)) {
      toast("Tap a few steps in Build your own to add some strums first");
      return;
    }
    if (practice.running) stopPractice(true);
    audio.unlock();

    const bpm = store.strum.bpm;
    strumRoom.running = true;
    strumRoom.name = pat.name;
    strumRoom.slots = pat.slots.slice();
    strumRoom.chords = chords.slice();
    strumRoom.bpm = bpm;
    strumRoom.bars = store.strum.bars;
    strumRoom.step = 0;
    strumRoom.events = [];
    strumRoom.startedAt = performance.now();
    strumRoom.labelTick = 0;

    // Same ritual as the Practice room: first chord rendered up front, sound
    // warm-up held, then 4, 3, 2, 1 on the beat before the first strum.
    const first = byId[chords[0]];
    if (first) audio.prepareChord(first);
    audio.holdWarm(true);
    const countStart = clock() + 0.12;
    const countBeat = countInBeat(bpm);
    strumRoom.countStart = countStart;
    strumRoom.countBeat = countBeat;
    strumRoom.countStarts = [];
    for (let i = 0; i < COUNT_BEATS; i++) strumRoom.countStarts.push(countStart + i * countBeat);
    strumRoom.countScheduled = 0;
    strumRoom.countShown = 0;
    strumRoom.countDone = false;
    strumRoom.nextTime = countStart + countBeat * COUNT_BEATS;
    strumRoom.startTime = strumRoom.nextTime;

    $("#strumStageLabel").textContent = `Get ready · ${pat.name}`;
    const sub = $("#countInSub");
    if (sub) sub.textContent = `First chord · ${chords[0]}`;
    highlightStrumStep(-1);
    updateStrumDial(first);
    syncStrumTransportUi();
    $("#strumNote").textContent = "Hands ready. The count-in is on its way.";

    strumScheduleAhead();
    strumRoom.timerId = setInterval(strumScheduleAhead, 25);
    strumRoom.rafId = requestAnimationFrame(strumFrame);
  }

  function stopStrum(save) {
    if (!strumRoom.running) return;
    const wallSeconds = (performance.now() - strumRoom.startedAt) / 1000;
    const name = strumRoom.name;
    strumRoom.running = false;
    clearInterval(strumRoom.timerId);
    cancelAnimationFrame(strumRoom.rafId);
    strumRoom.timerId = null;
    strumRoom.rafId = null;
    strumRoom.events = [];
    hideStrumCountIn();
    highlightStrumStep(-1);
    const stage = $("#strumStage");
    if (stage) stage.classList.remove("beat-pulse");
    $("#strumStageLabel").textContent = "Strum room";
    if (save && wallSeconds >= 4) {
      // The same timer that feeds practice minutes, so Strum room minutes
      // count towards the day's time quest too.
      recordPractice(wallSeconds);
      toast(`Lovely strumming: ${formatClock(wallSeconds)} saved with ${name}`);
    }
    updateStrumDial(byId[strumChordIds()[0]]);
    syncStrumTransportUi();
    updateStrumNote();
  }

  /* ------------------------------------------------------------------ TUNE view */

  let tuneTimers = [];

  function renderTuner() {
    const grid = $("#tunerGrid");
    grid.innerHTML = TUNING.map((s) => `
      <div class="tuner-card" data-tune="${s.name}">
        <div class="tuner-string"><span class="tuner-letter">${s.name}</span></div>
        <div class="tuner-note">${s.note} · ${Math.round(s.freq)} Hz</div>
        <button class="btn btn-ghost tuner-play" type="button" data-play-tune="${s.name}">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8h2.6L10 5.2v9.6L6.6 12H4z" fill="currentColor"/><path d="M12.6 7.6a3.4 3.4 0 0 1 0 4.8M14.6 5.6a6.2 6.2 0 0 1 0 8.8" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>
          Hear ${s.name}
        </button>
      </div>`).join("");

    if (!$("#tuneAllWrap")) {
      const wrap = document.createElement("div");
      wrap.id = "tuneAllWrap";
      wrap.className = "tune-all";
      wrap.innerHTML = `<button class="btn btn-ghost" type="button" id="tuneAll">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5.5c2.6 2.4 11.4 2.4 14 0M3 10c2.6 2.4 11.4 2.4 14 0M3 14.5c2.6 2.4 11.4 2.4 14 0" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>
        Strum all four open strings
      </button>
      <p>That open strum is also the happiest sound a ukulele makes. Save it for the end of a song.</p>`;
      grid.insertAdjacentElement("afterend", wrap);
    }
  }

  function ringTune(name) {
    const string = TUNING.find((s) => s.name === name);
    if (!string) return;
    audio.unlock();
    audio.pluckOpen(string.freq);
    tuneTimers.forEach(clearTimeout);
    tuneTimers = [];
    $$(".tuner-card").forEach((card) => card.classList.remove("is-ringing"));
    const card = $(`.tuner-card[data-tune="${name}"]`);
    if (card) {
      card.classList.add("is-ringing");
      tuneTimers.push(setTimeout(() => card.classList.remove("is-ringing"), 1700));
    }
  }

  /* ------------------------------------------------------------------ events */

  function bindEvents() {
    // nav / go buttons
    document.addEventListener("click", (event) => {
      const goEl = event.target.closest("[data-go]");
      if (goEl) {
        event.preventDefault();
        go(goEl.dataset.go);
      }
    });

    // sound toggle
    $("#soundToggle").addEventListener("click", () => {
      store.muted = !store.muted;
      saveStore();
      updateSoundButton();
      toast(store.muted ? "Muted. The strings will wait." : "Sound on. Turn it up a little.");
    });

    // chord library filter
    $$("#chordFilters .filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        $$("#chordFilters .filter").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderGrid();
      });
    });

    // chord grid
    $("#chordGrid").addEventListener("click", (event) => {
      const card = event.target.closest(".chord-card");
      if (!card) return;
      selectChord(card.dataset.chord, { play: true, reveal: window.matchMedia("(max-width: 1060px)").matches });
    });

    // special chords: family filters, chord cards and the Hear it button
    $("#specialFilters").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-special-family]");
      if (!btn) return;
      setSpecialFamily(btn.dataset.specialFamily);
    });
    $("#specialViewSwitch").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-special-view]");
      if (!btn) return;
      setSpecialView(btn.dataset.specialView);
    });
    $("#specialSections").addEventListener("click", (event) => {
      if (event.target.closest("[data-special-open-picker]")) { openSpecialPicker(); return; }
      if (event.target.closest("[data-special-reset-pick]")) { resetSpecialPick(); return; }
      if (event.target.closest("[data-special-show-all]")) { setSpecialFamily("all"); return; }
      const card = event.target.closest("[data-special-chord]");
      if (!card) return;
      selectSpecialChord(card.dataset.specialChord, { play: true, reveal: window.matchMedia("(max-width: 1060px)").matches });
    });

    // customise shelf: pick which special chords stay on the page
    $("#specialCustomiseBtn").addEventListener("click", openSpecialPicker);
    $("#specialDialog").addEventListener("click", (event) => {
      const dialog = $("#specialDialog");
      if (event.target === dialog || event.target.closest("[data-pick-close]") || event.target.closest("[data-pick-cancel]")) { closeSpecialPicker(); return; }
      if (!specialPickDraft) return;
      const chip = event.target.closest("[data-pick-chord]");
      if (chip) {
        const id = chip.dataset.pickChord;
        if (specialPickDraft.has(id)) specialPickDraft.delete(id); else specialPickDraft.add(id);
        syncSpecialPicker();
        focusQuietly(chip);
        return;
      }
      const famBtn = event.target.closest("[data-pick-family]");
      if (famBtn) {
        const ids = SPECIAL_CHORDS.filter((c) => c.family === famBtn.dataset.pickFamily).map((c) => c.id);
        const allOn = ids.every((id) => specialPickDraft.has(id));
        ids.forEach((id) => { if (allOn) specialPickDraft.delete(id); else specialPickDraft.add(id); });
        syncSpecialPicker();
        focusQuietly(famBtn);
        return;
      }
      if (event.target.closest("[data-pick-all]")) {
        specialPickDraft = new Set(SPECIAL_CHORDS.map((c) => c.id));
        syncSpecialPicker();
        focusQuietly($("[data-pick-save]", dialog));
        return;
      }
      if (event.target.closest("[data-pick-none]")) {
        specialPickDraft = new Set();
        syncSpecialPicker();
        focusQuietly($("[data-pick-all]", dialog));
        return;
      }
      if (event.target.closest("[data-pick-save]")) applySpecialPick();
    });

    // ukulele: mode switch, mouse strum on the drawing, mobile swipe and fretboard
    $("#ukeModeSwitch").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-uke-mode]");
      if (!btn) return;
      audio.unlock();
      setUkeMode(btn.dataset.ukeMode);
      setTimeout(updateUkeWake, 220);
    });
    $("#ukeWake").addEventListener("click", () => {
      audio.unlock();
      setTimeout(updateUkeWake, 240);
    });
    $("#ukeTuneToggle").addEventListener("click", () => {
      setUkeTuneOpen(!ukeTuneOpen);
      if (ukeTuneOpen) setTimeout(updateUkeWake, 200);
    });
    $("#ukeTunePanel").addEventListener("keydown", (event) => {
      if (event.key === "Escape" && ukeTuneOpen) {
        setUkeTuneOpen(false);
        const toggle = $("#ukeTuneToggle");
        if (toggle) toggle.focus();
      }
    });
    $("#ukeTunePanel").addEventListener("click", (event) => {
      const presetBtn = event.target.closest("[data-uke-preset]");
      if (presetBtn) {
        const preset = UKE_TUNING_PRESETS.find((p) => p.id === presetBtn.dataset.ukePreset);
        if (preset) ukeSetTuning(preset.midi, { sound: "strum", status: `Tuned to ${preset.name}: ${preset.notes}` });
        return;
      }
      if (event.target.closest("#ukeTuneReset")) {
        ukeSetTuning(UKE_DEFAULT_TUNING, { sound: "strum", status: "Back to standard tuning, G C E A" });
        return;
      }
      const down = event.target.closest("[data-uke-tune-down]");
      const up = event.target.closest("[data-uke-tune-up]");
      if (!down && !up) return;
      const s = Number((down || up).dataset[down ? "ukeTuneDown" : "ukeTuneUp"]);
      if (!(s >= 0 && s <= 3)) return;
      const next = ukeTuning.slice();
      next[s] = Math.max(UKE_MIDI_MIN, Math.min(UKE_MIDI_MAX, next[s] + (up ? 1 : -1)));
      if (next[s] === ukeTuning[s]) return;
      const ord = ["1st", "2nd", "3rd", "4th"];
      ukeSetTuning(next, { sound: "string", string: s, status: `${ord[s]} string tuned to ${ukeMidiName(next[s])}` });
      // A stepper that has reached the end of the range disables itself; keep focus on its partner.
      const again = $(`[data-uke-tune-${up ? "up" : "down"}="${s}"]`);
      if (again && again.disabled) {
        const other = $(`[data-uke-tune-${up ? "down" : "up"}="${s}"]`);
        if (other) other.focus();
      }
    });
    $("#ukeOpenBtn").addEventListener("click", () => {
      ukeFrets = [0, 0, 0, 0];
      updateUkeReadout();
      ukePlayChord(false);
    });
    $("#ukeFretGrid").addEventListener("click", (event) => {
      const cell = event.target.closest("[data-uke-s]");
      if (!cell) return;
      ukeSetFret(Number(cell.dataset.ukeS), Number(cell.dataset.ukeF), { play: true });
    });
    $("#view-ukulele").addEventListener("pointerdown", () => {
      audio.unlock();
      setTimeout(updateUkeWake, 180);
    });
    const ukeInstrument = $("#ukeInstrument");
    if (ukeInstrument) {
      ukeInstrument.addEventListener("pointerdown", onUkePointerDown);
      ukeInstrument.addEventListener("pointermove", onUkePointerMove);
      ukeInstrument.addEventListener("pointerleave", onUkePointerLeave);
      ukeInstrument.addEventListener("pointerup", onUkePointerUp);
      ukeInstrument.addEventListener("pointercancel", onUkePointerUp);
      ukeInstrument.addEventListener("lostpointercapture", onUkePointerUp);
    }
    $("#specialSpotlight").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-special-hear]");
      if (!btn) return;
      const chord = specialById[btn.dataset.specialHear];
      if (!chord) return;
      audio.unlock();
      audio.strum(chord);
      const diagram = $(".spot-diagram", $("#specialSpotlight"));
      if (diagram) {
        diagram.classList.remove("pulse");
        void diagram.offsetWidth;
        diagram.classList.add("pulse");
      }
    });

    // spotlight actions
    $("#spotlight").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn) return;
      if (btn.dataset.action === "hear") {
        audio.unlock();
        audio.strum(byId[selectedChord]);
        const diagram = $(".spot-diagram", $("#spotlight"));
        if (diagram) {
          diagram.classList.remove("pulse");
          void diagram.offsetWidth;
          diagram.classList.add("pulse");
        }
      } else if (btn.dataset.action === "know") {
        toggleKnown(selectedChord);
      }
    });

    // surprise
    $("#surpriseChord").addEventListener("click", () => {
      const others = CHORDS.filter((c) => c.id !== selectedChord);
      const pick = others[Math.floor(Math.random() * others.length)];
      selectChord(pick.id, { play: true, reveal: true });
      toast(`A random chord appears: ${pick.id}`);
    });

    // practice: belt path tab switcher
    $$(".practice-switch [data-ptab]").forEach((btn) => {
      btn.addEventListener("click", () => setPracticeTab(btn.dataset.ptab));
    });

    // practice: pick a belt to inspect its unit
    $("#beltTrack").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-belt]");
      if (!btn) return;
      if (practice.running) stopPractice(true);
      viewUnit = Number(btn.dataset.belt);
      selectedLevelKey = defaultLevelForUnit(viewUnit);
      memoryMode = false;
      // With Advanced access or Easy mode the belt picked here is the one you
      // are working on: it drives the belt header and where quest EXP goes.
      if (openAccess()) {
        store.focusBelt = viewUnit;
        saveStore();
        renderQuestBoard();
      }
      renderBeltPath();
      renderBeltPanel();
      updateStageChrome();
    });

    // practice: pick a level from the unit list
    $("#beltPanel").addEventListener("click", (event) => {
      const row = event.target.closest("[data-level]");
      if (!row || row.disabled) return;
      if (practice.running) {
        const same = practice.mode === "level" && practice.level && practice.level.key === row.dataset.level;
        stopPractice(true);
        if (same) return;
      }
      closeResult();
      selectedLevelKey = row.dataset.level;
      memoryMode = false;
      renderBeltPanel();
      updateStageChrome();
    });

    // practice: "from memory" toggle for a third star
    $("#memoryMode").addEventListener("change", (event) => {
      if (practice.running) { event.target.checked = memoryMode; return; }
      memoryMode = event.target.checked;
      updateStageChrome();
    });

    // practice: optional microphone check for belt-path levels
    $("#micCheck").addEventListener("change", (event) => {
      if (practice.running || micBusy) { event.target.checked = store.micCheck; return; }
      if (event.target.checked && !audio.micSupported()) {
        event.target.checked = false;
        store.micCheck = false;
        saveStore();
        toast("This browser can't open a microphone for this page, so mic check stays off.");
        updateStageChrome();
        return;
      }
      store.micCheck = event.target.checked;
      saveStore();
      updateStageChrome();
    });

    // level result card
    $("#levelResult").addEventListener("click", (event) => {
      const overlay = $("#levelResult");
      if (event.target === overlay || event.target.closest("[data-result-close]")) {
        closeResult();
        return;
      }
      if (event.target.closest("[data-result-trust]")) {
        store.micCheck = false;
        saveStore();
        closeResult();
        renderBeltPath();
        renderBeltPanel();
        updateStageChrome();
        toast("Mic check is off. This level counts on trust again.");
        return;
      }
      // next-chord tutorial: hear the chord, flip between chords of the next belt
      const tutHear = event.target.closest("[data-tut-hear]");
      if (tutHear && tutorialState) {
        const chord = byId[tutHear.dataset.tutHear];
        if (chord) {
          audio.unlock();
          audio.strum(chord);
          const diagram = $(".result-tutorial-diagram", overlay);
          if (diagram) {
            diagram.classList.remove("pulse");
            void diagram.offsetWidth;
            diagram.classList.add("pulse");
          }
        }
        return;
      }
      const tutStep = event.target.closest("[data-tut-step]");
      if (tutStep && tutorialState) {
        const next = Math.max(0, Math.min(tutorialState.chords.length - 1, Number(tutStep.dataset.tutStep) || 0));
        tutorialState.index = next;
        renderTutorial(`[data-tut-step="${next}"]`);
        return;
      }
      const tutArrow = event.target.closest("[data-tut-prev], [data-tut-next]");
      if (tutArrow && tutorialState) {
        const dir = tutArrow.hasAttribute("data-tut-next") ? 1 : -1;
        const next = Math.max(0, Math.min(tutorialState.chords.length - 1, tutorialState.index + dir));
        tutorialState.index = next;
        renderTutorial(`[data-tut-step="${next}"]`);
        return;
      }
      if (event.target.closest("[data-result-next]")) {
        closeResult();
        memoryMode = false;
        renderBeltPath();
        renderBeltPanel();
        updateStageChrome();
        const stage = $("#stage");
        if (stage) stage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        return;
      }
      const replay = event.target.closest("[data-result-replay]");
      if (replay) {
        const lv = tierLevels().find((l) => l.key === replay.dataset.resultReplay);
        closeResult();
        if (!lv) return;
        viewUnit = lv.unitIndex;
        selectedLevelKey = lv.key;
        renderBeltPath();
        renderBeltPanel();
        updateStageChrome();
      }
    });

    // practice: progression list & custom builder (delegated)
    $("#progList").addEventListener("click", (event) => {
      const chordChip = event.target.closest("[data-custom-chord]");
      if (chordChip) {
        if (practice.running) stopPractice(true);
        const id = chordChip.dataset.customChord;
        const at = store.custom.indexOf(id);
        if (at !== -1) store.custom.splice(at, 1);
        else if (store.custom.length >= 8) { toast("Eight chords is plenty for one loop"); return; }
        else store.custom.push(id);
        saveStore();
        renderProgList();
        updateStageChrome();
        return;
      }
      if (event.target.closest("[data-custom-clear]")) {
        if (practice.running) stopPractice(true);
        store.custom = [];
        saveStore();
        renderProgList();
        updateStageChrome();
        return;
      }
      const option = event.target.closest("[data-prog]");
      if (option) chooseProgression(option.dataset.prog);
    });

    // tempo
    $("#bpm").addEventListener("input", (event) => {
      const value = Number(event.target.value);
      store.bpm = value;
      practice.bpm = value;
      $("#bpmOut").innerHTML = `${value} <span>BPM</span>`;
      $("#stageBpm").textContent = `${value} BPM`;
    });
    $("#bpm").addEventListener("change", saveStore);

    // bars per chord
    $("#barsSeg").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-bars]");
      if (!btn) return;
      const value = Number(btn.dataset.bars);
      if (value === store.bars) return;
      if (practice.running) stopPractice(true);
      store.bars = value;
      saveStore();
      updateStageChrome();
    });

    // toggles
    $("#mingle").addEventListener("change", (event) => {
      store.mingle = event.target.checked;
      saveStore();
    });
    $("#showNext").addEventListener("change", (event) => {
      store.showNext = event.target.checked;
      saveStore();
      if (practice.running) {
        const hide = !store.showNext || (practice.mode === "level" && practice.memory);
        $("#nextUp").classList.toggle("is-blind", hide);
        const nextChord = $("#nextChord");
        if (nextChord) nextChord.setAttribute("aria-hidden", String(hide));
      } else {
        updateStageChrome();
      }
    });

    // transport
    $("#startBtn").addEventListener("click", () => {
      if (practice.running) stopPractice(true);
      else startPractice();
    });

    // daily quests: difficulty buttons on the board, and the daily picker dialog
    $("#questBoard").addEventListener("click", (event) => {
      const pick = event.target.closest("[data-quest-pick]");
      if (pick) { chooseQuestDifficulty(pick.dataset.questPick); return; }
      if (event.target.closest("[data-quest-change]")) openQuestDialog();
    });
    $("#questDialog").addEventListener("click", (event) => {
      const dialog = $("#questDialog");
      if (event.target === dialog || event.target.closest("[data-quest-close]")) { closeQuestDialog(); return; }
      const pick = event.target.closest("[data-quest-pick]");
      if (pick && !pick.disabled) chooseQuestDifficulty(pick.dataset.questPick);
    });
    // advanced: everything that changes belts lives behind the Advanced button
    $("#advancedBtn").addEventListener("click", openAdvancedDialog);
    $("#advancedDialog").addEventListener("click", (event) => {
      const dialog = $("#advancedDialog");
      if (event.target === dialog || event.target.closest("[data-advanced-close]")) { closeAdvancedDialog(); return; }
      const beltBtn = event.target.closest("[data-advanced-belt]");
      if (beltBtn) { setProgressToBelt(Number(beltBtn.dataset.advancedBelt)); return; }
      if (event.target.closest("[data-advanced-reset]")) {
        advancedConfirmReset = true;
        renderAdvancedDialog();
        focusAdvanced("[data-advanced-reset-confirm]");
        return;
      }
      if (event.target.closest("[data-advanced-reset-cancel]")) {
        advancedConfirmReset = false;
        renderAdvancedDialog();
        focusAdvanced("[data-advanced-reset]");
        return;
      }
      if (event.target.closest("[data-advanced-reset-confirm]")) {
        resetProgress();
        closeAdvancedDialog();
      }
    });
    $("#advancedDialog").addEventListener("change", (event) => {
      if (event.target && event.target.id === "advancedUnlock") {
        setAdvancedAccess(event.target.checked);
        focusAdvanced("#advancedUnlock");
      } else if (event.target && event.target.id === "easyMode") {
        setEasyMode(event.target.checked);
        focusAdvanced("#easyMode");
      }
    });

    // midnight can pass while the app stays open: roll the board over, and when
    // the learner comes back to the app offer the new day's picker.
    setInterval(() => {
      if (currentView === "practice") checkQuestRollover(true);
    }, 60000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkQuestRollover(true);
    });

    // space bar transport inside practice view
    document.addEventListener("keydown", (event) => {
      if (event.code === "Space" && currentView === "practice") {
        const tag = (event.target.tagName || "").toLowerCase();
        if (["input", "button", "textarea", "select", "a"].includes(tag) || event.target.isContentEditable) return;
        const questDialog = $("#questDialog");
        if (questDialog && !questDialog.hidden) return;
        const advancedDialog = $("#advancedDialog");
        if (advancedDialog && !advancedDialog.hidden) return;
        const result = $("#levelResult");
        if (result && !result.hidden) return;
        event.preventDefault();
        if (practice.running) stopPractice(true);
        else startPractice();
      }
      if (event.code === "Space" && currentView === "strum") {
        const tag = (event.target.tagName || "").toLowerCase();
        if (["input", "button", "textarea", "select", "a"].includes(tag) || event.target.isContentEditable) return;
        const questDialog = $("#questDialog");
        if (questDialog && !questDialog.hidden) return;
        const advancedDialog = $("#advancedDialog");
        if (advancedDialog && !advancedDialog.hidden) return;
        event.preventDefault();
        if (strumRoom.running) stopStrum(true);
        else startStrumPractice();
      }
      if (event.key === "Escape") {
        const specialDialog = $("#specialDialog");
        if (specialDialog && !specialDialog.hidden) { closeSpecialPicker(); return; }
        const advancedDialog = $("#advancedDialog");
        if (advancedDialog && !advancedDialog.hidden) { closeAdvancedDialog(); return; }
        const questDialog = $("#questDialog");
        if (questDialog && !questDialog.hidden) { closeQuestDialog(); return; }
        const result = $("#levelResult");
        if (result && !result.hidden) closeResult();
        else closeSong();
      }
    });

    // song collection filter (classics vs modern originals)
    $("#songFilters").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-sfilter]");
      if (!btn) return;
      songFilter = btn.dataset.sfilter;
      renderSongs();
    });

    // songs grid
    $("#songGrid").addEventListener("click", (event) => {
      const card = event.target.closest(".song-card");
      if (card) openSong(card.dataset.song);
    });

    // song sheet
    $("#songSheet").addEventListener("click", (event) => {
      if (event.target.closest("[data-close-song]")) {
        closeSong();
        return;
      }
      const hearChip = event.target.closest("[data-hear-chord]");
      if (hearChip) {
        audio.unlock();
        audio.strum(byId[hearChip.dataset.hearChord]);
        return;
      }
      const practiseBtn = event.target.closest("[data-practice-song]");
      if (practiseBtn) {
        const song = ALL_SONGS.find((s) => s.id === practiseBtn.dataset.practiceSong);
        if (!song) return;
        const chords = songChords(song).slice(0, 8);
        const extra = songExtraChords(song);
        if (chords.length < 2) {
          toast(extra.length
            ? `This sheet has only ${chords.length ? `one chord (${chords[0]})` : "no chords"} the app can play. Not in the chord library yet: ${extra.join(", ")}.`
            : "This one needs at least two chords to loop");
          return;
        }
        store.custom = chords;
        store.progression = "custom";
        store.practiceTab = "free";
        saveStore();
        go("practice");
        applyPracticeTab();
        toast(`"${song.title}" chords loaded in Free strum.${extra.length ? ` Not in the chord library yet: ${extra.join(", ")}.` : " Hit start when ready."}`);
      }
    });

    // strum room: cards, saved patterns, builder steps and controls (delegated)
    $("#view-strum").addEventListener("click", (event) => {
      const del = event.target.closest("[data-strum-delete]");
      if (del) { deleteStrumPattern(del.dataset.strumDelete); return; }
      const pick = event.target.closest("[data-strum-pick]");
      if (pick) { selectStrumPattern(pick.dataset.strumPick); return; }
      const step = event.target.closest("[data-strum-step]");
      if (step) { cycleStrumStep(Number(step.dataset.strumStep)); return; }
      if (event.target.closest("[data-strum-clear]")) { clearStrumDraft(); return; }
      if (event.target.closest("[data-strum-save]")) { saveStrumDraft(); return; }
      if (event.target.closest("[data-strum-use]")) { useStrumDraft(); return; }
      const bars = event.target.closest("[data-sbars]");
      if (bars) { setStrumBars(Number(bars.dataset.sbars)); return; }
      if (event.target.closest("#strumStart")) {
        if (strumRoom.running) stopStrum(true);
        else startStrumPractice();
      }
    });
    // tempo: dragging changes the speed straight away, even mid-strum
    $("#strumBpm").addEventListener("input", (event) => {
      const value = Math.max(STRUM_BPM_MIN, Math.min(STRUM_BPM_MAX, Number(event.target.value) || store.strum.bpm));
      store.strum.bpm = value;
      strumRoom.bpm = value;
      $("#strumBpmOut").innerHTML = `${value} <span>BPM</span>`;
      $("#strumStageBpm").textContent = `${value} BPM`;
    });
    $("#strumBpm").addEventListener("change", saveStore);
    $("#strumChords").addEventListener("change", (event) => chooseStrumChords(event.target.value));
    $("#strumMetronome").addEventListener("change", (event) => {
      store.strum.metronome = event.target.checked;
      saveStore();
      updateStrumNote();
    });
    $("#strumGuide").addEventListener("change", (event) => {
      store.strum.guide = event.target.checked;
      saveStore();
      updateStrumNote();
    });
    $("#strumName").addEventListener("keydown", (event) => {
      if (event.key === "Enter") { event.preventDefault(); saveStrumDraft(); }
    });

    // tuner
    $("#tunerGrid").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-play-tune]");
      if (btn) ringTune(btn.dataset.playTune);
    });
    document.addEventListener("click", (event) => {
      if (event.target.closest("#tuneAll")) {
        audio.unlock();
        audio.strumOpen();
        $$(".tuner-card").forEach((card) => card.classList.add("is-ringing"));
        tuneTimers.forEach(clearTimeout);
        tuneTimers = [setTimeout(() => $$(".tuner-card").forEach((card) => card.classList.remove("is-ringing")), 1900)];
      }
    });
  }

  /* ------------------------------------------------------------------ boot */

  function init() {
    updateSoundButton();
    updateStats();

    renderSpotlight(false);
    renderGrid();
    renderSpecialSpotlight(false);
    renderSpecialGrid();
    initUkulele();
    ensureSelection();
    applyPracticeTab();
    renderSongs();
    renderTuner();
    renderStrumChordOptions();
    renderStrumRoom();
    // A saved pattern that was on the stage comes back with its name in the box.
    const pickedMine = store.strum.mine.find((p) => p.id === store.strum.pick);
    if (pickedMine) $("#strumName").value = pickedMine.name;
    bindEvents();

    const fromHash = (location.hash || "").replace("#", "");
    if (fromHash.startsWith("song=")) {
      const songId = fromHash.slice(5);
      if (ALL_SONGS.some((s) => s.id === songId)) {
        go("songs");
        openSong(songId);
      }
      window.scrollTo(0, 0);
    } else if (VIEWS.includes(fromHash) && fromHash !== "main") {
      go(fromHash);
      // go() smooth-scrolls to top; on first load just snap there.
      window.scrollTo(0, 0);
    }

    // Entering the app on a day without a pick yet brings up today's quest
    // difficulty chooser (Easy, Medium or Hard) over whichever view is open.
    ensureQuestDay();
    saveStore();
    maybeOpenDailyQuests();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
