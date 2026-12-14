
import mongoose, { Schema, models, model } from "mongoose";

const ClassSchema = new Schema(
  {
    className: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    classTeacherId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    academicYear: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Class =
  models.Class || model("Class", ClassSchema);

export default Class;
