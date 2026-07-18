"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getCurrentProfile, signOut, UserProfile } from "@/lib/auth-helpers";
import AuthGuard from "@/components/AuthGuard";
import GrowthRings from "@/components/GrowthRings";
import { 
  Sprout, LogOut, BookOpen, Clock, FileText, Download, Award, Star, CheckCircle, 
  AlertCircle, Loader2, Play, ChevronRight, CheckCircle2, User, Phone, Mail, ExternalLink 
} from "lucide-react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

interface Course {
  id: string;
  title: string;
  slug: string;
  duration_weeks: number;
}

interface Enrollment {
  id: string;
  status: "pending_payment" | "active" | "completed" | "cancelled";
  enrolled_at: string;
  courses: Course;
}

interface Schedule {
  id: string;
  topic: string;
  session_date: string;
  start_time: string;
  end_time: string;
  mode: "online" | "offline" | "hybrid";
  location_or_link: string;
}

interface Resource {
  id: string;
  title: string;
  description: string;
  file_path: string;
  file_type: string;
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  max_score: number;
  due_date: string;
}

interface Exam {
  id: string;
  title: string;
  total_marks: number;
  passing_marks: number;
}

interface Question {
  id: string;
  question_text: string;
  options: string[];
  marks: number;
}

export default function StudentDashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);

  // Loaded states for active course
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, any>>({}); // assignment_id -> response
  const [attendance, setAttendance] = useState<any[]>([]);
  const [exam, setExam] = useState<Exam | null>(null);
  const [examResponse, setExamResponse] = useState<any | null>(null);
  const [certificate, setCertificate] = useState<any | null>(null);
  const [feedback, setFeedback] = useState<any | null>(null);

  // Tab navigation
  const [activeTab, setActiveTab] = useState<"schedule" | "materials" | "assignments" | "exam" | "feedback">("schedule");

  // Interaction states
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [submittingAssignmentId, setSubmittingAssignmentId] = useState<string | null>(null);
  const [assignmentText, setAssignmentText] = useState("");
  const [takingExam, setTakingExam] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [submittingExam, setSubmittingExam] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [generatingCert, setGeneratingCert] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch initial profile & enrollments
  useEffect(() => {
    async function loadInitialData() {
      try {
        const userProfile = await getCurrentProfile();
        setProfile(userProfile);

        if (userProfile) {
          const { data: enrolls, error: enrollsErr } = await supabase
            .from("enrollments")
            .select(`
              id,
              status,
              enrolled_at,
              courses (id, title, slug, duration_weeks)
            `)
            .eq("student_id", userProfile.id);

          if (enrollsErr) throw enrollsErr;
          
          const formattedEnrolls = (enrolls || []).map((e: any) => ({
            id: e.id,
            status: e.status,
            enrolled_at: e.enrolled_at,
            courses: e.courses as Course,
          }));

          setEnrollments(formattedEnrolls);
          
          // Select first enrollment by default
          if (formattedEnrolls.length > 0) {
            setSelectedEnrollment(formattedEnrolls[0]);
          }
        }
      } catch (err: any) {
        console.error("Dashboard load failed", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  // Load course details when enrollment changes
  useEffect(() => {
    if (!selectedEnrollment) return;

    async function loadCourseDetails() {
      setLoadingDetails(true);
      setError(null);
      const courseId = selectedEnrollment!.courses.id;
      const studentId = profile!.id;
      const enrollId = selectedEnrollment!.id;

      try {
        // 1. Fetch schedules
        const { data: scheds } = await supabase
          .from("course_schedules")
          .select("*")
          .eq("course_id", courseId)
          .order("session_date", { ascending: true });
        setSchedules(scheds || []);

        // 2. Fetch learning resources
        const { data: res } = await supabase
          .from("learning_resources")
          .select("*")
          .eq("course_id", courseId);
        setResources(res || []);

        // 3. Fetch assignments & student submissions
        const { data: assigns } = await supabase
          .from("assignments")
          .select("*")
          .eq("course_id", courseId)
          .order("due_date", { ascending: true });
        setAssignments(assigns || []);

        if (assigns && assigns.length > 0) {
          const assignIds = assigns.map((a) => a.id);
          const { data: subs } = await supabase
            .from("assignment_responses")
            .select("*")
            .eq("student_id", studentId)
            .in("assignment_id", assignIds);

          const subMap: Record<string, any> = {};
          if (subs) {
            subs.forEach((s) => {
              subMap[s.assignment_id] = s;
            });
          }
          setSubmissions(subMap);
        } else {
          setSubmissions({});
        }

        // 4. Fetch attendance
        const { data: att } = await supabase
          .from("attendance")
          .select("*")
          .eq("enrollment_id", enrollId);
        setAttendance(att || []);

        // 5. Fetch exams & responses
        const { data: exams } = await supabase
          .from("exams")
          .select("*")
          .eq("course_id", courseId)
          .eq("is_active", true)
          .maybeSingle();
        setExam(exams);

        if (exams) {
          const { data: examResp } = await supabase
            .from("exam_responses")
            .select("*")
            .eq("exam_id", exams.id)
            .eq("student_id", studentId)
            .maybeSingle();
          setExamResponse(examResp);
        } else {
          setExamResponse(null);
        }

        // 6. Fetch certificate
        const { data: cert } = await supabase
          .from("certificates")
          .select("*")
          .eq("enrollment_id", enrollId)
          .maybeSingle();
          
        setCertificate(cert);

        // 7. Fetch feedback
        const { data: fb } = await supabase
          .from("feedback")
          .select("*")
          .eq("enrollment_id", enrollId)
          .maybeSingle();
        setFeedback(fb);
      } catch (err: any) {
        console.error("Error loading course details", err);
        setError("Error loading course features.");
      } finally {
        setLoadingDetails(false);
      }
    }
    loadCourseDetails();
  }, [selectedEnrollment, profile]);

  const handleLogout = async () => {
    await signOut();
    window.location.href = "/login";
  };

  // Submit assignment response in-app
  const handleAssignmentSubmit = async (assignmentId: string) => {
    if (!assignmentText.trim()) return;
    setSubmittingAssignmentId(assignmentId);
    try {
      const { data, error: err } = await supabase
        .from("assignment_responses")
        .insert({
          assignment_id: assignmentId,
          student_id: profile!.id,
          response_text: assignmentText,
          submitted_at: new Date().toISOString(),
        })
        .select("*")
        .single();

      if (err) throw err;
      setSubmissions((prev) => ({ ...prev, [assignmentId]: data }));
      setAssignmentText("");
    } catch (err: any) {
      alert("Submission failed: " + err.message);
    } finally {
      setSubmittingAssignmentId(null);
    }
  };

  // Launch and fetch exam questions
  const startExam = async () => {
    if (!exam) return;
    setTakingExam(true);
    setError(null);
    try {
      // Call Postgres routine to securely fetch question texts (hiding answers)
      const { data, error: err } = await supabase.rpc("get_exam_questions_for_student", {
        p_exam_id: exam.id,
      });
      if (err) throw err;
      
      const formattedQs = (data || []).map((q: any) => ({
        id: q.id,
        question_text: q.question_text,
        options: Array.isArray(q.options) ? q.options : JSON.parse(q.options || "[]"),
        marks: q.marks,
      }));

      setExamQuestions(formattedQs);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch exam questions.");
      setTakingExam(false);
    }
  };

  // Submit multiple choice answers
  const handleExamSubmit = async () => {
    if (!exam) return;
    setSubmittingExam(true);
    try {
      // Securely score exam inside DB RPC
      const { data: score, error: err } = await supabase.rpc("submit_exam", {
        p_exam_id: exam.id,
        p_answers: quizAnswers,
      });

      if (err) throw err;

      // Reload exam response
      const { data: examResp } = await supabase
        .from("exam_responses")
        .select("*")
        .eq("exam_id", exam.id)
        .eq("student_id", profile!.id)
        .single();

      setExamResponse(examResp);
      setTakingExam(false);
    } catch (err: any) {
      alert("Exam submission failed: " + err.message);
    } finally {
      setSubmittingExam(false);
    }
  };

  // Submit course feedback
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      const { data, error: err } = await supabase
        .from("feedback")
        .insert({
          enrollment_id: selectedEnrollment!.id,
          course_id: selectedEnrollment!.courses.id,
          student_id: profile!.id,
          rating,
          comments: feedbackComment,
        })
        .select("*")
        .single();

      if (err) throw err;
      setFeedback(data);
    } catch (err: any) {
      alert("Feedback failed: " + err.message);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Generate / Download certificate
  const downloadCertificate = async () => {
    if (!selectedEnrollment) return;
    setGeneratingCert(true);
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
    try {
      const res = await fetch(`${backendUrl}/api/certificate/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollment_id: selectedEnrollment.id }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to generate certificate.");
      }

      // Read certificate response as blob
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Certificate_${selectedEnrollment.courses.title.replace(/\s+/g, "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      // Reload certificate status
      const { data: cert } = await supabase
        .from("certificates")
        .select("*")
        .eq("enrollment_id", selectedEnrollment.id)
        .single();
      setCertificate(cert);
    } catch (err: any) {
      alert(err.message || "Could not retrieve certificate.");
    } finally {
      setGeneratingCert(false);
    }
  };

  // Calculate stats for growth rings
  const totalS = attendance.length;
  const presentS = attendance.filter((a) => a.status === "present" || a.status === "late").length;
  const attendanceRate = totalS > 0 ? (presentS / totalS) * 100 : 100; // default 100% if no class marked yet
  
  const totalA = assignments.length;
  const submittedA = assignments.filter((a) => submissions[a.id]).length;
  const assignmentRate = totalA > 0 ? (submittedA / totalA) * 100 : 0;

  const passedExam = examResponse && exam && Number(examResponse.score) >= Number(exam.passing_marks);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
          <p className="text-text-muted font-sans">Harvesting student portal data...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard allowedRoles={["student"]}>
      <div className="flex-1 min-h-screen flex flex-col md:flex-row bg-background">
        {/* Sidebar Nav */}
        <aside className="w-full md:w-80 bg-card border-b md:border-b-0 md:border-r border-card-border flex flex-col p-6 shrink-0 justify-between">
          <div className="space-y-8">
            {/* Logo */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1 bg-primary rounded text-foreground">
                  <Sprout className="h-6 w-6 text-secondary" />
                </div>
                <span className="font-serif text-lg font-bold tracking-wide">AgriSkill Academy</span>
              </div>
              <ThemeToggle />
            </div>

            {/* Profile widget */}
            {profile && (
              <div className="bg-background border border-card-border rounded-xl p-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center text-secondary font-bold font-serif uppercase">
                    {profile.full_name[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-foreground truncate">{profile.full_name}</h4>
                    <span className="text-xs text-secondary font-mono tracking-wider font-semibold block">{profile.student_code}</span>
                  </div>
                </div>
                
                <div className="border-t border-card-border pt-2.5 text-xs text-text-muted space-y-1.5 font-sans">
                  <div className="flex items-center space-x-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{profile.email}</span>
                  </div>
                  {profile.phone && (
                    <div className="flex items-center space-x-1.5">
                      <Phone className="h-3.5 w-3.5" />
                      <span>{profile.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Program Selection list */}
            <div>
              <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-3">
                My Enrolled Courses
              </span>
              {enrollments.length > 0 ? (
                <div className="space-y-2">
                  {enrollments.map((enroll) => (
                    <button
                      key={enroll.id}
                      type="button"
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        selectedEnrollment?.id === enroll.id
                          ? "bg-primary border-primary text-foreground shadow-md"
                          : "bg-background border-card-border text-text-muted hover:text-foreground hover:border-primary/40"
                      }`}
                      onClick={() => {
                        setSelectedEnrollment(enroll);
                        setActiveTab("schedule");
                      }}
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <h5 className="text-sm font-bold truncate leading-snug">
                          {enroll.courses.title}
                        </h5>
                        <span className="text-[10px] text-foreground/80 mt-1 uppercase font-semibold tracking-wider block">
                          {enroll.status.replace("_", " ")}
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 opacity-60" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 bg-background border border-card-border rounded-xl">
                  <p className="text-xs text-text-muted">No active enrollments.</p>
                  <Link
                    href="/register"
                    className="text-xs text-secondary font-semibold hover:text-foreground block mt-2"
                  >
                    Enroll in a course now &rarr;
                  </Link>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 py-3 border border-card-border hover:bg-clay/10 text-text-muted hover:text-clay rounded-xl text-xs font-semibold mt-8 cursor-pointer transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </aside>

        {/* Dashboard Workspace */}
        <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto">
          {selectedEnrollment ? (
            <>
              {/* Header stats bar */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="text-xs text-secondary font-semibold uppercase tracking-wider">
                    Student Portal
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mt-1">
                    {selectedEnrollment.courses.title}
                  </h1>
                </div>
                
                {/* Active verification tag */}
                <div className="flex items-center space-x-2 bg-primary/20 border border-primary/45 px-3 py-1.5 rounded-full text-secondary text-xs font-semibold">
                  <CheckCircle className="h-4 w-4" />
                  <span className="uppercase">
                    Enrollment Status: {selectedEnrollment.status}
                  </span>
                </div>
              </div>

              {/* Grid layout (Progress hub + content) */}
              <div className="grid lg:grid-cols-3 gap-8 items-start">
                
                {/* Visual Progress ring column */}
                <div className="lg:col-span-1 space-y-6">
                  <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
                    My Growth Progress
                  </h3>
                  <GrowthRings
                    attendanceRate={attendanceRate}
                    assignmentRate={assignmentRate}
                    examCompleted={passedExam || false}
                  />

                  {/* Certificate generation alert block */}
                  <div className="bg-card border border-card-border rounded-2xl p-5 space-y-4">
                    <h4 className="font-serif text-base font-bold text-foreground flex items-center space-x-2">
                      <Award className="h-5 w-5 text-secondary" />
                      <span>Verifiable Certificate</span>
                    </h4>
                    {certificate ? (
                      <div className="space-y-3">
                        <div className="text-xs bg-primary/20 border border-primary/45 p-3 rounded-lg text-secondary flex items-start space-x-2">
                          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block">Certificate Issued</span>
                            <span className="font-mono block mt-1 text-[10px]">ID: {certificate.certificate_number}</span>
                          </div>
                        </div>
                        <button
                          onClick={downloadCertificate}
                          disabled={generatingCert}
                          className="w-full inline-flex items-center justify-center space-x-2 py-3 bg-secondary hover:bg-secondary/90 text-background text-sm font-semibold rounded-xl transition-all cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download Certificate PDF</span>
                        </button>
                      </div>
                    ) : passedExam && attendanceRate >= 75 ? (
                      <div className="space-y-3">
                        <p className="text-xs text-text-muted leading-relaxed">
                          Congratulations! You have satisfied all prerequisites (minimum 75% attendance and final exam passing score). Click below to generate your verifiable digital certificate.
                        </p>
                        <button
                          onClick={downloadCertificate}
                          disabled={generatingCert}
                          className="w-full inline-flex items-center justify-center space-x-2 py-3 bg-primary hover:bg-primary-hover text-foreground text-sm font-semibold rounded-xl transition-all cursor-pointer"
                        >
                          {generatingCert ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Generating...</span>
                            </>
                          ) : (
                            <>
                              <Award className="h-4 w-4" />
                              <span>Generate Certificate</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2 text-xs text-text-muted leading-relaxed">
                        <p>Prerequisites for Certification:</p>
                        <ul className="list-disc pl-4 space-y-1">
                          <li className={attendanceRate >= 75 ? "text-secondary font-semibold" : ""}>
                            Maintain &ge; 75% attendance (Current: {Math.round(attendanceRate)}%)
                          </li>
                          <li className={passedExam ? "text-secondary font-semibold" : ""}>
                            Submit assignments and pass the final exam.
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Main Workspace content columns */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Tabs */}
                  <div className="flex border-b border-card-border overflow-x-auto">
                    {[
                      { id: "schedule", label: "Timetable", icon: Clock },
                      { id: "materials", label: "Study Materials", icon: BookOpen },
                      { id: "assignments", label: "Assignments", icon: FileText },
                      { id: "exam", label: "Final Exam", icon: Award },
                      { id: "feedback", label: "Feedback", icon: Star },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm transition-all whitespace-nowrap cursor-pointer ${
                            activeTab === tab.id
                              ? "border-secondary text-secondary"
                              : "border-transparent text-text-muted hover:text-foreground"
                          }`}
                          onClick={() => {
                            setActiveTab(tab.id as any);
                            setTakingExam(false);
                            setError(null);
                          }}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab Panels */}
                  {loadingDetails ? (
                    <div className="py-12 text-center">
                      <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
                      <p className="text-text-muted text-xs mt-2">Updating workspace...</p>
                    </div>
                  ) : (
                    <div className="bg-card border border-card-border rounded-2xl p-6 sm:p-8 min-h-[350px]">
                      
                      {/* 1. TIMETABLE TAB */}
                      {activeTab === "schedule" && (
                        <div className="space-y-6">
                          <h4 className="font-serif text-lg font-bold text-foreground">Course Session Schedule</h4>
                          {schedules.length > 0 ? (
                            <div className="divide-y divide-card-border">
                              {schedules.map((session, index) => (
                                <div key={session.id} className="py-4 flex flex-col sm:flex-row justify-between gap-4 first:pt-0 last:pb-0">
                                  <div className="space-y-1.5">
                                    <div className="flex items-center space-x-2">
                                      <span className="text-xs bg-background border border-card-border px-2 py-0.5 rounded font-mono text-text-muted">
                                        Session {index + 1}
                                      </span>
                                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                                        session.mode === "online" 
                                          ? "bg-primary/20 text-secondary border border-primary/40" 
                                          : "bg-clay/20 text-wheat border border-clay/40"
                                      }`}>
                                        {session.mode}
                                      </span>
                                    </div>
                                    <h5 className="text-sm font-bold text-foreground">{session.topic}</h5>
                                    <p className="text-xs text-text-muted font-sans">
                                      Location/Link:{" "}
                                      {session.mode === "online" ? (
                                        <a href={session.location_or_link} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">
                                          Join Zoom / Webinar Link
                                        </a>
                                      ) : (
                                        <span className="text-foreground">{session.location_or_link}</span>
                                      )}
                                    </p>
                                  </div>

                                  <div className="text-right sm:self-center">
                                    <span className="text-sm font-bold block text-foreground">
                                      {new Date(session.session_date).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      })}
                                    </span>
                                    <span className="text-xs text-text-muted">
                                      {session.start_time.substring(0, 5)} - {session.end_time.substring(0, 5)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-10">
                              <p className="text-sm text-text-muted">No scheduled sessions found for this course yet.</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 2. MATERIALS TAB */}
                      {activeTab === "materials" && (
                        <div className="space-y-6">
                          <h4 className="font-serif text-lg font-bold text-foreground">Download Learning Resources</h4>
                          {resources.length > 0 ? (
                            <div className="space-y-3">
                              {resources.map((resource) => (
                                <div key={resource.id} className="flex items-center justify-between p-4 bg-background border border-card-border rounded-xl group hover:border-primary/45 transition-colors">
                                  <div className="space-y-1 max-w-lg pr-4">
                                    <h5 className="text-sm font-bold text-foreground group-hover:text-secondary transition-colors">
                                      {resource.title}
                                    </h5>
                                    {resource.description && (
                                      <p className="text-xs text-text-muted leading-relaxed line-clamp-2">
                                        {resource.description}
                                      </p>
                                    )}
                                  </div>
                                  
                                  {/* Open resource trigger */}
                                  <a
                                    href={resource.file_path}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2.5 bg-card border border-card-border rounded-xl text-secondary hover:bg-primary hover:text-foreground hover:border-transparent transition-all flex items-center justify-center cursor-pointer"
                                    title="Open resource"
                                  >
                                    {resource.file_type === "video" ? (
                                      <Play className="h-4 w-4" />
                                    ) : resource.file_type === "pdf" ? (
                                      <FileText className="h-4 w-4" />
                                    ) : (
                                      <ExternalLink className="h-4 w-4" />
                                    )}
                                  </a>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-10">
                              <p className="text-sm text-text-muted">No materials uploaded by the instructor yet.</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 3. ASSIGNMENTS TAB */}
                      {activeTab === "assignments" && (
                        <div className="space-y-6">
                          <h4 className="font-serif text-lg font-bold text-foreground">Weekly Course Assignments</h4>
                          {assignments.length > 0 ? (
                            <div className="space-y-5">
                              {assignments.map((assign) => {
                                const response = submissions[assign.id];
                                return (
                                  <div key={assign.id} className="p-5 bg-background border border-card-border rounded-xl space-y-4">
                                    <div className="flex justify-between items-start gap-4">
                                      <div>
                                        <h5 className="text-sm font-bold text-foreground">{assign.title}</h5>
                                        <span className="text-[10px] text-text-muted block mt-1">
                                          Due Date: {new Date(assign.due_date).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })}
                                        </span>
                                      </div>
                                      
                                      {/* Status Tag */}
                                      {response ? (
                                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                                          response.score !== null 
                                            ? "bg-primary/20 text-secondary border border-primary/40" 
                                            : "bg-wheat/20 text-wheat border border-wheat/40"
                                        }`}>
                                          {response.score !== null ? `Graded: ${response.score}/${assign.max_score}` : "Submitted"}
                                        </span>
                                      ) : (
                                        <span className="text-[10px] bg-clay/20 text-clay border border-clay/40 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                                          Missing
                                        </span>
                                      )}
                                    </div>

                                    <p className="text-xs text-text-muted leading-relaxed">
                                      {assign.description}
                                    </p>

                                    {/* Action Input / Submission Info */}
                                    {response ? (
                                      <div className="bg-card border border-card-border rounded-lg p-3 text-xs">
                                        <span className="font-bold text-text-muted block uppercase tracking-wide text-[9px] mb-1">Your Submission:</span>
                                        <p className="text-foreground leading-relaxed italic">{response.response_text}</p>
                                        {response.faculty_feedback && (
                                          <div className="mt-3 border-t border-card-border pt-2">
                                            <span className="font-bold text-secondary block uppercase tracking-wide text-[9px] mb-0.5">Faculty Feedback:</span>
                                            <p className="text-text-muted leading-relaxed">{response.faculty_feedback}</p>
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <div className="space-y-3">
                                        <textarea
                                          rows={4}
                                          className="block w-full bg-card border border-card-border rounded-xl p-3 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                                          placeholder="Type your assignment solution or essay report here..."
                                          value={assignmentText}
                                          onChange={(e) => setAssignmentText(e.target.value)}
                                        />
                                        <button
                                          type="button"
                                          disabled={submittingAssignmentId === assign.id || !assignmentText.trim()}
                                          onClick={() => handleAssignmentSubmit(assign.id)}
                                          className="inline-flex items-center justify-center px-4 py-2 bg-primary hover:bg-primary-hover text-foreground text-xs font-semibold rounded-lg shadow disabled:opacity-50 transition-all cursor-pointer"
                                        >
                                          {submittingAssignmentId === assign.id ? (
                                            <>
                                              <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
                                              Submitting...
                                            </>
                                          ) : (
                                            "Submit Solution"
                                          )}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="text-center py-10">
                              <p className="text-sm text-text-muted">No assignments assigned yet.</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 4. EXAM TAB */}
                      {activeTab === "exam" && (
                        <div className="space-y-6">
                          <h4 className="font-serif text-lg font-bold text-foreground">Final Certification Examination</h4>
                          
                          {examResponse ? (
                            <div className="p-6 bg-background border border-card-border rounded-xl text-center space-y-4">
                              <div className="inline-flex p-3 bg-primary/20 border border-primary/45 rounded-full text-secondary mx-auto">
                                <Award className="h-10 w-10 text-secondary" />
                              </div>
                              <h5 className="text-base font-bold text-foreground">Exam Already Attempted</h5>
                              <p className="text-sm text-text-muted max-w-sm mx-auto leading-relaxed">
                                You scored **{examResponse.score}** marks out of **{exam?.total_marks}** on your final exam. 
                              </p>
                              {passedExam ? (
                                <div className="text-xs bg-primary/20 border border-primary/45 p-3 rounded-lg text-secondary max-w-xs mx-auto">
                                  <strong>Result: PASSED (Requirement met!)</strong>
                                </div>
                              ) : (
                                <div className="text-xs bg-clay/20 border border-clay/45 p-3 rounded-lg text-clay max-w-xs mx-auto">
                                  <strong>Result: FAILED (Passing mark: {exam?.passing_marks})</strong>
                                </div>
                              )}
                            </div>
                          ) : exam ? (
                            takingExam ? (
                              <div className="space-y-6">
                                <div className="flex justify-between items-center border-b border-card-border pb-3">
                                  <h5 className="text-sm font-bold text-foreground">{exam.title}</h5>
                                  <span className="text-xs text-text-muted">Passing score: {exam.passing_marks} marks</span>
                                </div>

                                <div className="space-y-6">
                                  {examQuestions.map((q, idx) => (
                                    <div key={q.id} className="space-y-3">
                                      <h6 className="text-sm font-bold text-foreground flex items-start">
                                        <span className="text-primary mr-1.5">{idx + 1}.</span>
                                        <span>{q.question_text}</span>
                                      </h6>
                                      
                                      <div className="grid gap-2 pl-4">
                                        {q.options.map((opt) => (
                                          <label
                                            key={opt}
                                            className={`flex items-center space-x-2 border rounded-xl p-3 text-xs cursor-pointer hover:bg-background transition-colors ${
                                              quizAnswers[q.id] === opt 
                                                ? "border-primary bg-primary/10 text-foreground" 
                                                : "border-card-border bg-card/25 text-text-muted"
                                            }`}
                                          >
                                            <input
                                              type="radio"
                                              name={`q-${q.id}`}
                                              value={opt}
                                              checked={quizAnswers[q.id] === opt}
                                              onChange={() => setQuizAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                              className="h-4 w-4 text-primary"
                                            />
                                            <span>{opt}</span>
                                          </label>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  disabled={submittingExam || Object.keys(quizAnswers).length < examQuestions.length}
                                  onClick={handleExamSubmit}
                                  className="w-full py-3 bg-primary hover:bg-primary-hover disabled:opacity-50 text-foreground font-semibold rounded-xl text-sm transition-all cursor-pointer flex justify-center items-center"
                                >
                                  {submittingExam ? (
                                    <>
                                      <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                                      Scoring Answers...
                                    </>
                                  ) : (
                                    "Submit Exam Solutions"
                                  )}
                                </button>
                              </div>
                            ) : (
                              <div className="p-6 bg-background border border-card-border rounded-xl text-center space-y-4">
                                <div className="inline-flex p-3 bg-clay/20 border border-clay/45 rounded-full text-wheat mx-auto">
                                  <AlertCircle className="h-10 w-10 text-wheat animate-pulse" />
                                </div>
                                <h5 className="text-base font-bold text-foreground">Ready for Certification Exam?</h5>
                                <p className="text-xs text-text-muted max-w-sm mx-auto leading-relaxed">
                                  This exam consists of **{exam.total_marks} objective questions**. You need at least **{exam.passing_marks} marks** to pass. The exam is automatically scored instantly.
                                </p>
                                <button
                                  type="button"
                                  onClick={startExam}
                                  className="inline-flex items-center space-x-1.5 px-6 py-2.5 bg-primary hover:bg-primary-hover text-foreground font-semibold rounded-xl text-xs shadow-md transition-all cursor-pointer"
                                >
                                  <Play className="h-3.5 w-3.5" />
                                  <span>Begin Exam Now</span>
                                </button>
                              </div>
                            )
                          ) : (
                            <div className="text-center py-10">
                              <p className="text-sm text-text-muted">No examination is active for this course yet.</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 5. FEEDBACK TAB */}
                      {activeTab === "feedback" && (
                        <div className="space-y-6">
                          <h4 className="font-serif text-lg font-bold text-foreground">Course Feedback & Evaluation</h4>
                          
                          {feedback ? (
                            <div className="p-6 bg-background border border-card-border rounded-xl text-center space-y-4">
                              <div className="inline-flex p-3 bg-primary/20 border border-primary/45 rounded-full text-secondary mx-auto">
                                <CheckCircle className="h-8 w-8" />
                              </div>
                              <h5 className="text-base font-bold text-foreground">Thank You for Your Feedback!</h5>
                              <p className="text-xs text-text-muted max-w-sm mx-auto leading-relaxed">
                                Your evaluation helps us improve our academic curriculum and field experiences.
                              </p>
                              
                              <div className="flex justify-center space-x-1 mt-2 text-wheat">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} className={`h-5 w-5 ${i < feedback.rating ? "fill-wheat text-wheat" : "text-card-border"}`} />
                                ))}
                              </div>
                            </div>
                          ) : (
                            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-text-muted mb-2">
                                  How would you rate this course curriculum and instructor?
                                </label>
                                <div className="flex space-x-2 text-wheat">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => setRating(star)}
                                      className="p-1 rounded hover:scale-110 transition-transform cursor-pointer"
                                    >
                                      <Star className={`h-8 w-8 ${star <= rating ? "fill-wheat text-wheat" : "text-card-border"}`} />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-text-muted mb-2">
                                  Any specific comments or suggestions for improvement?
                                </label>
                                <textarea
                                  rows={5}
                                  required
                                  className="block w-full bg-background border border-card-border rounded-xl p-3 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                                  placeholder="Provide details about what you liked, or recommendations for future classes..."
                                  value={feedbackComment}
                                  onChange={(e) => setFeedbackComment(e.target.value)}
                                />
                              </div>

                              <button
                                type="submit"
                                disabled={submittingFeedback}
                                className="inline-flex items-center justify-center px-6 py-2.5 bg-primary hover:bg-primary-hover text-foreground font-semibold rounded-xl text-xs shadow-md transition-all cursor-pointer"
                              >
                                {submittingFeedback ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
                                    Submitting Feedback...
                                  </>
                                ) : (
                                  "Submit Evaluation"
                                )}
                              </button>
                            </form>
                          )}
                        </div>
                      )}

                    </div>
                  )}

                </div>

              </div>
            </>
          ) : (
            <div className="text-center py-20 bg-card border border-card-border rounded-2xl max-w-xl mx-auto space-y-4">
              <Sprout className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-xl font-serif font-bold text-foreground">Welcome to AgriSkill Academy!</h3>
              <p className="text-sm text-text-muted px-6 leading-relaxed">
                You are not currently enrolled in any active programs. Select a course from our catalog to get started.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center px-5 py-2.5 bg-primary hover:bg-primary-hover text-foreground text-sm font-semibold rounded-xl shadow-md transition-all"
              >
                Browse & Register for Courses
              </Link>
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}
