
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileCheck,
  RefreshCw,
  LogOut,
  CalendarDays,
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
  };
};

export default function TeacherSubmissionsPage() {
  const router = useRouter();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/submissions");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch submissions");
      }

      setSubmissions(data.submissions || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-100">

      <header className="flex justify-between items-center bg-white px-6 py-4 shadow">
        <h1 className="text-xl font-bold text-blue-700">
          Teacher Dashboard
        </h1>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-red-600"
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6">

        <Link
          href="/teacher/dashboard"
          className="flex items-center gap-2 text-blue-600 mb-5"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Student Submissions
            </h2>
            <p className="text-slate-500 mt-1">
              View and evaluate student assignment submissions.
            </p>
          </div>

          <button
            onClick={fetchSubmissions}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="bg-white p-8 rounded-xl text-center">
            Loading submissions...
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {!loading && !error && submissions.length === 0 && (
          <div className="bg-white p-10 rounded-xl text-center shadow-sm">
            <FileCheck
              size={45}
              className="mx-auto text-slate-400 mb-3"
            />
            <h3 className="text-xl font-semibold">
              No Submissions Found
            </h3>
            <p className="text-slate-500 mt-2">
              Students have not submitted any assignments yet.
            </p>
          </div>
        )}

        {!loading && !error && submissions.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {submissions.map((submission) => (
              <div
                key={submission._id}
                className="bg-white rounded-xl shadow-sm border p-6"
              >
                <div className="flex justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-800">
                    {submission.assignmentId?.title || "Assignment"}
                  </h3>

                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full h-fit">
                    {submission.status}
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <p>
                    Student:{" "}
                    <strong>
                      {submission.studentId?.name || "Student"}
                    </strong>
                  </p>

                  <p>
                    Email: {submission.studentId?.email || "-"}
                  </p>

                  <p className="flex items-center gap-2">
                    <BookOpen size={16} />
                    Subject: {submission.assignmentId?.subject || "-"}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    Submitted:{" "}
                    {new Date(submission.submittedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-5 border-t pt-4">
                  <h4 className="font-semibold text-slate-700 mb-2">
                    Student Answer
                  </h4>

                  <p className="text-sm text-slate-600 whitespace-pre-wrap break-words">
                    {submission.answer}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-slate-700">
                    Marks: {submission.marksObtained} /{" "}
                    {submission.assignmentId?.totalMarks ?? "-"}
                  </p>
                </div>

                {submission.teacherFeedback && (
                  <div className="mt-3 bg-blue-50 p-3 rounded-lg">
                    <p className="font-semibold text-blue-800 text-sm">
                      Previous Feedback
                    </p>
                    <p className="text-sm mt-1 text-slate-700">
                      {submission.teacherFeedback}
                    </p>
                  </div>
                )}

                <button
                  onClick={() =>
                    router.push(
                      `/teacher/submissions/${submission._id}`
                    )
                  }
                  className="mt-5 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  {submission.status === "evaluated"
                    ? "View / Update Evaluation"
                    : "Evaluate Submission"}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
