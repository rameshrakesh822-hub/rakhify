const { db } = require("../config/db");

// GET LOGGED-IN USER PROFILE
async function getProfile(req, res) {
    try {
        const [users] = await db.execute(
            "SELECT id, username, email, role, created_at FROM users WHERE id = ?",
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error("Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
}

// SEARCH USERS BY USERNAME
async function searchUsers(req, res) {
    try {
        const username = req.query.username;

        if (!username || !username.trim()) {
            return res.status(400).json({
                success: false,
                message: "Username is required"
            });
        }

        const [users] = await db.execute(
            `SELECT id, username
             FROM users
             WHERE username LIKE ?
             AND id != ?
             LIMIT 20`,
            [`%${username.trim()}%`, req.user.id]
        );

        return res.status(200).json({
            success: true,
            users
        });

    } catch (error) {
        console.error("User Search Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to search users"
        });
    }
}

module.exports = {
    getProfile,
    searchUsers
};