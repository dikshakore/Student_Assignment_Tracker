
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ArrowLeft, RefreshCw, FileCheck } from "lucide-react";

type Submission = {
  _id: string;
  answer: string;
  submittedAt: string;
  status: string;
  marksObtained: number;
  teacherFeedback: string;
  assignmentId?: {
    title: string;
    subject: string;
    totalMarks: number;
  } | null;
  studentId?: {
    name: string;
    email: string;
  } | null;
};

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchSubmissions() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/submissions");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch submissions");
      }

      const submissionList = Array.isArray(data)
        ? data
        : data.submissions || data.data || [];

      setSubmissions(submissionList);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const filteredSubmissions = submissions.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      (item.studentId?.name || "").toLowerCase().includes(searchText) ||
      (item.assignmentId?.title || "").toLowerCase().includes(searchText) ||
      item.status.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/admin/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Manage Submissions
            </h1>
            <p className="mt-2 text-slate-500">
              View student assignment submissions and evaluation status.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-3 shadow-sm">
            <FileCheck className="text-blue-600" size={24} />
            <div>
              <p className="text-xs text-slate-500">Total Submissions</p>
              <p className="text-xl font-bold text-slate-800">
                {submissions.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-800">
              Submission List
            </h2>

            <div className="flex gap-2">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Search submissions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                onClick={fetchSubmissions}
                className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                title="Refresh"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading submissions...
            </p>
          ) : error ? (
            <p className="py-10 text-center text-red-600">
              {error}
            </p>
          ) : filteredSubmissions.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No submissions found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-slate-600">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Assignment</th>
                    <th className="px-4 py-3">Submitted Date</th>
                    <th className="px-4 py-3">Marks</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSubmissions.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-medium text-slate-800">
                          {item.studentId?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.studentId?.email || "-"}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {item.assignmentId?.title || "Unknown"}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {new Date(item.submittedAt).toLocaleDateString("en-IN")}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {item.status === "evaluated"
                          ? `${item.marksObtained}/${item.assignmentId?.totalMarks ?? "-"}`
                          : "Pending"}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            item.status === "evaluated"
                              ? "bg-green-100 text-green-700"
                              : item.status === "late"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
