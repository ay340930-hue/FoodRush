
const express = require("express");
const router = express.Router();

const {
    searchDishes
} = require("../Controllers/compare.controller");

// GET /api/compare/dishes
router.get("/dishes", searchDishes);

module.exports = router;
