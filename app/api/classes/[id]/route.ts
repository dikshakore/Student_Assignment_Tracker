
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Class from "@/models/Class";
import User from "@/models/User";
import Assignment from "@/models/Assignment";
import { requireRole } from "@/lib/auth-helpers";

type Context = {
  params: Promise<{ id: string }>;
};

// GET: Fetch single class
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
        { success: false, message: "Invalid class ID" },
        { status: 400 }
      );
    }

    const classData = await Class.findById(id)
      .populate("classTeacherId", "name email");

    if (!classData) {
      return NextResponse.json(
        { success: false, message: "Class not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, class: classData },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Class Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch class" },
      { status: 500 }
    );
  }
}

// PUT: Update class (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: Context
) {
  try {
    const auth = await requireRole(["admin"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    const { id } = await params;
    const body = await request.json();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid class ID" },
        { status: 400 }
      );
    }

    const classData = await Class.findById(id);

    if (!classData) {
      return NextResponse.json(
        { success: false, message: "Class not found" },
        { status: 404 }
      );
    }

    if (body.className !== undefined) {
      if (typeof body.className !== "string" || !body.className.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid class name" },
          { status: 400 }
        );
      }
      classData.className = body.className.trim();
    }

    if (body.section !== undefined) {
      if (typeof body.section !== "string" || !body.section.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid section" },
          { status: 400 }
        );
      }
      classData.section = body.section.trim();
    }

    if (body.academicYear !== undefined) {
      if (
        typeof body.academicYear !== "string" ||
        !body.academicYear.trim()
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid academic year" },
          { status: 400 }
        );
      }
      classData.academicYear = body.academicYear.trim();
    }

    if (body.classTeacherId !== undefined) {
      if (
        body.classTeacherId &&
        !mongoose.Types.ObjectId.isValid(body.classTeacherId)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid teacher ID" },
          { status: 400 }
        );
      }

      if (body.classTeacherId) {
        const teacher = await User.findById(body.classTeacherId);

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

      classData.classTeacherId = body.classTeacherId || null;
    }

    await classData.save();

    return NextResponse.json(
      {
        success: true,
        message: "Class updated successfully",
        class: classData,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update Class Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update class" },
      { status: 500 }
    );
  }
}

// DELETE: Delete class (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: Context
) {
  try {
    const auth = await requireRole(["admin"]);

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
        { success: false, message: "Invalid class ID" },
        { status: 400 }
      );
    }

    const classData = await Class.findById(id);

    if (!classData) {
      return NextResponse.json(
        { success: false, message: "Class not found" },
        { status: 404 }
      );
    }

    const studentExists = await User.findOne({
      role: "student",
      className: classData.className,
    });

    if (studentExists) {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot delete class because students are assigned to it",
        },
        { status: 400 }
      );
    }

    const assignmentExists = await Assignment.findOne({
      className: classData.className,
    });

    if (assignmentExists) {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot delete class because assignments exist",
        },
        { status: 400 }
      );
    }

    await Class.findByIdAndDelete(id);

    return NextResponse.json(
      {
        success: true,
        message: "Class deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete Class Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete class" },
      { status: 500 }
    );
  }
}
