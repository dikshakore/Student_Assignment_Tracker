
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Assignment from "@/models/Assignment";
import User from "@/models/User";
import mongoose from "mongoose";
import { requireRole } from "@/lib/auth-helpers";

// GET: Fetch assignments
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

    let assignments;

    // Teacher: Fetch own assignments
    if (auth.user.role === "teacher") {
      assignments = await Assignment.find({
        teacherId: auth.user.userId,
      })
        .populate("teacherId", "name email")
        .sort({ createdAt: -1 });
    }

    // Student: Fetch assignments of student's class
    else if (auth.user.role === "student") {
      console.log("Logged in Student ID:", auth.user.userId);
      console.log("Logged in Student Role:", auth.user.role);

      const student = await User.findOne({
        _id: auth.user.userId,
        role: "student",
        isActive: true,
      });

      console.log("Student Found:", student);
      console.log("Student Class:", student?.className);

      if (!student) {
        return NextResponse.json(
          {
            success: false,
            message: "Active student not found",
          },
          { status: 404 }
        );
      }

      const studentClass = student.className?.trim();

      if (!studentClass) {
        return NextResponse.json(
          {
            success: false,
            message: "Student class is not assigned",
          },
          { status: 400 }
        );
      }

      assignments = await Assignment.find({
        className: {
          $regex: `^${studentClass.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          $options: "i",
        },
      })
        .populate("teacherId", "name email")
        .sort({ createdAt: -1 });
    }

    // Admin: Fetch all assignments
    else {
      assignments = await Assignment.find()
        .populate("teacherId", "name email")
        .sort({ createdAt: -1 });
    }

    console.log("Assignments Count:", assignments.length);

    return NextResponse.json(
      {
        success: true,
        count: assignments.length,
        assignments,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Assignments Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch assignments",
      },
      { status: 500 }
    );
  }
}

// POST: Create assignment
export async function POST(request: NextRequest) {
  try {
    const auth = await requireRole(["admin", "teacher"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    const body = await request.json();

    const {
      title,
      description,
      subject,
      className,
      teacherId,
      dueDate,
      totalMarks,
    } = body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof className !== "string" ||
      !className.trim() ||
      !dueDate ||
      totalMarks === undefined ||
      totalMarks === null ||
      totalMarks === ""
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    }

    const assignedTeacherId: string =
      auth.user.role === "teacher"
        ? auth.user.userId
        : typeof teacherId === "string"
          ? teacherId
          : "";

    if (!mongoose.Types.ObjectId.isValid(assignedTeacherId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid teacher ID",
        },
        { status: 400 }
      );
    }

    const teacher = await User.findOne({
      _id: assignedTeacherId,
      role: "teacher",
      isActive: true,
    });

    if (!teacher) {
      return NextResponse.json(
        {
          success: false,
          message: "Active teacher not found",
        },
        { status: 404 }
      );
    }

    const marks = Number(totalMarks);

    if (!Number.isFinite(marks) || marks < 1) {
      return NextResponse.json(
        {
          success: false,
          message: "Total marks must be at least 1",
        },
        { status: 400 }
      );
    }

    const validDate = new Date(dueDate);

    if (Number.isNaN(validDate.getTime())) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid due date",
        },
        { status: 400 }
      );
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      className: className.trim(),
      teacherId: assignedTeacherId,
      dueDate: validDate,
      totalMarks: marks,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Assignment created successfully",
        assignment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Assignment Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create assignment",
      },
      { status: 500 }
    );
  }
}
