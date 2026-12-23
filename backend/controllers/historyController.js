const { db } = require("../config/db");

// ADD TO RECENTLY PLAYED
async function addRecentlyPlayed(req, res) {
    try {
        const songId = Number(req.params.songId);

        if (!Number.isInteger(songId) || songId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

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

        await db.execute(
            "INSERT INTO recently_played (user_id, song_id) VALUES (?, ?)",
            [req.user.id, songId]
        );

        return res.status(201).json({
            success: true,
            message: "Recently played updated"
        });

    } catch (error) {
        console.error("Recently Played Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update history"
        });
    }
}

// GET RECENTLY PLAYED
async function getRecentlyPlayed(req, res) {
    try {
        const [songs] = await db.execute(
            `SELECT s.id, s.title, s.artist, s.genre,
                    s.mood, s.cover_image, s.audio_file,
                    MAX(rp.played_at) AS played_at
             FROM recently_played rp
             JOIN songs s ON s.id = rp.song_id
             WHERE rp.user_id = ?
             GROUP BY s.id, s.title, s.artist, s.genre,
                      s.mood, s.cover_image, s.audio_file
             ORDER BY played_at DESC
             LIMIT 50`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: songs.length,
            songs
        });

    } catch (error) {
        console.error("Get History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch history"
        });
    }
}

module.exports = {
    addRecentlyPlayed,
    getRecentlyPlayed
};