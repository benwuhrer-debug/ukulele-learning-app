# Ukulele Center for Boob

A friendly, self-contained ukulele learning app for the browser. No accounts, no installs, no build step.

## Run it

Double-click `index.html` (or open it in Chrome, Edge or Firefox).

## What is inside

- **Chords**: 15 ukulele chords (C through Bb) with interactive fingering diagrams, finger-by-finger instructions, real plucked sound and an "I know this" tracker.
- **Practice — Belt path**: 20 belts (White, Ivory, Pink, Coral, Peach, Red, Crimson, Maroon, Orange, Amber, Yellow, Lime, Green, Teal, Cyan, Blue, Indigo, Violet, Gray, Black), each earned by finishing its unit of 15 practice levels. Every unit teaches its own point (first shapes, anchor finger, seventh chords, barres, one-bar changes, keys, blues, jazz, speed, the full recital) and its levels climb in tempo and chord count, ending with a belt test. Finish a level with diagrams for 2 stars, finish it with "From memory" switched on for 3 stars, or stop after at least half for 1 effort star. Two stars or more counts towards the belt, and each level unlocks the next. Optional **Mic check** makes the stars honest: the demo chord strums go quiet, the app listens through the microphone, and a finished level only earns its stars when the mic hears at least about two thirds of the chord changes (levels are then marked with a small Mic badge). If the mic isn't convinced, that run earns no stars and your earlier best stays untouched. If the browser blocks the mic or there isn't one, Mic check switches itself off and the level works as before.
- **Practice — Free strum**: the open playground with a metronome, adjustable tempo (40 to 160 BPM), bars per chord, five preset progressions and a build-your-own loop. Strums play on each chord change. Free strum never changes your belts or stars.
- **Songs**: eight public domain tunes with song sheets that show chords above the lyrics. Each song can be loaded straight into Free strum as your own loop.
- **Tune**: reference tones for G, C, E and A plus an open-string strum.

## Notes

- Sound is synthesised in the browser: each nylon string is built from harmonics that fade at different speeds, with a soft finger-noise attack, ukulele body tone shaping and a small room reverb. No audio files to download.
- Fonts (Fraunces and Nunito) are stored locally in `assets/fonts`, so it also works offline.
- Progress, preferences, best stars per level and practice minutes are saved in this browser with `localStorage` (key `ukc-for-boob-v1`). A belt is never taken away; replaying a level keeps your best star result.
- Levels are played along hands-free: the ring shows each chord and strums it on the change. A belt is earned when all 15 levels of its unit have 2 stars or more, and units open in order.
- Mic check (off by default) is a small ear, not an examiner. It watches the four open-string fundamentals (C4 to C5) for each chord change and compares what is ringing with the 15 chord recipes; the metronome tick sits outside that frequency band and the demo chord strums are muted while listening. Each chord gets one lenient vote and a level needs 65% of its changes heard clearly, so a steady strum with clear changes passes on a laptop mic while silence, wrong chords or stopping early earn nothing. Verified levels are remembered in the saved progress and show a Mic badge in the unit list. Mic permission is only requested when a level actually starts; the microphone is released as soon as it ends. Free strum never uses the mic.
- Chord charts use standard ukulele tuning: G C E A (high G, reentrant).

## Files

```
index.html        page and views
styles.css        all styling, responsive down to phones
js/data.js        chords, progressions, songs, tuning, belts and generated level units
js/audio.js       nylon-string synthesis, body tone, room reverb, strumming, metronome, microphone analyser
js/app.js         interface logic, practice scheduler, mic check listening and grading, saved progress
assets/           favicon and local fonts
```
