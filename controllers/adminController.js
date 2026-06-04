const pool = require("../db");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../middleware/auth");

async function login(req, res) {
    const { email, password } = req.body;
    try {
        const result = await pool.query("SELECT * FROM admins WHERE email=$1", [email]);
        if (result.rows.length === 0) return res.status(401).json({ message: "Invalid credentials" });
        const admin = result.rows[0];
        if (password !== admin.password) return res.status(401).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: admin.id, role: "admin" }, JWT_SECRET, { expiresIn: "1h" });
        res.json({ success: true, token });
    } catch {
        res.status(500).json({ message: "Server error" });
    }
}

async function getStudents(req, res) {
    try {
        const result = await pool.query("SELECT id, full_name, roll_no, email, created_at FROM students ORDER BY id");
        res.json(result.rows);
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

async function addCourse(req, res) {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Course name required" });
    try {
        await pool.query("INSERT INTO courses (name, description) VALUES ($1,$2)", [name, description || ""]);
        res.json({ success: true, message: "Course added" });
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

async function deleteCourse(req, res) {
    const { id } = req.params;
    try {
        const result = await pool.query("DELETE FROM courses WHERE id=$1 RETURNING *", [id]);
        if (result.rowCount === 0) return res.status(404).json({ message: "Course not found" });
        res.json({ success: true, message: "Course deleted" });
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

module.exports = { login, getStudents, addCourse, deleteCourse };
