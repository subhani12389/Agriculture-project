"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Sprout, Loader2, AlertCircle, CheckCircle, Paintbrush, Keyboard } from "lucide-react";
import Link from "next/link";

interface Course {
  id: string;
  title: string;
  slug: string;
  fee_amount: number;
  fee_currency: string;
}

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseSlugParam = searchParams.get("course");

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [sigMode, setSigMode] = useState<"draw" | "type">("draw");
  const [typedSignature, setTypedSignature] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Load courses on mount
  useEffect(() => {
    async function loadCourses() {
      try {
        const { data, error: err } = await supabase
          .from("courses")
          .select("id, title, slug, fee_amount, fee_currency")
          .eq("is_active", true);

        if (err) throw err;
        setCourses(data || []);

        // Pre-select course from URL query parameter
        if (courseSlugParam && data) {
          const matched = data.find((c) => c.slug === courseSlugParam);
          if (matched) {
            setSelectedCourseId(matched.id);
          }
        } else if (data && data.length > 0) {
          setSelectedCourseId(data[0].id);
        }
      } catch (err: any) {
        console.error("Failed to load courses", err);
        setError("Could not load the course catalog. Please refresh.");
      } finally {
        setLoadingCourses(false);
      }
    }
    loadCourses();
  }, [courseSlugParam]);

  // Canvas drawing events
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#84a98c"; // secondary sage green color
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getSignatureData = () => {
    if (sigMode === "type") {
      return typedSignature ? `typed:${typedSignature}` : "";
    }
    const canvas = canvasRef.current;
    if (!canvas) return "";
    
    // Check if canvas is blank
    const blank = document.createElement("canvas");
    blank.width = canvas.width;
    blank.height = canvas.height;
    if (canvas.toDataURL() === blank.toDataURL()) {
      return ""; // empty canvas
    }
    return canvas.toDataURL();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const activeCourse = courses.find((c) => c.id === selectedCourseId);
    if (!activeCourse) {
      setError("Please select a valid course.");
      return;
    }

    const signature = getSignatureData();
    if (!signature) {
      setError("Digital signature is required to accept the Terms & Conditions.");
      return;
    }

    if (!termsAccepted) {
      setError("You must accept the Terms & Conditions.");
      return;
    }

    setLoading(true);

    try {
      // 1. Sign up the user in Supabase Auth
      // The trigger on_auth_user_created will automatically create the public.profiles record
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone,
            role: "student",
          },
        },
      });
      let activeUser = authData?.user;
      let activeSession = authData?.session;

      if (authError || !activeUser) {
        // If email already exists, try direct sign-in as a fallback
        if (authError?.message?.toLowerCase().includes("already") || authError?.message?.toLowerCase().includes("exists")) {
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (signInError) {
            throw new Error(`Email already registered. Direct sign-in failed: ${signInError.message}`);
          }
          activeUser = signInData.user;
          activeSession = signInData.session;
        } else {
          throw new Error(authError?.message || "Failed to create user account.");
        }
      }

      // Automatically sign in the user if not logged in (skip if session is already provided by signUp)
      if (!activeSession) {
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          throw new Error(`Account created, but automatic sign-in failed: ${signInError.message}`);
        }
        activeUser = signInData.user;
        activeSession = signInData.session;
      }

      if (!activeUser) {
        throw new Error("Unable to resolve user account.");
      }

      // 2. Insert the Enrollment in the DB with 'pending_payment'
      const { data: enrollment, error: enrollmentError } = await supabase
        .from("enrollments")
        .insert({
          student_id: activeUser.id,
          course_id: activeCourse.id,
          status: "pending_payment",
          terms_accepted: true,
          terms_accepted_at: new Date().toISOString(),
          signature_data: signature,
        })
        .select("id")
        .single();

      if (enrollmentError || !enrollment) {
        throw new Error(enrollmentError?.message || "Failed to generate course enrollment.");
      }

      // 3. Initiate Razorpay Order creation via Express API
      const orderResponse = await fetch(`${backendUrl}/api/payment/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId: enrollment.id,
          amount: activeCourse.fee_amount,
        }),
      });

      const orderData = await orderResponse.json();
      if (orderData.error) {
        throw new Error(orderData.error);
      }

      // 4. Trigger Razorpay Checkout
      // Load Razorpay script dynamically
      const loadScript = (src: string) => {
        return new Promise((resolve) => {
          const script = document.createElement("script");
          script.src = src;
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });
      };

      const resScript = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      
      if (orderData.mock || !resScript) {
        // Fallback for offline/test simulation in local environments
        console.warn("Razorpay SDK failed to load or mock order returned. Initiating simulation option.");
        triggerSimulation(enrollment.id, orderData.id, activeCourse.fee_amount);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_AgriSkillId2026",
        amount: orderData.amount,
        currency: orderData.currency,
        name: "AgriSkill Academy",
        description: `Enrollment: ${activeCourse.title}`,
        order_id: orderData.id,
        handler: async function (response: any) {
          // Send verification signature to backend API
          setLoading(true);
          const verifyRes = await fetch(`${backendUrl}/api/payment/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              enrollment_id: enrollment.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: activeCourse.fee_amount,
            }),
          });

          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            setSuccess(true);
            setTimeout(() => {
              router.push("/dashboard");
            }, 3000);
          } else {
            setError(verifyData.error || "Payment verification failed. Contact support.");
            setLoading(false);
          }
        },
        prefill: {
          name: fullName,
          email: email,
          contact: phone,
        },
        theme: {
          color: "#2e5a44", // Forest Moss Green theme accent
        },
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
      setLoading(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during checkout.");
      setLoading(false);
    }
  };

  // Simulation fallback trigger for dev environment testing without script access
  const triggerSimulation = async (enrollmentId: string, orderId: string, feeAmount: number) => {
    setError("Razorpay SDK could not load. You can simulate a successful test checkout below to test the onboarding experience.");
    setLoading(false);
  };

  const executeDemoSimulation = async () => {
    // Look up the last pending enrollment for this email
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No signed-in user found to simulate.");

      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("id, course_id")
        .eq("student_id", user.id)
        .eq("status", "pending_payment")
        .single();

      if (!enrollment) throw new Error("No pending enrollment found for simulation.");

      const activeCourse = courses.find((c) => c.id === enrollment.course_id);
      const amount = activeCourse ? activeCourse.fee_amount : 2999;

      const mockPaymentId = `pay_mock_${Math.random().toString(36).substring(2, 11)}`;
      const mockOrderId = `order_mock_${Math.random().toString(36).substring(2, 11)}`;
      const mockSignature = `sig_mock_${Math.random().toString(36).substring(2, 11)}`;

      const verifyRes = await fetch(`${backendUrl}/api/payment/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollment_id: enrollment.id,
          razorpay_order_id: mockOrderId,
          razorpay_payment_id: mockPaymentId,
          razorpay_signature: mockSignature,
          amount: amount,
        }),
      });

      const verifyData = await verifyRes.json();
      if (verifyData.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 2000);
      } else {
        setError(verifyData.error || "Simulation failed.");
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || "Simulation failed.");
      setLoading(false);
    }
  };

  if (loadingCourses) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background min-h-screen">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-text-muted">Loading registration panel...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-background min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-card border border-card-border rounded-2xl shadow-xl overflow-hidden p-6 sm:p-10">
        
        {success ? (
          <div className="text-center py-12 space-y-6">
            <div className="inline-flex p-4 bg-primary/20 border border-primary/45 rounded-full text-secondary mx-auto">
              <CheckCircle className="h-16 w-16 text-secondary animate-bounce" />
            </div>
            <h2 className="text-3xl font-serif font-bold text-foreground">Welcome to the Academy!</h2>
            <p className="text-text-muted text-base max-w-md mx-auto leading-relaxed">
              Your payment has been successfully verified. An onboarding welcome email with your **Student ID** and login credentials has been sent to you.
            </p>
            <p className="text-secondary font-medium animate-pulse text-sm">
              Redirecting you to your Student Dashboard...
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center space-x-3 mb-8">
              <Sprout className="h-8 w-8 text-secondary shrink-0" />
              <div>
                <h1 id="register-title" className="text-2xl sm:text-3xl font-serif font-bold text-foreground">
                  Academy Enrollment
                </h1>
                <p className="text-text-muted text-sm font-sans mt-1">
                  Fill in your details below to enroll and create your student portal.
                </p>
              </div>
            </div>

            {error && (
              <div className="flex items-center space-x-2 bg-clay/20 border border-clay/50 rounded-lg p-4 text-clay text-sm mb-8">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <div className="flex-1">
                  <p>{error}</p>
                  {error.includes("Razorpay SDK could not load") && (
                    <button
                      type="button"
                      onClick={executeDemoSimulation}
                      className="mt-2 inline-flex items-center px-3 py-1.5 bg-clay text-foreground hover:bg-clay/80 rounded-md text-xs font-semibold shadow cursor-pointer"
                    >
                      Bypass & Run Demo Simulation
                    </button>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Course Selection */}
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">
                  Select Certificate Program
                </label>
                <select
                  id="select-course"
                  className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all font-sans"
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title} (₹{course.fee_amount.toLocaleString("en-IN")})
                    </option>
                  ))}
                </select>
              </div>

              {/* Personal Details */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">
                    Full Name (As printed on Certificate)
                  </label>
                  <input
                    id="input-name"
                    type="text"
                    required
                    className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">
                    Contact Phone Number
                  </label>
                  <input
                    id="input-phone"
                    type="tel"
                    required
                    className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">
                    Email Address
                  </label>
                  <input
                    id="input-email"
                    type="email"
                    required
                    className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    placeholder="johndoe@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">
                    Create Password (For student dashboard)
                  </label>
                  <input
                    id="input-password"
                    type="password"
                    required
                    minLength={6}
                    className="block w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary font-sans"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {/* Terms and Conditions Signature Box */}
              <div className="border border-card-border rounded-xl p-4 bg-background">
                <h3 className="text-sm font-semibold text-foreground mb-2">Terms and Conditions of Enrollment</h3>
                <div className="h-28 overflow-y-auto border border-card-border p-3 rounded-lg text-xs text-text-muted space-y-2 mb-4 bg-card/25 scrollbar-thin">
                  <p>1. Attendance Policy: Students must maintain a minimum of 75% attendance across all live sessions and modules to qualify for graduation.</p>
                  <p>2. Performance Policy: Passing the final exam with at least 40% marks is required to generate the verifiable digital certificate.</p>
                  <p>3. Fee Policy: Course fee is final and non-refundable upon access to digital assets and study resources.</p>
                  <p>4. I certify that all details submitted are accurate and I agree to enroll in the selected agricultural training program.</p>
                </div>

                {/* Digital Signature Selection Tab */}
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-medium text-text-muted">Digital Signature</span>
                  <div className="flex space-x-1 p-0.5 bg-card border border-card-border rounded-md">
                    <button
                      type="button"
                      className={`px-2 py-1 text-xs rounded transition-all flex items-center space-x-1 ${
                        sigMode === "draw"
                          ? "bg-primary text-foreground"
                          : "text-text-muted hover:text-foreground"
                      }`}
                      onClick={() => setSigMode("draw")}
                    >
                      <Paintbrush className="h-3 w-3" />
                      <span>Draw Canvas</span>
                    </button>
                    <button
                      type="button"
                      className={`px-2 py-1 text-xs rounded transition-all flex items-center space-x-1 ${
                        sigMode === "type"
                          ? "bg-primary text-foreground"
                          : "text-text-muted hover:text-foreground"
                      }`}
                      onClick={() => setSigMode("type")}
                    >
                      <Keyboard className="h-3 w-3" />
                      <span>Type Name</span>
                    </button>
                  </div>
                </div>

                {/* Signature Inputs */}
                {sigMode === "draw" ? (
                  <div className="relative">
                    <canvas
                      id="signature-canvas"
                      ref={canvasRef}
                      width={500}
                      height={150}
                      className="w-full h-36 bg-card border border-dashed border-card-border rounded-lg cursor-crosshair touch-none"
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                    />
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="absolute bottom-2 right-2 text-xs bg-card hover:bg-card-border border border-card-border text-text-muted hover:text-foreground px-2 py-1 rounded cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                ) : (
                  <input
                    id="input-typed-signature"
                    type="text"
                    className="block w-full bg-card border border-dashed border-card-border rounded-lg px-4 py-6 text-center text-2xl font-serif italic text-secondary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary tracking-widest"
                    placeholder="Type Your Full Name"
                    value={typedSignature}
                    onChange={(e) => setTypedSignature(e.target.value)}
                  />
                )}
              </div>

              {/* T&C checkbox */}
              <div className="flex items-start">
                <input
                  id="chk-terms"
                  type="checkbox"
                  required
                  className="mt-1 h-4.5 w-4.5 text-primary bg-background border-card-border rounded focus:ring-primary cursor-pointer"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <label htmlFor="chk-terms" className="ml-3 text-sm text-text-muted cursor-pointer">
                  I agree to the terms listed above, and declare that the digital signature drawn or typed above represents my formal authorization of this enrollment agreement.
                </label>
              </div>

              <button
                id="btn-register-submit"
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center py-4 px-6 rounded-xl text-base font-semibold text-foreground bg-primary hover:bg-primary-hover shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer font-sans"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Processing Checkout...
                  </>
                ) : (
                  "Proceed to Pay & Enroll"
                )}
              </button>

              <div className="text-center pt-2">
                <p className="text-sm text-text-muted">
                  Already have a student account?{" "}
                  <Link
                    href="/login"
                    className="text-secondary hover:text-foreground font-medium transition-colors"
                  >
                    Log In Here
                  </Link>
                </p>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex flex-col items-center justify-center bg-background min-h-screen">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-text-muted">Loading registration panel...</p>
      </div>
    }>
      <RegisterForm />
    </Suspense>
  );
}
