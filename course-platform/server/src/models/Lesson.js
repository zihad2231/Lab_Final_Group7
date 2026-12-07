import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  title: { type: String, required: true, trim: true },
  position: { type: Number, required: true, min: 1 },
});

// position unique inside a course
// NOTE: F3 te shift (push down by 1) korar somoy unique index e conflict hote pare,
// tai shift ta position DESC order e kora lagbe (ba index ta drop kore app-level check).
lessonSchema.index({ course: 1, position: 1 }, { unique: true });

export default mongoose.model("Lesson", lessonSchema);
