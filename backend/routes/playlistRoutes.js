const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createPlaylist,
    getPlaylists,
    addSongToPlaylist,
    deletePlaylist
} = require("../controllers/playlistController");

router.use(authMiddleware);

router.post("/", createPlaylist);

router.get("/", getPlaylists);

router.post("/:playlistId/songs/:songId", addSongToPlaylist);

router.delete("/:playlistId", deletePlaylist);

module.exports = router;