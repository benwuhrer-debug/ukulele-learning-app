# Ukulele Center for Boob

A friendly, self-contained ukulele learning app for the browser. No accounts, no installs, no build step.

## Run it

Double-click `index.html` (or open it in Chrome, Edge or Firefox).

## What is inside

- **Chords**: 22 ukulele chords: the 15 core shapes (C through Bb) plus E, Em7, B, Cm, Dsus4, A7sus4 and Cadd9, which pop and rock songs often need. Each comes with an interactive fingering diagram, finger-by-finger instructions, real plucked sound and an "I know this" tracker; filter the library by Major, Minor, 7th or Sus / add.
- **Practice — Belt path**: 20 belts (White, Ivory, Pink, Coral, Peach, Red, Crimson, Maroon, Orange, Amber, Yellow, Lime, Green, Teal, Cyan, Blue, Indigo, Violet, Gray, Black), each earned by finishing its unit of **8 varied levels** (160 levels in total). Every belt teaches its own point (first shapes, anchor finger, seventh chords, barres, one-bar changes, keys, blues, jazz, speed, the full recital). Instead of repeating the same loop at slightly different speeds, each belt's levels mix it up: a slow first pair, adding a chord at a time, a quick **Switch drill** between two shapes, starting the loop on a different chord, full loops held for one or two bars, rotated orders, and a final belt test with every chord. Levels also change strum feel: **Let ring** (one relaxed down-strum per chord), **Steady beats** (a down-strum on every beat) and **Island strum** (down, down-up, up-down-up), with the tempo climbing steadily from the belt's starting BPM to its finishing BPM. Finish a level with diagrams for 2 stars, finish it with "From memory" switched on for 3 stars, or stop after at least half for 1 effort star. Two stars or more counts towards the belt, and each level unlocks the next. Optional **Mic check** makes the stars honest: the demo chord strums go quiet, the app listens through the microphone, and a finished level only earns its stars when the mic hears at least about two thirds of the chord changes (levels are then marked with a small Mic badge). If the mic isn't convinced, that run earns no stars and your earlier best stays untouched. If the browser blocks the mic or there isn't one, Mic check switches itself off and the level works as before.
- **Practice — Free strum**: the open playground with a metronome, adjustable tempo (40 to 160 BPM), bars per chord, five preset progressions and a build-your-own loop. Strums play on each chord change. Free strum never changes your belts or stars.
- **Songs**: 20 songs with chord-and-lyric sheets, filterable as **Classics** (14 public-domain tunes, from Twinkle and Frère Jacques to When the Saints, Camptown Races, Down by the Riverside and Auld Lang Syne) or **Modern originals** (6 songs written for this app in today's pop styles: Phone Light in bedroom pop, Slow Sunday in island pop, Porch Light in country pop, Neon Tuesday in synth pop, Late Bus Home as a lo-fi ballad, and Instant Summer in indie pop). Real chart hits are still under copyright, so the modern picks are fresh originals with modern chord loops rather than copied songs; they are clearly labelled "Original for this app". Every sheet has tappable chord chips to hear each shape, and any song can be loaded straight into Free strum as your own loop (only the chords in the 22-chord library are looped; any other chords are shown in the sheet with dashed chips and a note).
- **Your own private songs (optional)**: drop a `songs-local.js` file next to `index.html` and the app loads it automatically. Those songs show first in **All** and get their own **My songs** tab (the tab only appears when the file exists). The file is listed in `.gitignore`, so it is never committed or pushed and stays on your own computer; the public GitHub Pages site never includes it. Songs copied from a book you own belong in this private file, not in `js/data.js`. The file simply sets `window.UKC.LOCAL_SONGS = [ ... ]` using the same song shape as `js/data.js` (`id`, `title`, `origin`, optional `style`, `difficulty`, `capo`, and `lines` with `[Chord]` markers). Sheets can use chords outside the library, chords in the middle of a word and chords at the end of a line; those extra chords are readable but are not looped in Free strum until they are added to the library.
- **Tune**: reference tones for G, C, E and A plus an open-string strum.

## Notes

- Sound is synthesised in the browser: each nylon string is built from harmonics that fade at different speeds, with a soft finger-noise attack, ukulele body tone shaping and a small room reverb. No audio files to download.
- Fonts (Fraunces and Nunito) are stored locally in `assets/fonts`, so it also works offline.
- Progress, preferences, best stars per level and practice minutes are saved in this browser with `localStorage` (key `ukc-for-boob-v1`). A belt is never taken away; replaying a level keeps your best star result.
- Upgrading from the earlier 15-level layout is automatic on first load: belts already earned stay fully earned, and partial progress in the belt you were on is scaled to the new 8-level layout. Your best stars are kept for the levels that map over.
- Levels are played along hands-free: the ring shows each chord and strums it on the change. A belt is earned when all 8 levels of its unit have 2 stars or more, and units open in order.
- Pressing **Start** gives a real **4, 3, 2, 1 count-in** before anything plays. A round "Get ready" disc appears in the middle of the screen with a big number, the ring around it fills up once per count, and the first chord is named underneath ("First chord · C", or "From memory" when diagrams are hidden). With "Count me in" on there is one soft tick per count, the 4 accented, and the first strum and the level's clock wait until the countdown finishes. The same count-in runs for Free strum, and Space or Stop cancels it. With mic check on, the count-in doubles as the quiet moment the mic tunes in to the room.
- Every run has a clear chord-change cue. The **Next chord** card counts the beats down to the change ("Change in 3 beats"), turns coral and softly pulses on the final beat, and keeps counting even when "Show what's next" or "From memory" hides the upcoming chord's name and diagram. With "Count me in" on, the tick on the beat before a change becomes a soft rising two-note chime. On Steady beats and Island strum levels, an arrow strip shows the strum pattern and lights the arrow being played.
- Mic check (off by default) is a small ear, not an examiner. It watches the four open-string fundamentals (C4 to C5) for each chord change and compares what is ringing with the 22 chord recipes; the metronome tick sits outside that frequency band and the demo chord strums are muted while listening. Each chord gets one lenient vote and a level needs 65% of its changes heard clearly, so a steady strum with clear changes passes on a laptop mic while silence, wrong chords or stopping early earn nothing. The 4, 3, 2, 1 count-in is also what gives the mic its quiet tuning-in moment before the first chord. Verified levels are remembered in the saved progress and show a Mic badge in the unit list. Mic permission is only requested when a level actually starts; the microphone is released as soon as it ends. Free strum never uses the mic.
- Chord charts use standard ukulele tuning: G C E A (high G, reentrant).

## Files

```
index.html        page and views
styles.css        all styling, responsive down to phones
js/data.js        chords, progressions, songs, tuning, strum patterns, belts and their 8-level plans
js/audio.js       nylon-string synthesis, body tone, room reverb, strumming, metronome, microphone analyser
js/app.js         interface logic, practice scheduler, mic check listening and grading, saved progress
songs-local.js    optional private songbook (git-ignored, never published; add your own songs here)
assets/           favicon and local fonts
```
