const express = require("express");
const router = express.Router();
const { login, register, getCourses, completeLesson } = require("../controllers/studentController");
const { verifyStudent } = require("../middleware/auth");

router.post("/login", login);
router.post("/register", register);
router.get("/courses", verifyStudent, getCourses);
router.post("/complete-lesson", verifyStudent, completeLesson);

module.exports = router;
