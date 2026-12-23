
const { getDishes } = require("../services/swiggy/indiaRestros.service");

const searchDishes = async (req, res) => {
    try {
        const { q, city, locality } = req.query;

        if (!q || !q.trim()) {
            return res.status(400).json({
                message: "Food name is required",
            });
        }

        const limit = Math.min(
            Number(req.query.limit) || 60,
            60
        );

        const offset = Math.max(
            Number(req.query.offset) || 0,
            0
        );

        const data = await getDishes({
            q: q.trim(),
            city,
            locality,
            limit,
            offset,
        });

        return res.status(200).json(data);

    } catch (error) {
        console.error("Compare API Error:", error.message);

        return res.status(502).json({
            message: "Unable to fetch dishes from IndiaRestros",
        });
    }
};

module.exports = { searchDishes };
