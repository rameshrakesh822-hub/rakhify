const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    addRecentlyPlayed,
    getRecentlyPlayed
} = require("../controllers/historyController");

router.use(authMiddleware);

router.post("/:songId", addRecentlyPlayed);

router.get("/", getRecentlyPlayed);

module.exports = router;