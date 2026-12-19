/* ==========================================================================
   data.js - the library behind Ukulele Center for Boob
   Standard ukulele tuning, G C E A. Frets are listed in that order.
   fingers: 1 index, 2 middle, 3 ring, 4 pinky, 0 open / none.
   ========================================================================== */

window.UKC = window.UKC || {};

UKC.STRING_NAMES = ["G", "C", "E", "A"];
UKC.OPEN_NOTES = ["G", "C", "E", "A"];
UKC.NOTE_SCALE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

UKC.FINGER_NAMES = { 1: "index", 2: "middle", 3: "ring", 4: "pinky" };

UKC.CHORDS = [
  {
    id: "C", quality: "major", frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3], baseFret: 1,
    tip: "Your first chord. Ring finger on the 3rd fret of the A string, let the other three ring free."
  },
  {
    id: "C7", quality: "seventh", frets: [0, 0, 0, 1], fingers: [0, 0, 0, 1], baseFret: 1,
    tip: "The bluesy cousin of C, one finger away. Move that finger back and forth to feel the mood change."
  },
  {
    id: "Am", quality: "minor", frets: [2, 0, 0, 0], fingers: [2, 0, 0, 0], baseFret: 1,
    tip: "Middle finger on the 2nd fret of the G string. It sits right next to C, so swapping is easy."
  },
  {
    id: "F", quality: "major", frets: [2, 0, 1, 0], fingers: [2, 0, 1, 0], baseFret: 1,
    tip: "Index on the E string, first fret; middle on the G string, second fret. C and F share a finger, keep it down."
  },
  {
    id: "Fm", quality: "minor", frets: [1, 0, 1, 3], fingers: [1, 0, 1, 3], baseFret: 1,
    tip: "Barre the G and E strings with your index at fret 1, ring finger on the A string, fret 3. A little drama goes far."
  },
  {
    id: "G", quality: "major", frets: [0, 2, 3, 2], fingers: [0, 1, 3, 2], baseFret: 1,
    tip: "A stretch at first, then it fits your hand. Index C fret 2, buried ring finger on E fret 3, middle A fret 2."
  },
  {
    id: "G7", quality: "seventh", frets: [0, 2, 1, 2], fingers: [0, 1, 2, 2], baseFret: 1,
    tip: "Two fingers on fret 2 and one on fret 1. G7 makes songs want to come home to C."
  },
  {
    id: "Dm", quality: "minor", frets: [2, 2, 1, 0], fingers: [2, 3, 1, 0], baseFret: 1,
    tip: "A little triangle: index E fret 1, middle G fret 2, ring C fret 2. Soft, wistful, lovely."
  },
  {
    id: "D", quality: "major", frets: [2, 2, 2, 0], fingers: [1, 2, 3, 0], baseFret: 1,
    tip: "Three fingers stacked on the 2nd fret, A string open. A cheerful lift in any key."
  },
  {
    id: "Em", quality: "minor", frets: [0, 4, 3, 2], fingers: [0, 3, 2, 1], baseFret: 1,
    tip: "Index A fret 2, middle E fret 3, ring C fret 4. Your hand shifts up the neck, relaxed and light."
  },
  {
    id: "E7", quality: "seventh", frets: [1, 2, 0, 2], fingers: [1, 2, 0, 2], baseFret: 1,
    tip: "Index G fret 1, middle C fret 2, ring A fret 2. The gateway to songs in A."
  },
  {
    id: "A", quality: "major", frets: [2, 1, 0, 0], fingers: [2, 1, 0, 0], baseFret: 1,
    tip: "Index C fret 1, middle G fret 2. Two fingers, bright as a morning."
  },
  {
    id: "A7", quality: "seventh", frets: [0, 1, 0, 0], fingers: [0, 1, 0, 0], baseFret: 1,
    tip: "Just the index finger on C, fret 1. The easiest chord in the book."
  },
  {
    id: "D7", quality: "seventh", frets: [2, 2, 2, 3], fingers: [1, 2, 3, 4], baseFret: 1,
    tip: "Three fingers across fret 2, pinky on A fret 3. Great for getting that little finger working."
  },
  {
    id: "Bb", quality: "major", frets: [3, 2, 1, 1], fingers: [3, 2, 1, 1], baseFret: 1,
    tip: "Index across E and A at fret 1, middle C fret 2, ring G fret 3. A small barre, a big sound."
  },
  {
    id: "E", quality: "major", frets: [4, 4, 4, 2], fingers: [1, 1, 1, 2], baseFret: 1,
    tip: "Full E major: lay your index finger across the G, C and E strings at fret 4 like a small barre, middle finger on the A string, fret 2."
  },
  {
    id: "Em7", quality: "seventh", frets: [0, 2, 0, 2], fingers: [0, 1, 0, 2], baseFret: 1,
    tip: "Two fingers, both on fret 2: index on C, middle on A. G and E ring open for a mellow, easy seventh."
  },
  {
    id: "B", quality: "major", frets: [4, 3, 2, 2], fingers: [3, 2, 1, 1], baseFret: 1,
    tip: "The same shape as Bb, moved up two frets: index across E and A at fret 2, middle on C fret 3, ring on G fret 4."
  },
  {
    id: "Cm", quality: "minor", frets: [0, 3, 3, 3], fingers: [0, 1, 1, 1], baseFret: 1,
    tip: "Lay your index finger across the C, E and A strings at fret 3, and let the G string ring open. Moody and warm."
  },
  {
    id: "Dsus4", quality: "suspended", frets: [0, 2, 3, 0], fingers: [0, 1, 2, 0], baseFret: 1,
    tip: "G and A ring open, index on C fret 2, middle on E fret 3. It hangs in the air, itching to fall back to D."
  },
  {
    id: "A7sus4", quality: "suspended", frets: [0, 2, 0, 0], fingers: [0, 2, 0, 0], baseFret: 1,
    tip: "One fret higher than A7: middle finger on C fret 2, the other three strings open. A bright, suspended sound that loves to drop into D."
  },
  {
    id: "Cadd9", quality: "added", frets: [0, 2, 0, 3], fingers: [0, 1, 0, 3], baseFret: 1,
    tip: "Start from C, ring finger on A fret 3, and add the index on C fret 2. A modern sparkle on a familiar chord."
  }
];

/* ---- Special chords: 28 families in all twelve keys (336 shapes) ----
   The first nine are the original shelf; the rest fill in the chord types
   from UkuTabs' 27-quality chart (plus augMaj7 from Chord Library).
   Frets are listed G, C, E, A as four digits (0 = open string). Every shape
   sounds its chord tones, stays within a four-fret stretch and is shown in
   the low frets wherever the chord allows it; the finger numbers are worked
   out from the frets below. */
UKC.SPECIAL_ROOTS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
UKC.SPECIAL_ROOT_NAMES = { C: "C", Db: "D-flat", D: "D", Eb: "E-flat", E: "E", F: "F", Gb: "G-flat", G: "G", Ab: "A-flat", A: "A", Bb: "B-flat", B: "B" };

UKC.SPECIAL_FAMILIES = [
  { id: "major", label: "Major", badge: "Major", long: "major",
    blurb: "Bright and open: the root, the major third and the fifth.",
    tip: "The happy home base. Most songs start or land on a major chord, so knowing a few of these shapes in different keys goes a long way." },
  { id: "7", label: "7", badge: "Dominant 7th", long: "dominant seventh",
    blurb: "A major chord with a flat seventh: bluesy and restless.",
    tip: "It leans forward and wants to come home. Play it when a phrase needs a little push into the next chord." },
  { id: "m", label: "m", badge: "Minor", long: "minor",
    blurb: "The third is lowered by a fret, so the chord turns softer and sadder.",
    tip: "The rainy-day version of a major chord. Swap it in for the major and the whole mood changes." },
  { id: "m7", label: "m7", badge: "Minor 7th", long: "minor seventh",
    blurb: "A minor chord with a mellow flat seventh added on top.",
    tip: "Smooth and laid-back. It slips easily into soul, jazz and campfire singalongs." },
  { id: "dim", label: "dim", badge: "Diminished", long: "diminished",
    blurb: "A minor chord with the fifth lowered: tight, tense and dramatic.",
    tip: "A restless three-note chord that wants to resolve. It is the engine inside a diminished seventh, so once you spot it you will hear it everywhere." },
  { id: "aug", label: "aug", badge: "Augmented", long: "augmented",
    blurb: "The fifth is raised, so the chord sounds wide-eyed and mysterious.",
    tip: "A curious, dreamlike colour. Hold it for a moment to build a little suspense before the next chord." },
  { id: "6", label: "6", badge: "6th", long: "sixth",
    blurb: "A major chord with an added sixth: sweet and old-timey.",
    tip: "Vintage and cheerful. It loves the end of a phrase in old jazz and campfire tunes." },
  { id: "maj7", label: "maj7", badge: "Major 7th", long: "major seventh",
    blurb: "A major chord with a dreamy major seventh on top.",
    tip: "Warm and wistful, the sound of bossa nova and slow Sunday mornings." },
  { id: "9", label: "9", badge: "9th", long: "ninth",
    blurb: "A dominant seventh with the ninth stacked on top: funky and full.",
    tip: "Root, third, flat seventh and ninth on four strings, so not a single finger is wasted." },
  { id: "5", label: "5", badge: "Power chord", long: "power chord",
    blurb: "Just the root and the fifth: open, hollow and sturdy.",
    tip: "No third to make it happy or sad, just a strong frame. Great for riffs and a punchy strum." },
  { id: "m6", label: "m6", badge: "Minor 6th", long: "minor sixth",
    blurb: "A minor chord with a sweet sixth added on top.",
    tip: "That extra sixth gives a vintage, spy-film glow. Try it at the end of a sad line for a little smile." },
  { id: "dim7", label: "dim7", badge: "Diminished 7th", long: "diminished seventh",
    blurb: "Four minor thirds stacked in a row: dramatic and symmetrical.",
    tip: "Diminished sevenths repeat every three frets, so one shape covers four names. Use it as a tense bridge into the next chord." },
  { id: "m7b5", label: "m7b5", badge: "Half-diminished", long: "half-diminished seventh",
    blurb: "A minor seventh with the fifth lowered: smoky and uncertain.",
    tip: "Jazz's favourite half-diminished colour. It usually leads up to a major chord, so let it show the way." },
  { id: "aug7", label: "aug7", badge: "Augmented 7th", long: "augmented seventh",
    blurb: "An augmented triad with a flat seventh: wide-eyed and bluesy.",
    tip: "The raised fifth makes it swell and the flat seventh gives it grit. It loves to slide into a minor chord." },
  { id: "mMaj7", label: "mMaj7", badge: "Minor-major 7th", long: "minor-major seventh",
    blurb: "A minor chord with a major seventh: velvet and mysterious.",
    tip: "A spy-film chord. The major seventh floats above the minor third for a classy, slightly uneasy shine." },
  { id: "sus2", label: "sus2", badge: "Suspended 2nd", long: "suspended second",
    blurb: "The third is swapped for the second: open and airy.",
    tip: "Neither happy nor sad, just floating. It pairs beautifully with a major chord as a gentle pause before home." },
  { id: "sus4", label: "sus4", badge: "Suspended 4th", long: "suspended fourth",
    blurb: "The third is swapped for the fourth: bright and expectant.",
    tip: "It wants to fall back to the major chord. A classic way to build a little suspense before landing." },
  { id: "7sus2", label: "7sus2", badge: "7 suspended 2nd", long: "dominant seventh suspended second",
    blurb: "A suspended second chord with a flat seventh: cool and spacey.",
    tip: "It has the funk of a seventh and the openness of a sus chord, with no third to pick a mood. Try it before a minor chord." },
  { id: "7sus4", label: "7sus4", badge: "7 suspended 4th", long: "dominant seventh suspended fourth",
    blurb: "A suspended fourth chord with a flat seventh: earthy and soulful.",
    tip: "A staple of soul and gospel. It resolves beautifully down to a major chord." },
  { id: "m9", label: "m9", badge: "Minor 9th", long: "minor ninth",
    blurb: "A minor seventh with the ninth on top: rich and wistful.",
    tip: "Smooth and moody. The ninth adds a wistful glow that makes minor progressions feel like late-night films." },
  { id: "maj9", label: "maj9", badge: "Major 9th", long: "major ninth",
    blurb: "A major seventh with the ninth on top: warm and dreamy.",
    tip: "Jazzy but soft, the sound of a slow sunrise. Let the top notes ring and four strings will sound much bigger." },
  { id: "11", label: "11", badge: "11th", long: "eleventh",
    blurb: "A dominant chord with the third, eleventh and flat seventh stacked up.",
    tip: "Big, open and a little bittersweet. Play it where a dominant chord could use some extra colour." },
  { id: "m11", label: "m11", badge: "Minor 11th", long: "minor eleventh",
    blurb: "A minor chord coloured with the eleventh and a flat seventh.",
    tip: "A softer, misty cousin of the minor seventh. Leave the fifth out and the eleventh shines." },
  { id: "13", label: "13", badge: "13th", long: "thirteenth",
    blurb: "A dominant seventh with the thirteenth on top: full and funky.",
    tip: "The thirteenth gives it a smooth, grown-up sparkle. Jazz, funk and bossa nova all lean on this one." },
  { id: "m13", label: "m13", badge: "Minor 13th", long: "minor thirteenth",
    blurb: "A minor chord with the thirteenth and a flat seventh: sultry and smooth.",
    tip: "Dark and suave. The thirteenth adds sophistication to a minor chord, a favourite of jazz ballads." },
  { id: "add9", label: "add9", badge: "Add 9", long: "added ninth",
    blurb: "A major chord with an added ninth: bright and bell-like.",
    tip: "Not a seventh in sight: just a major chord with a shimmer on top. It makes simple pop progressions sound polished." },
  { id: "madd9", label: "madd9", badge: "Minor add 9", long: "minor added ninth",
    blurb: "A minor chord with an added ninth: tender and wistful.",
    tip: "A sad chord with a silver lining. The ninth adds height without losing the minor ache." },
  { id: "augMaj7", label: "augMaj7", badge: "Augmented major 7th", long: "augmented major seventh",
    blurb: "An augmented triad with a major seventh: shimmering and mysterious.",
    tip: "A rare, dreamlike colour that floats between keys. Hold it at the end of a phrase and let it hang in the air." }
];

(function () {
  // Fret shapes in root order: C, Db, D, Eb, E, F, Gb, G, Ab, A, Bb, B.
  const TABLE = {
    major: ["0003", "1114", "2220", "0331", "1402", "2010", "3121", "0232", "1343", "2100", "3211", "4322"],
    "7":   ["0001", "1112", "2223", "0334", "1202", "2310", "3424", "0212", "1023", "0100", "1211", "2322"],
    m:     ["0333", "1104", "2210", "3321", "0402", "1013", "2120", "0231", "1342", "2000", "3111", "4222"],
    m7:    ["3333", "1102", "2213", "3324", "0202", "1313", "2420", "0211", "1322", "0000", "1111", "2222"],
    dim:   ["5323", "0404", "1215", "2320", "0401", "1512", "2020", "0131", "4242", "5350", "3101", "4212"],
    aug:   ["1003", "2110", "3221", "0332", "1003", "2110", "3221", "0332", "1003", "2110", "3221", "0332"],
    "6":   ["0000", "1111", "2222", "0333", "1102", "2210", "3321", "0202", "1013", "2120", "0211", "1322"],
    maj7:  ["0002", "1113", "2224", "0335", "1302", "2410", "3524", "0222", "1033", "1100", "3210", "3322"],
    "9":   ["3203", "4314", "5425", "0314", "7647", "0310", "1421", "4530", "1021", "2132", "3243", "4354"],
    // Added from UkuTabs' 27 chord types (and augMaj7 from Chord Library), all twelve keys.
    "5":   ["0033", "1144", "2250", "3366", "4402", "5013", "6624", "0235", "8846", "2400", "3511", "4622"],
    m6:    ["2333", "1101", "2212", "3323", "0102", "1213", "2324", "0201", "1312", "2423", "0111", "1222"],
    dim7:  ["2323", "0101", "1212", "2323", "0101", "1212", "2323", "0101", "1212", "2323", "0101", "1212"],
    m7b5:  ["3323", "0102", "1213", "2324", "0201", "1312", "2423", "0111", "1222", "2333", "1101", "2212"],
    aug7:  ["1001", "2112", "3223", "4334", "1203", "2314", "3605", "0312", "1423", "0110", "1221", "4330"],
    mMaj7: ["4333", "1103", "2214", "3325", "0302", "1413", "2524", "0221", "0342", "1000", "2111", "3222"],
    sus2:  ["0233", "1344", "2200", "3311", "4422", "0013", "1124", "0230", "1341", "4400", "3011", "4122"],
    sus4:  ["0013", "1124", "0230", "1341", "4400", "3011", "4122", "0233", "1344", "2200", "3311", "4422"],
    "7sus2": ["3233", "4344", "2203", "3314", "4425", "0313", "1424", "0210", "1321", "4430", "1011", "2122"],
    "7sus4": ["0011", "1122", "2233", "3344", "2202", "3313", "4424", "0213", "1324", "0200", "1311", "4420"],
    m9:    ["5266", "4304", "5505", "6526", "0425", "0546", "1420", "3530", "3642", "4030", "3044", "4155"],
    maj9:  ["4203", "5314", "6605", "0315", "8809", "0410", "1521", "4630", "1031", "4140", "3055", "4364"],
    "11":  ["3413", "4524", "0223", "0344", "1200", "3310", "3422", "0012", "1123", "2234", "3345", "4300"],
    m11:   ["3313", "4424", "0213", "1324", "0200", "1311", "4420", "0011", "1122", "2233", "3344", "2202"],
    "13":  ["3000", "3112", "4223", "5334", "1204", "2315", "3606", "0412", "1523", "0120", "1231", "4340"],
    m13:   ["3353", "3102", "4213", "5324", "0204", "1315", "2606", "0411", "1522", "0020", "1131", "4240"],
    add9:  ["0203", "1314", "2425", "0311", "1422", "0010", "1121", "2232", "3343", "2102", "3213", "4324"],
    madd9: ["5335", "1304", "2505", "3526", "0422", "0543", "1120", "3230", "3342", "2002", "3113", "4224"],
    augMaj7: ["1002", "2113", "3224", "4335", "1303", "2504", "3525", "0322", "0443", "1110", "3220", "3332"]
  };

  // Friendly finger numbers (1 index, 2 middle, 3 ring, 4 pinky) from frets.
  // Strings at the same fret share a finger when they sit next to each other
  // (a small barre); the lowest fret can be a full index barre when no string
  // rings open. Wider gaps get a stretchier finger, the way a player reaches.
  function specialFingers(frets) {
    const distinct = Array.from(new Set(frets.filter((f) => f > 0))).sort((a, b) => a - b);
    if (!distinct.length) return [0, 0, 0, 0];
    const runs = (idx) => {
      const out = [];
      let cur = [];
      idx.forEach((i) => {
        if (!cur.length || i === cur[cur.length - 1] + 1) cur.push(i);
        else { out.push(cur); cur = [i]; }
      });
      if (cur.length) out.push(cur);
      return out;
    };
    const groups = [];
    const low = distinct[0];
    const lowIdx = frets.map((f, i) => (f === low ? i : -1)).filter((i) => i >= 0);
    const hasOpen = frets.includes(0);
    if (!hasOpen) groups.push({ fret: low, strings: lowIdx });
    else runs(lowIdx).forEach((r) => groups.push({ fret: low, strings: r }));
    for (let k = 1; k < distinct.length; k++) {
      const fr = distinct[k];
      const idx = frets.map((f, i) => (f === fr ? i : -1)).filter((i) => i >= 0);
      runs(idx).forEach((r) => groups.push({ fret: fr, strings: r }));
    }
    const n = groups.length;
    const span = distinct[distinct.length - 1] - low;
    const offs = groups.map((g) => g.fret - low);
    let nums;
    if (n === 1) nums = [1];
    else if (n === 2) nums = [1, span >= 3 ? 4 : span === 2 ? 3 : 2];
    else if (n === 3) {
      if (offs[2] === 3) nums = [1, offs[1] === 2 ? 3 : 2, 4];
      else if (offs[2] === 2 && offs[1] === 2) nums = [1, 3, 4];
      else nums = [1, 2, 3];
    } else nums = [1, 2, 3, 4];
    const fingers = [0, 0, 0, 0];
    groups.forEach((g, k) => g.strings.forEach((i) => { fingers[i] = nums[k] || k + 1; }));
    return fingers;
  }

  const list = [];
  UKC.SPECIAL_FAMILIES.forEach((family) => {
    TABLE[family.id].forEach((code, i) => {
      const root = UKC.SPECIAL_ROOTS[i];
      const frets = code.split("").map(Number);
      const pos = frets.filter((f) => f > 0);
      const minFret = Math.min.apply(null, pos);
      const maxFret = Math.max.apply(null, pos);
      list.push({
        id: root + (family.id === "major" ? "" : family.id),
        root: root,
        rootName: UKC.SPECIAL_ROOT_NAMES[root],
        family: family.id,
        familyLabel: family.badge,
        familyLong: family.long,
        frets: frets,
        fingers: specialFingers(frets),
        baseFret: maxFret <= 4 ? 1 : minFret,
        tip: family.tip
      });
    });
  });
  UKC.SPECIAL_CHORDS = list;
})();

UKC.PROGRESSIONS = [
  { id: "four", name: "The four chords", desc: "Plays a thousand songs", chords: ["C", "Am", "F", "G"], bpm: 72 },
  { id: "first", name: "First steps", desc: "Two shapes, plenty of time", chords: ["C", "Am"], bpm: 64 },
  { id: "campfire", name: "Campfire", desc: "Warm and singable", chords: ["G", "D", "Em", "C"], bpm: 78 },
  { id: "island", name: "Island breeze", desc: "A lazy sway in A minor", chords: ["Am", "F", "C", "G"], bpm: 84 },
  { id: "bluesy", name: "Bluesy shuffle", desc: "Sevenths with swagger", chords: ["C7", "F", "C7", "G7"], bpm: 76 }
];

/* Songs: [Chord] sits right before the word it lands on.
   "classic" entries are public-domain tunes and traditional songs.
   "modern" entries are original songs written for this app in modern pop
   styles (lyrics and chords are original, not copied chart songs). */
UKC.SONGS = [
  {
    id: "twinkle", title: "Twinkle, Twinkle, Little Star", origin: "Traditional", difficulty: "Easy",
    lines: [
      "[C]Twinkle, twinkle, [F]little [C]star,",
      "[F]How I [C]wonder [G7]what you [C]are.",
      "[F]Up a[C]bove the [G7]world so [C]high,",
      "[F]Like a [C]diamond [G7]in the [C]sky.",
      "",
      "[C]Twinkle, twinkle, [F]little [C]star,",
      "[F]How I [C]wonder [G7]what you [C]are."
    ]
  },
  {
    id: "row", title: "Row, Row, Row Your Boat", origin: "Traditional", difficulty: "Easy",
    lines: [
      "[C]Row, row, row your boat, [G7]gently down the stream.",
      "[C]Merrily, merrily, merrily, merrily, [G7]life is but a [C]dream."
    ]
  },
  {
    id: "frere", title: "Frère Jacques", origin: "Traditional", difficulty: "Easy",
    lines: [
      "[C]Frère Jacques, frère Jacques,",
      "[G7]Dormez-vous? [C]Dormez-vous?",
      "[F]Sonnez les matines, [C]sonnez les matines,",
      "[G7]Ding, ding, [C]dong. [G7]Ding, ding, [C]dong."
    ]
  },
  {
    id: "birthday", title: "Happy Birthday", origin: "Traditional", difficulty: "Easy",
    lines: [
      "[C]Happy birthday to you,",
      "[G7]Happy birthday to you,",
      "[C]Happy birthday dear [F]friend, [G7]happy birthday to [C]you."
    ]
  },
  {
    id: "phonelight", title: "Phone Light", origin: "Original for this app", style: "Bedroom pop", collection: "modern", difficulty: "Easy",
    lines: [
      "[C]Lights go off, the [G]kitchen's small,",
      "[Am]Phone light on the [F]fridge and wall,",
      "[C]Two left feet and [G]one good song,",
      "[Am]Turn it up and [F]sing along.",
      "",
      "[C]Neighbors sleeping, [G]curtains drawn,",
      "[Am]Barefoot sliding [F]on the floor,",
      "[C]Every little [G]glow we've got,",
      "[Am]Is more than enough to [F]light us up.",
      "",
      "[C]Hold your phone light [G]to the sky,",
      "[Am]Dance like nobody's [F]watching tonight,",
      "[C]Small little room, [G]big old sound,",
      "[Am]Spin me slowly, [F]round and round.",
      "[C]Hold your phone light [G]to the sky,",
      "[Am]We don't need the [F]world to shine,",
      "[C]You and me and [G]one small screen,",
      "[Am]Best night that I've [F]ever seen.",
      "",
      "[Am]If the battery [F]runs out soon,",
      "[C]We'll still have the [G]kitchen moon,",
      "[Am]Swaying in the [F]dark a while,",
      "[C]Nothing fancy, [G]just your smile.",
      "",
      "[C]Hold your phone light [G]to the sky,",
      "[Am]We don't need the [F]world to shine,",
      "[C]You and me and [G]one small screen,",
      "[Am]Best night that I've [F]ever seen."
    ]
  },
  {
    id: "slowsunday", title: "Slow Sunday", origin: "Original for this app", style: "Island pop", collection: "modern", difficulty: "Easy",
    lines: [
      "[Am]Coffee getting [F]cold again,",
      "[C]No one's in a [G]rush today,",
      "[Am]Sun is spilling [F]on the floor,",
      "[C]Let the morning [G]have its way.",
      "",
      "[Am]Radio in the [F]other room,",
      "[C]Playing something [G]soft and slow,",
      "[Am]Every worry's [F]at the door,",
      "[C]Knocking softly, [G]told to go.",
      "",
      "[Am]Slow Sunday, [F]nowhere to be,",
      "[C]Salt in the air and [G]sand on our feet,",
      "[Am]Water is warm and the [F]radio's low,",
      "[C]Stay in the hammock, [G]never go home.",
      "[Am]Slow Sunday, [F]nowhere to be,",
      "[C]You and the ukulele [G]next to me.",
      "",
      "[F]Let the clock [C]forget our names,",
      "[G]Let the tide [Am]decide the plans,",
      "[F]We can do it [C]all again,",
      "[G]Next Slow Sunday, [Am]my best friend.",
      "",
      "[Am]Slow Sunday, [F]nowhere to be,",
      "[C]Salt in the air and [G]sand on our feet,",
      "[Am]Slow Sunday, [F]nowhere to be,",
      "[C]You and the ukulele [G]next to me."
    ]
  },
  {
    id: "saints", title: "When the Saints Go Marching In", origin: "Traditional spiritual", difficulty: "Easy",
    lines: [
      "[C]Oh, when the saints go [F]marching [C]in,",
      "Oh, when the saints go marching [G7]in,",
      "Oh, [F]Lord, I want to [C]be in that [G7]number,",
      "When the [C]saints go [G7]marching [C]in.",
      "",
      "[C]Oh, when the stars [F]begin to [C]fall,",
      "Oh, when the stars [G7]begin to fall,",
      "Oh, [F]Lord, I want to [C]be in that [G7]number,",
      "When the [C]stars [G7]begin to [C]fall."
    ]
  },
  {
    id: "clementine", title: "Oh My Darling, Clementine", origin: "Percy Montrose", difficulty: "Easy",
    lines: [
      "[C]In a cavern, in a canyon,",
      "[F]Excavating for a [C]mine,",
      "Lived a [C]miner, forty-niner,",
      "And his [G7]daughter [C]Clementine.",
      "",
      "[C]Oh my darling, [F]oh my darling,",
      "[F]Oh my [C]darling, [G7]Clementine,",
      "You are [C]lost and gone [F]forever,",
      "[F]Dreadful [C]sorry, [G7]Clementine."
    ]
  },
  {
    id: "porchlight", title: "Porch Light", origin: "Original for this app", style: "Country pop", collection: "modern", difficulty: "Medium",
    lines: [
      "[D]Truck's been parked since [A]half past five,",
      "[Em]Screen door slapping, [G]fireflies,",
      "[D]Radio playing something [A]slow and sweet,",
      "[Em]Dust on my boots and the [G]summer heat.",
      "",
      "[D]Leave the porch light [A]on for me,",
      "[Em]I've been gone longer [G]than I meant to be,",
      "[D]Every road I'm driving [A]on,",
      "[Em]Leads me back to [G]where I belong.",
      "[D]Leave the porch light [A]on for me,",
      "[Em]Home is anywhere you're [G]waiting for me.",
      "",
      "[D]Mama's humming in the [A]kitchen light,",
      "[Em]Something 'bout a [G]long good night,",
      "[D]Gravel singing [A]under my wheels,",
      "[Em]Every mile is [G]healing what it steals.",
      "",
      "[Em]If the rain comes [G]pouring down,",
      "[D]I know where I'm [A]headed now,",
      "[Em]One more bend and [G]one more hill,",
      "[D]One more song and [A]I'll be still.",
      "",
      "[D]Leave the porch light [A]on for me,",
      "[Em]I'll be home before the [G]news at three."
    ]
  },
  {
    id: "neontuesday", title: "Neon Tuesday", origin: "Original for this app", style: "Synth pop", collection: "modern", difficulty: "Medium",
    lines: [
      "[Am]Rain on the window, [F]six o'clock train,",
      "[C]Same grey coat and the [G]same old lane,",
      "[Am]Then you send a message, [F]just one line,",
      "[C]\"Meet me downtown, [G]Tuesday night.\"",
      "",
      "[Dm]Neon in the puddles, [Em]pink and blue,",
      "[F]City's got a secret and it [G]wants us too.",
      "",
      "[F]Neon Tuesday, [G]lights are low,",
      "[Am]Every little street's got a [C]place to go,",
      "[F]Neon Tuesday, [G]don't go slow,",
      "[Am]Grab my hand and [C]let it glow,",
      "[F]We don't need a [G]holiday,",
      "[Am]Tuesday's gonna [C]take us away.",
      "",
      "[Am]Window shopping, [F]closing time,",
      "[C]Arcade lights and a [G]dime-store sign,",
      "[Am]You buy chips with your [F]last spare change,",
      "[C]We share them slowly while the [G]city wakes.",
      "",
      "[Am]Monday's already [F]far away,",
      "[C]Wednesday's only a [G]rumour they say,",
      "[Am]Tonight the whole world's [F]ours to borrow,",
      "[G]We'll worry about tomorrow, [Am]not tomorrow.",
      "",
      "[F]We don't need a [G]holiday,",
      "[Am]Tuesday's gonna [C]take us away,",
      "[F]Neon Tuesday, [G]don't go slow,",
      "[Am]Grab my hand and [C]let it glow."
    ]
  },
  {
    id: "latebus", title: "Late Bus Home", origin: "Original for this app", style: "Lo-fi ballad", collection: "modern", difficulty: "Medium",
    lines: [
      "[Em]Half past midnight, [C]bus is late,",
      "[G]Headphones humming, [D]don't you wait,",
      "[Em]Streetlights sliding [C]down the glass,",
      "[G]City breathing [D]slow at last.",
      "",
      "[Em]Late bus home, [C]nowhere to rush,",
      "[G]Rain on the window, [D]soft and hush,",
      "[Em]Every stop light's [C]just a star,",
      "[G]Take the long way, [D]here we are.",
      "[Em]Late bus home, [C]nowhere to be,",
      "[G]Just the night and [D]you and me.",
      "",
      "[Em]Ticket crumpled [C]in my hand,",
      "[G]Twenty minutes [D]behind plan,",
      "[Em]Your reflection [C]in the glass,",
      "[G]Tracing raindrops [D]as they pass.",
      "",
      "[Am]The driver hums a [C]quiet tune,",
      "[Em]The moon is following [D]us home soon,",
      "[Am]Tomorrow's gonna ask for more,",
      "[C]Tonight I'm leaving it at the [D]door.",
      "",
      "[Em]Late bus home, [C]nowhere to be,",
      "[G]Just the night and [D]you and me."
    ]
  },
  {
    id: "instantsummer", title: "Instant Summer", origin: "Original for this app", style: "Indie pop", collection: "modern", difficulty: "Medium",
    lines: [
      "[G]Bike to the corner, [D]a few coins each,",
      "[Em]Warm cans of pop and the [C]smell of the beach,",
      "[G]Shutter clicks, the [D]world goes bright,",
      "[Em]One more photo [C]of the light.",
      "",
      "[G]Instant summer, [D]shake it slow,",
      "[Em]Watch the little [C]colours show,",
      "[G]Grainy pictures, [D]golden light,",
      "[Em]Save the best ones [C]for the night.",
      "",
      "[G]Ice cream dripping [D]down my wrist,",
      "[Em]Checked the weather, [C]took the risk,",
      "[G]Flip-flops slapping [D]on the street,",
      "[Em]Sand still hiding [C]in my feet.",
      "",
      "[Em]If the rain comes, [C]let it pour,",
      "[G]We'll still dance [D]on the kitchen floor,",
      "[Em]Every season's [C]got its song,",
      "[G]This one's short but [D]twice as strong.",
      "",
      "[G]Instant summer, [D]shake it slow,",
      "[Em]Watch the little [C]colours show."
    ]
  },
  {
    id: "mountain", title: "She'll Be Coming Round the Mountain", origin: "Traditional", difficulty: "Medium",
    lines: [
      "[C]She'll be coming round the mountain when she comes,",
      "She'll be coming round the mountain when she [G]comes,",
      "[C]She'll be coming round the mountain, she'll be [F]coming round the mountain,",
      "[C]She'll be [G]coming round the mountain when she [C]comes."
    ]
  },
  {
    id: "susanna", title: "Oh! Susanna", origin: "Stephen Foster", difficulty: "Medium",
    lines: [
      "[C]I come from Alabama with my banjo on my knee,",
      "[G7]I'm going to Louisiana, my true love for to see.",
      "[C]It rained all night the day I left, the weather it was dry,",
      "The [G7]sun so hot I froze to death, Susanna don't you [C]cry.",
      "",
      "[C]Oh, Susanna, [F]oh don't you [C]cry for me,",
      "I've [G7]come from Alabama with my banjo on my [C]knee."
    ]
  },
  {
    id: "grace", title: "Amazing Grace", origin: "Traditional", difficulty: "Medium",
    lines: [
      "[C]Amazing grace, how [F]sweet the [C]sound,",
      "That [G]saved a wretch like [C]me.",
      "[C]I once was lost, but [F]now am [C]found,",
      "Was [G7]blind but [C]now I see."
    ]
  },
  {
    id: "jingle", title: "Jingle Bells", origin: "Traditional", difficulty: "Medium",
    lines: [
      "[C]Jingle bells, jingle bells, jingle all the way,",
      "[F]Oh what fun it [C]is to ride in a [G7]one-horse open [C]sleigh, hey!",
      "[C]Jingle bells, jingle bells, jingle all the way,",
      "[F]Oh what fun it [C]is to ride in a [G7]one-horse open [C]sleigh."
    ]
  },
  {
    id: "camptown", title: "Camptown Races", origin: "Stephen Foster", difficulty: "Medium",
    lines: [
      "[C]Camptown ladies sing this song,",
      "[G7]Doo-dah, doo-dah!",
      "[C]Camptown racetrack five miles long,",
      "[G7]Oh, doo-dah [C]day!",
      "",
      "[C]Goin' to run all night,",
      "[F]Goin' to [C]run all [G7]day,",
      "I [C]bet my money on the bobtail nag,",
      "[G7]Somebody bet on the [C]bay."
    ]
  },
  {
    id: "railroad", title: "I've Been Working on the Railroad", origin: "Traditional", difficulty: "Medium",
    lines: [
      "[C]I've been working on the railroad,",
      "All the live-long [G7]day.",
      "[C]I've been working on the railroad,",
      "Just to [G7]pass the time [C]away.",
      "[F]Can't you hear the whistle blowing?",
      "[C]Rise up so early in the morn.",
      "[F]Can't you hear the captain shouting,",
      "[G7]\"Dinah, blow your [C]horn!\"",
      "",
      "[C]Dinah, won't you blow,",
      "Dinah, won't you blow,",
      "Dinah, won't you [G7]blow your horn?",
      "[C]Dinah, won't you blow,",
      "Dinah, won't you blow,",
      "[G7]Dinah, won't you [C]blow your horn?"
    ]
  },
  {
    id: "riverside", title: "Down by the Riverside", origin: "Traditional spiritual", difficulty: "Easy",
    lines: [
      "[C]I'm gonna lay down my sword and shield,",
      "Down by the [F]riverside,",
      "[C]Down by the riverside,",
      "Down by the [G7]riverside.",
      "[C]I'm gonna lay down my sword and shield,",
      "Down by the [F]riverside,",
      "[C]Study war no [G7]more.",
      "",
      "I [C]ain't gonna study war no [F]more,",
      "I [C]ain't gonna study war no [G7]more,",
      "I [C]ain't gonna study war no [F]more,",
      "[C]Study war no [G7]more."
    ]
  },
  {
    id: "auldlangsyne", title: "Auld Lang Syne", origin: "Traditional Scottish", difficulty: "Medium",
    lines: [
      "[C]Should auld acquaintance [F]be forgot,",
      "And [C]never brought to [G7]mind?",
      "Should [C]auld acquaintance [F]be forgot,",
      "And [C]days of [G7]auld lang [C]syne?",
      "",
      "For [C]auld lang syne, my [F]dear,",
      "For [C]auld lang syne,",
      "We'll [F]take a cup of [C]kindness yet,",
      "For [G7]auld lang [C]syne."
    ]
  }
];

UKC.TUNING = [
  { name: "G", note: "G4", freq: 392.00, hint: "high G, the cheeky top string" },
  { name: "C", note: "C4", freq: 261.63, hint: "the lowest note, middle C" },
  { name: "E", note: "E4", freq: 329.63, hint: "the warm one in the middle" },
  { name: "A", note: "A4", freq: 440.00, hint: "concert pitch, the easy reference" }
];

/* ==========================================================================
   The belt path
   20 belts, in order from White to Black. Each belt is one unit of 8 varied
   levels with its own learning point. Finish a level with 2 stars or more
   and it counts towards the belt; all 8 counted levels earn the belt.
   ========================================================================== */

UKC.LEVELS_PER_BELT = 8;

/* Strum feels. "down" is the classic one-relaxed-strum-and-let-it-ring.
   The other two repeat every bar: "beats" is a down-strum on each beat and
   "island" is the sing-along favourite D D U U D U. */
UKC.STRUM_PATTERNS = {
  down: {
    label: "Let ring",
    hint: "One relaxed down-strum on each new chord, then let it ring.",
    arrows: ["↓"],
    beats: [0],
    strums: null
  },
  beats: {
    label: "Steady beats",
    hint: "A down-strum on every beat: one, two, three, four.",
    arrows: ["↓", "↓", "↓", "↓"],
    beats: [0, 1, 2, 3],
    strums: [
      { at: 0, up: false }, { at: 1, up: false }, { at: 2, up: false }, { at: 3, up: false }
    ]
  },
  island: {
    label: "Island strum",
    hint: "Down, down-up, up-down-up. The classic island feel.",
    arrows: ["↓", "↓", "↑", "↑", "↓", "↑"],
    beats: [0, 1, 1.5, 2.5, 3, 3.5],
    strums: [
      { at: 0, up: false }, { at: 1, up: false }, { at: 1.5, up: true },
      { at: 2.5, up: true }, { at: 3, up: false }, { at: 3.5, up: true }
    ]
  }
};

/* Strum room: the most popular 4/4 strum patterns, written on one bar of
   eight eighth-note steps: 1 & 2 & 3 & 4 &.
   "D" = down-strum, "U" = up-strum, "X" = chuck (a muted percussive slap) and
   "" = the hand keeps swinging but misses the strings. Down-strums sit on the
   beats (steps 0, 2, 4, 6) and up-strums between them (steps 1, 3, 5, 7);
   a chuck can take either place. "level" is the difficulty badge and "top"
   is an optional extra badge. "mnemonic" is the shorthand songbooks use. */
UKC.STRUM_LIBRARY = [
  {
    id: "alldown", name: "All downs", level: "Start here", mnemonic: "D D D D",
    blurb: "One down-strum on every beat. The very first strum, and still the backbone of a thousand songs.",
    tip: "Count one, two, three, four out loud and let each strum land on the number.",
    slots: ["D", "", "D", "", "D", "", "D", ""]
  },
  {
    id: "downup", name: "Down-up", level: "Start here", mnemonic: "D U D U D U D U",
    blurb: "Down on the beat, up between the beats. Keeps your hand swinging like a pendulum, and every other pattern is built on it.",
    tip: "Keep your hand moving all the time. The up-strums should be lighter than the downs.",
    slots: ["D", "U", "D", "U", "D", "U", "D", "U"]
  },
  {
    id: "ddu", name: "Down, down-up", level: "Easy", mnemonic: "D DU D DU",
    blurb: "Down on each beat with a little up-strum after beats 2 and 4. A bouncy campfire favourite.",
    tip: "Your hand still swings up after beats 1 and 3, it just misses the strings.",
    slots: ["D", "", "D", "U", "D", "", "D", "U"]
  },
  {
    id: "everywhere", name: "Everywhere strum", level: "Easy", mnemonic: "D DU UD",
    blurb: "Down, down-up, up-down. Simple, syncopated, and it turns up everywhere: ballads, pop and campfire songs.",
    tip: "There is no down-strum on beat 3. Keep the hand moving and let the up-strum lift the bar.",
    slots: ["D", "", "D", "U", "", "U", "D", ""]
  },
  {
    id: "island", name: "Island strum", level: "Easy", top: "Most popular", mnemonic: "D DU UDU",
    blurb: "Down, down-up, up-down-up. The classic ukulele strum and the go-to for sing-alongs and campfire classics.",
    tip: "Beat 3 is silent on the way down. Your hand keeps moving and catches the strings on the way up.",
    slots: ["D", "", "D", "U", "", "U", "D", "U"]
  },
  {
    id: "driving", name: "Driving 4/4", level: "Intermediate", mnemonic: "D D DU DU",
    blurb: "Steady downs for the first half, then a busy down-up-down-up finish. A driving pulse for pop and rock.",
    tip: "Keep the first two beats calm so the busy second half has somewhere to go.",
    slots: ["D", "", "D", "", "D", "U", "D", "U"]
  },
  {
    id: "busy", name: "Busy upbeat", level: "Intermediate", mnemonic: "D DU DU DU",
    blurb: "Almost constant down-up once it gets going. Suits faster, upbeat songs.",
    tip: "Start slower than you think you need. Even up-strums are what make this one sparkle.",
    slots: ["D", "", "D", "U", "D", "U", "D", "U"]
  },
  {
    id: "downchuck", name: "Down-chuck", level: "Intermediate", mnemonic: "D X D X",
    blurb: "A down-strum on 1 and 3, a muted chuck on 2 and 4. Turns your strum into a little drum kit.",
    tip: "Rest the side of your strumming hand on the strings so the chuck goes thunk, not ring.",
    slots: ["D", "", "X", "", "D", "", "X", ""]
  },
  {
    id: "chuck24", name: "Chuck on 2 and 4", level: "Advanced", mnemonic: "DU XU DU XU",
    blurb: "Down-up on every beat, with a chuck on beats 2 and 4 for a built-in backbeat.",
    tip: "Keep the down-up hand swinging. The chuck simply replaces the down-strum on beats 2 and 4.",
    slots: ["D", "U", "X", "U", "D", "U", "X", "U"]
  },
  {
    id: "offbeat", name: "Reggae off-beat", level: "Advanced", mnemonic: "- U - U - U - U",
    blurb: "Only the up-strums on the ands. The beats stay quiet, which is exactly the point.",
    tip: "Count one and two and three and four and, and only touch the strings on the ands.",
    slots: ["", "U", "", "U", "", "U", "", "U"]
  }
];

/* Plan shorthand: chords as a space-separated string, bars per chord,
   rounds through the loop, strum pattern, and a short level name. */
function L(chords, bars, rounds, pattern, name) {
  return { chords: chords.split(" "), bars: bars, rounds: rounds, pattern: pattern || "down", name: name || "", test: false };
}
function T(chords, bars, rounds, pattern, name) {
  return { chords: chords.split(" "), bars: bars, rounds: rounds, pattern: pattern || "down", name: name || "Belt test", test: true };
}

UKC.BELTS = [
  {
    id: "white", name: "White", colour: "#FFFFFF",
    title: "First steps",
    focus: "Meet your first two shapes, C and Am. One finger each, then find the beat and a little island sway.",
    bpm: [54, 72],
    plan: [
      L("C Am", 2, 1, "down", "Meet the pair"),
      L("C Am", 2, 1, "beats", "Steady beats"),
      L("C Am", 1, 2, "down", "Switch drill"),
      L("C Am", 2, 1, "island", "Island sway"),
      L("Am C", 1, 2, "down", "Start on Am"),
      L("C Am", 1, 2, "beats", "Beat by beat"),
      L("C Am", 2, 2, "down", "Full loop twice"),
      T("C Am", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "ivory", name: "Ivory", colour: "#F3E9CE",
    title: "Anchor finger",
    focus: "Swap between C and F while your index finger keeps its place on the E string. Then bring Am along for the ride.",
    bpm: [56, 74],
    plan: [
      L("C F", 2, 1, "down", "Anchor pair"),
      L("C F", 2, 1, "beats", "Keep the pulse"),
      L("C F Am", 2, 1, "down", "Bring in Am"),
      L("C F", 1, 2, "down", "Quick switches"),
      L("C F Am", 2, 1, "island", "Island colours"),
      L("Am C F", 1, 2, "beats", "Start on Am"),
      L("C F Am", 1, 3, "down", "Three in a row"),
      T("C F Am", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "pink", name: "Pink", colour: "#F48FB1",
    title: "Three's a charm",
    focus: "The three chords that carry a thousand songs: C, F and G, changing cleanly between every one.",
    bpm: [58, 76],
    plan: [
      L("C G", 2, 1, "down", "Open pair"),
      L("C G", 2, 1, "beats", "Steady beats"),
      L("C F G", 2, 1, "down", "All three, slow"),
      L("F G", 1, 2, "down", "Switch drill"),
      L("C F G", 1, 2, "island", "Island strum"),
      L("G C F", 1, 2, "beats", "Start on G"),
      L("C F G", 1, 3, "down", "Dress rehearsal"),
      T("C F G", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "coral", name: "Coral", colour: "#FF7A6B",
    title: "The magic four",
    focus: "Link C, Am, F and G in the famous four-chord loop that plays a thousand songs.",
    bpm: [60, 80],
    plan: [
      L("C Am", 2, 1, "down", "Meet the pair"),
      L("C Am F", 2, 1, "beats", "Three's company"),
      L("C Am F G", 2, 1, "down", "Whole loop, slow"),
      L("Am F", 1, 2, "down", "Switch drill"),
      L("C Am F G", 1, 2, "down", "One bar each"),
      L("C Am F G", 1, 2, "beats", "Steady beats"),
      L("F G C Am", 1, 2, "island", "Island strum"),
      T("C Am F G", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "peach", name: "Peach", colour: "#FFB07C",
    title: "Campfire glow",
    focus: "A warm campfire loop in G, including a relaxed trip up the neck for Em.",
    bpm: [60, 82],
    plan: [
      L("G C", 2, 1, "down", "Two old friends"),
      L("G C", 2, 1, "beats", "Steady beats"),
      L("G Em C", 2, 1, "down", "Climb to Em"),
      L("G D", 1, 2, "down", "Switch drill"),
      L("G Em C D", 2, 1, "down", "Whole loop, slow"),
      L("G Em C D", 1, 2, "beats", "One bar each"),
      L("Em C G D", 1, 2, "island", "Island strum"),
      T("G Em C D", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "red", name: "Red", colour: "#E23D4B",
    title: "Lucky sevens",
    focus: "Bluesy seventh chords. C7, G7, A7 and D7 add colour and give your little finger some honest work.",
    bpm: [62, 84],
    plan: [
      L("C7 G7", 2, 1, "down", "Meet the sevens"),
      L("C7 G7", 2, 1, "beats", "Steady beats"),
      L("C7 G7 A7", 2, 1, "down", "Add A7"),
      L("G7 D7", 1, 2, "down", "Switch drill"),
      L("C7 G7 A7 D7", 2, 1, "down", "Whole loop, slow"),
      L("C7 G7 A7 D7", 1, 2, "beats", "One bar each"),
      L("A7 D7 C7 G7", 1, 2, "island", "Island blues"),
      T("C7 G7 A7 D7", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "crimson", name: "Crimson", colour: "#B3123A",
    title: "Minor moods",
    focus: "The wistful A minor family: Am and Dm, with E7 pulling the loop back home.",
    bpm: [60, 82],
    plan: [
      L("Am Dm", 2, 1, "down", "Minor pair"),
      L("Am Dm", 2, 1, "beats", "Gentle pulse"),
      L("Am Dm E7", 2, 1, "down", "Add E7"),
      L("Am E7", 1, 2, "down", "Switch drill"),
      L("Am Dm E7", 2, 1, "island", "Island mood"),
      L("Dm E7 Am", 1, 2, "beats", "Start on Dm"),
      L("Am Dm E7", 1, 3, "down", "Dress rehearsal"),
      T("Am Dm E7", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "maroon", name: "Maroon", colour: "#7A1F32",
    title: "Key of A",
    focus: "Bright, open chords in A major. E7 is your gateway, and it leads straight back to A.",
    bpm: [62, 84],
    plan: [
      L("A D", 2, 1, "down", "Meet the pair"),
      L("A D", 2, 1, "beats", "Steady beats"),
      L("A D E7", 2, 1, "down", "Add E7"),
      L("A E7", 1, 2, "down", "Switch drill"),
      L("A D E7", 2, 1, "island", "Island lift"),
      L("D E7 A", 1, 2, "beats", "Start on D"),
      L("A D E7", 1, 3, "down", "Dress rehearsal"),
      T("A D E7", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "orange", name: "Orange", colour: "#F28A1F",
    title: "Barre bootcamp",
    focus: "Build index-finger barre strength with F, Fm and Bb, from two strings up to three.",
    bpm: [58, 80],
    plan: [
      L("F Bb", 2, 1, "down", "Two barres"),
      L("F Fm", 2, 1, "down", "F to Fm"),
      L("F Fm Bb", 2, 1, "beats", "Barre trio, pulsing"),
      L("Fm Bb", 1, 2, "down", "Switch drill"),
      L("F Bb Fm", 2, 1, "island", "Island bootcamp"),
      L("Bb F Fm", 1, 2, "down", "Start on Bb"),
      L("F Fm Bb", 1, 3, "beats", "Barre stamina"),
      T("F Fm Bb", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "amber", name: "Amber", colour: "#FFB81F",
    title: "One bar at a time",
    focus: "The chords you know, but every chord now lasts a single bar. Same shapes, a new rhythm to keep steady.",
    bpm: [64, 88],
    plan: [
      L("C G", 2, 1, "down", "Warm up, slow"),
      L("C G", 1, 2, "down", "One bar each"),
      L("C G Am", 1, 2, "beats", "Steady beats"),
      L("Am F", 1, 2, "down", "Switch drill"),
      L("C G Am F", 1, 2, "down", "Whole loop"),
      L("C G Am F", 1, 2, "beats", "Four on the floor"),
      L("F C G Am", 1, 2, "island", "Island strum"),
      T("C G Am F", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "yellow", name: "Yellow", colour: "#FFD93B",
    title: "Sunny in G",
    focus: "The whole G major family in one bright loop: G, Em, C and D7.",
    bpm: [64, 88],
    plan: [
      L("G Em", 2, 1, "down", "Sunny pair"),
      L("G Em", 2, 1, "beats", "Steady beats"),
      L("G Em C", 2, 1, "down", "Add C"),
      L("C D7", 1, 2, "down", "Switch drill"),
      L("G Em C D7", 2, 1, "down", "Whole loop, slow"),
      L("G Em C D7", 1, 2, "beats", "One bar each"),
      L("Em C G D7", 1, 2, "island", "Island strum"),
      T("G Em C D7", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "lime", name: "Lime", colour: "#B4E03A",
    title: "Major meets minor",
    focus: "Hear how major and minor chords share one key: C, Am, Dm and G7, all at home in C major.",
    bpm: [64, 88],
    plan: [
      L("C Am", 2, 1, "down", "Major, then minor"),
      L("C Am Dm", 2, 1, "beats", "Minor turn"),
      L("Dm G7", 2, 1, "down", "The pull home"),
      L("Dm G7", 1, 2, "down", "Switch drill"),
      L("C Am Dm G7", 2, 1, "down", "Whole loop, slow"),
      L("C Am Dm G7", 1, 2, "beats", "One bar each"),
      L("Am Dm G7 C", 1, 2, "island", "Island strum"),
      T("C Am Dm G7", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "green", name: "Green", colour: "#2FA35C",
    title: "Folk festival",
    focus: "A five-chord folk loop with G, D, Em, C and Am, finished off with a proper festival strum.",
    bpm: [66, 90],
    plan: [
      L("G D", 2, 1, "down", "Campfire pair"),
      L("G D Em", 2, 1, "beats", "Three-strum folk"),
      L("G D Em C", 2, 1, "down", "Whole loop, slow"),
      L("C Am", 1, 2, "down", "Switch drill"),
      L("G D Em C Am", 2, 1, "down", "Five chords, ringing"),
      L("G D Em C Am", 1, 2, "beats", "One bar each"),
      L("G D Em C Am", 1, 2, "island", "Folk festival strum"),
      T("G D Em C Am", 1, 3, "down", "Belt test")
    ]
  },
  {
    id: "teal", name: "Teal", colour: "#12958C",
    title: "Blues turnaround",
    focus: "A bluesy turnaround with C7, F, Fm and G7. Listen for the F to Fm colour change; one finger makes all the drama.",
    bpm: [62, 84],
    plan: [
      L("C7 F", 2, 1, "down", "Blues pair"),
      L("C7 F Fm", 2, 1, "down", "The F to Fm slide"),
      L("C7 F Fm G7", 2, 1, "beats", "Pulse turnaround"),
      L("F Fm", 1, 2, "down", "Switch drill"),
      L("C7 F Fm G7", 1, 2, "down", "One bar each"),
      L("C7 F Fm G7", 1, 2, "beats", "Steady blues"),
      L("F Fm C7 G7", 1, 2, "island", "Island shuffle"),
      T("C7 F Fm G7", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "cyan", name: "Cyan", colour: "#1FC3DE",
    title: "Jazz cafe",
    focus: "Jazzy ii-V-I colours: Dm, G7, C and A7, the cosy turnaround that rounds off a thousand standards.",
    bpm: [64, 88],
    plan: [
      L("Dm G7", 2, 1, "down", "Two-five"),
      L("Dm G7 C", 2, 1, "down", "Two-five-one"),
      L("Dm G7 C", 2, 1, "beats", "Cafe pulse"),
      L("C A7", 1, 2, "down", "Switch drill"),
      L("Dm G7 C A7", 2, 1, "down", "Whole loop, slow"),
      L("Dm G7 C A7", 1, 2, "beats", "One bar each"),
      L("Dm G7 C A7", 1, 2, "island", "Island jazz"),
      T("Dm G7 C A7", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "blue", name: "Blue", colour: "#2F6BEB",
    title: "D major shine",
    focus: "A bright key with a little extra sparkle: D, A7, D7 and G. Your pinky earns its keep on D7.",
    bpm: [66, 90],
    plan: [
      L("D A7", 2, 1, "down", "D and its seventh"),
      L("D A7 D7", 2, 1, "beats", "Seventh sparkle"),
      L("D A7 D7 G", 2, 1, "down", "Whole loop, slow"),
      L("D7 G", 1, 2, "down", "Switch drill"),
      L("D A7 D7 G", 1, 2, "down", "One bar each"),
      L("D A7 D7 G", 1, 2, "beats", "Steady beats"),
      L("A7 D7 G D", 1, 2, "island", "Island strum"),
      T("D A7 D7 G", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "indigo", name: "Indigo", colour: "#4A3DC0",
    title: "Night drive",
    focus: "The emotional vi-IV-I-V loop in G: Em, C, G and D. Smooth changes, steady pulse, a little moonlight.",
    bpm: [66, 92],
    plan: [
      L("Em C", 2, 1, "down", "Two chords, night air"),
      L("Em C G", 2, 1, "beats", "Night pulse"),
      L("Em C G D", 2, 1, "down", "Whole loop, slow"),
      L("G D", 1, 2, "down", "Switch drill"),
      L("Em C G D", 1, 2, "down", "One bar each"),
      L("Em C G D", 1, 2, "beats", "Steady drive"),
      L("C G D Em", 1, 2, "island", "Island drive"),
      T("Em C G D", 1, 4, "down", "Belt test")
    ]
  },
  {
    id: "violet", name: "Violet", colour: "#8B46C9",
    title: "Full colour",
    focus: "Five shapes from across the library join forces: F, Bb, C7, Dm and Am, barres and all.",
    bpm: [64, 90],
    plan: [
      L("F Bb", 2, 1, "down", "Barre pair"),
      L("F Bb C7", 2, 1, "down", "Full colour trio"),
      L("Dm Am", 2, 1, "beats", "Minor corner"),
      L("F Bb C7 Dm", 2, 1, "down", "Four colours, slow"),
      L("F Bb C7 Dm Am", 1, 2, "down", "One bar each"),
      L("F Bb C7 Dm Am", 1, 2, "beats", "Steady palette"),
      L("Bb C7 Dm Am F", 1, 2, "island", "Island gallery"),
      T("F Bb C7 Dm Am", 1, 3, "down", "Belt test")
    ]
  },
  {
    id: "gray", name: "Gray", colour: "#8C919B",
    title: "Speed and stamina",
    focus: "Short one-bar changes at a brisk pace. Six chords, no time to overthink, all in the fingers.",
    bpm: [72, 104],
    plan: [
      L("C G Am", 1, 2, "down", "Warm up, one bar"),
      L("F Dm E7", 1, 2, "down", "The other three"),
      L("C G Am F", 1, 2, "beats", "Four-chord sprint"),
      L("Dm E7", 1, 2, "down", "Switch drill"),
      L("C G Am F Dm E7", 1, 2, "down", "All six, steady"),
      L("C G Am F Dm E7", 1, 2, "beats", "Stamina beats"),
      L("E7 F Dm C Am G", 1, 2, "island", "Island sprint"),
      T("C G Am F Dm E7", 1, 3, "down", "Belt test")
    ]
  },
  {
    id: "black", name: "Black", colour: "#1D1A17",
    title: "Black belt recital",
    focus: "The grand tour: all fifteen chords of the belt path in one loop, one bar each. This is the one you tell people about.",
    bpm: [72, 100],
    plan: [
      L("C Am F G Em", 1, 1, "down", "First five"),
      L("D Dm E7 A C7", 1, 1, "down", "Second five"),
      L("G7 A7 D7 Fm Bb", 1, 1, "down", "Last five"),
      L("C Am F G Em D Dm E7", 1, 1, "island", "Island climb"),
      L("C Am F G Em D Dm E7 A C7", 1, 1, "down", "Ten in a row"),
      L("C Am F G Em D Dm E7 A C7 G7 A7 D7 Fm Bb", 1, 1, "down", "All fifteen, once"),
      L("C Am F G Em D Dm E7 A C7 G7 A7 D7 Fm Bb", 1, 1, "beats", "Dress rehearsal"),
      T("C Am F G Em D Dm E7 A C7 G7 A7 D7 Fm Bb", 1, 2, "down", "Belt test")
    ]
  }
];

/* Each belt's 8 levels come from its plan. Tempo climbs steadily from the
   belt's starting BPM to its finishing BPM across the eight levels. */
UKC.buildLevels = function () {
  const levels = [];
  const per = UKC.LEVELS_PER_BELT;
  UKC.BELTS.forEach((belt, unitIndex) => {
    for (let i = 0; i < per; i++) {
      const spec = belt.plan[i];
      const rawBpm = belt.bpm[0] + ((belt.bpm[1] - belt.bpm[0]) * i) / (per - 1);
      const bpm = Math.max(40, Math.round(rawBpm / 2) * 2);
      const chords = spec.chords.slice();
      const bars = spec.bars;
      const rounds = spec.rounds;
      const pattern = spec.pattern || "down";
      const beats = rounds * chords.length * bars * 4;
      levels.push({
        key: `${unitIndex}-${i}`,
        unitIndex: unitIndex,
        index: i,
        belt: belt.id,
        beltName: belt.name,
        name: spec.name || (spec.test ? "Belt test" : ""),
        chords: chords,
        bpm: bpm,
        bars: bars,
        rounds: rounds,
        pattern: pattern,
        beats: beats,
        seconds: Math.round((beats * 60) / bpm),
        isTest: !!spec.test
      });
    }
  });
  return levels;
};

UKC.LEVELS = UKC.buildLevels();
