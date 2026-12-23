const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    addActivity,
    getFriendActivities
} = require("../controllers/activityController");

// Protect all activity routes
router.use(authMiddleware);

// Add friend activity
router.post("/", addActivity);

// Get friend activities
router.get("/", getFriendActivities);

module.exports = router;