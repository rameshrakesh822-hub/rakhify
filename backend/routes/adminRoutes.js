const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const uploadSong = require("../middleware/uploadMiddleware");

const {
    uploadSong: uploadSongController,
    deleteSong
} = require("../controllers/adminController");

// Admin song upload
router.post(
    "/songs",
    authMiddleware,
    adminMiddleware,
    uploadSong.single("audio"),
    uploadSongController
);

// Admin song delete
router.delete(
    "/songs/:id",
    authMiddleware,
    adminMiddleware,
    deleteSong
);

module.exports = router;