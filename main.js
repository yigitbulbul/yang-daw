const ROWS = 24;
const COLS = 32;
const CELL_WIDTH = 22;
const CELL_HEIGHT = 20;
const KEYS_WIDTH = 60;
const BLACK_KEYS = [1, 3, 6, 8, 10]; // C#, D#, F#, G#, A#
const BPM = 120;
const STEP_TIME = 60 / BPM / 4;
const LOOP_LENGTH = COLS * STEP_TIME;

const notes = [];
const activeOscs = [];

let playStartTime = 0;
let isPlaying = false;
let animId = 0;
let playheadX = KEYS_WIDTH;
let pauseOffset = 0;
let soundStartTime = 0;

const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const canvas = document.getElementById('piano-roll');
const ctx = canvas.getContext('2d');
const playBtn = document.getElementById('play-btn');

function startPlayback() {
    if (isPlaying) stopPlayback();
    isPlaying = true;
    audioContext.resume();
    const startTime = audioContext.currentTime + 0.1;
    playStartTime = startTime - pauseOffset;
    soundStartTime = startTime;
    animId = requestAnimationFrame(animate);
    scheduleNotes(pauseOffset);
    updateTransport();
}

function scheduleNotes(offset) {
    for (const note of notes) {
        const noteTime = note.col * STEP_TIME;
        if (noteTime < offset) continue;
        playNote(note.row, playStartTime + noteTime);
    }
}

function stopPlayback() {
    stopAllNotes();
    cancelAnimationFrame(animId);
    isPlaying = false;
    playheadX = KEYS_WIDTH;
    pauseOffset = 0;
    updateTransport();
    render();
}

function pausePlayback() {
    pauseOffset = audioContext.currentTime - playStartTime;
    stopAllNotes();
    cancelAnimationFrame(animId);
    isPlaying = false;
    updateTransport();
    render();
}

function togglePause() {
    if (isPlaying) {
        pausePlayback();
    } else {
        startPlayback();
    }
}

function updateTransport() {
    if (isPlaying) {
        playBtn.textContent = '⏸';
        playBtn.classList.add('active');
    } else {
        playBtn.textContent = '▶';
        playBtn.classList.remove('active');
    }
}

document.getElementById('play-btn').addEventListener('click', togglePause);
document.getElementById('stop-btn').addEventListener('click', stopPlayback);

document.addEventListener('keydown', function(e) {
    if (e.code === 'Space') {
        e.preventDefault();
        if (e.ctrlKey && isPlaying) {
            pausePlayback();
        } else if (isPlaying) {
            stopPlayback();
        } else {
            startPlayback();
        }
    }
});

document.addEventListener('keyup', function(e) {
    if (e.code === 'Space') {
        e.preventDefault();
    }
});

function drawGrid() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < ROWS; row++) {
        ctx.fillStyle = BLACK_KEYS.includes(rowToMIDI(row) % 12) ? '#222' : '#ddd';
        ctx.fillRect(0, row * CELL_HEIGHT, KEYS_WIDTH, CELL_HEIGHT);
        for (let col = 0; col < COLS; col++) {
            ctx.strokeStyle = '#333';
            col % 4 === 0 ? ctx.lineWidth = 2 : ctx.lineWidth = 1;
            if (BLACK_KEYS.includes(rowToMIDI(row) % 12)) {
                ctx.fillStyle = '#1f1f26';
            } else {
                ctx.fillStyle = '#2a2a33';
            }
            ctx.fillRect(KEYS_WIDTH + col * CELL_WIDTH, row * CELL_HEIGHT, CELL_WIDTH, CELL_HEIGHT);
            ctx.strokeRect(KEYS_WIDTH + col * CELL_WIDTH, row * CELL_HEIGHT, CELL_WIDTH, CELL_HEIGHT);
        }
    }
}

function drawNotes() {
    ctx.fillStyle = '#121de2ff';
    for (const note of notes) {
        ctx.fillRect(
            KEYS_WIDTH + note.col * CELL_WIDTH,
            note.row * CELL_HEIGHT,
            CELL_WIDTH,
            CELL_HEIGHT
        );
    }
}

function drawPlayhead(x) {
    ctx.strokeStyle = '#ff4d4d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
}

function animate() {
    if (audioContext.currentTime < soundStartTime) {
        animId = requestAnimationFrame(animate);
        return;
    }
    const elapsed = audioContext.currentTime - playStartTime;
    const x = KEYS_WIDTH + (elapsed / STEP_TIME) * CELL_WIDTH;
    playheadX = Math.max(KEYS_WIDTH, x);
    render();
    if (elapsed >= LOOP_LENGTH) {
        playStartTime = playStartTime + LOOP_LENGTH;
        scheduleNotes(0);
    }
    animId = requestAnimationFrame(animate);
}

function render() {
    drawGrid();
    drawNotes();
    drawPlayhead(playheadX);

}

function rowToMIDI(row) {
    return 48 + (ROWS - 1 - row);
}

function rowToFreq(row) {
    const midi = rowToMIDI(row);
    return 440 * Math.pow(2, (midi - 69) / 12);
}

function playNote(row, startTime) {
    const osc = audioContext.createOscillator();
    osc.frequency.value = rowToFreq(row);
    osc.connect(audioContext.destination);
    osc.start(startTime);
    osc.stop(startTime + STEP_TIME);
    activeOscs.push(osc);
    osc.onended = function () {
        const i =activeOscs.indexOf(osc);
        if (i !== -1) activeOscs.splice(i, 1);
    };
}

function stopAllNotes() {
    for (const osc of activeOscs) {
        osc.stop();
    }
    activeOscs.length = 0;
}

function getCell(e) {
    const col = Math.floor((e.offsetX - KEYS_WIDTH) / CELL_WIDTH);
    const row = Math.floor(e.offsetY / CELL_HEIGHT);
    return {row: row, col: col };
}

canvas.addEventListener('click', function (e) {
    const cell = getCell(e);
    if (cell.col < 0 || cell.col >= COLS) return;
    const i = notes.findIndex(n => n.row === cell.row && n.col === cell.col);
    if (i !== -1) return;
    notes.push(cell);
    render();
});

canvas.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    const cell = getCell(e);
    const i = notes.findIndex(n => n.row === cell.row && n.col === cell.col);
    if (i !== -1) {
        notes.splice(i, 1);
    }
    render();
});
render();
