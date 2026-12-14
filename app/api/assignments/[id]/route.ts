
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import User from "@/models/User";
import mongoose from "mongoose";
import { requireRole } from "@/lib/auth-helpers";

type Context = {
  params: Promise<{ id: string }>;
};

// GET: Fetch single assignment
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
        { success: false, message: "Invalid assignment ID" },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = { _id: id };

    if (auth.user.role === "teacher") {
      filter.teacherId = auth.user.userId;
    }

    if (auth.user.role === "student") {
      const student = await User.findOne({
        _id: auth.user.userId,
        role: "student",
        isActive: true,
      });

      if (!student) {
        return NextResponse.json(
          { success: false, message: "Active student not found" },
          { status: 404 }
        );
      }

      const studentClass = student.className?.trim();

      if (!studentClass) {
        return NextResponse.json(
          { success: false, message: "Student class is not assigned" },
          { status: 400 }
        );
      }

      filter.className = {
        $regex: `^${studentClass.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    const assignment = await Assignment.findOne(filter)
      .populate("teacherId", "name email");

    if (!assignment) {
      return NextResponse.json(
        {
          success: false,
          message: "Assignment not found or access denied",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, assignment },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Single Assignment Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch assignment" },
      { status: 500 }
    );
  }
}

// PUT: Update assignment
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
        { success: false, message: "Invalid assignment ID" },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = { _id: id };

    if (auth.user.role === "teacher") {
      filter.teacherId = auth.user.userId;
    }

    const existingAssignment = await Assignment.findOne(filter);

    if (!existingAssignment) {
      return NextResponse.json(
        { success: false, message: "Assignment not found or access denied" },
        { status: 404 }
      );
    }

    const body = await request.json();

    const {
      title,
      description,
      subject,
      className,
      dueDate,
      totalMarks,
      teacherId,
    } = body;

    const updates: Record<string, unknown> = {};

    // Only Admin can change assignment teacher
    if (teacherId !== undefined) {
      if (auth.user.role !== "admin") {
        return NextResponse.json(
          {
            success: false,
            message: "Only admin can change assignment teacher",
          },
          { status: 403 }
        );
      }

      if (
        typeof teacherId !== "string" ||
        !mongoose.Types.ObjectId.isValid(teacherId)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid teacher ID" },
          { status: 400 }
        );
      }

      const teacher = await User.findOne({
        _id: teacherId,
        role: "teacher",
        isActive: true,
      });

      if (!teacher) {
        return NextResponse.json(
          { success: false, message: "Active teacher not found" },
          { status: 404 }
        );
      }

      updates.teacherId = teacher._id;
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid title" },
          { status: 400 }
        );
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid description" },
          { status: 400 }
        );
      }
      updates.description = description.trim();
    }

    if (subject !== undefined) {
      if (typeof subject !== "string" || !subject.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid subject" },
          { status: 400 }
        );
      }
      updates.subject = subject.trim();
    }

    if (className !== undefined) {
      if (typeof className !== "string" || !className.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid class name" },
          { status: 400 }
        );
      }
      updates.className = className.trim();
    }

    if (dueDate !== undefined) {
      const validDate = new Date(dueDate);

      if (Number.isNaN(validDate.getTime())) {
        return NextResponse.json(
          { success: false, message: "Invalid due date" },
          { status: 400 }
        );
      }

      updates.dueDate = validDate;
    }

    if (totalMarks !== undefined) {
      const marks = Number(totalMarks);

      if (!Number.isFinite(marks) || marks < 1) {
        return NextResponse.json(
          { success: false, message: "Total marks must be at least 1" },
          { status: 400 }
        );
      }

      const highestMarks = await Submission.findOne({
        assignmentId: id,
        marksObtained: { $gt: marks },
      });

      if (highestMarks) {
        return NextResponse.json(
          {
            success: false,
            message: "Total marks cannot be less than marks already awarded",
          },
          { status: 400 }
        );
      }

      updates.totalMarks = marks;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided" },
        { status: 400 }
      );
    }

    const assignment = await Assignment.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("teacherId", "name email");

    return NextResponse.json(
      {
        success: true,
        message: "Assignment updated successfully",
        assignment,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update Assignment Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update assignment" },
      { status: 500 }
    );
  }
}

// DELETE: Delete assignment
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
        { success: false, message: "Invalid assignment ID" },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = { _id: id };

    if (auth.user.role === "teacher") {
      filter.teacherId = auth.user.userId;
    }

    const assignment = await Assignment.findOne(filter);

    if (!assignment) {
      return NextResponse.json(
        { success: false, message: "Assignment not found or access denied" },
        { status: 404 }
      );
    }

    const submissionExists = await Submission.exists({
      assignmentId: id,
    });

    if (submissionExists) {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot delete assignment because submissions exist",
        },
        { status: 400 }
      );
    }

    await Assignment.findByIdAndDelete(id);

    return NextResponse.json(
      {
        success: true,
        message: "Assignment deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete Assignment Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete assignment" },
      { status: 500 }
    );
  }
}
