import { Router } from "express";
import { studentAnalytics, teacherDashboard, adminDashboard } from "../controllers/analyticsController.js";
import { protect, roles } from "../middleware/auth.js";
const r=Router();
r.get("/student/:studentId", protect, roles("teacher","admin"), studentAnalytics);
r.get("/teacher", protect, roles("teacher","admin"), teacherDashboard);
r.get("/admin", protect, roles("admin"), adminDashboard);
export default r;
