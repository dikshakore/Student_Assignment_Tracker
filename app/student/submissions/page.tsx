
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  FileCheck,
  RefreshCw,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";

type Submission = {
  _id: string;
  answer: string;
  submittedAt: string;
  status: string;
  marksObtained: number;
  teacherFeedback?: string;
  assignmentId?: {
    _id: string;
    title: string;
    subject: string;
    totalMarks: number;
    dueDate: string;
  };
};

export default function StudentSubmissionsPage() {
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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.push("/");
  };

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-700">
          Student Assignment Tracker
        </h1>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-600 hover:text-red-700"
        >
          <LogOut size={18} />
          Logout
        </button>
      </nav>

      <main className="max-w-6xl mx-auto p-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <Link
              href="/student/dashboard"
              className="flex items-center gap-2 text-blue-600 mb-3"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </Link>

            <h2 className="text-2xl font-bold text-slate-800">
              My Submissions
            </h2>

            <p className="text-slate-500 mt-1">
              View your submitted assignments and results.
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

        {/* Loading */}
        {loading && (
          <div className="bg-white p-8 rounded-xl text-center">
            <p className="text-slate-600">Loading submissions...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && submissions.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center">
            <FileCheck
              size={48}
              className="mx-auto text-slate-400 mb-4"
            />

            <h3 className="text-xl font-semibold text-slate-800">
              No Submissions Yet
            </h3>

            <p className="text-slate-500 mt-2">
              You have not submitted any assignments yet.
            </p>

            <Link
              href="/student/assignments"
              className="inline-block mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
            >
              View Assignments
            </Link>
          </div>
        )}

        {/* Submission Cards */}
        {!loading && !error && submissions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {submissions.map((submission) => (
              <div
                key={submission._id}
                className="bg-white rounded-xl shadow-sm p-6 border border-slate-200"
              >
                <div className="flex justify-between items-start gap-3">
                  <h3 className="text-lg font-bold text-slate-800">
                    {submission.assignmentId?.title || "Assignment"}
                  </h3>

                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium ${
                      submission.status === "evaluated"
                        ? "bg-green-100 text-green-700"
                        : submission.status === "late"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {submission.status}
                  </span>
                </div>

                <p className="text-sm text-slate-500 mt-2">
                  {submission.assignmentId?.subject || "Subject"}
                </p>

                <div className="mt-5 space-y-3 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <CalendarDays size={17} />
                    Submitted:{" "}
                    {new Date(submission.submittedAt).toLocaleDateString()}
                  </p>

                  <p className="flex items-center gap-2">
                    <BookOpen size={17} />
                    Total Marks:{" "}
                    {submission.assignmentId?.totalMarks ?? "-"}
                  </p>

                  <p>
                    Marks Obtained:{" "}
                    <span className="font-bold text-blue-700">
                      {submission.status === "evaluated"
                        ? submission.marksObtained
                        : "Not evaluated"}
                    </span>
                  </p>
                </div>

                <div className="mt-5 border-t pt-4">
                  <p className="font-semibold text-slate-700 mb-2">
                    Your Answer
                  </p>

                  <p className="text-sm text-slate-600 whitespace-pre-wrap break-words">
                    {submission.answer}
                  </p>
                </div>

                {submission.teacherFeedback && (
                  <div className="mt-4 bg-blue-50 p-3 rounded-lg">
                    <p className="font-semibold text-blue-800 text-sm">
                      Teacher Feedback
                    </p>

                    <p className="text-sm text-slate-700 mt-1">
                      {submission.teacherFeedback}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
