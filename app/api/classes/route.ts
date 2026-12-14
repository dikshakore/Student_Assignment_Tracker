
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Class from "@/models/Class";
import User from "@/models/User";
import { requireRole } from "@/lib/auth-helpers";

// GET: Fetch all classes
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

    const classes = await Class.find()
      .populate("classTeacherId", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        count: classes.length,
        classes,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Classes Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch classes" },
      { status: 500 }
    );
  }
}

// POST: Create new class (Admin only)
export async function POST(request: NextRequest) {
  try {
    const auth = await requireRole(["admin"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    const {
      className,
      section,
      classTeacherId,
      academicYear,
    } = await request.json();

    if (!className || !section || !academicYear) {
      return NextResponse.json(
        { success: false, message: "Required fields are missing" },
        { status: 400 }
      );
    }

    if (
      classTeacherId &&
      !mongoose.Types.ObjectId.isValid(classTeacherId)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid teacher ID" },
        { status: 400 }
      );
    }

    if (classTeacherId) {
      const teacher = await User.findById(classTeacherId);

      if (
        !teacher ||
        teacher.role !== "teacher" ||
        !teacher.isActive
      ) {
        return NextResponse.json(
          { success: false, message: "Valid active teacher not found" },
          { status: 404 }
        );
      }
    }

    const newClass = await Class.create({
      className: className.trim(),
      section: section.trim(),
      classTeacherId: classTeacherId || null,
      academicYear: academicYear.trim(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Class created successfully",
        class: newClass,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Class Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create class" },
      { status: 500 }
    );
  }
}
