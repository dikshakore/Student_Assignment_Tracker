
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ArrowLeft, RefreshCw, ClipboardList } from "lucide-react";

type Assignment = {
  _id: string;
  title: string;
  subject: string;
  className: string;
  dueDate: string;
  totalMarks: number;
  teacherId?: {
    name: string;
  } | null;
};

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchAssignments() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/assignments");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch assignments");
      }

      const assignmentList = Array.isArray(data)
        ? data
        : data.assignments || data.data || [];

      setAssignments(assignmentList);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAssignments();
  }, []);

  const filteredAssignments = assignments.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subject.toLowerCase().includes(search.toLowerCase()) ||
      item.className.toLowerCase().includes(search.toLowerCase())
  );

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
              Manage Assignments
            </h1>
            <p className="mt-2 text-slate-500">
              View all assignments created by teachers.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-3 shadow-sm">
            <ClipboardList className="text-blue-600" size={24} />
            <div>
              <p className="text-xs text-slate-500">Total Assignments</p>
              <p className="text-xl font-bold text-slate-800">
                {assignments.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-800">
              Assignment List
            </h2>

            <div className="flex gap-2">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Search assignments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                onClick={fetchAssignments}
                className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                title="Refresh"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading assignments...
            </p>
          ) : error ? (
            <p className="py-10 text-center text-red-600">
              {error}
            </p>
          ) : filteredAssignments.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No assignments found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-slate-600">
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Total Marks</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAssignments.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4 font-medium text-slate-800">
                        {item.title}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {item.subject}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {item.className}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {new Date(item.dueDate).toLocaleDateString("en-IN")}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {item.totalMarks}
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
