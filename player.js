document.addEventListener("DOMContentLoaded", () => {
    const audio = document.getElementById("audio-player");
    const playerCard = document.getElementById("music-player");
    const playPauseBtn = document.getElementById("btn-play-pause");
    const iconPlay = document.getElementById("icon-play");
    const iconPause = document.getElementById("icon-pause");
    const rewindBtn = document.getElementById("btn-rewind");
    const forwardBtn = document.getElementById("btn-forward");
    const progressSlider = document.getElementById("progress-slider");
    const volumeSlider = document.getElementById("volume-slider");
    const currentTimeEl = document.getElementById("time-current");
    const remainingTimeEl = document.getElementById("time-remaining");
    const statusTextEl = document.getElementById("player-status");

    if (!audio || !playerCard || !playPauseBtn) return;

    let isSeeking = false;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    }

    function updateRangeFill(input, value, max) {
        const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
        input.style.setProperty("--progress", `${pct}%`);
    }

    function syncPlayState(isPlaying) {
        playerCard.classList.toggle("is-playing", isPlaying);
        iconPlay.toggleAttribute("hidden", isPlaying);
        iconPause.toggleAttribute("hidden", !isPlaying);
        playPauseBtn.setAttribute("aria-label", isPlaying ? "Mettre en pause" : "Lire la musique");
        playPauseBtn.setAttribute("aria-pressed", String(isPlaying));
        if (statusTextEl) {
            statusTextEl.textContent = isPlaying ? "Lecture en cours" : "En pause";
        }
    }

    function syncTimeDisplay() {
        const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        const current = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
        currentTimeEl.textContent = formatTime(current);
        if (duration > 0) {
            const remaining = Math.max(0, duration - current);
            remainingTimeEl.textContent = `-${formatTime(remaining)}`;
            if (!isSeeking) {
                progressSlider.max = duration;
                progressSlider.value = current;
                updateRangeFill(progressSlider, current, duration);
            }
        } else {
            remainingTimeEl.textContent = "-0:00";
        }
    }

    playPauseBtn.addEventListener("click", async () => {
        if (audio.paused) {
            try {
                await audio.play();
                syncPlayState(true);
            } catch {
                syncPlayState(false);
            }
        } else {
            audio.pause();
            syncPlayState(false);
        }
    });

    rewindBtn.addEventListener("click", () => {
        audio.currentTime = Math.max(0, audio.currentTime - 15);
        syncTimeDisplay();
    });

    forwardBtn.addEventListener("click", () => {
        const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        if (duration > 0) {
            audio.currentTime = Math.min(duration, audio.currentTime + 15);
            syncTimeDisplay();
        }
    });

    progressSlider.addEventListener("input", () => {
        isSeeking = true;
        const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        const target = Number(progressSlider.value);
        currentTimeEl.textContent = formatTime(target);
        if (duration > 0) {
            remainingTimeEl.textContent = `-${formatTime(Math.max(0, duration - target))}`;
            updateRangeFill(progressSlider, target, duration);
        }
    });

    progressSlider.addEventListener("change", () => {
        audio.currentTime = Number(progressSlider.value);
        isSeeking = false;
        syncTimeDisplay();
    });

    volumeSlider.addEventListener("input", () => {
        const vol = Number(volumeSlider.value);
        audio.volume = vol;
        updateRangeFill(volumeSlider, vol, 1);
    });

    audio.addEventListener("loadedmetadata", syncTimeDisplay);
    audio.addEventListener("timeupdate", syncTimeDisplay);
    audio.addEventListener("play", () => syncPlayState(true));
    audio.addEventListener("pause", () => syncPlayState(false));
    audio.addEventListener("ended", () => {
        syncPlayState(false);
        audio.currentTime = 0;
        syncTimeDisplay();
    });

    // Initialize visual fills
    audio.volume = Number(volumeSlider.value);
    updateRangeFill(volumeSlider, Number(volumeSlider.value), 1);
    updateRangeFill(progressSlider, 0, 100);
});
