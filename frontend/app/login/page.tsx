"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { signInWithCodeOrEmail, getCurrentProfile } from "@/lib/auth-helpers";
import { Sprout, Lock, User, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [roleMode, setRoleMode] = useState<"student" | "staff">("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");

  useEffect(() => {
    // Check if user is already logged in
    async function checkUser() {
      try {
        const profile = await getCurrentProfile();
        if (profile) {
          if (profile.role === "student") {
            router.push("/dashboard");
          } else {
            router.push("/admin");
          }
        }
      } catch (err) {
        console.error("Auth check failed", err);
      } finally {
        setCheckingAuth(false);
      }
    }
    async function loadCourses() {
      try {
        const { data } = await supabase.from("courses").select("id, title").eq("is_active", true);
        setCourses(data || []);
        if (data && data.length > 0) {
          setSelectedCourseId(data[0].id);
        }
      } catch (err) {
        console.error("Failed to load courses", err);
      }
    }
    checkUser();
    loadCourses();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: loginErr } = await signInWithCodeOrEmail(identifier, password);
      if (loginErr || !data || !data.user) {
        setError(loginErr?.message || "Invalid credentials. Please try again.");
        setLoading(false);
        return;
      }

      // Login success, fetch profile to redirect correctly
      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileErr || !profile) {
        setError("User profile not found.");
        setLoading(false);
        return;
      }

      if (profile.role === "student") {
        router.push("/dashboard");
      } else {
        if (selectedCourseId) {
          localStorage.setItem("admin_selected_course_id", selectedCourseId);
        }
        router.push("/admin");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background min-h-screen">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-text-muted font-sans">Connecting to AgriSkill Academy...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-background min-h-screen p-4 sm:p-6 lg:p-8">
      {/* Brand logo / Heading */}
      <div className="flex flex-col items-center mb-8">
        <Link href="/" className="flex items-center space-x-2 mb-2 group">
          <div className="p-2 bg-primary rounded-xl text-foreground group-hover:scale-105 transition-transform duration-300">
            <Sprout className="h-8 w-8 text-secondary" />
          </div>
          <span className="font-serif text-3xl font-semibold tracking-wide text-foreground">
            AgriSkill Academy
          </span>
        </Link>
        <p className="text-text-muted text-sm font-sans tracking-wider uppercase">
          Cultivating Knowledge, Harvesting Careers
        </p>
      </div>

      <div className="w-full max-w-md bg-card border border-card-border rounded-2xl shadow-xl overflow-hidden p-6 sm:p-8">
        <h1 id="login-heading" className="text-2xl font-serif font-bold text-center text-foreground mb-6">
          Sign In
        </h1>

        {/* Auth Role Tabs */}
        <div className="flex p-1 bg-background rounded-lg border border-card-border mb-6">
          <button
            id="tab-student"
            type="button"
            className={`flex-1 py-2 text-center text-sm font-medium rounded-md transition-all duration-200 ${
              roleMode === "student"
                ? "bg-primary text-foreground shadow-sm"
                : "text-text-muted hover:text-foreground"
            }`}
            onClick={() => {
              setRoleMode("student");
              setError(null);
            }}
          >
            Student Portal
          </button>
          <button
            id="tab-staff"
            type="button"
            className={`flex-1 py-2 text-center text-sm font-medium rounded-md transition-all duration-200 ${
              roleMode === "staff"
                ? "bg-primary text-foreground shadow-sm"
                : "text-text-muted hover:text-foreground"
            }`}
            onClick={() => {
              setRoleMode("staff");
              setError(null);
            }}
          >
            Staff / Admin Console
          </button>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-clay/20 border border-clay/50 rounded-lg p-3 text-clay text-sm mb-6">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              {roleMode === "student" ? "Email or Student ID (AGRI-XXXX)" : "Staff Email"}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                <User className="h-5 w-5" />
              </span>
              <input
                id="login-identifier"
                type="text"
                required
                className="block w-full pl-10 pr-3 py-2.5 bg-background border border-card-border rounded-xl text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 font-sans"
                placeholder={roleMode === "student" ? "AGRI-2026-1001 or email" : "admin@agriskill.org"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                <Lock className="h-5 w-5" />
              </span>
              <input
                id="login-password"
                type="password"
                required
                className="block w-full pl-10 pr-3 py-2.5 bg-background border border-card-border rounded-xl text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 font-sans"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {roleMode === "staff" && (
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">
                Select Course to Manage
              </label>
              <select
                id="login-course"
                required
                className="block w-full bg-background border border-card-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 font-sans text-sm"
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            id="btn-login-submit"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-sm font-medium text-foreground bg-primary hover:bg-primary-hover shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer font-sans"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Dummy Credentials Helper Info */}
        <div className="mt-6 p-4 bg-background border border-card-border rounded-xl text-xs space-y-2">
          <span className="font-semibold text-secondary block uppercase tracking-wide text-[10px]">
            Dummy Login Credentials
          </span>
          {roleMode === "student" ? (
            <p className="text-text-muted leading-relaxed">
              To test the student dashboard, register for a course first or use student code <strong className="text-wheat font-mono select-all">AGRI-2026-1001</strong> and your password.
            </p>
          ) : (
            <div className="text-text-muted leading-relaxed space-y-1">
              <p>Email: <strong className="text-wheat font-mono select-all">admin@agriskill.org</strong></p>
              <p>Password: <strong className="text-wheat font-mono select-all">AdminPassword2026</strong></p>
              <p>Select any course program in the dropdown to set your manager focus context.</p>
            </div>
          )}
        </div>

        {roleMode === "student" && (
          <div className="mt-6 text-center">
            <p className="text-sm text-text-muted">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-secondary hover:text-foreground font-medium transition-colors duration-200"
              >
                Enroll in a Course
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
