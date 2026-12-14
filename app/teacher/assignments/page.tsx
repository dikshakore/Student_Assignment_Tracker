
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  ArrowLeft,
  BookOpen,
  Calendar,
  ClipboardList,
  Pencil,
  Trash2,
} from "lucide-react";

type Assignment = {
  _id: string;
  title: string;
  description: string;
  subject: string;
  className: string;
  dueDate: string;
  totalMarks: number;
};

export default function TeacherAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [message, setMessage] = useState("");

  const fetchAssignments = async () => {
    try {
      const response = await fetch("/api/assignments");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load assignments");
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

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/assignments/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete assignment");
      }

      setAssignments((previous) =>
        previous.filter((assignment) => assignment._id !== id)
      );

      setMessage("Assignment deleted successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/teacher/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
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
              View, edit and manage your assignments.
            </p>
          </div>

          <Link
            href="/teacher/assignments/add"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            <Plus size={20} />
            Add Assignment
          </Link>
        </div>

        {message && (
          <p className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-slate-600">Loading assignments...</p>
        ) : assignments.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <BookOpen className="mx-auto mb-3 text-slate-400" size={40} />
            <h2 className="text-xl font-semibold text-slate-800">
              No Assignments Found
            </h2>
            <p className="mt-2 text-slate-500">
              You have not created any assignments yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {assignments.map((assignment) => (
              <div
                key={assignment._id}
                className="rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <BookOpen className="text-blue-600" size={25} />

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                    {assignment.subject}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-800">
                  {assignment.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {assignment.description}
                </p>

                <div className="mt-5 space-y-3 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <ClipboardList size={17} />
                    Class: {assignment.className}
                  </p>

                  <p className="flex items-center gap-2">
                    <Calendar size={17} />
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>

                  <p>Total Marks: {assignment.totalMarks}</p>
                </div>

                <div className="mt-6 flex gap-3 border-t border-slate-100 pt-4">
                  <Link
                    href={`/teacher/assignments/${assignment._id}`}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <Pencil size={16} />
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(assignment._id)}
                    disabled={deletingId === assignment._id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    {deletingId === assignment._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
