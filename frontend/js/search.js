
(function () {
    "use strict";

    const Search = {
        init() {
            this.bindEvents();
            this.renderSongs();
        },

        bindEvents() {
            const topSearch = document.getElementById("searchInput");
            const largeSearch = document.getElementById("largeSearchInput");

            topSearch?.addEventListener("input", () => {
                if (largeSearch) largeSearch.value = topSearch.value;
                this.search(topSearch.value);
            });

            largeSearch?.addEventListener("input", () => {
                if (topSearch) topSearch.value = largeSearch.value;
                this.search(largeSearch.value);
            });
        },

        getSongs() {
            return typeof musicData !== "undefined" ? musicData : [];
        },

        renderSongs() {
            const grid = document.getElementById("searchGrid");
            if (!grid) return;

            grid.innerHTML = "";

            this.getSongs().forEach(song => {
                grid.appendChild(this.createSongCard(song));
            });

            this.showNoResults(this.getSongs().length === 0);
        },

        search(query) {
            const grid = document.getElementById("searchGrid");
            if (!grid) return;

            const value = query.trim().toLowerCase();

            const results = this.getSongs().filter(song =>
                song.title.toLowerCase().includes(value) ||
                song.artist.toLowerCase().includes(value) ||
                song.genre.toLowerCase().includes(value) ||
                song.mood.toLowerCase().includes(value)
            );

            grid.innerHTML = "";

            results.forEach(song => {
                grid.appendChild(this.createSongCard(song));
            });

            this.showNoResults(results.length === 0);
        },

        createSongCard(song) {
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
            play.setAttribute("aria-label", "Play " + song.title);

            play.addEventListener("click", () => {
                if (window.RakhifyPlayer) {
                    window.RakhifyPlayer.playSong(song);
                }
            });

            card.append(cover, title, artist, play);

            return card;
        },

        showNoResults(show) {
            const message = document.getElementById("noResults");
            if (message) message.classList.toggle("hidden", !show);
        }
    };

    window.RakhifySearch = Search;

    document.addEventListener("DOMContentLoaded", () => {
        Search.init();
    });
})();
