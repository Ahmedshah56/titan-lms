import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema({
  title: String,
  description: String,
  videoUrl: String,
  duration: Number,
  order: Number,
  resources: [String]
});

const moduleSchema = new mongoose.Schema({
  title: String,
  lessons: [lessonSchema],
  order: Number
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  thumbnail: String,
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  category: String,
  level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
  duration: Number,
  modules: [moduleSchema],
  published: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Course", courseSchema);
