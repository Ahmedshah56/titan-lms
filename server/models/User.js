import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["student", "teacher", "admin"], default: "student", set: value => String(value || "student").trim().toLowerCase() },
  studentId: { type: String, unique: true, sparse: true, trim: true },
  rollNumber: { type: String, unique: true, sparse: true, trim: true },
  enrollmentDate: { type: Date, default: Date.now },
  batch: { type: String, default: "", trim: true, maxlength: 80 },
  phone: { type: String, default: "", trim: true, maxlength: 30 },
  profileImage: { type: String, default: "" },
  bio: { type: String, default: "" },
  isActive: { type: Boolean, default: true },
  isEmailVerified: { type: Boolean, default: false },
  otpHash: String,
  otpExpiresAt: Date,
  otpAttempts: { type: Number, default: 0 },
  resetTokenHash: String,
  resetTokenExpiresAt: Date,
  lastActiveAt: { type: Date, default: Date.now },
  xp: { type: Number, default: 0 },
  streak: { type: Number, default: 0 }
}, { timestamps: true });

userSchema.index({ role: 1, isActive: 1 });
export default mongoose.model("User", userSchema);
