const express = require("express");
const router = express.Router();
const { login, getStudents, addCourse, deleteCourse } = require("../controllers/adminController");
const { verifyAdmin } = require("../middleware/auth");

router.post("/login", login);
router.get("/students", verifyAdmin, getStudents);
router.post("/courses", verifyAdmin, addCourse);
router.delete("/courses/:id", verifyAdmin, deleteCourse);

module.exports = router;
