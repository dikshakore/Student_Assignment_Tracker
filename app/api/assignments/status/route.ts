
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import User from "@/models/User";
import { requireRole } from "@/lib/auth-helpers";

export async function GET() {
  try {
    const auth = await requireRole(["admin", "teacher"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();

    // Teacher can see only their own assignments
    const filter =
      auth.user.role === "teacher"
        ? { teacherId: auth.user.userId }
        : {};

    const assignments = await Assignment.find(filter).sort({
      createdAt: -1,
    });

    const statusData = await Promise.all(
      assignments.map(async (assignment) => {
        // Count active students in this assignment's class
        const totalStudents = await User.countDocuments({
          role: "student",
          isActive: true,
          className: {
            $regex: `^${assignment.className.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&"
            )}$`,
            $options: "i",
          },
        });

        // Get submissions for this assignment
        const submissions = await Submission.find({
          assignmentId: assignment._id,
        }).select("status submittedAt");

        const submittedCount = submissions.length;

        const evaluatedCount = submissions.filter(
          (item) => item.status === "evaluated"
        ).length;

        // Calculate late submissions using actual submission date
        const dueDate = new Date(assignment.dueDate);

        const lateCount = submissions.filter((item) => {
          return (
            item.status === "late" ||
            new Date(item.submittedAt).getTime() > dueDate.getTime()
          );
        }).length;

        const pendingCount = Math.max(
          totalStudents - submittedCount,
          0
        );

        return {
          _id: assignment._id,
          title: assignment.title,
          subject: assignment.subject,
          className: assignment.className,
          dueDate: assignment.dueDate,
          totalMarks: assignment.totalMarks,
          totalStudents,
          submittedCount,
          pendingCount,
          lateCount,
          evaluatedCount,
        };
      })
    );

    return NextResponse.json({
      success: true,
      count: statusData.length,
      assignments: statusData,
    });
  } catch (error) {
    console.error("Assignment status API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch assignment status",
      },
      { status: 500 }
    );
  }
}
