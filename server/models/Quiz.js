import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  correctIndex: Number,
  marks: { type: Number, default: 1 }
});

const quizSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  title: String,
  questions: [questionSchema],
  timeLimit: { type: Number, default: 10 },
  published: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Quiz", quizSchema);
