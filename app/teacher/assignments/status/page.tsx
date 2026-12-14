
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  ClipboardCheck,
} from "lucide-react";

type AssignmentStatus = {
  _id: string;
  title: string;
  subject: string;
  className: string;
  dueDate: string;
  totalMarks: number;
  totalStudents: number;
  submittedCount: number;
  pendingCount: number;
  lateCount: number;
  evaluatedCount: number;
};

export default function AssignmentStatusPage() {
  const [assignments, setAssignments] = useState<AssignmentStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch("/api/assignments/status");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch assignment status");
        }

        setAssignments(data.assignments || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, []);

  const getPercentage = (submitted: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((submitted / total) * 100);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/teacher/assignments"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft size={18} />
            Back to Assignments
          </Link>

          <h1 className="text-3xl font-bold text-slate-800">
            Assignment Status Tracking
          </h1>

          <p className="mt-2 text-slate-500">
            Track student submissions, pending work and evaluation progress.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
            Loading assignment status...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && assignments.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <BookOpen className="mx-auto mb-3 text-slate-400" size={40} />
            <h2 className="text-lg font-semibold text-slate-700">
              No Assignments Found
            </h2>
            <p className="mt-2 text-slate-500">
              Create an assignment to track its status.
            </p>
          </div>
        )}

        {/* Assignment Cards */}
        {!loading && !error && (
          <div className="grid grid-cols-1 gap-6">
            {assignments.map((assignment) => {
              const percentage = getPercentage(
                assignment.submittedCount,
                assignment.totalStudents
              );

              return (
                <div
                  key={assignment._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  {/* Assignment Details */}
                  <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">
                        {assignment.title}
                      </h2>

                      <p className="mt-2 text-sm text-slate-500">
                        {assignment.subject} · {assignment.className}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Due Date:{" "}
                        {new Date(assignment.dueDate).toLocaleDateString(
                          "en-IN"
                        )}
                        {" · "}
                        Total Marks: {assignment.totalMarks}
                      </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                      {percentage}% Submitted
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-600">
                        Submission Progress
                      </span>
                      <span className="font-semibold text-slate-800">
                        {assignment.submittedCount}/
                        {assignment.totalStudents}
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Status Counts */}
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-5">

                    <div className="rounded-xl bg-slate-50 p-4">
                      <Users className="mb-2 text-slate-600" size={22} />
                      <p className="text-2xl font-bold text-slate-800">
                        {assignment.totalStudents}
                      </p>
                      <p className="text-sm text-slate-500">Total Students</p>
                    </div>

                    <div className="rounded-xl bg-green-50 p-4">
                      <CheckCircle className="mb-2 text-green-600" size={22} />
                      <p className="text-2xl font-bold text-green-700">
                        {assignment.submittedCount}
                      </p>
                      <p className="text-sm text-green-700">Submitted</p>
                    </div>

                    <div className="rounded-xl bg-yellow-50 p-4">
                      <Clock className="mb-2 text-yellow-600" size={22} />
                      <p className="text-2xl font-bold text-yellow-700">
                        {assignment.pendingCount}
                      </p>
                      <p className="text-sm text-yellow-700">Pending</p>
                    </div>

                    <div className="rounded-xl bg-red-50 p-4">
                      <AlertCircle className="mb-2 text-red-600" size={22} />
                      <p className="text-2xl font-bold text-red-700">
                        {assignment.lateCount}
                      </p>
                      <p className="text-sm text-red-700">Late</p>
                    </div>

                    <div className="rounded-xl bg-purple-50 p-4">
                      <ClipboardCheck
                        className="mb-2 text-purple-600"
                        size={22}
                      />
                      <p className="text-2xl font-bold text-purple-700">
                        {assignment.evaluatedCount}
                      </p>
                      <p className="text-sm text-purple-700">Evaluated</p>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
