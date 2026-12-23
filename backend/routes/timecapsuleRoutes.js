const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createTimeCapsule,
    getTimeCapsules,
    addSongToTimeCapsule,
    getTimeCapsuleSongs
} = require("../controllers/timecapsuleController");

router.use(authMiddleware);

// Create TimeCapsule
router.post("/", createTimeCapsule);

// Get all user TimeCapsules
router.get("/", getTimeCapsules);

// Add song to TimeCapsule
router.post("/:capsuleId/songs/:songId", addSongToTimeCapsule);

// Get songs after unlock date
router.get("/:capsuleId/songs", getTimeCapsuleSongs);

module.exports = router;