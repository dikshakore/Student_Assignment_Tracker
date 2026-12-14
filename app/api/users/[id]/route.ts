
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { requireRole } from "@/lib/auth-helpers";

type Context = {
  params: Promise<{ id: string }>;
};

// GET: Admin only - Fetch single user
export async function GET(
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
        { success: false, message: "Invalid user ID" },
        { status: 400 }
      );
    }

    const user = await User.findById(id).select("-password");

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, user },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get User Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

// PUT: Admin only - Update user / Activate / Deactivate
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
        { success: false, message: "Invalid user ID" },
        { status: 400 }
      );
    }

    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Only student and teacher accounts can be activated/deactivated
    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Invalid account status" },
          { status: 400 }
        );
      }

      if (!["student", "teacher"].includes(user.role)) {
        return NextResponse.json(
          { success: false, message: "Only student and teacher accounts can be changed" },
          { status: 400 }
        );
      }

      user.isActive = body.isActive;
    }

    const allowedFields = [
      "name",
      "email",
      "className",
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === "email") {
          const normalizedEmail = String(body.email).trim().toLowerCase();

          const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: id },
          });

          if (existingUser) {
            return NextResponse.json(
              { success: false, message: "Email already registered" },
              { status: 409 }
            );
          }

          user.email = normalizedEmail;
        } else {
          (user as any)[field] = body[field];
        }
      }
    }

    if (body.password !== undefined) {
      if (
        typeof body.password !== "string" ||
        body.password.length < 6
      ) {
        return NextResponse.json(
          { success: false, message: "Password must be at least 6 characters" },
          { status: 400 }
        );
      }

      user.password = await bcrypt.hash(body.password, 10);
    }

    await user.save();

    return NextResponse.json(
      {
        success: true,
        message: body.isActive !== undefined
          ? body.isActive
            ? "Account activated successfully"
            : "Account deactivated successfully"
          : "User updated successfully",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          className: user.className,
          isActive: user.isActive,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update User Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update user" },
      { status: 500 }
    );
  }
}
