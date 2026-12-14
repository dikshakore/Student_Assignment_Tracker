
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  LogOut,
  Send,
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

export default function AssignmentDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAssignment();
    }
  }, [id]);

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/assignments/${id}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch assignment");
      }

      setAssignment(data.assignment);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!answer.trim()) {
      setMessage("Please enter your answer.");
      setMessageType("error");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assignmentId: id,
          answer: answer.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Submission failed");
      }

      setMessage("Assignment submitted successfully!");
      setMessageType("success");
      setSubmitted(true);
      setAnswer("");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong"
      );
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-blue-600 font-semibold">
          Loading assignment...
        </p>
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-6">
        <p className="text-red-600 mb-4">
          {error || "Assignment not found"}
        </p>
        <Link
          href="/student/assignments"
          className="text-blue-600 underline"
        >
          Back to Assignments
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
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

      <main className="max-w-4xl mx-auto p-6 md:p-10">
        <Link
          href="/student/assignments"
          className="flex items-center gap-2 text-blue-600 mb-6 hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Assignments
        </Link>

        <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-blue-100 p-3 rounded-lg">
              <BookOpen className="text-blue-600" size={28} />
            </div>

            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
              {assignment.subject}
            </span>
          </div>

          <h2 className="text-3xl font-bold text-slate-800 mb-3">
            {assignment.title}
          </h2>

          <p className="text-slate-600 leading-7 mb-7">
            {assignment.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-lg p-5 mb-8">
            <div>
              <p className="text-sm text-slate-500">Class</p>
              <p className="font-semibold text-slate-800">
                {assignment.className}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Teacher</p>
              <p className="font-semibold text-slate-800">
                {assignment.teacherId?.name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Total Marks</p>
              <p className="font-semibold text-slate-800">
                {assignment.totalMarks}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Due Date</p>
              <p className="font-semibold text-slate-800 flex items-center gap-2">
                <CalendarDays size={17} />
                {new Date(assignment.dueDate).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-7">
            <h3 className="text-xl font-bold text-slate-800 mb-4">
              Submit Your Answer
            </h3>

            {message && (
              <div
                className={`mb-5 p-4 rounded-lg text-sm font-medium ${
                  messageType === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {message}
              </div>
            )}

            {submitted ? (
              <Link
                href="/student/submissions"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
              >
                View My Submissions
              </Link>
            ) : (
              <form onSubmit={handleSubmit}>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Your Answer
                </label>

                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={7}
                  placeholder="Write your assignment answer here..."
                  className="w-full border border-slate-300 rounded-lg p-4 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold"
                >
                  <Send size={18} />
                  {submitting ? "Submitting..." : "Submit Assignment"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
