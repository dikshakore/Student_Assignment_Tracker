
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  FileCheck,
  Clock,
  CheckCircle,
  LogOut,
} from "lucide-react";

type Assignment = {
  _id: string;
  title: string;
  subject: string;
  dueDate: string;
  totalMarks: number;
};

type Submission = {
  _id: string;
  assignmentId: string | { _id: string };
  status: string;
  marksObtained?: number;
};

export default function StudentDashboard() {
  const router = useRouter();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [assignmentRes, submissionRes] = await Promise.all([
          fetch("/api/assignments"),
          fetch("/api/submissions"),
        ]);

        const assignmentData = await assignmentRes.json();
        const submissionData = await submissionRes.json();

        if (!assignmentRes.ok || !submissionRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const assignmentList = Array.isArray(assignmentData)
          ? assignmentData
          : assignmentData.assignments || assignmentData.data || [];

        const submissionList = Array.isArray(submissionData)
          ? submissionData
          : submissionData.submissions || submissionData.data || [];

        setAssignments(assignmentList);
        setSubmissions(submissionList);
      } catch (error) {
        console.error("Student dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const submittedAssignmentIds = new Set(
    submissions.map((submission) =>
      typeof submission.assignmentId === "object"
        ? submission.assignmentId?._id
        : submission.assignmentId
    )
  );

  const submittedCount = assignments.filter((assignment) =>
    submittedAssignmentIds.has(assignment._id)
  ).length;

  const pendingCount = Math.max(
    assignments.length - submittedCount,
    0
  );

  const evaluatedCount = submissions.filter(
    (submission) => submission.status === "evaluated"
  ).length;

  const logout = async () => {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
    });

    if (response.ok) {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-white px-8 py-5 shadow">
        <h1 className="text-2xl font-bold text-blue-700">
          Student Dashboard
        </h1>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <main className="p-8">
        <h2 className="mb-2 text-2xl font-semibold text-slate-800">
          Welcome, Student!
        </h2>

        <p className="mb-8 text-slate-500">
          Track your assignments and academic performance.
        </p>

        {/* Assignment Progress */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Assignments"
            count={assignments.length}
            loading={loading}
            icon={<BookOpen size={28} />}
          />

          <StatCard
            title="Submitted Assignments"
            count={submittedCount}
            loading={loading}
            icon={<FileCheck size={28} />}
          />

          <StatCard
            title="Pending Assignments"
            count={pendingCount}
            loading={loading}
            icon={<Clock size={28} />}
          />

          <StatCard
            title="Evaluated Assignments"
            count={evaluatedCount}
            loading={loading}
            icon={<CheckCircle size={28} />}
          />
        </div>

        {/* Progress Summary */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-semibold text-slate-800">
            My Assignment Progress
          </h3>

          <div className="mb-2 flex justify-between text-sm">
            <span className="text-slate-500">Submission Progress</span>
            <span className="font-semibold text-blue-700">
              {assignments.length === 0
                ? 0
                : Math.round(
                    (submittedCount / assignments.length) * 100
                  )}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: `${
                  assignments.length === 0
                    ? 0
                    : (submittedCount / assignments.length) * 100
                }%`,
              }}
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-10 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-semibold text-slate-800">
            Quick Actions
          </h3>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push("/student/assignments")}
              className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              View Assignments
            </button>

            <button
              onClick={() => router.push("/student/submissions")}
              className="rounded-lg bg-green-600 px-5 py-3 text-white hover:bg-green-700"
            >
              My Submissions
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  title,
  count,
  loading,
  icon,
}: {
  title: string;
  count: number;
  loading: boolean;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-white p-6 shadow">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className="mt-2 text-3xl font-bold text-slate-800">
          {loading ? "..." : count}
        </h3>
      </div>

      <div className="rounded-full bg-blue-100 p-4 text-blue-600">
        {icon}
      </div>
    </div>
  );
}
