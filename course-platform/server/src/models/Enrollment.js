import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  enrolled_at: { type: Date, default: Date.now },
  completed_at: { type: Date, default: null },
});

enrollmentSchema.index({ user: 1, course: 1 }, { unique: true }); // enroll once

export default mongoose.model("Enrollment", enrollmentSchema);
