const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const rateLimit = require("express-rate-limit");

dotenv.config();

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// RATE LIMIT
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", limiter);

// DATABASE
const { testDatabaseConnection } = require("./config/db");

// ROUTES
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const songRoutes = require("./routes/songRoutes");
const adminRoutes = require("./routes/adminRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const playlistRoutes = require("./routes/playlistRoutes");
const historyRoutes = require("./routes/historyRoutes");
const timecapsuleRoutes = require("./routes/timecapsuleRoutes");
const friendRoutes = require("./routes/friendRoutes");
const activityRoutes = require("./routes/activityRoutes");

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/timecapsules", timecapsuleRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/activities", activityRoutes);

// UPLOADED SONG FILES
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "RAKHIFY Backend is running!"
    });
});

// NOT FOUND
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// ERROR HANDLER
app.use((error, req, res, next) => {
    console.error("Server Error:", error);

    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error"
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`RAKHIFY Server running on port ${PORT}`);
    testDatabaseConnection();
});