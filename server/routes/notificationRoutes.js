import { Router } from "express";
import { list, markRead, sendReminder } from "../controllers/notificationController.js";
import { protect, roles } from "../middleware/auth.js";
const r=Router();
r.get("/", protect, list);
r.patch("/:id/read", protect, markRead);
r.post("/reminder", protect, roles("teacher","admin"), sendReminder);
export default r;
