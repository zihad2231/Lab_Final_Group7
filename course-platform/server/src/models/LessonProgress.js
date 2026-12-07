import mongoose from "mongoose";

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  lesson: { type: mongoose.Schema.Types.ObjectId, ref: "Lesson", required: true },
  completed_at: { type: Date, default: Date.now },
});

progressSchema.index({ user: 1, lesson: 1 }, { unique: true });

export default mongoose.model("LessonProgress", progressSchema);
