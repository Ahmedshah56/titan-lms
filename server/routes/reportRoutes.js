import {Router} from "express";
import {adminReport} from "../controllers/reportController.js";
import {protect,roles} from "../middleware/auth.js";
const r=Router(); r.get("/",protect,roles("admin"),adminReport); export default r;
