const pool = require("../db");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../middleware/auth");

async function login(req, res) {
    const { email, password } = req.body;
    try {
        const result = await pool.query("SELECT * FROM students WHERE email=$1", [email]);
        if (result.rows.length === 0) return res.status(401).json({ message: "Invalid credentials" });

        const student = result.rows[0];
        if (password !== student.password) return res.status(401).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: student.id, role: "student" }, JWT_SECRET, { expiresIn: "1h" });
        res.json({
            success: true,
            token,
            student: {
                id: student.id,
                name: student.full_name,
                email: student.email,
                roll_no: student.roll_no
            }
        });
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

async function register(req, res) {
    const { name, roll, email, password, bio, pic } = req.body;
    try {
        const exists = await pool.query(
            "SELECT * FROM students WHERE email=$1 OR roll_no=$2",
            [email, roll]
        );
        if (exists.rows.length > 0) return res.status(409).json({ message: "Student already exists" });

        const result = await pool.query(
            `INSERT INTO students (full_name, roll_no, email, password, bio, profile_pic)
             VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
            [name, roll, email, password, bio, pic]
        );

        const student = result.rows[0];
        const token = jwt.sign({ id: student.id, role: "student" }, JWT_SECRET, { expiresIn: "1h" });
        res.json({
            success: true,
            token,
            student: {
                id: student.id,
                name: student.full_name,
                email: student.email,
                roll_no: student.roll_no
            }
        });
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

async function getCourses(req, res) {
    try {
        const result = await pool.query(`
            SELECT
                c.id,
                c.name,
                c.description,
                COALESCE(sc.progress,0) AS progress
            FROM courses c
            LEFT JOIN student_courses sc
                ON c.id = sc.course_id AND sc.student_id=$1
            ORDER BY c.id
        `, [req.studentId]);
        res.json(result.rows);
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

async function completeLesson(req, res) {
    const { courseId } = req.body;
    const studentId = req.studentId;

    try {
        const existing = await pool.query(
            "SELECT * FROM student_courses WHERE student_id=$1 AND course_id=$2",
            [studentId, courseId]
        );

        if (existing.rows.length === 0) {
            await pool.query(
                "INSERT INTO student_courses (student_id, course_id, progress) VALUES ($1,$2,20)",
                [studentId, courseId]
            );
        } else {
            await pool.query(
                `UPDATE student_courses
                 SET progress = LEAST(progress+20,100), updated_at=CURRENT_TIMESTAMP
                 WHERE student_id=$1 AND course_id=$2`,
                [studentId, courseId]
            );
        }

        res.json({ success: true });
    } catch {
        res.status(500).json({ message: "Database error" });
    }
}

module.exports = { login, register, getCourses, completeLesson };
