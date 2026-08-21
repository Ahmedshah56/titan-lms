import mongoose from "mongoose";

const quizAttemptSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz" },
  answers: [Number],
  score: Number,
  percentage: Number
}, { timestamps: true });

export default mongoose.model("QuizAttempt", quizAttemptSchema);
