
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Users,
  School,
  BookOpen,
  ClipboardCheck,
  CheckCircle,
  Clock,
  UserCheck,
  UserX,
  LayoutDashboard,
  LogOut,
} from "lucide-react";

type DashboardCounts = {
  students: number;
  teachers: number;
  classes: number;
  assignments: number;
  submissions: number;
  pendingEvaluations: number;
  evaluatedSubmissions: number;
  activeAccounts: number;
  deactivatedAccounts: number;
};

const initialCounts: DashboardCounts = {
  students: 0,
  teachers: 0,
  classes: 0,
  assignments: 0,
  submissions: 0,
  pendingEvaluations: 0,
  evaluatedSubmissions: 0,
  activeAccounts: 0,
  deactivatedAccounts: 0,
};

function StatCard({
  title,
  count,
  loading,
  description,
  icon,
}: {
  title: string;
  count: number;
  loading: boolean;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {loading ? "..." : count}
          </h2>
        </div>

        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [counts, setCounts] = useState<DashboardCounts>(initialCounts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [usersRes, classesRes, assignmentsRes, submissionsRes] =
        await Promise.all([
          fetch("/api/users"),
          fetch("/api/classes"),
          fetch("/api/assignments"),
          fetch("/api/submissions"),
        ]);

      const [usersData, classesData, assignmentsData, submissionsData] =
        await Promise.all([
          usersRes.json(),
          classesRes.json(),
          assignmentsRes.json(),
          submissionsRes.json(),
        ]);

      if (
        !usersRes.ok ||
        !classesRes.ok ||
        !assignmentsRes.ok ||
        !submissionsRes.ok
      ) {
        throw new Error("Failed to load dashboard data.");
      }

      const users = usersData.users || [];
      const classes = classesData.classes || [];
      const assignments = assignmentsData.assignments || [];
      const submissions = submissionsData.submissions || [];

      const students = users.filter(
        (user: any) => user.role === "student"
      );

      const teachers = users.filter(
        (user: any) => user.role === "teacher"
      );

      const pendingEvaluations = submissions.filter(
        (submission: any) => submission.status !== "evaluated"
      ).length;

      const evaluatedSubmissions = submissions.filter(
        (submission: any) => submission.status === "evaluated"
      ).length;

      const activeAccounts = users.filter(
        (user: any) =>
          ["student", "teacher"].includes(user.role) &&
          user.isActive === true
      ).length;

      const deactivatedAccounts = users.filter(
        (user: any) =>
          ["student", "teacher"].includes(user.role) &&
          user.isActive === false
      ).length;

      setCounts({
        students: students.length,
        teachers: teachers.length,
        classes: classes.length,
        assignments: assignments.length,
        submissions: submissions.length,
        pendingEvaluations,
        evaluatedSubmissions,
        activeAccounts,
        deactivatedAccounts,
      });
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to load dashboard statistics. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 bg-slate-900 p-6 text-white md:block">
        <div className="mb-10 flex items-center gap-3">
          <GraduationCap size={32} />
          <h1 className="text-xl font-bold">Assignment Tracker</h1>
        </div>

        <nav className="space-y-3">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-3 rounded-lg bg-blue-600 px-4 py-3"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>

          <Link
            href="/admin/students"
            className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-slate-800"
          >
            <Users size={20} />
            Manage Students
          </Link>

          <Link
            href="/admin/teachers"
            className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-slate-800"
          >
            <UserCheck size={20} />
            Manage Teachers
          </Link>

          <Link
            href="/admin/classes"
            className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-slate-800"
          >
            <School size={20} />
            Manage Classes
          </Link>

          <Link
            href="/admin/assignments"
            className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-slate-800"
          >
            <BookOpen size={20} />
            Assignments
          </Link>
        </nav>

        <Link
          href="/"
          className="absolute bottom-8 left-6 flex items-center gap-3 rounded-lg px-4 py-3 text-red-300 hover:bg-slate-800"
        >
          <LogOut size={20} />
          Logout
        </Link>
      </aside>

      {/* Main Content */}
      <main className="p-5 md:ml-64 md:p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-slate-500">
              Welcome to Student Assignment Tracker
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Dashboard"}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <h2 className="mb-4 text-xl font-semibold text-slate-800">
          Overview
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Students"
            count={counts.students}
            loading={loading}
            description="Registered students"
            icon={<Users size={25} />}
          />

          <StatCard
            title="Total Teachers"
            count={counts.teachers}
            loading={loading}
            description="Registered teachers"
            icon={<GraduationCap size={25} />}
          />

          <StatCard
            title="Total Classes"
            count={counts.classes}
            loading={loading}
            description="Available classes"
            icon={<School size={25} />}
          />

          <StatCard
            title="Total Assignments"
            count={counts.assignments}
            loading={loading}
            description="Created assignments"
            icon={<BookOpen size={25} />}
          />

          <StatCard
            title="Total Submissions"
            count={counts.submissions}
            loading={loading}
            description="Student submissions"
            icon={<ClipboardCheck size={25} />}
          />

          <StatCard
            title="Pending Evaluations"
            count={counts.pendingEvaluations}
            loading={loading}
            description="Submissions waiting for evaluation"
            icon={<Clock size={25} />}
          />

          <StatCard
            title="Evaluated Submissions"
            count={counts.evaluatedSubmissions}
            loading={loading}
            description="Submissions evaluated by teachers"
            icon={<CheckCircle size={25} />}
          />

          <StatCard
            title="Active Accounts"
            count={counts.activeAccounts}
            loading={loading}
            description="Currently active students and teachers"
            icon={<UserCheck size={25} />}
          />

          <StatCard
            title="Deactivated Accounts"
            count={counts.deactivatedAccounts}
            loading={loading}
            description="Inactive students and teachers"
            icon={<UserX size={25} />}
          />
        </div>

        {/* Quick Actions */}
        <h2 className="mb-4 mt-10 text-xl font-semibold text-slate-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/admin/students"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <Users className="mb-3 text-blue-600" size={30} />
            <h3 className="font-semibold text-slate-800">Manage Students</h3>
            <p className="mt-1 text-sm text-slate-500">
              View and manage student accounts
            </p>
          </Link>

          <Link
            href="/admin/teachers"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <GraduationCap className="mb-3 text-blue-600" size={30} />
            <h3 className="font-semibold text-slate-800">Manage Teachers</h3>
            <p className="mt-1 text-sm text-slate-500">
              View and manage teacher accounts
            </p>
          </Link>

          <Link
            href="/admin/classes"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <School className="mb-3 text-blue-600" size={30} />
            <h3 className="font-semibold text-slate-800">Manage Classes</h3>
            <p className="mt-1 text-sm text-slate-500">
              Create and manage classes
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}
