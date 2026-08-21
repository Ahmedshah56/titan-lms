import {Router} from "express";import {me,updateProfile,listUsers,removeUser,setUserActive} from "../controllers/userController.js";
import {createUser} from "../controllers/adminController.js";import {protect,roles} from "../middleware/auth.js";const r=Router();r.use(protect);r.get("/me",me);r.patch("/me",updateProfile);r.get("/",roles("admin"),listUsers);
r.post("/",roles("admin"),createUser);r.patch("/:id/status",roles("admin"),setUserActive);r.delete("/:id",roles("admin"),removeUser);export default r;
