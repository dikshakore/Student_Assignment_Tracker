
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Submission from "@/models/Submission";
import Assignment from "@/models/Assignment";
import { requireRole } from "@/lib/auth-helpers";

type Context = {
  params: Promise<{ id: string }>;
};

// GET: Fetch single submission
export async function GET(
  request: NextRequest,
  { params }: Context
) {
  try {
    const auth = await requireRole(["admin", "teacher", "student"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid submission ID" },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = { _id: id };

    if (auth.user.role === "student") {
      filter.studentId = auth.user.userId;
    }

    if (auth.user.role === "teacher") {
      const assignments = await Assignment.find({
        teacherId: auth.user.userId,
      }).select("_id");

      filter.assignmentId = {
        $in: assignments.map((item) => item._id),
      };
    }

    const submission = await Submission.findOne(filter)
      .populate("assignmentId", "title subject totalMarks")
      .populate("studentId", "name email className");

    if (!submission) {
      return NextResponse.json(
        { success: false, message: "Submission not found or access denied" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, submission },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Submission Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch submission" },
      { status: 500 }
    );
  }
}

// PUT: Evaluate submission
export async function PUT(
  request: NextRequest,
  { params }: Context
) {
  try {
    const auth = await requireRole(["admin", "teacher"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid submission ID" },
        { status: 400 }
      );
    }

    const submission = await Submission.findById(id);

    if (!submission) {
      return NextResponse.json(
        { success: false, message: "Submission not found" },
        { status: 404 }
      );
    }

    const assignment = await Assignment.findById(
      submission.assignmentId
    );

    if (!assignment) {
      return NextResponse.json(
        { success: false, message: "Assignment not found" },
        { status: 404 }
      );
    }

    // Teacher can evaluate only their own assignments
    if (
      auth.user.role === "teacher" &&
      assignment.teacherId.toString() !== auth.user.userId
    ) {
      return NextResponse.json(
        { success: false, message: "You cannot evaluate this submission" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { marksObtained, teacherFeedback } = body;

    if (
      marksObtained === undefined ||
      marksObtained === null ||
      marksObtained === "" ||
      !Number.isFinite(Number(marksObtained)) ||
      Number(marksObtained) < 0
    ) {
      return NextResponse.json(
        { success: false, message: "Valid marks are required" },
        { status: 400 }
      );
    }

    if (Number(marksObtained) > assignment.totalMarks) {
      return NextResponse.json(
        {
          success: false,
          message: "Marks cannot exceed total marks",
        },
        { status: 400 }
      );
    }

    if (
      teacherFeedback !== undefined &&
      typeof teacherFeedback !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid teacher feedback" },
        { status: 400 }
      );
    }

    submission.marksObtained = Number(marksObtained);
    submission.teacherFeedback = teacherFeedback?.trim() || "";
    submission.status = "evaluated";

    await submission.save();

    return NextResponse.json(
      {
        success: true,
        message: "Submission evaluated successfully",
        submission,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Evaluate Submission Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to evaluate submission" },
      { status: 500 }
    );
  }
}

// DELETE: Delete submission
export async function DELETE(
  request: NextRequest,
  { params }: Context
) {
  try {
    const auth = await requireRole(["admin", "teacher"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid submission ID" },
        { status: 400 }
      );
    }

    const submission = await Submission.findById(id);

    if (!submission) {
      return NextResponse.json(
        { success: false, message: "Submission not found" },
        { status: 404 }
      );
    }

    if (auth.user.role === "teacher") {
      const assignment = await Assignment.findById(
        submission.assignmentId
      );

      if (
        !assignment ||
        assignment.teacherId.toString() !== auth.user.userId
      ) {
        return NextResponse.json(
          { success: false, message: "You cannot delete this submission" },
          { status: 403 }
        );
      }
    }

    await Submission.findByIdAndDelete(id);

    return NextResponse.json(
      {
        success: true,
        message: "Submission deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete Submission Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete submission" },
      { status: 500 }
    );
  }
}
