const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    addFavorite,
    removeFavorite,
    getFavorites
} = require("../controllers/favoriteController");

router.get("/", authMiddleware, getFavorites);

router.post("/:songId", authMiddleware, addFavorite);

router.delete("/:songId", authMiddleware, removeFavorite);

module.exports = router;