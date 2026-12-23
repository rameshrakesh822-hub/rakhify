const { db } = require("../config/db");

// ADD FRIEND ACTIVITY
async function addActivity(req, res) {
    try {
        const { songId, activity } = req.body;

        if (!activity || !activity.trim()) {
            return res.status(400).json({
                success: false,
                message: "Activity is required"
            });
        }

        if (songId) {
            const [songs] = await db.execute(
                "SELECT id FROM songs WHERE id = ?",
                [songId]
            );

            if (songs.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Song not found"
                });
            }
        }

        await db.execute(
            `INSERT INTO friend_activity (user_id, song_id, activity)
             VALUES (?, ?, ?)`,
            [req.user.id, songId || null, activity.trim()]
        );

        return res.status(201).json({
            success: true,
            message: "Activity added successfully"
        });

    } catch (error) {
        console.error("Add Activity Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add activity"
        });
    }
}

// GET FRIEND ACTIVITIES
async function getFriendActivities(req, res) {
    try {
        const [activities] = await db.execute(
            `SELECT u.username, s.title AS song_title,
                    fa.activity, fa.created_at
             FROM friend_activity fa
             JOIN users u ON u.id = fa.user_id
             LEFT JOIN songs s ON s.id = fa.song_id
             WHERE fa.user_id IN (
                 SELECT friend_id FROM friends
                 WHERE user_id = ? AND status = 'accepted'
                 UNION
                 SELECT user_id FROM friends
                 WHERE friend_id = ? AND status = 'accepted'
             )
             ORDER BY fa.created_at DESC
             LIMIT 50`,
            [req.user.id, req.user.id]
        );

        return res.status(200).json({
            success: true,
            activities
        });

    } catch (error) {
        console.error("Get Friend Activities Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch friend activities"
        });
    }
}

module.exports = {
    addActivity,
    getFriendActivities
};