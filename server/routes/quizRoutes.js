import { Router } from "express";
import { protect, roles } from "../middleware/auth.js";
import { listStudentQuizzes, getQuiz, submitQuiz } from "../controllers/quizController.js";
const r=Router();
r.use(protect,roles("student"));
r.get("/",listStudentQuizzes);
r.get("/:id",getQuiz);
r.post("/:id/submit",submitQuiz);
export default r;
