
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  FileCheck,
  Clock,
  LogOut,
  PlusCircle,
  ClipboardCheck,
} from "lucide-react";

export default function TeacherDashboard() {
  const router = useRouter();

  const [assignments, setAssignments] = useState(0);
  const [submissions, setSubmissions] = useState(0);
  const [pending, setPending] = useState(0);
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

        const assignmentList = Array.isArray(assignmentData)
          ? assignmentData
          : assignmentData.assignments || assignmentData.data || [];

        const submissionList = Array.isArray(submissionData)
          ? submissionData
          : submissionData.submissions || submissionData.data || [];

        setAssignments(assignmentList.length);
        setSubmissions(submissionList.length);

        setPending(
          submissionList.filter(
            (item: { status?: string }) => item.status !== "evaluated"
          ).length
        );
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
    <div className="min-h-screen bg-gray-100">
      <header className="flex items-center justify-between bg-white px-8 py-5 shadow">
        <h1 className="text-2xl font-bold text-blue-700">
          Teacher Dashboard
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
        <h2 className="mb-2 text-2xl font-semibold text-gray-800">
          Welcome, Teacher!
        </h2>

        <p className="mb-8 text-gray-500">
          Manage your assignments and student submissions.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          <StatCard
            title="My Assignments"
            count={assignments}
            loading={loading}
            icon={<BookOpen size={28} />}
          />

          <StatCard
            title="Total Submissions"
            count={submissions}
            loading={loading}
            icon={<FileCheck size={28} />}
          />

          <StatCard
            title="Pending Evaluations"
            count={pending}
            loading={loading}
            icon={<Clock size={28} />}
          />
        </div>

        <div className="mt-10 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-5 text-xl font-semibold text-gray-800">
            Quick Actions
          </h3>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => router.push("/teacher/assignments")}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white transition hover:bg-blue-700"
            >
              <PlusCircle size={20} />
              Manage Assignments
            </button>

            <button
              onClick={() => router.push("/teacher/submissions")}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-white transition hover:bg-green-700"
            >
              <FileCheck size={20} />
              View Submissions
            </button>

            <Link
              href="/teacher/assignments/status"
              className="flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 text-white transition hover:bg-purple-700"
            >
              <ClipboardCheck size={20} />
              Assignment Status
            </Link>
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
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="mt-2 text-3xl font-bold text-gray-800">
          {loading ? "..." : count}
        </h3>
      </div>

      <div className="rounded-full bg-blue-100 p-4 text-blue-600">
        {icon}
      </div>
    </div>
  );
}
