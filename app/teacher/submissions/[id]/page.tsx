
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  FileCheck,
  Send,
  LogOut,
  CalendarDays,
  User,
  BookOpen,
} from "lucide-react";

type Submission = {
  _id: string;
  answer: string;
  submittedAt: string;
  status: string;
  marksObtained: number;
  teacherFeedback?: string;
  studentId?: {
    name: string;
    email: string;
  };
  assignmentId?: {
    _id: string;
    title: string;
    subject: string;
    totalMarks: number;
    dueDate: string;
  };
};

export default function EvaluateSubmissionPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchSubmission = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/submissions/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch submission");
      }

      setSubmission(data.submission);
      setMarks(String(data.submission.marksObtained ?? 0));
      setFeedback(data.submission.teacherFeedback || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchSubmission();
    }
  }, [id]);

  const handleEvaluation = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const marksNumber = Number(marks);
    const totalMarks = submission?.assignmentId?.totalMarks ?? 0;

    if (
      marks.trim() === "" ||
      !Number.isFinite(marksNumber) ||
      marksNumber < 0 ||
      marksNumber > totalMarks
    ) {
      setError(`Enter marks between 0 and ${totalMarks}.`);
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`/api/submissions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          marksObtained: marksNumber,
          teacherFeedback: feedback,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Evaluation failed");
      }

      setSubmission(data.submission || {
        ...submission!,
        marksObtained: marksNumber,
        teacherFeedback: feedback,
        status: "evaluated",
      });

      setMessage("Evaluation submitted successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        Loading submission...
      </div>
    );
  }

  if (error && !submission) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <p className="bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </p>
        <Link
          href="/teacher/submissions"
          className="inline-block mt-4 text-blue-600"
        >
          Back to Submissions
        </Link>
      </div>
    );
  }

  if (!submission) return null;

  return (
    <div className="min-h-screen bg-slate-100">

      <header className="flex justify-between items-center bg-white px-6 py-4 shadow">
        <h1 className="text-xl font-bold text-blue-700">
          Evaluate Submission
        </h1>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-red-600"
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-6">

        <Link
          href="/teacher/submissions"
          className="flex items-center gap-2 text-blue-600 mb-5"
        >
          <ArrowLeft size={18} />
          Back to Submissions
        </Link>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-2xl font-bold text-slate-800">
            {submission.assignmentId?.title || "Assignment"}
          </h2>

          <p className="text-slate-500 mt-2">
            {submission.assignmentId?.subject || "Subject"}
          </p>

          <div className="grid gap-4 sm:grid-cols-2 mt-6 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <User size={17} />
              {submission.studentId?.name || "Student"}
            </p>

            <p className="flex items-center gap-2">
              <BookOpen size={17} />
              {submission.studentId?.email || "-"}
            </p>

            <p className="flex items-center gap-2">
              <CalendarDays size={17} />
              Submitted:{" "}
              {new Date(submission.submittedAt).toLocaleDateString()}
            </p>

            <p className="flex items-center gap-2">
              <FileCheck size={17} />
              Total Marks: {submission.assignmentId?.totalMarks ?? "-"}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="text-lg font-bold text-slate-800 mb-3">
            Student Answer
          </h3>

          <div className="bg-slate-50 border rounded-lg p-4 whitespace-pre-wrap break-words text-slate-700">
            {submission.answer}
          </div>
        </div>

        <form
          onSubmit={handleEvaluation}
          className="bg-white rounded-xl shadow-sm p-6"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-5">
            Evaluate Assignment
          </h3>

          {message && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Marks Obtained (Out of {submission.assignmentId?.totalMarks})
          </label>

          <input
            type="number"
            min="0"
            max={submission.assignmentId?.totalMarks}
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-4 py-3 mb-5 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter marks"
          />

          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Teacher Feedback
          </label>

          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={4}
            className="w-full border border-slate-300 rounded-lg px-4 py-3 mb-5 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Write feedback for the student..."
          />

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Send size={18} />
            {saving ? "Submitting..." : "Submit Evaluation"}
          </button>
        </form>
      </main>
    </div>
  );
}
