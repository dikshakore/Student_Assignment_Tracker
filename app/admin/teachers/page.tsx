
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Search, ArrowLeft, RefreshCw } from "lucide-react";

type Teacher = {
  _id: string;
  name: string;
  email: string;
  className: string;
  isActive: boolean;
  role: string;
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  async function fetchTeachers() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/users");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch teachers");
      }

      const teacherList = Array.isArray(data)
        ? data
        : data.users || data.data || [];

      setTeachers(
        teacherList.filter(
          (user: Teacher) => user.role === "teacher"
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTeachers();
  }, []);

  async function toggleTeacherStatus(teacher: Teacher) {
    try {
      setUpdatingId(teacher._id);
      setMessage("");
      setError("");

      const newStatus = !teacher.isActive;

      const response = await fetch(`/api/users/${teacher._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setTeachers((previousTeachers) =>
        previousTeachers.map((item) =>
          item._id === teacher._id
            ? { ...item, isActive: newStatus }
            : item
        )
      );

      setMessage(
        `${teacher.name} account ${
          newStatus ? "activated" : "deactivated"
        } successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setUpdatingId("");
    }
  }

  const filteredTeachers = teachers.filter(
    (teacher) =>
      teacher.name.toLowerCase().includes(search.toLowerCase()) ||
      teacher.email.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = teachers.filter(
    (teacher) => teacher.isActive
  ).length;

  const inactiveCount = teachers.length - activeCount;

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
              Manage Teachers
            </h1>
            <p className="mt-2 text-slate-500">
              View and manage all registered teachers.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl bg-white px-5 py-3 shadow-sm">
              <p className="text-xs text-slate-500">Total Teachers</p>
              <p className="text-xl font-bold text-slate-800">
                {teachers.length}
              </p>
            </div>

            <div className="rounded-xl bg-white px-5 py-3 shadow-sm">
              <p className="text-xs text-slate-500">Active</p>
              <p className="text-xl font-bold text-green-600">
                {activeCount}
              </p>
            </div>

            <div className="rounded-xl bg-white px-5 py-3 shadow-sm">
              <p className="text-xs text-slate-500">Inactive</p>
              <p className="text-xl font-bold text-red-600">
                {inactiveCount}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-800">
              Teacher List
            </h2>

            <div className="flex gap-2">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Search teachers..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="rounded-lg border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                onClick={fetchTeachers}
                className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                title="Refresh"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>

          {message && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading teachers...
            </p>
          ) : filteredTeachers.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No teachers found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-slate-50 text-slate-600">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTeachers.map((teacher) => (
                    <tr
                      key={teacher._id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4 font-medium text-slate-800">
                        {teacher.name}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {teacher.email}
                      </td>

                      <td className="px-4 py-4 text-slate-600">
                        {teacher.className || "-"}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            teacher.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {teacher.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          onClick={() => toggleTeacherStatus(teacher)}
                          disabled={updatingId === teacher._id}
                          className={`rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            teacher.isActive
                              ? "bg-red-600 hover:bg-red-700"
                              : "bg-green-600 hover:bg-green-700"
                          }`}
                        >
                          {updatingId === teacher._id
                            ? "Updating..."
                            : teacher.isActive
                            ? "Deactivate"
                            : "Activate"}
                        </button>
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
