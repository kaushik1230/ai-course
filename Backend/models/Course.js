import mongoose from "mongoose";

const CourseSchema = new mongoose.Schema(
  {
    creator: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String },

    modules: [{ type: mongoose.Schema.Types.ObjectId, ref: "Module" }],
  },
  { timestamps: true }
);

export default mongoose.model("Course", CourseSchema);
