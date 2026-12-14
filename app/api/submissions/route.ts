
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Submission from "@/models/Submission";
import Assignment from "@/models/Assignment";
import User from "@/models/User";
import { requireRole } from "@/lib/auth-helpers";

// GET: Fetch submissions
export async function GET() {
  try {
    const auth = await requireRole(["admin", "teacher", "student"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    let filter: Record<string, unknown> = {};

    if (auth.user.role === "student") {
      filter.studentId = auth.user.userId;
    }

    if (auth.user.role === "teacher") {
      const assignments = await Assignment.find({
        teacherId: auth.user.userId,
      }).select("_id");

      const assignmentIds = assignments.map((item) => item._id);

      filter.assignmentId = { $in: assignmentIds };
    }

    const submissions = await Submission.find(filter)
      .populate("assignmentId", "title subject totalMarks")
      .populate("studentId", "name email className")
      .sort({ submittedAt: -1 });

    return NextResponse.json(
      {
        success: true,
        count: submissions.length,
        submissions,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Submissions Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch submissions" },
      { status: 500 }
    );
  }
}

// POST: Create submission
export async function POST(request: NextRequest) {
  try {
    const auth = await requireRole(["student"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    const { assignmentId, answer } = await request.json();

    if (
      !assignmentId ||
      typeof answer !== "string" ||
      !answer.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return NextResponse.json(
        { success: false, message: "Invalid assignment ID" },
        { status: 400 }
      );
    }

    // Get student ID from login token
    const studentId = auth.user.userId;

    const student = await User.findOne({
      _id: studentId,
      role: "student",
      isActive: true,
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Active student not found" },
        { status: 404 }
      );
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return NextResponse.json(
        { success: false, message: "Assignment not found" },
        { status: 404 }
      );
    }

    // Normalize class names before comparison
    const studentClass = String(student.className || "")
      .trim()
      .toLowerCase();

    const assignmentClass = String(assignment.className || "")
      .trim()
      .toLowerCase();

    if (!studentClass || studentClass !== assignmentClass) {
      return NextResponse.json(
        {
          success: false,
          message: "Student is not in this assignment's class",
        },
        { status: 403 }
      );
    }

    // Prevent duplicate submission
    const existingSubmission = await Submission.findOne({
      assignmentId,
      studentId,
    });

    if (existingSubmission) {
      return NextResponse.json(
        {
          success: false,
          message: "Assignment already submitted",
        },
        { status: 409 }
      );
    }

    const submittedAt = new Date();

    const submission = await Submission.create({
      assignmentId,
      studentId,
      answer: answer.trim(),
      submittedAt,
      status:
        submittedAt > assignment.dueDate ? "late" : "submitted",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Assignment submitted successfully",
        submission,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Submission Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to submit assignment" },
      { status: 500 }
    );
  }
}
