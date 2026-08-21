import "dotenv/config";
import dns from "dns";

// MongoDB Atlas uses an SRV DNS record (mongodb+srv://). Some Windows/ISP
// DNS resolvers refuse SRV queries even when nslookup can resolve them.
// Let Node use reliable public DNS resolvers for SRV lookups.
const dnsServers = (process.env.DNS_SERVERS || "1.1.1.1,8.8.8.8")
  .split(",")
  .map(v => v.trim())
  .filter(Boolean);
try {
  dns.setServers(dnsServers);
} catch (error) {
  console.warn(`⚠️ Could not configure custom DNS servers: ${error.message}`);
}
import http from "http";
import express from "express";
import path from "path";
import cors from "cors";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import passwordRoutes from "./routes/passwordRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import attendanceRoutes from './routes/attendanceRoutes.js';
import feeRoutes from './routes/feeRoutes.js';
import idCardRoutes from './routes/idCardRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

import { initSocket } from "./config/socket.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();
const httpServer = http.createServer(app);
const PORT = Number(process.env.PORT || 5000);
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const allowedOrigins = CLIENT_URL.split(",").map(v => v.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true, methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"], allowedHeaders: ["Content-Type","Authorization"] }));
app.options("*", cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads"), { maxAge: "1d" }));

app.get("/api/health", (_req, res) => res.json({ success: true, message: "Titan LMS API is running 🚀", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use('/api/public', publicRoutes);
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }), authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/users", userRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/password", passwordRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/reports", reportRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/id-card', idCardRoutes);
app.use(notFound);
app.use(errorHandler);

const io = initSocket(httpServer);

async function start() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Create server/.env first.");
  if (/[<>]|cluster0\.xxxxx|YOUR_CLUSTER|YOUR_USERNAME|YOUR_PASSWORD/i.test(process.env.MONGODB_URI)) {
    throw new Error("MONGODB_URI still contains a placeholder. Replace it with the real MongoDB Atlas connection string from Atlas > Connect > Drivers.");
  }
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    family: 4
  });
  console.log("✅ MongoDB Atlas connected");
  httpServer.listen(PORT, () => {
    console.log(`🚀 Titan LMS server running on http://localhost:${PORT}`);
    console.log(`❤️ Health: http://localhost:${PORT}/api/health`);
    console.log(`🎨 Client: ${CLIENT_URL}`);
  });
}
start().catch(err => { console.error("❌ Failed to start Titan LMS"); console.error(err.message); if (err.message.includes("querySrv ENOTFOUND")) console.error("💡 Check the MongoDB hostname, Atlas Network Access, and DNS_SERVERS in server/.env."); process.exit(1); });

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, async () => { await mongoose.connection.close().catch(() => {}); process.exit(0); });
