
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // =====================================
    // RAKHIFY - MAIN APP INTEGRATION
    // =====================================

    const sidebar = document.getElementById("sidebar");
    const themeToggle = document.getElementById("themeToggle");
    const menuToggle = document.getElementById("menuToggle");
    const exploreButton = document.getElementById("exploreButton");
    const toast = document.getElementById("toast");

    let toastTimer = null;

    // =====================================
    // GLOBAL TOAST
    // =====================================

    function showToast(message) {
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {
            toast.classList.remove("show");
        }, 2500);
    }

    window.showToast = showToast;

    // =====================================
    // NAVIGATION
    // =====================================

    function showView(viewName) {
        const sections = document.querySelectorAll(".view-section");

        sections.forEach(function (section) {
            section.classList.add("hidden");
        });

        let selectedView = document.getElementById(viewName + "View");

        if (!selectedView) {
            selectedView = document.getElementById("homeView");
            viewName = "home";
        }

        if (selectedView) {
            selectedView.classList.remove("hidden");
        }

        document.querySelectorAll("[data-view]").forEach(function (button) {
            button.classList.toggle(
                "active",
                button.dataset.view === viewName
            );
        });

        if (sidebar) {
            sidebar.classList.remove("mobile-open");
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    document.querySelectorAll("[data-view]").forEach(function (button) {
        button.addEventListener("click", function () {
            showView(button.dataset.view);
        });
    });

    window.RakhifyApp = {
        showView,
        showToast
    };

    // =====================================
    // MUSIC CARD PLAY INTEGRATION
    // =====================================

    document.addEventListener("click", function (event) {
        const playButton = event.target.closest(".card-play");

        if (!playButton) return;

        const songId = playButton.dataset.songId;

        if (!window.RakhifyPlayer) {
            showToast("Music player is not ready.");
            return;
        }

        const songs = window.RakhifyLibrary
            ? window.RakhifyLibrary.getSongs?.()
            : null;

        let song = null;

        if (typeof musicData !== "undefined") {
            song = musicData.find(function (item) {
                return String(item.id) === String(songId);
            });
        }

        if (!song && songs) {
            song = songs.find(function (item) {
                return String(item.id) === String(songId);
            });
        }

        if (song) {
            window.RakhifyPlayer.playSong(song);
        }
    });

    // =====================================
    // THEME SWITCH
    // =====================================

    if (themeToggle) {
        const savedTheme = localStorage.getItem("rakhifyTheme");

        if (savedTheme === "light") {
            document.body.classList.add("light-theme");
            themeToggle.textContent = "☾";
        } else {
            document.body.classList.remove("light-theme");
            themeToggle.textContent = "☼";
        }

        themeToggle.addEventListener("click", function () {
            document.body.classList.toggle("light-theme");

            const lightMode = document.body.classList.contains("light-theme");

            localStorage.setItem(
                "rakhifyTheme",
                lightMode ? "light" : "dark"
            );

            themeToggle.textContent = lightMode ? "☾" : "☼";

            showToast(
                lightMode ? "Light theme enabled" : "Dark theme enabled"
            );
        });
    }

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("mobile-open");
        });
    }

    // =====================================
    // EXPLORE BUTTON
    // =====================================

    if (exploreButton) {
        exploreButton.addEventListener("click", function () {
            showView("search");

            const searchInput = document.getElementById("largeSearchInput");

            if (searchInput) {
                searchInput.focus();
            }
        });
    }

    // =====================================
    // MOOD FILTER
    // =====================================

    document.querySelectorAll("[data-mood]").forEach(function (button) {
        button.addEventListener("click", function () {
            const mood = button.dataset.mood;

            if (typeof musicData === "undefined") return;

            const results = musicData.filter(function (song) {
                return song.mood === mood;
            });

            const searchGrid = document.getElementById("searchGrid");
            const noResults = document.getElementById("noResults");

            if (searchGrid) {
                searchGrid.innerHTML = "";

                results.forEach(function (song) {
                    const card = document.createElement("article");
                    card.className = "music-card";

                    card.innerHTML = `
                        <div class="music-cover ${song.cover}">
                            <span class="music-cover-symbol"></span>
                            <button class="card-play"
                                data-song-id="${song.id}"
                                aria-label="Play song">▶</button>
                        </div>
                        <h3></h3>
                        <p></p>
                    `;

                    card.querySelector(".music-cover-symbol").textContent =
                        song.symbol || "🎵";

                    card.querySelector("h3").textContent = song.title;
                    card.querySelector("p").textContent = song.artist;

                    searchGrid.appendChild(card);
                });
            }

            if (noResults) {
                noResults.classList.toggle("hidden", results.length > 0);
            }

            showView("search");
            showToast(mood + " music selected");
        });
    });

    console.log("RAKHIFY main application initialized successfully!");
});
