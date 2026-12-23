const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getProfile,
    searchUsers
} = require("../controllers/userController");

router.use(authMiddleware);

// Get logged-in user profile
router.get("/profile", getProfile);

// Search users by username
router.get("/search", searchUsers);

module.exports = router;