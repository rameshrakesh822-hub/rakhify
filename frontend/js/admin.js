
(function () {
    "use strict";

    const STORAGE_KEY = "rakhifyAdminSongs";

    const getSongs = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    };

    const saveSongs = songs => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
    };

    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

    function showMessage(message) {
        const status = document.getElementById("adminStatus");
        if (status) status.textContent = message;
    }

    function render() {
        const app = document.getElementById("adminApp");
        if (!app) return;

        const user = JSON.parse(
            localStorage.getItem("rakhifyCurrentUser") || "null"
        );

        const isAdmin = user && (
            user.role === "admin" ||
            user.isAdmin === true
        );

        if (!isAdmin) {
            app.innerHTML = `
                <div class="admin-denied">
                    <h2>🔒 Admin Access Required</h2>
                    <p>This page is available only to authorized administrators.</p>
                    <a href="index.html">Back to Rakhify</a>
                </div>
            `;
            return;
        }

        const songs = getSongs();

        app.innerHTML = `
            <div class="admin-dashboard">
                <header class="admin-header">
                    <div>
                        <h1>RAKHIFY Admin</h1>
                        <p>Welcome, ${escapeHTML(user.username || user.name || "Admin")}</p>
                    </div>
                    <a href="index.html">Open Music App</a>
                </header>

                <section class="admin-stats">
                    <div class="admin-stat">
                        <span>🎵</span>
                        <h2>${songs.length}</h2>
                        <p>Uploaded Songs</p>
                    </div>
                </section>

                <section class="admin-upload">
                    <h2>Upload New Song</h2>

                    <form id="adminSongForm">
                        <label>Song Title</label>
                        <input id="adminTitle" type="text" maxlength="100"
                            placeholder="Enter song title" required>

                        <label>Artist</label>
                        <input id="adminArtist" type="text" maxlength="100"
                            placeholder="Enter artist name" required>

                        <label>Genre</label>
                        <input id="adminGenre" type="text" maxlength="50"
                            placeholder="Example: Pop, Melody, Rock" required>

                        <label>Mood</label>
                        <select id="adminMood" required>
                            <option value="">Select Mood</option>
                            <option value="Happy">Happy</option>
                            <option value="Chill">Chill</option>
                            <option value="Love">Love</option>
                            <option value="Focus">Focus</option>
                        </select>

                        <label>MP3 Audio File</label>
                        <input id="adminAudio" type="file"
                            accept=".mp3,audio/mpeg" required>

                        <button type="submit">Upload Song</button>
                        <p id="adminStatus"></p>
                    </form>
                </section>

                <section class="admin-song-list">
                    <h2>Uploaded Songs</h2>

                    <div class="admin-song-items">
                        ${songs.length ? songs.map(song => `
                            <div class="admin-song">
                                <div>
                                    <strong>${escapeHTML(song.title)}</strong>
                                    <p>${escapeHTML(song.artist)} · ${escapeHTML(song.genre)}</p>
                                </div>
                                <button type="button"
                                    data-delete-song="${escapeHTML(song.id)}">
                                    Delete
                                </button>
                            </div>
                        `).join("") : `
                            <p>No songs uploaded yet.</p>
                        `}
                    </div>
                </section>
            </div>
        `;

        bindEvents();
    }

    function bindEvents() {
        const form = document.getElementById("adminSongForm");

        form?.addEventListener("submit", event => {
            event.preventDefault();

            const title = document.getElementById("adminTitle").value.trim();
            const artist = document.getElementById("adminArtist").value.trim();
            const genre = document.getElementById("adminGenre").value.trim();
            const mood = document.getElementById("adminMood").value;
            const file = document.getElementById("adminAudio").files[0];

            if (!file || !file.type.startsWith("audio/")) {
                showMessage("Please select a valid audio file.");
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                showMessage("File is too large for this temporary browser storage.");
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                const songs = getSongs();

                songs.push({
                    id: "song-" + Date.now(),
                    title,
                    artist,
                    genre,
                    mood,
                    audio: reader.result,
                    cover: "cover-purple",
                    symbol: "🎵",
                    duration: "0:00"
                });

                try {
                    saveSongs(songs);
                    render();
                    showMessage("Song uploaded successfully!");
                } catch {
                    showMessage("Storage full. Try a smaller MP3 file.");
                }
            };

            reader.onerror = () => showMessage("Could not read the audio file.");

            reader.readAsDataURL(file);
        });

        document.querySelectorAll("[data-delete-song]").forEach(button => {
            button.addEventListener("click", () => {
                const id = button.dataset.deleteSong;

                if (!confirm("Are you sure you want to delete this song?")) {
                    return;
                }

                saveSongs(getSongs().filter(song => song.id !== id));
                render();
            });
        });
    }

    function init() {
        render();
    }

    window.RakhifyAdmin = { init, render, getSongs };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
