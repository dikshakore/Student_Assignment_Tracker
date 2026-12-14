
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ClipboardList,
  LogOut,
} from "lucide-react";

type Assignment = {
  _id: string;
  title: string;
  description: string;
  subject: string;
  className: string;
  dueDate: string;
  totalMarks: number;
  teacherId?: {
    name: string;
    email: string;
  };
};

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/assignments", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch assignments");
      }

      setAssignments(
        Array.isArray(data.assignments) ? data.assignments : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      window.location.href = "/";
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Navbar */}
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <BookOpen className="text-blue-600" size={28} />
          <h1 className="text-xl font-bold text-slate-800">
            Student Assignment Tracker
          </h1>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg"
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <main className="p-6 md:p-10 max-w-7xl mx-auto">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link
              href="/student/dashboard"
              className="flex items-center gap-2 text-blue-600 mb-3 hover:underline"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </Link>

            <h2 className="text-3xl font-bold text-slate-800">
              My Assignments
            </h2>

            <p className="text-slate-500 mt-2">
              View your class assignments and submission deadlines.
            </p>
          </div>

          <button
            onClick={fetchAssignments}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
          >
            Refresh
          </button>
        </div>

        {/* Assignment Count */}
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6 flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg">
            <ClipboardList className="text-blue-600" size={28} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Total Assignments</p>
            <h3 className="text-2xl font-bold text-slate-800">
              {assignments.length}
            </h3>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white p-10 rounded-xl text-center">
            <p className="text-blue-600 font-medium">
              Loading assignments...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-5 rounded-xl">
            {error}
            <button
              onClick={fetchAssignments}
              className="block mt-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* No Assignments */}
        {!loading && !error && assignments.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <BookOpen
              className="mx-auto text-slate-300 mb-4"
              size={55}
            />
            <h3 className="text-xl font-semibold text-slate-700">
              No Assignments Found
            </h3>
            <p className="text-slate-500 mt-2">
              Your teacher has not added any assignments yet.
            </p>
          </div>
        )}

        {/* Assignment Cards */}
        {!loading && !error && assignments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {assignments.map((assignment) => (
              <div
                key={assignment._id}
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <BookOpen className="text-blue-600" size={24} />
                  </div>

                  <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
                    {assignment.subject}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-800 mb-2">
                  {assignment.title}
                </h3>

                <p className="text-slate-500 text-sm mb-5">
                  {assignment.description}
                </p>

                <div className="space-y-3 text-sm text-slate-600">
                  <p>
                    <span className="font-semibold">Class:</span>{" "}
                    {assignment.className}
                  </p>

                  <p>
                    <span className="font-semibold">Teacher:</span>{" "}
                    {assignment.teacherId?.name || "Not available"}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={17} className="text-blue-600" />
                    <span>
                      Due:{" "}
                      {new Date(assignment.dueDate).toLocaleDateString(
                        "en-IN"
                      )}
                    </span>
                  </p>

                  <p>
                    <span className="font-semibold">Total Marks:</span>{" "}
                    {assignment.totalMarks}
                  </p>
                </div>

                <Link
                  href={`/student/assignments/${assignment._id}`}
                  className="block text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg mt-6"
                >
                  View Assignment
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
