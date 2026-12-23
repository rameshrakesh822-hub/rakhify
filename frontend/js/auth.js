
(function () {
    "use strict";

    const RakhifyAuth = {
        currentUser: null,

        init() {
            this.loadSession();
            this.createAuthModal();
            this.bindEvents();
            this.updateUserDisplay();
        },

        loadSession() {
            try {
                const savedUser = localStorage.getItem("rakhifyUser");
                this.currentUser = savedUser ? JSON.parse(savedUser) : null;
            } catch (error) {
                this.currentUser = null;
            }
        },

        createAuthModal() {
            if (document.getElementById("rakhifyAuthModal")) return;

            const modal = document.createElement("div");
            modal.id = "rakhifyAuthModal";

            modal.innerHTML = `
                <div class="rakhify-auth-overlay">
                    <div class="rakhify-auth-box">
                        <button type="button" class="rakhify-auth-close"
                            id="authClose">&times;</button>

                        <div class="rakhify-auth-logo">R</div>
                        <h2 id="authTitle">Welcome to RAKHIFY</h2>
                        <p id="authSubtitle">Your music. Your vibe.</p>

                        <form id="rakhifyAuthForm">
                            <div id="authNameField" hidden>
                                <label>Full name</label>
                                <input id="authName" type="text"
                                    placeholder="Enter your name">
                            </div>

                            <label>Email address</label>
                            <input id="authEmail" type="email"
                                placeholder="Enter your email" required>

                            <label>Password</label>
                            <input id="authPassword" type="password"
                                placeholder="Enter password" required minlength="6">

                            <p id="authError" role="alert"></p>

                            <button type="submit" class="rakhify-auth-submit"
                                id="authSubmit">Log in</button>
                        </form>

                        <p class="rakhify-auth-switch" id="authSwitch">
                            Don't have an account?
                            <button type="button" id="authSwitchButton">Sign up</button>
                        </p>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            const style = document.createElement("style");
            style.textContent = `
                #rakhifyAuthModal {
                    display:none;
                    position:fixed;
                    inset:0;
                    z-index:9999;
                }
                .rakhify-auth-overlay {
                    min-height:100%;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    padding:20px;
                    background:rgba(0,0,0,.78);
                    backdrop-filter:blur(8px);
                }
                .rakhify-auth-box {
                    position:relative;
                    width:100%;
                    max-width:420px;
                    padding:35px;
                    border-radius:20px;
                    background:#19191f;
                    color:#fff;
                    box-shadow:0 20px 70px #0008;
                }
                .rakhify-auth-logo {
                    width:48px;
                    height:48px;
                    display:grid;
                    place-items:center;
                    border-radius:14px;
                    background:#8b5cf6;
                    font-size:25px;
                    font-weight:800;
                    margin-bottom:18px;
                }
                .rakhify-auth-box h2 { margin-bottom:8px; }
                .rakhify-auth-box p { color:#aaa; }
                .rakhify-auth-box label {
                    display:block;
                    margin:17px 0 7px;
                    font-size:13px;
                    color:#ddd;
                }
                .rakhify-auth-box input {
                    width:100%;
                    padding:13px;
                    border:1px solid #393943;
                    border-radius:9px;
                    background:#25252e;
                    color:white;
                    outline:none;
                }
                .rakhify-auth-box input:focus {
                    border-color:#a78bfa;
                }
                .rakhify-auth-submit {
                    width:100%;
                    margin-top:22px;
                    padding:14px;
                    border:0;
                    border-radius:9px;
                    background:#8b5cf6;
                    color:white;
                    font-weight:700;
                    cursor:pointer;
                }
                .rakhify-auth-close {
                    position:absolute;
                    right:17px;
                    top:12px;
                    border:0;
                    background:none;
                    color:white;
                    font-size:28px;
                    cursor:pointer;
                }
                .rakhify-auth-switch {
                    margin-top:20px;
                    text-align:center;
                    font-size:13px;
                }
                .rakhify-auth-switch button {
                    border:0;
                    background:none;
                    color:#a78bfa;
                    font-weight:700;
                    cursor:pointer;
                }
                #authError {
                    color:#ff7777;
                    font-size:13px;
                    margin-top:12px;
                }
            `;

            document.head.appendChild(style);
        },

        bindEvents() {
            document.getElementById("loginButton")?.addEventListener("click", () => {
                this.open("login");
            });

            document.getElementById("signupButton")?.addEventListener("click", () => {
                this.open("signup");
            });

            document.getElementById("authClose").addEventListener("click", () => {
                this.close();
            });

            document.getElementById("authSwitchButton").addEventListener("click", () => {
                this.open(this.mode === "login" ? "signup" : "login");
            });

            document.getElementById("rakhifyAuthForm").addEventListener("submit", (event) => {
                event.preventDefault();
                this.submit();
            });
        },

        open(mode) {
            this.mode = mode;

            const signup = mode === "signup";

            document.getElementById("authTitle").textContent =
                signup ? "Create your account" : "Welcome back";

            document.getElementById("authSubtitle").textContent =
                signup ? "Join the RAKHIFY music community." : "Log in to enjoy your music.";

            document.getElementById("authNameField").hidden = !signup;
            document.getElementById("authName").required = signup;

            document.getElementById("authSubmit").textContent =
                signup ? "Create account" : "Log in";

            document.getElementById("authSwitch").innerHTML = signup
                ? 'Already have an account? <button type="button" id="authSwitchButton">Log in</button>'
                : "Don't have an account? <button type=\"button\" id=\"authSwitchButton\">Sign up</button>";

            document.getElementById("authSwitchButton").onclick = () => {
                this.open(signup ? "login" : "signup");
            };

            document.getElementById("authError").textContent = "";
            document.getElementById("rakhifyAuthModal").style.display = "block";
        },

        close() {
            document.getElementById("rakhifyAuthModal").style.display = "none";
        },

        submit() {
            const name = document.getElementById("authName").value.trim();
            const email = document.getElementById("authEmail").value.trim().toLowerCase();
            const password = document.getElementById("authPassword").value;
            const error = document.getElementById("authError");

            error.textContent = "";

            if (this.mode === "signup") {
                if (!name) {
                    error.textContent = "Please enter your name.";
                    return;
                }

                if (password.length < 6) {
                    error.textContent = "Password must contain at least 6 characters.";
                    return;
                }

                const users = this.getUsers();

                if (users.some(user => user.email === email)) {
                    error.textContent = "This email is already registered.";
                    return;
                }

                users.push({ name, email, password });
                localStorage.setItem("rakhifyUsers", JSON.stringify(users));

                this.loginUser({ name, email });
                return;
            }

            const user = this.getUsers().find(
                item => item.email === email && item.password === password
            );

            if (!user) {
                error.textContent = "Incorrect email or password.";
                return;
            }

            this.loginUser({ name: user.name, email: user.email });
        },

        getUsers() {
            try {
                return JSON.parse(localStorage.getItem("rakhifyUsers") || "[]");
            } catch (error) {
                return [];
            }
        },

        loginUser(user) {
            this.currentUser = user;
            localStorage.setItem("rakhifyUser", JSON.stringify(user));

            this.close();
            this.updateUserDisplay();

            document.getElementById("toast").textContent =
                "Welcome, " + user.name + "!";

            document.getElementById("toast").classList.add("show");
        },

        logout() {
            this.currentUser = null;
            localStorage.removeItem("rakhifyUser");
            this.updateUserDisplay();
        },

        updateUserDisplay() {
            const userBox = document.querySelector(".sidebar-user");

            if (!userBox) return;

            if (this.currentUser) {
                const name = this.currentUser.name;

                userBox.innerHTML = `
                    <div class="avatar">${this.escapeHTML(name.charAt(0).toUpperCase())}</div>
                    <div>
                        <strong>${this.escapeHTML(name)}</strong>
                        <small>RAKHIFY Member</small>
                    </div>
                    <button type="button" id="rakhifyLogout"
                        title="Log out" aria-label="Log out">↪</button>
                `;

                document.getElementById("rakhifyLogout").onclick = () => {
                    this.logout();
                };
            } else {
                userBox.innerHTML = `
                    <div class="avatar">G</div>
                    <div>
                        <strong>Guest User</strong>
                        <small>Welcome to Rakhify</small>
                    </div>
                `;
            }
        },

        escapeHTML(value) {
            return String(value).replace(/[&<>"']/g, char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[char]);
        }
    };

    window.RakhifyAuth = RakhifyAuth;

    document.addEventListener("DOMContentLoaded", () => {
        RakhifyAuth.init();
    });
})();
