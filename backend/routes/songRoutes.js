const express = require("express");

const router = express.Router();

const {
    getAllSongs,
    getSongById
} = require("../controllers/songController");

// Get all songs and search songs
router.get("/", getAllSongs);

// Get a specific song
router.get("/:id", getSongById);

module.exports = router;