import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
  title: String,
  description: String,
  dueDate: Date,
  maxMarks: { type: Number, default: 100 },
  attachments: [{
    name: String,
    url: String,
    type: String,
    size: Number
  }]
}, { timestamps: true });

export default mongoose.model("Assignment", assignmentSchema);
