import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import { createOtp, hashOtp } from "../utils/otp.js";
import { sendOtpEmail } from "../services/mailService.js";
import { logActivity } from "../utils/activity.js";
import { generateStudentIdentity } from "../utils/ids.js";

export async function register(req, res, next) {
  try {
    const { name, email, password, role = "student", profileImage = "" } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!name || !normalizedEmail || !password) return res.status(400).json({ success:false, message:"Name, email and password are required" });
    if (!["student", "teacher"].includes(role)) return res.status(400).json({ success:false, message:"Invalid signup role" });

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing && existing.isEmailVerified) return res.status(409).json({ success:false, message:"Email already registered" });

    const passwordHash = await bcrypt.hash(password, 12);
    const otp = createOtp();

    const user = existing || new User({ name, email: normalizedEmail, password: passwordHash, role });
    if (!user.studentId && role === 'student') Object.assign(user, await generateStudentIdentity());
    user.name = name;
    user.password = passwordHash;
    user.role = role;
    user.profileImage = profileImage || user.profileImage || "";
    user.isEmailVerified = false;
    user.otpHash = hashOtp(otp);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.otpAttempts = 0;
    await user.save();

    await sendOtpEmail(email, name, otp);
    res.status(201).json({ success:true, message:"Verification code sent", email: normalizedEmail });
  } catch (e) { next(e); }
}

export async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user) return res.status(404).json({ success:false, message:"Account not found" });
    if (user.otpAttempts >= 5) return res.status(429).json({ success:false, message:"Too many attempts. Request a new code." });
    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) return res.status(400).json({ success:false, message:"OTP expired" });

    user.otpAttempts += 1;
    if (hashOtp(otp) !== user.otpHash) {
      await user.save();
      return res.status(400).json({ success:false, message:"Invalid verification code" });
    }

    user.role = String(user.role || "student").toLowerCase();
    user.isEmailVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpAttempts = 0;
    await user.save();

    const token = signToken(user);
    res.json({ success:true, token, user: { id:user._id, name:user.name, email:user.email, role:user.role, profileImage:user.profileImage, bio:user.bio, phone:user.phone, batch:user.batch, studentId:user.studentId, rollNumber:user.rollNumber, enrollmentDate:user.enrollmentDate, xp:user.xp, streak:user.streak } });
  } catch (e) { next(e); }
}

export async function resendOtp(req, res, next) {
  try {
    const { email } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ success:false, message:"Account not found" });
    const otp = createOtp();
    user.otpHash = hashOtp(otp);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.otpAttempts = 0;
    await user.save();
    await sendOtpEmail(user.email, user.name, otp);
    res.json({ success:true, message:"New verification code sent" });
  } catch (e) { next(e); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success:false, message:"Invalid email or password" });
    if (!user.isEmailVerified) return res.status(403).json({ success:false, message:"Please verify your email before logging in", needsVerification:true, email:user.email });
    user.role = String(user.role || "student").toLowerCase();
    user.lastActiveAt = new Date();
    await user.save();
    await logActivity(user,"LOGIN",{role:user.role});
    const token = signToken(user);
    res.json({ success:true, token, user:{ id:user._id, name:user.name, email:user.email, role:user.role, profileImage:user.profileImage, bio:user.bio, phone:user.phone, batch:user.batch, studentId:user.studentId, rollNumber:user.rollNumber, enrollmentDate:user.enrollmentDate, xp:user.xp, streak:user.streak } });
  } catch (e) { next(e); }
}
