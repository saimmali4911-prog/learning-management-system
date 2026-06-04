const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "super_secret_key";

function verifyAdmin(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(403).json({ message: "No token provided" });
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== "admin") return res.status(403).json({ message: "Access denied" });
        next();
    } catch {
        res.status(401).json({ message: "Invalid token" });
    }
}

function verifyStudent(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(403).json({ message: "No token provided" });
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== "student") return res.status(403).json({ message: "Access denied" });
        req.studentId = decoded.id;
        next();
    } catch {
        res.status(401).json({ message: "Invalid token" });
    }
}

module.exports = { verifyAdmin, verifyStudent, JWT_SECRET };
