import mongoose from "mongoose";

const LessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: [mongoose.Schema.Types.Mixed], default: [] },
  isEnriched: { type: Boolean, default: false },
  videoIds: { type: [String], default: [] },
});
const ModuleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  lessons: [LessonSchema],
});

export default mongoose.model("Module", ModuleSchema);
