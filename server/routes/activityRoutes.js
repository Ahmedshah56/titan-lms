import {Router} from "express";
import {listActivityLogs} from "../controllers/activityController.js";
import {protect,roles} from "../middleware/auth.js";
const r=Router();
r.get("/",protect,roles("admin"),listActivityLogs);
export default r;
