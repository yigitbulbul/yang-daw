# 2026-12-15

This will be a DAW that runs in a browser. Why this project? My brother is a rapper named Yang and I've always seen him use apps like this. I just wanted something more accessible so I started building one.

## What I Built

### 🎹 Piano Roll
- 800 x 480 canvas grid that has 24 rows for notes and 32 columns for time.
- Piano keys are on the left, laid out like a real piano.
- Thicker beat lines every 4 columns.
- Left clicking on a cell adds a note and right clicking on a cell deletes a note.

### 🎧 Sound
- Sound is made in the browser with the Web Audio API.
- Each row is mapped to a real pitch with the MIDI formula.
- Tempo is set to 120 BPM by default for now and an input section will be added in the future to adjust it from the browser.
- Each column is one 16th note and the whole grid takes 4 seconds to finish.
- Notes in the same column play together as chords.

### 🎛️ Transport Controls
- Playhead: A red line moving in sync with the music, stays where the pause button was pressed.
- Play: Pressing it while playing restarts instantly from the start.
- Stop: Silences everything and rewinds.
- Space: Goes between Play/Stop every time it's pressed.
- Pause button (Ctrl + Space): Stays in place and resumes from the same spot when pressed again.
- Loop: Continuous, exactly 4 seconds per loop with no drift.

### Problems & Causes & Fixes
| Problem | Cause | Fix |
|---|---|---|
| Pressing `Play` multiple times stacked the sounds. | Every click scheduled all notes again. | Kept playing sounds in a list and stopped them first. |
| Oscillators piled up while looping. | Finished sounds were never removed. | Each sound removes itself when it ends. |
| No sound. | My headphones were off. | Turned them on. |