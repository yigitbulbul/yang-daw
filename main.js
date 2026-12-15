const audioContext = new (window.AudioContext || window.webkitAudioContext)();
document.getElementById('play-btn').addEventListener('click', function() {
    const oscillator = audioContext.createOscillator();
    oscillator.frequency.value = 440; // A4 note
    oscillator.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.5); // Play for 0.5 second
});
