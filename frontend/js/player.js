
(function () {
    "use strict";

    const Player = {
        currentIndex: -1,
        audio: new Audio(),
        isShuffle: false,
        isRepeat: false,
        songs: [],

        init() {
            if (typeof musicData !== "undefined") {
                this.songs = musicData;
            }

            this.bindEvents();
            this.renderInitialState();
        },

        bindEvents() {
            document.getElementById("playButton")?.addEventListener("click", () => {
                this.togglePlay();
            });

            document.getElementById("nextButton")?.addEventListener("click", () => {
                this.next();
            });

            document.getElementById("previousButton")?.addEventListener("click", () => {
                this.previous();
            });

            document.getElementById("shuffleButton")?.addEventListener("click", () => {
                this.isShuffle = !this.isShuffle;
                this.setButtonState("shuffleButton", this.isShuffle);
                this.notify(this.isShuffle ? "Shuffle enabled" : "Shuffle disabled");
            });

            document.getElementById("repeatButton")?.addEventListener("click", () => {
                this.isRepeat = !this.isRepeat;
                this.audio.loop = this.isRepeat;
                this.setButtonState("repeatButton", this.isRepeat);
                this.notify(this.isRepeat ? "Repeat enabled" : "Repeat disabled");
            });

            document.getElementById("volumeControl")?.addEventListener("input", event => {
                this.audio.volume = Number(event.target.value) / 100;
            });

            this.audio.volume = 0.7;

            this.audio.addEventListener("timeupdate", () => {
                this.updateProgress();
            });

            this.audio.addEventListener("loadedmetadata", () => {
                this.updateDuration();
            });

            this.audio.addEventListener("ended", () => {
                if (!this.isRepeat) this.next();
            });

            this.audio.addEventListener("error", () => {
                this.notify("Audio file could not be loaded.");
                this.updatePlayButton(false);
            });

            const progress = document.querySelector(".progress-track");

            progress?.addEventListener("click", event => {
                if (!Number.isFinite(this.audio.duration) || !this.audio.duration) return;

                const rect = progress.getBoundingClientRect();
                const percentage = (event.clientX - rect.left) / rect.width;

                this.audio.currentTime = Math.max(
                    0,
                    Math.min(1, percentage)
                ) * this.audio.duration;
            });
        },

        playSong(song) {
            const index = this.songs.findIndex(item => item.id === song.id);

            if (index === -1) return;

            this.currentIndex = index;

            if (!song.audio) {
                this.updateSongDetails(song);
                this.notify("Add this song's MP3 file to play it.");
                this.updatePlayButton(false);
                return;
            }

            this.audio.pause();
            this.audio.src = song.audio;
            this.audio.load();

            this.updateSongDetails(song);

            this.audio.play()
                .then(() => this.updatePlayButton(true))
                .catch(() => {
                    this.updatePlayButton(false);
                    this.notify("Unable to play this audio file.");
                });
        },

        togglePlay() {
            if (this.currentIndex === -1) {
                if (this.songs.length) {
                    this.playSong(this.songs[0]);
                } else {
                    this.notify("No songs available.");
                }
                return;
            }

            if (!this.audio.src) {
                this.notify("Add an MP3 file to play this song.");
                return;
            }

            if (this.audio.paused) {
                this.audio.play()
                    .then(() => this.updatePlayButton(true))
                    .catch(() => this.notify("Unable to play audio."));
            } else {
                this.audio.pause();
                this.updatePlayButton(false);
            }
        },

        next() {
            if (!this.songs.length) return;

            let nextIndex;

            if (this.isShuffle && this.songs.length > 1) {
                do {
                    nextIndex = Math.floor(Math.random() * this.songs.length);
                } while (nextIndex === this.currentIndex);
            } else {
                nextIndex = (this.currentIndex + 1) % this.songs.length;
            }

            this.playSong(this.songs[nextIndex]);
        },

        previous() {
            if (!this.songs.length) return;

            if (this.audio.currentTime > 3) {
                this.audio.currentTime = 0;
                return;
            }

            const previousIndex = this.currentIndex <= 0
                ? this.songs.length - 1
                : this.currentIndex - 1;

            this.playSong(this.songs[previousIndex]);
        },

        updateSongDetails(song) {
            document.getElementById("playerSongName").textContent = song.title;
            document.getElementById("playerArtistName").textContent = song.artist;

            const cover = document.getElementById("playerCover");
            cover.textContent = song.symbol || "♫";
            cover.className = "player-cover " + (song.cover || "");
        },

        updatePlayButton(playing) {
            const button = document.getElementById("playButton");

            if (!button) return;

            button.textContent = playing ? "Ⅱ" : "▶";
            button.setAttribute("aria-label", playing ? "Pause" : "Play");
        },

        updateProgress() {
            const current = this.audio.currentTime || 0;
            const duration = this.audio.duration || 0;

            const fill = document.getElementById("progressFill");

            if (fill) {
                fill.style.width = duration
                    ? (current / duration * 100) + "%"
                    : "0%";
            }

            document.getElementById("currentTime").textContent =
                this.formatTime(current);
        },

        updateDuration() {
            document.getElementById("totalTime").textContent =
                this.formatTime(this.audio.duration);
        },

        formatTime(seconds) {
            if (!Number.isFinite(seconds)) return "0:00";

            const minutes = Math.floor(seconds / 60);
            const remaining = Math.floor(seconds % 60);

            return minutes + ":" + String(remaining).padStart(2, "0");
        },

        setButtonState(id, active) {
            document.getElementById(id)?.classList.toggle("active", active);
        },

        notify(message) {
            const toast = document.getElementById("toast");

            if (!toast) return;

            toast.textContent = message;
            toast.classList.add("show");

            clearTimeout(this.toastTimer);

            this.toastTimer = setTimeout(() => {
                toast.classList.remove("show");
            }, 2500);
        },

        renderInitialState() {
            this.audio.preload = "metadata";
            this.audio.volume = 0.7;
            this.updatePlayButton(false);
        }
    };

    window.RakhifyPlayer = Player;

    document.addEventListener("DOMContentLoaded", () => {
        Player.init();
    });
})();
