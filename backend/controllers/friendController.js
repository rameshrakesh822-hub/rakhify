const { db } = require("../config/db");

// SEND FRIEND REQUEST
async function sendFriendRequest(req, res) {
    try {
        const friendId = Number(req.params.friendId);

        if (!Number.isInteger(friendId) || friendId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid friend ID"
            });
        }

        if (friendId === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot add yourself"
            });
        }

        const [users] = await db.execute(
            "SELECT id FROM users WHERE id = ?",
            [friendId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const [existing] = await db.execute(
            `SELECT id, status FROM friends
             WHERE (user_id = ? AND friend_id = ?)
                OR (user_id = ? AND friend_id = ?)`,
            [req.user.id, friendId, friendId, req.user.id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Friend request or friendship already exists"
            });
        }

        await db.execute(
            `INSERT INTO friends (user_id, friend_id, status)
             VALUES (?, ?, 'pending')`,
            [req.user.id, friendId]
        );

        return res.status(201).json({
            success: true,
            message: "Friend request sent"
        });

    } catch (error) {
        console.error("Friend Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send friend request"
        });
    }
}

// ACCEPT FRIEND REQUEST
async function acceptFriendRequest(req, res) {
    try {
        const requestId = Number(req.params.requestId);

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID"
            });
        }

        const [requests] = await db.execute(
            `SELECT id, user_id, friend_id
             FROM friends
             WHERE id = ? AND friend_id = ? AND status = 'pending'`,
            [requestId, req.user.id]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Friend request not found"
            });
        }

        const request = requests[0];

        await db.execute(
            "UPDATE friends SET status = 'accepted' WHERE id = ?",
            [requestId]
        );

        await db.execute(
            `INSERT INTO friends (user_id, friend_id, status)
             VALUES (?, ?, 'accepted')`,
            [request.friend_id, request.user_id]
        );

        return res.status(200).json({
            success: true,
            message: "Friend request accepted"
        });

    } catch (error) {
        console.error("Accept Friend Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to accept friend request"
        });
    }
}

// GET FRIENDS AND PENDING REQUESTS
async function getFriends(req, res) {
    try {
        const [friends] = await db.execute(
            `SELECT f.id AS request_id, u.id, u.username,
                    f.status, f.created_at
             FROM friends f
             JOIN users u ON u.id = f.friend_id
             WHERE f.user_id = ? AND f.status = 'accepted'

             UNION ALL

             SELECT f.id AS request_id, u.id, u.username,
                    f.status, f.created_at
             FROM friends f
             JOIN users u ON u.id = f.user_id
             WHERE f.friend_id = ? AND f.status = 'pending'

             ORDER BY created_at DESC`,
            [req.user.id, req.user.id]
        );

        return res.status(200).json({
            success: true,
            friends
        });

    } catch (error) {
        console.error("Get Friends Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch friends"
        });
    }
}

module.exports = {
    sendFriendRequest,
    acceptFriendRequest,
    getFriends
};