const { db } = require("../config/db");

// CREATE PLAYLIST
async function createPlaylist(req, res) {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Playlist name is required"
            });
        }

        const [result] = await db.execute(
            "INSERT INTO playlists (user_id, name) VALUES (?, ?)",
            [req.user.id, name.trim()]
        );

        return res.status(201).json({
            success: true,
            message: "Playlist created successfully",
            playlistId: result.insertId
        });

    } catch (error) {
        console.error("Create Playlist Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create playlist"
        });
    }
}

// GET USER PLAYLISTS
async function getPlaylists(req, res) {
    try {
        const [playlists] = await db.execute(
            `SELECT p.id, p.name, p.created_at,
                    COUNT(ps.song_id) AS song_count
             FROM playlists p
             LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
             WHERE p.user_id = ?
             GROUP BY p.id, p.name, p.created_at
             ORDER BY p.created_at DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            playlists
        });

    } catch (error) {
        console.error("Get Playlists Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch playlists"
        });
    }
}

// ADD SONG TO PLAYLIST
async function addSongToPlaylist(req, res) {
    try {
        const playlistId = Number(req.params.playlistId);
        const songId = Number(req.params.songId);

        if (
            !Number.isInteger(playlistId) || playlistId <= 0 ||
            !Number.isInteger(songId) || songId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid playlist or song ID"
            });
        }

        const [playlists] = await db.execute(
            "SELECT id FROM playlists WHERE id = ? AND user_id = ?",
            [playlistId, req.user.id]
        );

        if (playlists.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Playlist not found"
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
            "INSERT IGNORE INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)",
            [playlistId, songId]
        );

        return res.status(200).json({
            success: true,
            message: "Song added to playlist"
        });

    } catch (error) {
        console.error("Add Playlist Song Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add song"
        });
    }
}

// DELETE PLAYLIST
async function deletePlaylist(req, res) {
    try {
        const playlistId = Number(req.params.playlistId);

        if (!Number.isInteger(playlistId) || playlistId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid playlist ID"
            });
        }

        const [result] = await db.execute(
            "DELETE FROM playlists WHERE id = ? AND user_id = ?",
            [playlistId, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Playlist not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Playlist deleted successfully"
        });

    } catch (error) {
        console.error("Delete Playlist Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete playlist"
        });
    }
}

module.exports = {
    createPlaylist,
    getPlaylists,
    addSongToPlaylist,
    deletePlaylist
};