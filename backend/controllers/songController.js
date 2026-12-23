const { db } = require("../config/db");

// GET ALL SONGS
async function getAllSongs(req, res) {
    try {
        const search = req.query.search || "";

        const [songs] = await db.execute(
            `SELECT id, title, artist, genre, mood,
                    cover_image, audio_file, created_at
             FROM songs
             WHERE title LIKE ?
                OR artist LIKE ?
                OR genre LIKE ?
                OR mood LIKE ?
             ORDER BY created_at DESC`,
            [
                `%${search}%`,
                `%${search}%`,
                `%${search}%`,
                `%${search}%`
            ]
        );

        return res.status(200).json({
            success: true,
            count: songs.length,
            songs
        });

    } catch (error) {
        console.error("Get Songs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch songs"
        });
    }
}

// GET SONG BY ID
async function getSongById(req, res) {
    try {
        const songId = Number(req.params.id);

        if (!Number.isInteger(songId) || songId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        const [songs] = await db.execute(
            `SELECT id, title, artist, genre, mood,
                    cover_image, audio_file, created_at
             FROM songs
             WHERE id = ?`,
            [songId]
        );

        if (songs.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Song not found"
            });
        }

        return res.status(200).json({
            success: true,
            song: songs[0]
        });

    } catch (error) {
        console.error("Get Song Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch song"
        });
    }
}

module.exports = {
    getAllSongs,
    getSongById
};