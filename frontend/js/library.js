
(function () {
    "use strict";

    const Library = {
        favorites: [],
        recentlyPlayed: [],

        init() {
            this.loadData();
            this.bindEvents();
            this.renderAll();
        },

        loadData() {
            try {
                this.favorites = JSON.parse(
                    localStorage.getItem("rakhifyFavorites") || "[]"
                );

                this.recentlyPlayed = JSON.parse(
                    localStorage.getItem("rakhifyRecentlyPlayed") || "[]"
                );
            } catch (error) {
                this.favorites = [];
                this.recentlyPlayed = [];
            }
        },

        saveData() {
            localStorage.setItem(
                "rakhifyFavorites",
                JSON.stringify(this.favorites)
            );

            localStorage.setItem(
                "rakhifyRecentlyPlayed",
                JSON.stringify(this.recentlyPlayed)
            );
        },

        bindEvents() {
            document.getElementById("playerLike")?.addEventListener("click", () => {
                const player = window.RakhifyPlayer;

                if (!player || player.currentIndex < 0) {
                    this.notify("Select a song first.");
                    return;
                }

                const songs = typeof musicData !== "undefined" ? musicData : [];
                const song = songs[player.currentIndex];

                if (song) this.toggleFavorite(song);
            });
        },

        toggleFavorite(song) {
            const exists = this.favorites.some(item => item.id === song.id);

            if (exists) {
                this.favorites = this.favorites.filter(
                    item => item.id !== song.id
                );
                this.notify("Removed from Liked Songs");
            } else {
                this.favorites.push(song);
                this.notify("Added to Liked Songs ❤️");
            }

            this.saveData();
            this.renderAll();
            this.updateLikeButton(song);
        },

        updateLikeButton(song) {
            const button = document.getElementById("playerLike");
            if (!button) return;

            const liked = this.favorites.some(item => item.id === song.id);

            button.textContent = liked ? "♥" : "♡";
            button.classList.toggle("active", liked);
        },

        addRecentlyPlayed(song) {
            this.recentlyPlayed = this.recentlyPlayed.filter(
                item => item.id !== song.id
            );

            this.recentlyPlayed.unshift(song);
            this.recentlyPlayed = this.recentlyPlayed.slice(0, 20);

            this.saveData();
            this.renderAll();
        },

        renderAll() {
            this.renderGrid("favoritesGrid", this.favorites);
            this.renderGrid("historyGrid", this.recentlyPlayed);
            this.renderGrid("recentGrid", this.recentlyPlayed.slice(0, 4));
            this.renderGrid("trendingGrid",
                typeof musicData !== "undefined" ? musicData.slice(0, 8) : []
            );
            this.renderLibrary();
        },

        renderGrid(elementId, songs) {
            const grid = document.getElementById(elementId);
            if (!grid) return;

            grid.innerHTML = "";

            songs.forEach(song => {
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
                play.className = "music-play-button";
                play.type = "button";
                play.textContent = "▶";

                play.addEventListener("click", () => {
                    if (window.RakhifyPlayer) {
                        window.RakhifyPlayer.playSong(song);
                    }
                });

                card.append(cover, title, artist, play);
                grid.appendChild(card);
            });

            if (songs.length === 0) {
                const empty = document.createElement("p");
                empty.className = "empty-message";
                empty.textContent = "No songs here yet.";
                grid.appendChild(empty);
            }
        },

        renderLibrary() {
            const view = document.getElementById("libraryView");
            if (!view) return;

            const oldGrid = document.getElementById("libraryGrid");

            if (!oldGrid) {
                const grid = document.createElement("div");
                grid.id = "libraryGrid";
                grid.className = "music-grid";

                const empty = view.querySelector(".empty-message");
                if (empty) empty.remove();

                view.appendChild(grid);
            }

            this.renderGrid("libraryGrid", this.favorites);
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

    window.RakhifyLibrary = Library;

    document.addEventListener("DOMContentLoaded", () => {
        Library.init();
    });
})();
