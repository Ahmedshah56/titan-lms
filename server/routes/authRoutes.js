import { Router } from "express";
import { register, verifyOtp, resendOtp, login } from "../controllers/authController.js";
const r = Router();
r.post("/register", register);
r.post("/verify-otp", verifyOtp);
r.post("/resend-otp", resendOtp);
r.post("/login", login);
export default r;
