const pool = require("../db");

async function getAllCourses(req, res) {
    try {
        const result = await pool.query("SELECT * FROM courses ORDER BY id");
        res.json(result.rows);
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

module.exports = { getAllCourses };
