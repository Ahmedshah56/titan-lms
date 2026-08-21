import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from 'bcryptjs';
import User from "../models/User.js";

const email = (process.env.ADMIN_EMAIL || "admin@titanlms.local").toLowerCase();
const name = process.env.ADMIN_NAME || "TITAN LMS Administrator";
const passwordHash = process.env.ADMIN_PASSWORD_HASH || (process.env.ADMIN_PASSWORD ? await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) : null);

if (!passwordHash) {
  throw new Error('Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in server/.env before creating the admin.');
}

await mongoose.connect(process.env.MONGODB_URI);

const user = await User.findOneAndUpdate(
  { email },
  {
    $set: {
      name,
      email,
      password: passwordHash,
      role: "admin",
      isEmailVerified: true,
      isActive: true
    }
  },
  { new: true, upsert: true, setDefaultsOnInsert: true }
);

console.log(`✅ TITAN LMS admin ready: ${user.email}`);
console.log("🔐 Admin password is stored as a bcrypt hash in ADMIN_PASSWORD_HASH.");
await mongoose.disconnect();
