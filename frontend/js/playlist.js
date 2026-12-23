
(function () {
    "use strict";

    const Playlist = {
        playlists: [],

        init() {
            this.load();
            this.createInterface();
            this.render();
        },

        load() {
            try {
                this.playlists = JSON.parse(
                    localStorage.getItem("rakhifyPlaylists") || "[]"
                );
            } catch (error) {
                this.playlists = [];
            }
        },

        save() {
            localStorage.setItem(
                "rakhifyPlaylists",
                JSON.stringify(this.playlists)
            );
        },

        createInterface() {
            const view = document.getElementById("playlistsView");
            if (!view || document.getElementById("playlistContainer")) return;

            const container = document.createElement("div");
            container.id = "playlistContainer";

            container.innerHTML = `
                <div class="playlist-actions">
                    <button type="button" id="createPlaylistButton">
                        + Create Playlist
                    </button>
                    <button type="button" id="addCurrentSongButton">
                        + Add Current Song
                    </button>
                </div>

                <div id="playlistGrid" class="music-grid"></div>

                <div id="playlistDetails" hidden>
                    <button type="button" id="backToPlaylists">
                        ← Back to Playlists
                    </button>
                    <h2 id="playlistDetailTitle"></h2>
                    <div id="playlistSongGrid" class="music-grid"></div>
                </div>
            `;

            const style = document.createElement("style");
            style.textContent = `
                .playlist-actions {
                    display:flex;
                    flex-wrap:wrap;
                    gap:12px;
                    margin:25px 0;
                }

                .playlist-actions button {
                    padding:12px 20px;
                    border:0;
                    border-radius:10px;
                    background:#8b5cf6;
                    color:white;
                    font-weight:700;
                    cursor:pointer;
                }

                .playlist-actions button:hover {
                    background:#7c3aed;
                }

                .playlist-card {
                    padding:20px;
                    border-radius:14px;
                    background:var(--card-bg, #202027);
                    color:var(--text-color, white);
                    cursor:pointer;
                    min-height:130px;
                }

                .playlist-card .playlist-symbol {
                    font-size:30px;
                    margin-bottom:12px;
                }

                .playlist-card h3 {
                    margin-bottom:7px;
                }

                .playlist-card p {
                    opacity:.7;
                    font-size:13px;
                }

                .playlist-song-item {
                    display:flex;
                    align-items:center;
                    gap:12px;
                    padding:12px;
                    margin-bottom:10px;
                    border-radius:10px;
                    background:var(--card-bg, #202027);
                    color:var(--text-color, white);
                }

                .playlist-song-item button {
                    margin-left:auto;
                    padding:8px 12px;
                    border:0;
                    border-radius:7px;
                    cursor:pointer;
                }
            `;

            document.head.appendChild(style);
            view.appendChild(container);

            document.getElementById("createPlaylistButton")
                .addEventListener("click", () => this.create());

            document.getElementById("addCurrentSongButton")
                .addEventListener("click", () => this.addCurrentSong());

            document.getElementById("backToPlaylists")
                .addEventListener("click", () => this.showList());
        },

        create() {
            const name = prompt("Enter your playlist name:");

            if (!name || !name.trim()) return;

            const cleanName = name.trim();

            if (this.playlists.some(
                playlist => playlist.name.toLowerCase() === cleanName.toLowerCase()
            )) {
                alert("Playlist already exists.");
                return;
            }

            this.playlists.push({
                id: Date.now(),
                name: cleanName,
                songs: [],
                createdAt: new Date().toISOString()
            });

            this.save();
            this.render();
            this.notify("Playlist created successfully!");
        },

        addCurrentSong() {
            const player = window.RakhifyPlayer;

            if (!player || player.currentIndex < 0) {
                this.notify("Select a song first.");
                return;
            }

            const songs = typeof musicData !== "undefined" ? musicData : [];
            const song = songs[player.currentIndex];

            if (!song) return;

            if (this.playlists.length === 0) {
                this.notify("Create a playlist first.");
                return;
            }

            const names = this.playlists.map(
                (playlist, index) => `${index + 1}. ${playlist.name}`
            ).join("\n");

            const choice = prompt(
                "Choose a playlist number:\n" + names
            );

            if (choice === null) return;

            const index = Number(choice) - 1;

            if (!Number.isInteger(index) ||
                index < 0 ||
                index >= this.playlists.length) {
                this.notify("Invalid playlist number.");
                return;
            }

            const playlist = this.playlists[index];

            if (playlist.songs.some(item => item.id === song.id)) {
                this.notify("Song already exists in this playlist.");
                return;
            }

            playlist.songs.push(song);

            this.save();
            this.render();
            this.notify("Song added to " + playlist.name);
        },

        render() {
            const grid = document.getElementById("playlistGrid");
            if (!grid) return;

            grid.innerHTML = "";

            if (this.playlists.length === 0) {
                const empty = document.createElement("p");
                empty.className = "empty-message";
                empty.textContent = "No playlists yet. Create your first playlist!";
                grid.appendChild(empty);
                return;
            }

            this.playlists.forEach(playlist => {
                const card = document.createElement("div");
                card.className = "playlist-card";

                const symbol = document.createElement("div");
                symbol.className = "playlist-symbol";
                symbol.textContent = "♫";

                const title = document.createElement("h3");
                title.textContent = playlist.name;

                const count = document.createElement("p");
                count.textContent =
                    playlist.songs.length + " songs";

                card.append(symbol, title, count);

                card.addEventListener("click", () => {
                    this.open(playlist.id);
                });

                grid.appendChild(card);
            });
        },

        open(id) {
            const playlist = this.playlists.find(item => item.id === id);
            if (!playlist) return;

            document.getElementById("playlistGrid").hidden = true;
            document.querySelector(".playlist-actions").hidden = true;

            const details = document.getElementById("playlistDetails");
            details.hidden = false;

            document.getElementById("playlistDetailTitle").textContent =
                playlist.name;

            const songGrid = document.getElementById("playlistSongGrid");
            songGrid.innerHTML = "";

            if (playlist.songs.length === 0) {
                songGrid.textContent = "No songs in this playlist yet.";
                return;
            }

            playlist.songs.forEach(song => {
                const item = document.createElement("div");
                item.className = "playlist-song-item";

                const name = document.createElement("span");
                name.textContent = song.title + " — " + song.artist;

                const play = document.createElement("button");
                play.type = "button";
                play.textContent = "▶";

                play.addEventListener("click", () => {
                    window.RakhifyPlayer?.playSong(song);
                });

                const remove = document.createElement("button");
                remove.type = "button";
                remove.textContent = "✕";
                remove.title = "Remove song";

                remove.addEventListener("click", () => {
                    playlist.songs = playlist.songs.filter(
                        item => item.id !== song.id
                    );

                    this.save();
                    this.open(id);
                    this.render();
                });

                item.append(name, play, remove);
                songGrid.appendChild(item);
            });
        },

        showList() {
            document.getElementById("playlistGrid").hidden = false;
            document.querySelector(".playlist-actions").hidden = false;
            document.getElementById("playlistDetails").hidden = true;
            this.render();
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
        }
    };

    window.RakhifyPlaylist = Playlist;

    document.addEventListener("DOMContentLoaded", () => {
        Playlist.init();
    });
})();
