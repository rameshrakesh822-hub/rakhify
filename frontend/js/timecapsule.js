
(function () {
    "use strict";

    const TimeCapsule = {
        capsules: [],

        init() {
            this.load();
            this.createInterface();
            this.render();
        },

        load() {
            try {
                this.capsules = JSON.parse(
                    localStorage.getItem("rakhifyTimeCapsules") || "[]"
                );
            } catch (error) {
                this.capsules = [];
            }
        },

        save() {
            localStorage.setItem(
                "rakhifyTimeCapsules",
                JSON.stringify(this.capsules)
            );
        },

        createInterface() {
            const view = document.getElementById("timecapsuleView");
            if (!view || document.getElementById("timeCapsuleContainer")) return;

            const oldContent = view.querySelector(".coming-feature");
            if (oldContent) oldContent.remove();

            const container = document.createElement("div");
            container.id = "timeCapsuleContainer";

            container.innerHTML = `
                <div class="capsule-intro">
                    <h2>Save your musical memories ⌛</h2>
                    <p>Create a capsule with songs you want to remember.</p>
                    <button type="button" id="createCapsuleButton">
                        + Create TimeCapsule
                    </button>
                </div>

                <div id="capsuleGrid" class="music-grid"></div>

                <div id="capsuleDetails" hidden>
                    <button type="button" id="capsuleBackButton">
                        ← Back to capsules
                    </button>
                    <h2 id="capsuleDetailTitle"></h2>
                    <p id="capsuleDetailDate"></p>
                    <div id="capsuleSongs" class="music-grid"></div>
                    <button type="button" id="addCapsuleSongButton">
                        + Add a song
                    </button>
                </div>
            `;

            const style = document.createElement("style");
            style.textContent = `
                .capsule-intro {
                    padding:25px;
                    margin:25px 0;
                    border-radius:16px;
                    background:linear-gradient(135deg,#433078,#172554);
                    color:white;
                }

                .capsule-intro h2 {
                    margin-bottom:10px;
                }

                .capsule-intro p {
                    margin-bottom:18px;
                    opacity:.85;
                }

                .capsule-intro button,
                #addCapsuleSongButton {
                    padding:12px 18px;
                    border:0;
                    border-radius:9px;
                    background:#a78bfa;
                    color:#171322;
                    font-weight:700;
                    cursor:pointer;
                }

                .capsule-card {
                    padding:20px;
                    border-radius:14px;
                    background:var(--card-bg,#202027);
                    color:var(--text-color,white);
                    cursor:pointer;
                }

                .capsule-card .capsule-icon {
                    font-size:32px;
                    margin-bottom:12px;
                }

                .capsule-card p {
                    margin-top:8px;
                    opacity:.7;
                    font-size:13px;
                }

                #capsuleDetailDate {
                    opacity:.7;
                    margin:10px 0 20px;
                }
            `;

            document.head.appendChild(style);
            view.appendChild(container);

            document.getElementById("createCapsuleButton")
                .addEventListener("click", () => this.create());

            document.getElementById("capsuleBackButton")
                .addEventListener("click", () => this.showList());

            document.getElementById("addCapsuleSongButton")
                .addEventListener("click", () => this.addSong());
        },

        create() {
            const name = prompt("Give your TimeCapsule a name:");

            if (!name || !name.trim()) return;

            this.capsules.push({
                id: Date.now(),
                name: name.trim(),
                createdAt: new Date().toISOString(),
                songs: []
            });

            this.save();
            this.render();
            this.notify("Your TimeCapsule has been created!");
        },

        addSong() {
            const id = Number(this.activeCapsuleId);
            const capsule = this.capsules.find(item => item.id === id);

            if (!capsule) return;

            const songs = typeof musicData !== "undefined" ? musicData : [];

            if (!songs.length) {
                this.notify("No songs available.");
                return;
            }

            const options = songs.map(
                (song, index) => `${index + 1}. ${song.title} - ${song.artist}`
            ).join("\n");

            const choice = prompt("Choose a song:\n" + options);

            if (choice === null) return;

            const index = Number(choice) - 1;

            if (!Number.isInteger(index) || index < 0 || index >= songs.length) {
                this.notify("Invalid song number.");
                return;
            }

            const song = songs[index];

            if (capsule.songs.some(item => item.id === song.id)) {
                this.notify("This song is already in your capsule.");
                return;
            }

            capsule.songs.push(song);
            this.save();
            this.open(id);
            this.notify("Song added to your memory!");
        },

        render() {
            const grid = document.getElementById("capsuleGrid");
            if (!grid) return;

            grid.innerHTML = "";

            if (!this.capsules.length) {
                const empty = document.createElement("p");
                empty.className = "empty-message";
                empty.textContent =
                    "No memories saved yet. Create your first TimeCapsule!";
                grid.appendChild(empty);
                return;
            }

            this.capsules.forEach(capsule => {
                const card = document.createElement("div");
                card.className = "capsule-card";

                const icon = document.createElement("div");
                icon.className = "capsule-icon";
                icon.textContent = "⌛";

                const title = document.createElement("h3");
                title.textContent = capsule.name;

                const count = document.createElement("p");
                count.textContent = capsule.songs.length + " songs";

                card.append(icon, title, count);
                card.addEventListener("click", () => this.open(capsule.id));

                grid.appendChild(card);
            });
        },

        open(id) {
            const capsule = this.capsules.find(item => item.id === id);
            if (!capsule) return;

            this.activeCapsuleId = id;

            document.getElementById("capsuleGrid").hidden = true;
            document.querySelector(".capsule-intro").hidden = true;
            document.getElementById("capsuleDetails").hidden = false;

            document.getElementById("capsuleDetailTitle").textContent =
                capsule.name;

            document.getElementById("capsuleDetailDate").textContent =
                "Created " + new Date(capsule.createdAt).toLocaleDateString();

            const grid = document.getElementById("capsuleSongs");
            grid.innerHTML = "";

            if (!capsule.songs.length) {
                grid.textContent = "No songs saved in this capsule yet.";
                return;
            }

            capsule.songs.forEach(song => {
                const card = document.createElement("div");
                card.className = "music-card";

                const cover = document.createElement("div");
                cover.className = "music-cover " + (song.cover || "");
                cover.textContent = song.symbol || "♫";

                const title = document.createElement("h3");
                title.textContent = song.title;

                const artist = document.createElement("p");
                artist.textContent = song.artist;

                const play = document.createElement("button");
                play.type = "button";
                play.className = "music-play-button";
                play.textContent = "▶";

                play.addEventListener("click", () => {
                    window.RakhifyPlayer?.playSong(song);
                });

                card.append(cover, title, artist, play);
                grid.appendChild(card);
            });
        },

        showList() {
            document.getElementById("capsuleGrid").hidden = false;
            document.querySelector(".capsule-intro").hidden = false;
            document.getElementById("capsuleDetails").hidden = true;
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

    window.RakhifyTimeCapsule = TimeCapsule;

    document.addEventListener("DOMContentLoaded", () => {
        TimeCapsule.init();
    });
})();
