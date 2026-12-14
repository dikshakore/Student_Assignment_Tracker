
import mongoose, { Schema, models, model } from "mongoose";

const SubmissionSchema = new Schema(
  {
    assignmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    answer: {
      type: String,
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["submitted", "evaluated", "late"],
      default: "submitted",
    },
    marksObtained: {
      type: Number,
      default: 0,
      min: 0,
    },
    teacherFeedback: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Submission =
  models.Submission || model("Submission", SubmissionSchema);

export default Submission;
