
(function () {
    "use strict";

    const STORAGE_KEY = "rakhifyFriends";
    const ACTIVITY_KEY = "rakhifyFriendActivity";

    function getFriends() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveFriends(friends) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(friends));
    }

    function getActivity() {
        try {
            return JSON.parse(localStorage.getItem(ACTIVITY_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveActivity(activity) {
        localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function showToast(message) {
        if (typeof window.showToast === "function") {
            window.showToast(message);
            return;
        }

        const toast = document.getElementById("toast");
        if (toast) {
            toast.textContent = message;
            toast.classList.add("show");
            setTimeout(() => toast.classList.remove("show"), 2500);
        }
    }

    function getCurrentUsername() {
        const user = JSON.parse(localStorage.getItem("rakhifyCurrentUser") || "null");

        if (user && (user.username || user.name || user.email)) {
            return user.username || user.name || user.email;
        }

        return "Guest";
    }

    function render() {
        const container = document.getElementById("friendsyncView");
        if (!container) return;

        const friends = getFriends();
        const activity = getActivity();

        container.innerHTML = `
            <div class="friendsync-page">
                <div class="friendsync-heading">
                    <div>
                        <span class="friendsync-tag">RAKHIFY SOCIAL</span>
                        <h2>FriendSync</h2>
                        <p>Discover what your friends are listening to.</p>
                    </div>
                    <div class="friendsync-avatar">👥</div>
                </div>

                <div class="friendsync-profile">
                    <div class="friendsync-profile-avatar">🎧</div>
                    <div>
                        <small>YOUR PROFILE</small>
                        <h3>${escapeHTML(getCurrentUsername())}</h3>
                        <p>${friends.length} friend(s) added</p>
                    </div>
                </div>

                <div class="friendsync-add">
                    <h3>Add a Friend</h3>
                    <p>Enter your friend's Rakhify username.</p>
                    <form id="friendsyncForm">
                        <input
                            type="text"
                            id="friendUsername"
                            placeholder="Enter username"
                            maxlength="40"
                            required
                        >
                        <button type="submit">Add Friend</button>
                    </form>
                </div>

                <div class="friendsync-section">
                    <h3>Your Friends</h3>
                    <div class="friendsync-list">
                        ${friends.length ? friends.map(friend => `
                            <div class="friendsync-friend">
                                <div class="friendsync-friend-avatar">🎵</div>
                                <div class="friendsync-friend-info">
                                    <strong>${escapeHTML(friend.username)}</strong>
                                    <small>Added friend</small>
                                </div>
                                <button
                                    type="button"
                                    class="friendsync-remove"
                                    data-remove-friend="${escapeHTML(friend.id)}"
                                >Remove</button>
                            </div>
                        `).join("") : `
                            <div class="friendsync-empty">
                                <span>👋</span>
                                <p>No friends added yet.</p>
                                <small>Add a username to get started.</small>
                            </div>
                        `}
                    </div>
                </div>

                <div class="friendsync-section">
                    <h3>Listening Activity</h3>
                    <div class="friendsync-activity">
                        ${activity.length ? activity.map(item => `
                            <div class="friendsync-activity-item">
                                <span class="friendsync-activity-icon">🎧</span>
                                <div>
                                    <strong>${escapeHTML(item.username)}</strong>
                                    <p>Played ${escapeHTML(item.song)}</p>
                                    <small>${escapeHTML(item.time)}</small>
                                </div>
                            </div>
                        `).join("") : `
                            <div class="friendsync-empty">
                                <span>🎶</span>
                                <p>No listening activity yet.</p>
                                <small>Activity will appear here when available.</small>
                            </div>
                        `}
                    </div>
                </div>
            </div>
        `;

        bindEvents();
    }

    function bindEvents() {
        const form = document.getElementById("friendsyncForm");

        if (form) {
            form.addEventListener("submit", event => {
                event.preventDefault();

                const input = document.getElementById("friendUsername");
                const username = input.value.trim();

                if (!username) return;

                if (username.toLowerCase() === getCurrentUsername().toLowerCase()) {
                    showToast("You cannot add yourself.");
                    return;
                }

                const friends = getFriends();

                if (friends.some(friend =>
                    friend.username.toLowerCase() === username.toLowerCase()
                )) {
                    showToast("Friend already added.");
                    return;
                }

                friends.push({
                    id: "friend-" + Date.now(),
                    username
                });

                saveFriends(friends);
                showToast(username + " added to your friends.");
                render();
            });
        }

        document.querySelectorAll("[data-remove-friend]").forEach(button => {
            button.addEventListener("click", () => {
                const id = button.dataset.removeFriend;
                const friends = getFriends().filter(friend => friend.id !== id);

                saveFriends(friends);
                showToast("Friend removed.");
                render();
            });
        });
    }

    function addActivity(song) {
        if (!song) return;

        const activity = getActivity();

        activity.unshift({
            username: getCurrentUsername(),
            song: song.title || "Unknown song",
            time: new Date().toLocaleString()
        });

        saveActivity(activity.slice(0, 30));
        render();
    }

    function init() {
        const container = document.getElementById("friendsyncView");
        if (!container) return;

        render();
    }

    window.RakhifyFriendSync = {
        init,
        render,
        addActivity,
        getFriends
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
