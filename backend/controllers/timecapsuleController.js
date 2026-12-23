const { db } = require("../config/db");

// CREATE TIMECAPSULE
async function createTimeCapsule(req, res) {
    try {
        const { title, description, unlock_at } = req.body;

        if (!title || !title.trim() || !unlock_at) {
            return res.status(400).json({
                success: false,
                message: "Title and unlock date are required"
            });
        }

        const unlockDate = new Date(unlock_at);

        if (Number.isNaN(unlockDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid unlock date"
            });
        }

        if (unlockDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Unlock date must be in the future"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO timecapsules
             (user_id, title, description, unlock_at)
             VALUES (?, ?, ?, ?)`,
            [
                req.user.id,
                title.trim(),
                description || null,
                unlockDate
            ]
        );

        return res.status(201).json({
            success: true,
            message: "TimeCapsule created successfully",
            capsuleId: result.insertId
        });

    } catch (error) {
        console.error("Create TimeCapsule Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create TimeCapsule"
        });
    }
}

// GET USER TIMECAPSULES
async function getTimeCapsules(req, res) {
    try {
        const [capsules] = await db.execute(
            `SELECT id, title, description, unlock_at, created_at,
             CASE
                WHEN unlock_at <= NOW() THEN TRUE
                ELSE FALSE
             END AS is_unlocked
             FROM timecapsules
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            capsules
        });

    } catch (error) {
        console.error("Get TimeCapsules Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch TimeCapsules"
        });
    }
}

// ADD SONG TO TIMECAPSULE
async function addSongToTimeCapsule(req, res) {
    try {
        const capsuleId = Number(req.params.capsuleId);
        const songId = Number(req.params.songId);

        if (
            !Number.isInteger(capsuleId) || capsuleId <= 0 ||
            !Number.isInteger(songId) || songId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid capsule or song ID"
            });
        }

        const [capsules] = await db.execute(
            `SELECT id, unlock_at FROM timecapsules
             WHERE id = ? AND user_id = ?`,
            [capsuleId, req.user.id]
        );

        if (capsules.length === 0) {
            return res.status(404).json({
                success: false,
                message: "TimeCapsule not found"
            });
        }

        if (new Date(capsules[0].unlock_at) <= new Date()) {
            return res.status(403).json({
                success: false,
                message: "Cannot modify an unlocked TimeCapsule"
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

        const [existing] = await db.execute(
            `SELECT capsule_id FROM timecapsule_songs
             WHERE capsule_id = ? AND song_id = ?`,
            [capsuleId, songId]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Song already exists in this TimeCapsule"
            });
        }

        await db.execute(
            `INSERT INTO timecapsule_songs (capsule_id, song_id)
             VALUES (?, ?)`,
            [capsuleId, songId]
        );

        return res.status(201).json({
            success: true,
            message: "Song added to TimeCapsule"
        });

    } catch (error) {
        console.error("Add TimeCapsule Song Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add song"
        });
    }
}

// GET TIMECAPSULE SONGS (UNLOCK DATE CHECK)
async function getTimeCapsuleSongs(req, res) {
    try {
        const capsuleId = Number(req.params.capsuleId);

        if (!Number.isInteger(capsuleId) || capsuleId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid TimeCapsule ID"
            });
        }

        const [capsules] = await db.execute(
            `SELECT id, title, unlock_at
             FROM timecapsules
             WHERE id = ? AND user_id = ?`,
            [capsuleId, req.user.id]
        );

        if (capsules.length === 0) {
            return res.status(404).json({
                success: false,
                message: "TimeCapsule not found"
            });
        }

        const capsule = capsules[0];

        const [status] = await db.execute(
            "SELECT unlock_at <= NOW() AS unlocked FROM timecapsules WHERE id = ?",
            [capsuleId]
        );

        if (!status[0].unlocked) {
            return res.status(403).json({
                success: false,
                message: "TimeCapsule is still locked",
                unlock_at: capsule.unlock_at
            });
        }

        const [songs] = await db.execute(
            `SELECT s.id, s.title, s.artist, s.genre,
                    s.mood, s.cover_image, s.audio_file
             FROM timecapsule_songs ts
             JOIN songs s ON s.id = ts.song_id
             WHERE ts.capsule_id = ?`,
            [capsuleId]
        );

        return res.status(200).json({
            success: true,
            message: "TimeCapsule unlocked!",
            capsule: capsule.title,
            songs
        });

    } catch (error) {
        console.error("Get TimeCapsule Songs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch TimeCapsule songs"
        });
    }
}

module.exports = {
    createTimeCapsule,
    getTimeCapsules,
    addSongToTimeCapsule,
    getTimeCapsuleSongs
};