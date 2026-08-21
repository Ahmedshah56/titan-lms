import { Router } from "express";
import { listCourses, enroll, completeLesson } from "../controllers/courseController.js";
import { protect, roles } from "../middleware/auth.js";
const r=Router();
r.get("/", protect, listCourses);
r.post("/:id/enroll", protect, roles("student"), enroll);
r.post("/:courseId/lessons/:lessonId/complete", protect, roles("student"), completeLesson);
export default r;
