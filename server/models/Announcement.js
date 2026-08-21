import mongoose from "mongoose";
const announcementSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  audience: { type: String, enum: ["course", "all"], default: "course" }
}, { timestamps: true });
export default mongoose.model("Announcement", announcementSchema);
