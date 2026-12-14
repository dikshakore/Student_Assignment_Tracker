
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid email or password");
        return;
      }

      const role = data.user?.role || data.role;

      if (role === "admin") {
        router.replace("/admin/dashboard");
      } else if (role === "teacher") {
        router.replace("/teacher/dashboard");
      } else if (role === "student") {
        router.replace("/student/dashboard");
      } else {
        setError("Login successful, but user role was not found.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid md:grid-cols-2">

        {/* Left Section */}
        <div className="hidden md:flex flex-col justify-center bg-blue-700 p-12 text-white">
          <div className="mb-10 flex items-center gap-3">
            <div className="rounded-xl bg-white p-3">
              <GraduationCap size={32} className="text-blue-700" />
            </div>
            <h1 className="text-xl font-bold">Student Tracker</h1>
          </div>

          <h2 className="mb-5 text-4xl font-bold leading-tight">
            Manage Assignments.
            <br />
            Track Performance.
          </h2>

          <p className="text-lg leading-8 text-blue-100">
            A smart platform for students, teachers and administrators
            to manage academic activities in one place.
          </p>

          <div className="mt-12 border-t border-blue-500 pt-6 text-sm text-blue-100">
            Student Assignment & Performance Tracker
          </div>
        </div>

        {/* Right Section */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
          <div className="mb-8 text-center md:text-left">
            <div className="mb-4 inline-flex rounded-xl bg-blue-100 p-3 md:hidden">
              <GraduationCap size={32} className="text-blue-700" />
            </div>

            <h2 className="text-3xl font-bold text-slate-800">
              Welcome Back!
            </h2>

            <p className="mt-2 text-slate-500">
              Sign in to access your account
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="flex items-center rounded-lg border border-slate-300 px-4 focus-within:border-blue-600">
                <Mail size={19} className="text-slate-400" />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent px-3 py-3 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="flex items-center rounded-lg border border-slate-300 px-4 focus-within:border-blue-600">
                <Lock size={19} className="text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent px-3 py-3 outline-none"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-700 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Registration Link */}
          <p className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-blue-700 hover:underline"
            >
              Register Here
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-slate-400">
            © 2026 Student Assignment & Performance Tracker
          </p>
        </div>
      </div>
    </main>
  );
}
