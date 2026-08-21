import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema({
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment" },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  content: String,
  score: Number,
  feedback: String,
  status: { type: String, enum: ["submitted", "graded", "late"], default: "submitted" }
}, { timestamps: true });

export default mongoose.model("Submission", submissionSchema);
