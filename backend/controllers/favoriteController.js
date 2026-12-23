const { db } = require("../config/db");

// ADD FAVORITE
async function addFavorite(req, res) {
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
            "INSERT IGNORE INTO favorites (user_id, song_id) VALUES (?, ?)",
            [req.user.id, songId]
        );

        return res.status(200).json({
            success: true,
            message: "Song added to favorites"
        });

    } catch (error) {
        console.error("Add Favorite Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add favorite"
        });
    }
}

// REMOVE FAVORITE
async function removeFavorite(req, res) {
    try {
        const songId = Number(req.params.songId);

        if (!Number.isInteger(songId) || songId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        await db.execute(
            "DELETE FROM favorites WHERE user_id = ? AND song_id = ?",
            [req.user.id, songId]
        );

        return res.status(200).json({
            success: true,
            message: "Song removed from favorites"
        });

    } catch (error) {
        console.error("Remove Favorite Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove favorite"
        });
    }
}

// GET FAVORITES
async function getFavorites(req, res) {
    try {
        const [songs] = await db.execute(
            `SELECT s.id, s.title, s.artist, s.genre,
                    s.mood, s.cover_image, s.audio_file,
                    f.created_at AS liked_at
             FROM favorites f
             JOIN songs s ON s.id = f.song_id
             WHERE f.user_id = ?
             ORDER BY f.created_at DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: songs.length,
            songs
        });

    } catch (error) {
        console.error("Get Favorites Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch favorites"
        });
    }
}

module.exports = {
    addFavorite,
    removeFavorite,
    getFavorites
};