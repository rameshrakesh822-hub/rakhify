const { db } = require("../config/db");
const fs = require("fs");
const path = require("path");

// UPLOAD SONG
async function uploadSong(req, res) {
    try {
        const { title, artist, genre, mood } = req.body;

        if (!title || !artist || !req.file) {
            return res.status(400).json({
                success: false,
                message: "Title, artist and audio file are required"
            });
        }

        const audioFile = `/uploads/songs/${req.file.filename}`;

        const [result] = await db.execute(
            `INSERT INTO songs
            (title, artist, genre, mood, audio_file, uploaded_by)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title,
                artist,
                genre || null,
                mood || null,
                audioFile,
                req.user.id
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Song uploaded successfully",
            songId: result.insertId,
            audioFile
        });

    } catch (error) {
        if (req.file) {
            fs.unlink(
                req.file.path,
                () => {}
            );
        }

        console.error("Upload Song Error:", error);

        return res.status(500).json({
            success: false,
            message: "Song upload failed"
        });
    }
}

// DELETE SONG
async function deleteSong(req, res) {
    try {
        const songId = Number(req.params.id);

        if (!Number.isInteger(songId) || songId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid song ID"
            });
        }

        const [songs] = await db.execute(
            "SELECT audio_file FROM songs WHERE id = ?",
            [songId]
        );

        if (songs.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Song not found"
            });
        }

        await db.execute(
            "DELETE FROM songs WHERE id = ?",
            [songId]
        );

        const filename = path.basename(songs[0].audio_file);
        const filePath = path.join(
            __dirname,
            "../uploads/songs",
            filename
        );

        if (fs.existsSync(filePath)) {
            fs.unlink(filePath, () => {});
        }

        return res.status(200).json({
            success: true,
            message: "Song deleted successfully"
        });

    } catch (error) {
        console.error("Delete Song Error:", error);

        return res.status(500).json({
            success: false,
            message: "Song deletion failed"
        });
    }
}

module.exports = {
    uploadSong,
    deleteSong
};