const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    sendFriendRequest,
    acceptFriendRequest,
    getFriends
} = require("../controllers/friendController");

router.use(authMiddleware);

router.post("/:friendId/request", sendFriendRequest);

router.put("/:requestId/accept", acceptFriendRequest);

router.get("/", getFriends);

module.exports = router;