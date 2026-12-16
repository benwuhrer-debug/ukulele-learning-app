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
   20 belts, in order from White to Black. Each belt is one unit of 15
   practice levels with its own learning point. Finish a level with 2 stars
   or more and it counts towards the belt; 15 counted levels in a unit earn
   that unit's belt.
   ========================================================================== */

UKC.LEVELS_PER_BELT = 15;

UKC.BELTS = [
  {
    id: "white", name: "White", colour: "#FFFFFF",
    title: "First steps",
    focus: "Meet your first two shapes, C and Am. One finger each, and a steady down-strum on every bar.",
    tip: "Strum down on beat one and let all four strings ring.",
    chords: ["C", "Am"], bpm: [54, 68], bars: [2, 2, 2], rounds: [2, 3, 3], ladder: [2, 2, 2], testRounds: 4
  },
  {
    id: "ivory", name: "Ivory", colour: "#F3E9CE",
    title: "Anchor finger",
    focus: "Swap between C and F while your index finger keeps its place on the E string. Then bring Am along for the ride.",
    tip: "Keep that index finger planted; only the other fingers move.",
    chords: ["C", "F", "Am"], bpm: [56, 72], bars: [2, 2, 1], rounds: [2, 3, 3]
  },
  {
    id: "pink", name: "Pink", colour: "#F48FB1",
    title: "Three's a charm",
    focus: "The three chords that carry a thousand songs: C, F and G, changing cleanly between every one.",
    tip: "Say the next chord name in your head one bar early.",
    chords: ["C", "F", "G"], bpm: [58, 76], bars: [2, 2, 1], rounds: [2, 3, 3]
  },
  {
    id: "coral", name: "Coral", colour: "#FF7A6B",
    title: "The magic four",
    focus: "Link C, Am, F and G in the famous four-chord loop that plays a thousand songs.",
    tip: "When you miss a change, let it go and catch the next one.",
    chords: ["C", "Am", "F", "G"], bpm: [60, 80], bars: [2, 2, 1], rounds: [2, 3, 3]
  },
  {
    id: "peach", name: "Peach", colour: "#FFB07C",
    title: "Campfire glow",
    focus: "A warm campfire loop in G, including a relaxed trip up the neck for Em.",
    tip: "Slide your whole hand towards the body for Em, thumb light on the back.",
    chords: ["G", "Em", "C", "D"], bpm: [60, 82], bars: [2, 2, 1], rounds: [2, 3, 3]
  },
  {
    id: "red", name: "Red", colour: "#E23D4B",
    title: "Lucky sevens",
    focus: "Bluesy seventh chords. C7, G7, A7 and D7 add colour and give your little finger some honest work.",
    tip: "D7 is the stretch: three fingers on fret two, pinky on the A string, fret three.",
    chords: ["C7", "G7", "A7", "D7"], bpm: [62, 84], bars: [2, 2, 1], rounds: [2, 3, 3]
  },
  {
    id: "crimson", name: "Crimson", colour: "#B3123A",
    title: "Minor moods",
    focus: "The wistful A minor family: Am and Dm, with E7 pulling the loop back home.",
    tip: "Let the minor chords ring a little longer; they enjoy the attention.",
    chords: ["Am", "Dm", "E7"], bpm: [60, 82], bars: [2, 2, 1], rounds: [2, 3, 3]
  },
  {
    id: "maroon", name: "Maroon", colour: "#7A1F32",
    title: "Key of A",
    focus: "Bright, open chords in A major. E7 is your gateway, and it leads straight back to A.",
    tip: "A and E7 share the same two fret positions, just on different strings.",
    chords: ["A", "D", "E7"], bpm: [62, 84], bars: [2, 2, 1], rounds: [2, 3, 3]
  },
  {
    id: "orange", name: "Orange", colour: "#F28A1F",
    title: "Barre bootcamp",
    focus: "Build index-finger barre strength with F, Fm and Bb, from two strings up to three.",
    tip: "Roll your index finger slightly onto its bony edge. It presses cleaner than the soft side.",
    chords: ["F", "Fm", "Bb"], bpm: [58, 80], bars: [2, 2, 1], rounds: [2, 2, 3]
  },
  {
    id: "amber", name: "Amber", colour: "#FFB81F",
    title: "One bar at a time",
    focus: "The chords you know, but every chord now lasts a single bar. Same shapes, a new rhythm to keep steady.",
    tip: "Count out loud: one, two, three, four. The change lands on one.",
    chords: ["C", "G", "Am", "F"], bpm: [64, 88], bars: [1, 1, 1], ladder: [2, 3, 4], rounds: [2, 3, 3]
  },
  {
    id: "yellow", name: "Yellow", colour: "#FFD93B",
    title: "Sunny in G",
    focus: "The whole G major family in one bright loop: G, Em, C and D7.",
    tip: "G to Em is only a small hand shift. Let your fingers stay curved and close to the strings.",
    chords: ["G", "Em", "C", "D7"], bpm: [64, 88], bars: [2, 2, 1], ladder: [2, 3, 4], rounds: [2, 2, 3]
  },
  {
    id: "lime", name: "Lime", colour: "#B4E03A",
    title: "Major meets minor",
    focus: "Hear how major and minor chords share one key: C, Am, Dm and G7, all at home in C major.",
    tip: "Listen to how G7 makes your ear expect C. That pull is the whole trick behind songs.",
    chords: ["C", "Am", "Dm", "G7"], bpm: [64, 88], bars: [2, 2, 1], ladder: [2, 3, 4], rounds: [2, 2, 3]
  },
  {
    id: "green", name: "Green", colour: "#2FA35C",
    title: "Folk festival",
    focus: "A five-chord folk loop with G, D, Em, C and Am. More shapes to remember, same steady beat.",
    tip: "Five chords is a lot at first. Let the diagram on the ring be your reminder, not your nerves.",
    chords: ["G", "D", "Em", "C", "Am"], bpm: [66, 90], bars: [2, 2, 1], ladder: [3, 4, 5], rounds: [2, 2, 3]
  },
  {
    id: "teal", name: "Teal", colour: "#12958C",
    title: "Blues turnaround",
    focus: "A bluesy turnaround with C7, F, Fm and G7. Listen for the F to Fm colour change; one finger makes all the drama.",
    tip: "F to Fm is a single finger lift and move. Same hand shape, sadder shade.",
    chords: ["C7", "F", "Fm", "G7"], bpm: [62, 84], bars: [2, 2, 1], ladder: [2, 3, 4], rounds: [2, 3, 3]
  },
  {
    id: "cyan", name: "Cyan", colour: "#1FC3DE",
    title: "Jazz cafe",
    focus: "Jazzy ii-V-I colours: Dm, G7, C and A7, the cosy turnaround that rounds off a thousand standards.",
    tip: "Dm to G7 is a small step; G7 to C is the homecoming. A7 adds the wink at the end.",
    chords: ["Dm", "G7", "C", "A7"], bpm: [64, 88], bars: [2, 2, 1], ladder: [2, 3, 4], rounds: [2, 3, 3]
  },
  {
    id: "blue", name: "Blue", colour: "#2F6BEB",
    title: "D major shine",
    focus: "A bright key with a little extra sparkle: D, A7, D7 and G. Your pinky earns its keep on D7.",
    tip: "Keep your thumb behind the neck near the middle. It gives every finger more reach.",
    chords: ["D", "A7", "D7", "G"], bpm: [66, 90], bars: [2, 2, 1], ladder: [2, 3, 4], rounds: [2, 3, 3]
  },
  {
    id: "indigo", name: "Indigo", colour: "#4A3DC0",
    title: "Night drive",
    focus: "The emotional vi-IV-I-V loop in G: Em, C, G and D. Smooth changes, steady pulse, a little moonlight.",
    tip: "Once the shapes feel automatic, try softening your strum on every second bar.",
    chords: ["Em", "C", "G", "D"], bpm: [66, 92], bars: [2, 2, 1], ladder: [2, 3, 4], rounds: [2, 3, 3]
  },
  {
    id: "violet", name: "Violet", colour: "#8B46C9",
    title: "Full colour",
    focus: "Five shapes from across the library join forces: F, Bb, C7, Dm and Am, barres and all.",
    tip: "Bb to C7 is a short hop. Let your index finger stay loose and curved, never flat and tense.",
    chords: ["F", "Bb", "C7", "Dm", "Am"], bpm: [64, 90], bars: [2, 2, 1], ladder: [3, 4, 5], rounds: [2, 2, 3]
  },
  {
    id: "gray", name: "Gray", colour: "#8C919B",
    title: "Speed and stamina",
    focus: "Short one-bar changes at a brisk pace. Six chords, no time to overthink, all in the fingers.",
    tip: "Keep your strumming hand moving like a pendulum even on the bars you find hard.",
    chords: ["C", "G", "Am", "F", "Dm", "E7"], bpm: [72, 104], bars: [1, 1, 1], ladder: [3, 4, 6], rounds: [2, 2, 3], testRounds: 4
  },
  {
    id: "black", name: "Black", colour: "#1D1A17",
    title: "Black belt recital",
    focus: "The grand tour: all fifteen chords from the library in one loop, one bar each. This is the one you tell people about.",
    tip: "Breathe. You have practised every single one of these shapes to get here.",
    chords: ["C", "Am", "F", "G", "Em", "D", "Dm", "E7", "A", "C7", "G7", "A7", "D7", "Fm", "Bb"],
    bpm: [72, 100], bars: [1, 1, 1], ladder: [3, 6, 15], rounds: [2, 2, 2], testRounds: 3
  }
];

/* Each unit's 15 levels climb in three small steps of five.
   Step 1: fewer chords, a comfortable tempo.
   Step 2: one more chord, a little quicker, maybe shorter holds.
   Step 3: the full loop, changing faster.
   Level 15 is the belt test: every chord in the unit, longest run. */
UKC.buildLevels = function () {
  const levels = [];
  const per = UKC.LEVELS_PER_BELT;
  UKC.BELTS.forEach((belt, unitIndex) => {
    const all = belt.chords;
    const ladder = belt.ladder || [2, 3, all.length];
    const barsByStep = belt.bars || [2, 2, 1];
    const roundsByStep = belt.rounds || [2, 3, 3];
    const testRounds = belt.testRounds || 4;

    for (let i = 0; i < per; i++) {
      const step = i < 5 ? 0 : i < 10 ? 1 : 2;
      const isTest = i === per - 1;
      const rawBpm = belt.bpm[0] + ((belt.bpm[1] - belt.bpm[0]) * i) / (per - 1);
      const bpm = Math.max(40, Math.round(rawBpm / 2) * 2);
      const count = isTest ? all.length : Math.min(all.length, ladder[step]);
      // Once the whole loop is in play, start it on a different chord each level.
      const shift = step === 2 && !isTest ? (i - 10) % count : 0;
      const chords = [];
      for (let k = 0; k < count; k++) chords.push(all[(k + shift) % all.length]);
      const bars = barsByStep[step];
      const rounds = isTest ? testRounds : roundsByStep[step];
      const beats = rounds * chords.length * bars * 4;
      levels.push({
        key: `${unitIndex}-${i}`,
        unitIndex: unitIndex,
        index: i,
        belt: belt.id,
        beltName: belt.name,
        chords: chords,
        bpm: bpm,
        bars: bars,
        rounds: rounds,
        beats: beats,
        seconds: Math.round((beats * 60) / bpm),
        step: step,
        isTest: isTest
      });
    }
  });
  return levels;
};

UKC.LEVELS = UKC.buildLevels();
