"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getCurrentProfile, signOut, UserProfile } from "@/lib/auth-helpers";
import AuthGuard from "@/components/AuthGuard";
import { 
  Sprout, LogOut, Users, BookOpen, Clock, Download, Plus, Save, Trash2, 
  Search, Filter, Check, X, Loader2, AlertCircle, Calendar, PlusCircle, CheckSquare, RefreshCw,
  Video, Link2, Upload, FileText
} from "lucide-react";
import * as XLSX from "xlsx";
import ThemeToggle from "@/components/ThemeToggle";

interface Course {
  id: string;
  title: string;
  slug: string;
  fee_amount: number;
}

interface StudentRecord {
  id: string; // enrollment id
  student_id: string;
  name: string;
  code: string;
  email: string;
  phone: string;
  courseTitle: string;
  courseId: string;
  status: string;
  amountPaid: number;
  enrolledAt: string;
}

interface Schedule {
  id: string;
  course_id: string;
  topic: string;
  session_date: string;
  start_time: string;
  end_time: string;
  mode: "online" | "offline" | "hybrid";
  location_or_link: string;
}

export default function AdminDashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activePanel, setActivePanel] = useState<"students" | "attendance" | "courses" | "resources">("students");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Student DB states
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Attendance states
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [courseSessions, setCourseSessions] = useState<Schedule[]>([]);
  const [enrolledStudents, setEnrolledStudents] = useState<any[]>([]); // profiles of enrolled students
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, "present" | "absent" | "late" | "excused">>({});
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Course manager states (Add schedules)
  const [topic, setTopic] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [mode, setMode] = useState<"online" | "offline" | "hybrid">("offline");
  const [locationOrLink, setLocationOrLink] = useState("");
  const [addingSchedule, setAddingSchedule] = useState(false);

  // Learning Resources states
  const [resources, setResources] = useState<any[]>([]);
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceDesc, setResourceDesc] = useState("");
  const [resourceType, setResourceType] = useState<"video" | "pdf" | "image" | "link">("video");
  const [resourceLink, setResourceLink] = useState("");
  const [resourceFile, setResourceFile] = useState<File | null>(null);
  const [uploadingResource, setUploadingResource] = useState(false);
  const [loadingResources, setLoadingResources] = useState(false);

  // Fetch static data on load
  useEffect(() => {
    async function loadConfig() {
      try {
        const adminProfile = await getCurrentProfile();
        setProfile(adminProfile);

        // Load active courses
        const { data: coursesList } = await supabase
          .from("courses")
          .select("id, title, slug, fee_amount")
          .eq("is_active", true);
        
        setCourses(coursesList || []);
        if (coursesList && coursesList.length > 0) {
          const savedCourseId = typeof window !== "undefined" ? localStorage.getItem("admin_selected_course_id") : null;
          const matched = coursesList.find(c => c.id === savedCourseId);
          if (matched) {
            setSelectedCourseId(matched.id);
          } else {
            setSelectedCourseId(coursesList[0].id);
          }
        }
      } catch (err: any) {
        setError("Error loading admin configurations.");
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Fetch Student database
  const loadStudents = async () => {
    setLoadingStudents(true);
    try {
      const { data, error: err } = await supabase
        .from("enrollments")
        .select(`
          id,
          status,
          enrolled_at,
          profiles (id, full_name, email, phone, student_code),
          courses (id, title),
          payments (amount, status)
        `);

      if (err) throw err;

      const formatted: StudentRecord[] = (data || []).map((e: any) => {
        const student = e.profiles;
        const course = e.courses;
        // Payments relation can return list or single depending on structure
        const payList = Array.isArray(e.payments) ? e.payments : (e.payments ? [e.payments] : []);
        const successPay = payList.find((p: any) => p.status === "paid");
        const amount = successPay ? Number(successPay.amount) : 0;

        return {
          id: e.id,
          student_id: student?.id || "",
          name: student?.full_name || "N/A",
          code: student?.student_code || "N/A",
          email: student?.email || "N/A",
          phone: student?.phone || "N/A",
          courseTitle: course?.title || "Unknown",
          courseId: course?.id || "",
          status: e.status,
          amountPaid: amount,
          enrolledAt: e.enrolled_at,
        };
      });

      setStudents(formatted);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch students list.");
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (activePanel === "students" && !loading) {
      loadStudents();
    }
  }, [activePanel, loading]);

  // Load schedules when selectedCourseId changes for attendance/manager
  useEffect(() => {
    if (!selectedCourseId) return;
    async function loadSchedules() {
      const { data } = await supabase
        .from("course_schedules")
        .select("*")
        .eq("course_id", selectedCourseId)
        .order("session_date", { ascending: true });
      
      setCourseSessions(data || []);
      if (data && data.length > 0) {
        setSelectedSessionId(data[0].id);
      } else {
        setSelectedSessionId("");
      }
    }
    loadSchedules();
  }, [selectedCourseId]);

  // Load enrolled students & attendance list when session changes
  useEffect(() => {
    if (!selectedCourseId) return;

    async function loadAttendanceSheet() {
      setLoadingAttendance(true);
      try {
        // 1. Fetch all students enrolled actively in this course
        const { data: enrolls } = await supabase
          .from("enrollments")
          .select(`
            id,
            profiles (id, full_name, student_code, email)
          `)
          .eq("course_id", selectedCourseId)
          .in("status", ["active", "completed"]);

        const studentList = (enrolls || []).map((e: any) => ({
          enrollment_id: e.id,
          profile: e.profiles,
        })).filter(e => e.profile !== null);

        setEnrolledStudents(studentList);

        // 2. Fetch existing attendance entries for the selected session
        if (selectedSessionId) {
          const { data: att } = await supabase
            .from("attendance")
            .select("*")
            .eq("session_id", selectedSessionId);

          const recordMap: Record<string, "present" | "absent" | "late" | "excused"> = {};
          
          // Pre-populate with default 'present' for ease of marking
          studentList.forEach((s) => {
            recordMap[s.enrollment_id] = "present";
          });

          // Override with saved records
          if (att) {
            att.forEach((a) => {
              recordMap[a.enrollment_id] = a.status;
            });
          }
          setAttendanceRecords(recordMap);
        } else {
          setAttendanceRecords({});
        }
      } catch (err) {
        console.error("Attendance fetch failed", err);
      } finally {
        setLoadingAttendance(false);
      }
    }
    loadAttendanceSheet();
  }, [selectedCourseId, selectedSessionId]);

  // Bulk save attendance records
  const saveAttendance = async () => {
    if (!selectedSessionId) return;
    setSavingAttendance(true);
    try {
      const recordsToInsert = Object.entries(attendanceRecords).map(([enrollmentId, status]) => ({
        enrollment_id: enrollmentId,
        session_id: selectedSessionId,
        status: status,
        marked_by: profile?.id,
        marked_at: new Date().toISOString(),
      }));

      // In Postgres, we can do an upsert on enrollment_id + session_id if unique constraint exists,
      // Or we can delete existing and insert new records to ensure clean sync.
      // Let's delete existing session attendance and bulk insert.
      await supabase
        .from("attendance")
        .delete()
        .eq("session_id", selectedSessionId);

      const { error: err } = await supabase
        .from("attendance")
        .insert(recordsToInsert);

      if (err) throw err;
      alert("Attendance updated successfully!");
    } catch (err: any) {
      alert("Failed to save attendance: " + err.message);
    } finally {
      setSavingAttendance(false);
    }
  };

  // Add course schedule topic
  const addSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !sessionDate) return;
    setAddingSchedule(true);
    try {
      const { data, error: err } = await supabase
        .from("course_schedules")
        .insert({
          course_id: selectedCourseId,
          topic,
          session_date: sessionDate,
          start_time: startTime + ":00",
          end_time: endTime + ":00",
          mode,
          location_or_link: locationOrLink,
          faculty_id: profile?.id,
        })
        .select("*")
        .single();

      if (err) throw err;

      setCourseSessions((prev) => [...prev, data]);
      // Reset form fields
      setTopic("");
      setSessionDate("");
      setLocationOrLink("");
      alert("Session schedule added successfully!");
    } catch (err: any) {
      alert("Failed to add schedule: " + err.message);
    } finally {
      setAddingSchedule(false);
    }
  };

  // Load learning resources
  const loadResources = async () => {
    if (!selectedCourseId) return;
    setLoadingResources(true);
    try {
      const { data, error: err } = await supabase
        .from("learning_resources")
        .select("*")
        .eq("course_id", selectedCourseId)
        .order("created_at", { ascending: false });
      
      if (err) throw err;
      setResources(data || []);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load resources: " + err.message);
    } finally {
      setLoadingResources(false);
    }
  };

  useEffect(() => {
    if (selectedCourseId && activePanel === "resources") {
      loadResources();
    }
  }, [selectedCourseId, activePanel]);

  // Upload/Create learning resource
  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceTitle.trim()) {
      alert("Please enter a title.");
      return;
    }
    if (!resourceFile && !resourceLink.trim()) {
      alert("Please either select a file to upload or enter an external URL link.");
      return;
    }

    setUploadingResource(true);
    try {
      let finalFilePath = resourceLink.trim();

      if (resourceFile) {
        const fileExt = resourceFile.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 11)}_${Date.now()}.${fileExt}`;
        const storagePath = `${selectedCourseId}/${fileName}`;

        const { error: uploadErr } = await supabase.storage
          .from("course-materials")
          .upload(storagePath, resourceFile);

        if (uploadErr) throw uploadErr;

        const { data } = supabase.storage
          .from("course-materials")
          .getPublicUrl(storagePath);
        
        finalFilePath = data.publicUrl;
      }

      const { error: insertErr } = await supabase
        .from("learning_resources")
        .insert({
          course_id: selectedCourseId,
          title: resourceTitle.trim(),
          description: resourceDesc.trim(),
          file_path: finalFilePath,
          file_type: resourceType,
          uploaded_by: profile?.id,
        });

      if (insertErr) throw insertErr;

      alert("Learning resource added successfully!");
      setResourceTitle("");
      setResourceDesc("");
      setResourceLink("");
      setResourceFile(null);

      // Clear the file input
      const fileInput = document.getElementById("resource-file-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      loadResources();
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploadingResource(false);
    }
  };

  // Delete resource
  const handleDeleteResource = async (id: string, filePath: string) => {
    if (!confirm("Are you sure you want to delete this learning resource?")) return;

    try {
      if (filePath.includes("course-materials")) {
        const parts = filePath.split("course-materials/");
        if (parts.length > 1) {
          const storagePath = decodeURIComponent(parts[1]);
          await supabase.storage.from("course-materials").remove([storagePath]);
        }
      }

      const { error: deleteErr } = await supabase
        .from("learning_resources")
        .delete()
        .eq("id", id);

      if (deleteErr) throw deleteErr;

      alert("Resource deleted successfully!");
      loadResources();
    } catch (err: any) {
      alert("Failed to delete resource: " + err.message);
    }
  };

  // Excel exporter
  const exportStudentsToExcel = () => {
    if (students.length === 0) return;
    
    // Select fields for export
    const dataToExport = filteredStudents.map((s) => ({
      "Student ID": s.code,
      "Full Name": s.name,
      "Email Address": s.email,
      "Phone Number": s.phone,
      "Course Program": s.courseTitle,
      "Enrollment Status": s.status.toUpperCase(),
      "Tuition Paid (INR)": s.amountPaid,
      "Enrolled Date": new Date(s.enrolledAt).toLocaleDateString("en-IN"),
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "AgriSkill Students");
    XLSX.writeFile(wb, `AgriSkill_Students_${new Date().toISOString().substring(0,10)}.xlsx`);
  };

  // Filter students based on search and selected course
  const filteredStudents = students.filter((s) => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = courseFilter === "all" || s.courseId === courseFilter;

    return matchesSearch && matchesCourse;
  });

  const handleLogout = async () => {
    await signOut();
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
          <p className="text-text-muted">Connecting to Admin console...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard allowedRoles={["admin", "faculty"]}>
      <div className="flex-1 min-h-screen flex flex-col md:flex-row bg-background">
        
        {/* Admin Sidebar */}
        <aside className="w-full md:w-80 bg-card border-b md:border-b-0 md:border-r border-card-border flex flex-col p-6 shrink-0 justify-between">
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1 bg-primary rounded text-foreground">
                  <Sprout className="h-6 w-6 text-secondary" />
                </div>
                <span className="font-serif text-lg font-bold tracking-wide">AgriSkill Admin</span>
              </div>
              <ThemeToggle />
            </div>

            {/* Profile badge */}
            {profile && (
              <div className="bg-background border border-card-border rounded-xl p-3 flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-clay/20 border border-clay/50 flex items-center justify-center text-wheat font-bold font-serif uppercase">
                  {profile.full_name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-foreground truncate">{profile.full_name}</h4>
                  <span className="text-[10px] bg-primary/20 text-secondary border border-primary/30 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold w-fit block mt-1">
                    Role: {profile.role}
                  </span>
                </div>
              </div>
            )}

            {/* Navigation links */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-3 pl-3">
                Management Modules
              </span>
              {[
                { id: "students", label: "Student Directory", icon: Users },
                { id: "attendance", label: "Attendance Sheet", icon: CheckSquare },
                { id: "courses", label: "Schedules & Classes", icon: Calendar },
                { id: "resources", label: "Learning Resources", icon: BookOpen },
              ].map((panel) => {
                const Icon = panel.icon;
                return (
                  <button
                    key={panel.id}
                    type="button"
                    className={`w-full text-left py-3 px-4 rounded-xl flex items-center space-x-3 transition-all cursor-pointer font-sans font-medium text-sm ${
                      activePanel === panel.id
                        ? "bg-primary text-foreground shadow-md"
                        : "text-text-muted hover:text-foreground hover:bg-card/45"
                    }`}
                    onClick={() => setActivePanel(panel.id as any)}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{panel.label}</span>
                  </button>
                );
              })}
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

        {/* Admin Content Workspace */}
        <main className="flex-1 p-6 md:p-10 space-y-6 overflow-y-auto">
          {error && (
            <div className="flex items-center space-x-2 bg-clay/20 border border-clay/50 rounded-xl p-4 text-clay text-sm">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. STUDENT DIRECTORY PANEL */}
          {activePanel === "students" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 id="directory-heading" className="text-2xl font-serif font-bold text-foreground">
                    Student Database Directory
                  </h1>
                  <p className="text-text-muted text-xs font-sans mt-0.5">
                    View active course enrollments, track payment collections, and export listings.
                  </p>
                </div>

                <div className="flex space-x-2 w-full sm:w-auto">
                  <button
                    onClick={loadStudents}
                    className="p-2.5 bg-card border border-card-border hover:border-primary/45 rounded-xl text-text-muted hover:text-foreground transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={exportStudentsToExcel}
                    disabled={filteredStudents.length === 0}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-secondary hover:bg-secondary/90 text-background text-sm font-semibold rounded-xl shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export Excel (.xlsx)</span>
                  </button>
                </div>
              </div>

              {/* Filters Bar */}
              <div className="grid sm:grid-cols-12 gap-4 bg-card border border-card-border p-4 rounded-xl">
                <div className="sm:col-span-8 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    className="block w-full bg-background border border-card-border rounded-lg pl-9 pr-3 py-2 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    placeholder="Search by student name, code (AGRI-XXXX), or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="sm:col-span-4 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <Filter className="h-4 w-4" />
                  </span>
                  <select
                    className="block w-full bg-background border border-card-border rounded-lg pl-9 pr-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                  >
                    <option value="all">All Certificate Courses</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Student Register Table */}
              <div className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-md">
                {loadingStudents ? (
                  <div className="py-20 text-center">
                    <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
                    <p className="text-text-muted text-xs mt-2">Loading enrollment logs...</p>
                  </div>
                ) : filteredStudents.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-card-border text-xs text-left">
                      <thead className="bg-background text-text-muted font-sans font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="px-6 py-4">Student ID</th>
                          <th className="px-6 py-4">Full Name</th>
                          <th className="px-6 py-4">Course Program</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Paid</th>
                          <th className="px-6 py-4">Contact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-card-border text-foreground font-sans">
                        {filteredStudents.map((row) => (
                          <tr key={row.id} className="hover:bg-background/45 transition-colors">
                            <td className="px-6 py-4 font-mono font-semibold text-secondary whitespace-nowrap">
                              {row.code}
                            </td>
                            <td className="px-6 py-4 font-bold whitespace-nowrap">
                              {row.name}
                            </td>
                            <td className="px-6 py-4 truncate max-w-[200px]">
                              {row.courseTitle}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                row.status === "active" || row.status === "completed"
                                  ? "bg-primary/20 text-secondary border-primary/30"
                                  : "bg-clay/20 text-clay border-clay/30"
                              }`}>
                                {row.status.replace("_", " ")}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-bold font-mono text-wheat whitespace-nowrap">
                              ₹{row.amountPaid.toLocaleString("en-IN")}
                            </td>
                            <td className="px-6 py-4 text-text-muted leading-relaxed whitespace-nowrap">
                              <div>{row.email}</div>
                              <div>{row.phone}</div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-16 text-center text-text-muted">
                    <p>No enrollment records matching selection found.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. ATTENDANCE PANEL */}
          {activePanel === "attendance" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-serif font-bold text-foreground">
                  Faculty Attendance Register
                </h1>
                <p className="text-text-muted text-xs font-sans mt-0.5">
                  Select a course and session date to record or update class attendance.
                </p>
              </div>

              {/* Selection Bar */}
              <div className="grid md:grid-cols-2 gap-4 bg-card border border-card-border p-4 rounded-xl">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-muted tracking-wider mb-2">
                    1. Select Course Program
                  </label>
                  <select
                    className="block w-full bg-background border border-card-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-text-muted tracking-wider mb-2">
                    2. Select Class Session
                  </label>
                  <select
                    className="block w-full bg-background border border-card-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    value={selectedSessionId}
                    onChange={(e) => setSelectedSessionId(e.target.value)}
                    disabled={courseSessions.length === 0}
                  >
                    {courseSessions.length > 0 ? (
                      courseSessions.map((s, index) => (
                        <option key={s.id} value={s.id}>
                          Sess. {index + 1}: {s.topic} ({new Date(s.session_date).toLocaleDateString("en-IN")})
                        </option>
                      ))
                    ) : (
                      <option value="">-- No scheduled sessions --</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Attendance Table */}
              <div className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-md">
                {loadingAttendance ? (
                  <div className="py-16 text-center">
                    <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
                    <p className="text-text-muted text-xs mt-2">Loading attendance sheet...</p>
                  </div>
                ) : !selectedSessionId ? (
                  <div className="py-16 text-center text-text-muted">
                    <p>No active session selected. Create schedules in the &quot;Schedules&quot; panel first.</p>
                  </div>
                ) : enrolledStudents.length > 0 ? (
                  <div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-card-border text-xs text-left">
                        <thead className="bg-background text-text-muted font-sans font-semibold uppercase tracking-wider">
                          <tr>
                            <th className="px-6 py-4">Student ID</th>
                            <th className="px-6 py-4">Full Name</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4 text-center">Attendance Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-card-border text-foreground font-sans">
                          {enrolledStudents.map((row) => {
                            const enrollId = row.enrollment_id;
                            const student = row.profile;
                            const currentStatus = attendanceRecords[enrollId] || "absent";
                            return (
                              <tr key={enrollId} className="hover:bg-background/45 transition-colors">
                                <td className="px-6 py-4 font-mono font-semibold text-secondary whitespace-nowrap">
                                  {student.student_code}
                                </td>
                                <td className="px-6 py-4 font-bold whitespace-nowrap">
                                  {student.full_name}
                                </td>
                                <td className="px-6 py-4 text-text-muted">
                                  {student.email}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex justify-center items-center space-x-1">
                                    {(["present", "absent", "late", "excused"] as const).map((opt) => (
                                      <button
                                        key={opt}
                                        type="button"
                                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                                          currentStatus === opt
                                            ? opt === "present"
                                              ? "bg-primary border-primary text-foreground shadow-sm"
                                              : opt === "absent"
                                              ? "bg-clay border-clay text-foreground shadow-sm"
                                              : "bg-wheat border-wheat text-background shadow-sm"
                                            : "bg-background border-card-border text-text-muted hover:text-foreground"
                                        }`}
                                        onClick={() => {
                                          setAttendanceRecords((prev) => ({ ...prev, [enrollId]: opt }));
                                        }}
                                      >
                                        {opt}
                                      </button>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-4 border-t border-card-border bg-background/50 flex justify-end">
                      <button
                        onClick={saveAttendance}
                        disabled={savingAttendance}
                        className="inline-flex items-center space-x-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-foreground text-sm font-semibold rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        {savingAttendance ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Saving records...</span>
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4" />
                            <span>Save Attendance Sheet</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-16 text-center text-text-muted">
                    <p>No active student enrollments found in this course program.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. SCHEDULES PANEL */}
          {activePanel === "courses" && (
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              
              {/* Add Session Form */}
              <div className="lg:col-span-5 bg-card border border-card-border rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-foreground">
                    Add Class Session
                  </h2>
                  <p className="text-text-muted text-xs font-sans mt-0.5">
                    Schedule a new field plot session or webinar for students.
                  </p>
                </div>

                <form onSubmit={addSchedule} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2">
                      Target Course Program
                    </label>
                    <select
                      className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2">
                      Session Topic / Title
                    </label>
                    <input
                      type="text"
                      required
                      className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                      placeholder="e.g. Field Soil Acidity and Lime Dressing"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2">
                        Session Date
                      </label>
                      <input
                        type="date"
                        required
                        className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                        value={sessionDate}
                        onChange={(e) => setSessionDate(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2">
                        Class Mode
                      </label>
                      <select
                        className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                        value={mode}
                        onChange={(e) => setMode(e.target.value as any)}
                      >
                        <option value="offline">Offline (Field)</option>
                        <option value="online">Online (Webinar)</option>
                        <option value="hybrid">Hybrid</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2">
                        Start Time
                      </label>
                      <input
                        type="time"
                        required
                        className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2">
                        End Time
                      </label>
                      <input
                        type="time"
                        required
                        className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2">
                      Location / Link Address
                    </label>
                    <input
                      type="text"
                      required
                      className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                      placeholder="e.g. Nursery Bed C or https://zoom.us/..."
                      value={locationOrLink}
                      onChange={(e) => setLocationOrLink(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={addingSchedule}
                    className="w-full flex items-center justify-center py-3 bg-primary hover:bg-primary-hover text-foreground font-semibold rounded-xl text-xs shadow-md transition-all cursor-pointer"
                  >
                    {addingSchedule ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin mr-1.5" />
                        Scheduling...
                      </>
                    ) : (
                      <>
                        <PlusCircle className="h-4.5 w-4.5 mr-1.5" />
                        Add Session to Calendar
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* View Existing Sessions */}
              <div className="lg:col-span-7 bg-card border border-card-border rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-foreground">
                    Scheduled Sessions Catalog
                  </h2>
                  <p className="text-text-muted text-xs font-sans mt-0.5">
                    Currently scheduled class calendar. Select a course in the sidebar form to filter catalog.
                  </p>
                </div>

                {courseSessions.length > 0 ? (
                  <div className="space-y-3">
                    {courseSessions.map((session, idx) => (
                      <div key={session.id} className="flex justify-between items-center p-4 bg-background border border-card-border rounded-xl">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] bg-card border border-card-border px-1.5 py-0.5 rounded text-text-muted font-mono font-semibold">
                              Sess. {idx + 1}
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                              session.mode === "online" ? "bg-primary/20 text-secondary" : "bg-clay/20 text-wheat"
                            }`}>
                              {session.mode}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-foreground">{session.topic}</h4>
                          <span className="text-[10px] text-text-muted block">Loc: {session.location_or_link}</span>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold block text-foreground">
                            {new Date(session.session_date).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                          </span>
                          <span className="text-[10px] text-text-muted">
                            {session.start_time.substring(0, 5)} - {session.end_time.substring(0, 5)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center text-text-muted bg-background border border-card-border rounded-xl">
                    <p>No schedules defined for selected course. Use form to create the first session.</p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 4. LEARNING RESOURCES PANEL */}
          {activePanel === "resources" && (
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              
              {/* Add Resource Form */}
              <div className="lg:col-span-5 bg-card border border-card-border rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-foreground">
                    Upload Learning Resource
                  </h2>
                  <p className="text-text-muted text-xs font-sans mt-0.5">
                    Upload documents, guidelines, files, or reference links for students.
                  </p>
                </div>

                <form onSubmit={handleUploadResource} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2">
                      Target Course Program
                    </label>
                    <select
                      className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2">
                      Resource Title
                    </label>
                    <input
                      type="text"
                      required
                      className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                      placeholder="e.g. Hydroponics System Setup PDF Guide"
                      value={resourceTitle}
                      onChange={(e) => setResourceTitle(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2">
                      Short Description (Optional)
                    </label>
                    <textarea
                      rows={3}
                      className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans resize-none"
                      placeholder="Brief summary of the document or details about this video lecture..."
                      value={resourceDesc}
                      onChange={(e) => setResourceDesc(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-text-muted mb-2">
                        Resource Type
                      </label>
                      <select
                        className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                        value={resourceType}
                        onChange={(e) => setResourceType(e.target.value as any)}
                      >
                        <option value="video">Video (MP4 or Lecture Link)</option>
                        <option value="pdf">Document (PDF/Presentation)</option>
                        <option value="image">Graphic/Chart (Image file)</option>
                        <option value="link">Web Link / External Resource</option>
                      </select>
                    </div>
                  </div>

                  <div className="border border-card-border rounded-xl p-4 bg-background space-y-4">
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block">
                      Choose Attachment Method
                    </span>

                    {/* File Upload */}
                    <div>
                      <label className="block text-[10px] font-medium text-text-muted mb-1.5">
                        Method 1: Upload File (Max 50MB)
                      </label>
                      <input
                        id="resource-file-input"
                        type="file"
                        accept={resourceType === "video" ? "video/*" : resourceType === "pdf" ? ".pdf" : resourceType === "image" ? "image/*" : "*"}
                        onChange={(e) => setResourceFile(e.target.files?.[0] || null)}
                        className="block w-full text-xs text-text-muted
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-full file:border-0
                          file:text-xs file:font-semibold
                          file:bg-primary file:text-foreground
                          hover:file:bg-primary-hover file:cursor-pointer"
                      />
                    </div>

                    <div className="text-center text-[10px] text-text-muted uppercase font-bold">— or —</div>

                    {/* External Link */}
                    <div>
                      <label className="block text-[10px] font-medium text-text-muted mb-1.5">
                        Method 2: Paste Video URL or Link
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                          <Link2 className="h-3.5 w-3.5" />
                        </span>
                        <input
                          type="url"
                          className="block w-full bg-background border border-card-border rounded-xl pl-9 pr-3 py-2 text-xs text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                          placeholder="e.g. https://youtube.com/watch?v=..."
                          value={resourceLink}
                          onChange={(e) => setResourceLink(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={uploadingResource}
                    className="w-full flex items-center justify-center py-3 bg-primary hover:bg-primary-hover text-foreground font-semibold rounded-xl text-xs shadow-md transition-all cursor-pointer"
                  >
                    {uploadingResource ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin mr-1.5" />
                        Uploading resource...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4.5 w-4.5 mr-1.5" />
                        Publish Resource
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* View Existing Resources */}
              <div className="lg:col-span-7 bg-card border border-card-border rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-foreground">
                    Resources Catalog
                  </h2>
                  <p className="text-text-muted text-xs font-sans mt-0.5">
                    Currently uploaded study guides and lectures. Select a course in the sidebar form to filter catalog.
                  </p>
                </div>

                {loadingResources ? (
                  <div className="py-20 text-center">
                    <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
                    <p className="text-text-muted text-xs mt-2 font-sans">Loading resources list...</p>
                  </div>
                ) : resources.length > 0 ? (
                  <div className="space-y-3">
                    {resources.map((resource) => (
                      <div key={resource.id} className="flex justify-between items-center p-4 bg-background border border-card-border rounded-xl hover:border-primary/45 transition-all">
                        <div className="space-y-1 pr-4 min-w-0 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="p-1 bg-card border border-card-border rounded text-secondary">
                              {resource.file_type === "video" ? (
                                <Video className="h-3.5 w-3.5" />
                              ) : resource.file_type === "pdf" ? (
                                <FileText className="h-3.5 w-3.5" />
                              ) : (
                                <Link2 className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <span className="text-[10px] text-text-muted uppercase font-bold tracking-wide">
                              {resource.file_type}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-foreground truncate">{resource.title}</h4>
                          {resource.description && (
                            <p className="text-[10px] text-text-muted line-clamp-1">{resource.description}</p>
                          )}
                          <a 
                            href={resource.file_path} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-[9px] text-secondary hover:underline truncate block"
                          >
                            {resource.file_path}
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteResource(resource.id, resource.file_path)}
                          className="p-2 text-clay hover:bg-clay/10 rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Delete resource"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center text-text-muted bg-background border border-card-border rounded-xl">
                    <p>No study materials uploaded for this course yet. Use the upload panel to add first guide.</p>
                  </div>
                )}
              </div>

            </div>
          )}

        </main>
      </div>
    </AuthGuard>
  );
}
