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
  }
];

UKC.PROGRESSIONS = [
  { id: "four", name: "The four chords", desc: "Plays a thousand songs", chords: ["C", "Am", "F", "G"], bpm: 72 },
  { id: "first", name: "First steps", desc: "Two shapes, plenty of time", chords: ["C", "Am"], bpm: 64 },
  { id: "campfire", name: "Campfire", desc: "Warm and singable", chords: ["G", "D", "Em", "C"], bpm: 78 },
  { id: "island", name: "Island breeze", desc: "A lazy sway in A minor", chords: ["Am", "F", "C", "G"], bpm: 84 },
  { id: "bluesy", name: "Bluesy shuffle", desc: "Sevenths with swagger", chords: ["C7", "F", "C7", "G7"], bpm: 76 }
];

/* Songs: [Chord] sits right before the word it lands on. Public domain tunes. */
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
    focus: "The grand tour: all fifteen chords from the library in one loop, one bar each. This is the one you tell people about.",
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
