import React from "react";
import Link from "next/link";
import { Sprout, BookOpen, Clock, Calendar, ArrowRight, CheckCircle2, ShieldCheck, Award } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ThemeToggle from "@/components/ThemeToggle";

export const revalidate = 3600; // Revalidate page every hour

interface Course {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  duration_weeks: number;
  fee_amount: number;
  fee_currency: string;
}

export default async function LandingPage() {
  // Fetch courses from Supabase
  const { data: courses, error } = await supabase
    .from("courses")
    .select("id, title, slug, short_description, duration_weeks, fee_amount, fee_currency")
    .eq("is_active", true)
    .order("title", { ascending: true });

  if (error) {
    console.error("Error loading courses:", error);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Navbar */}
      <header className="border-b border-card-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="p-1.5 bg-primary rounded-lg text-foreground group-hover:scale-105 transition-transform duration-300">
              <Sprout className="h-6 w-6 text-secondary" />
            </div>
            <span className="font-serif text-xl font-bold tracking-wide">AgriSkill Academy</span>
          </Link>
          <nav className="flex items-center space-x-6">
            <Link href="#courses" className="text-text-muted hover:text-foreground text-sm font-medium transition-colors font-sans">
              Courses
            </Link>
            <Link href="#about" className="text-text-muted hover:text-foreground text-sm font-medium transition-colors font-sans">
              About
            </Link>
            <Link href="/login" className="text-text-muted hover:text-foreground text-sm font-medium transition-colors font-sans">
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-4 py-2 bg-primary hover:bg-primary-hover text-foreground text-sm font-medium rounded-lg shadow transition-all cursor-pointer font-sans"
            >
              Enroll Now
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-28 border-b border-card-border bg-radial-[at_top_right] from-primary/10 via-background to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Info Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <span className="inline-flex items-center space-x-1 px-3 py-1.5 bg-primary/20 border border-primary/45 rounded-full text-secondary text-xs font-semibold uppercase tracking-wider mb-6 w-fit">
                <Award className="h-4.5 w-4.5" />
                <span>Government-Verifiable Certifications</span>
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-foreground leading-[1.1] mb-6">
                Cultivate Skills.<br />
                Harvest <span className="text-secondary font-serif">Enterprise.</span>
              </h1>
              <p className="text-text-muted text-base sm:text-lg max-w-xl mb-8 leading-relaxed font-sans">
                AgriSkill Academy provides practical, expert-led training in high-value, sustainable agricultural techniques. Acquire certified skills to grow your home production or build a profitable agrarian startup.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="#courses"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-primary hover:bg-primary-hover text-foreground font-medium rounded-xl shadow-lg transition-all group cursor-pointer"
                >
                  Explore Certificate Programs
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-6 py-3.5 border border-card-border hover:bg-card text-text-muted hover:text-foreground font-medium rounded-xl transition-all cursor-pointer"
                >
                  Student Dashboard
                </Link>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="w-full aspect-[4/3] rounded-2xl bg-card border border-card-border p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden backdrop-blur-lg">
                {/* Decorative grain ring graphic */}
                <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full border border-primary/20 animate-[spin_60s_linear_infinite]" />
                <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full border border-secondary/15 animate-[spin_90s_linear_infinite]" />

                <div className="relative z-10 flex justify-between items-start">
                  <div className="p-3 bg-primary/20 rounded-xl">
                    <Sprout className="h-8 w-8 text-secondary" />
                  </div>
                  <span className="text-xs bg-clay/20 border border-clay/50 text-wheat px-3 py-1 rounded-full font-semibold">
                    Admissions Open
                  </span>
                </div>

                <div className="relative z-10 space-y-4">
                  <h3 className="text-xl font-serif font-bold text-foreground">Why Study with Us?</h3>
                  <ul className="space-y-3">
                    <li className="flex items-center space-x-2 text-sm text-text-muted">
                      <CheckCircle2 className="h-4.5 w-4.5 text-secondary shrink-0" />
                      <span>100% Practical Field & Classroom Training</span>
                    </li>
                    <li className="flex items-center space-x-2 text-sm text-text-muted">
                      <CheckCircle2 className="h-4.5 w-4.5 text-secondary shrink-0" />
                      <span>Verifiable Digital QR Certificates</span>
                    </li>
                    <li className="flex items-center space-x-2 text-sm text-text-muted">
                      <CheckCircle2 className="h-4.5 w-4.5 text-secondary shrink-0" />
                      <span>Entrepreneurship & Bank Linkage Guidance</span>
                    </li>
                  </ul>
                </div>

                <div className="relative z-10 pt-4 border-t border-card-border flex justify-between items-center text-xs text-text-muted">
                  <span>8 Specialized Tracks</span>
                  <span>Classes Begin Weekly</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Catalog Section */}
      <section id="courses" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-secondary text-sm font-semibold uppercase tracking-wider">Curriculum Catalog</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-foreground mt-2 mb-4">
            Certificate Courses We Offer
          </h2>
          <div className="h-0.5 w-20 bg-clay mx-auto mb-6" />
          <p className="text-text-muted text-base">
            AgriSkill Academy offers short-term skill programs designed to build immediate vocational capability in agricultural techniques and micro-enterprise operations.
          </p>
        </div>

        {courses && courses.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course: Course, index: number) => {
              const displayNum = String(index + 1).padStart(2, "0");
              return (
                <div
                  key={course.id}
                  className="bg-card border border-card-border hover:border-primary/50 rounded-2xl p-6 flex flex-col justify-between shadow-md hover:shadow-xl transition-all duration-300 group"
                >
                  <div>
                    {/* Index header */}
                    <div className="flex justify-between items-start mb-6">
                      <span className="font-serif text-3xl font-bold text-primary/40 group-hover:text-secondary/60 transition-colors">
                        {displayNum}
                      </span>
                      <span className="text-xs bg-background border border-card-border text-text-muted px-2.5 py-1 rounded-md font-medium flex items-center">
                        <Clock className="h-3.5 w-3.5 mr-1 text-secondary" />
                        {course.duration_weeks} Weeks
                      </span>
                    </div>

                    <h3 className="text-lg font-serif font-bold text-foreground group-hover:text-secondary transition-colors line-clamp-2 min-h-[3.5rem] mb-3 leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-text-muted text-sm font-sans line-clamp-3 mb-6 leading-relaxed">
                      {course.short_description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-card-border flex items-center justify-between mt-auto">
                    <div>
                      <span className="text-xs text-text-muted block uppercase tracking-wide">Tuition Fee</span>
                      <span className="font-serif text-base font-bold text-wheat">
                        ₹{course.fee_amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <Link
                      href={`/register?course=${course.slug}`}
                      className="inline-flex items-center space-x-1.5 text-sm font-semibold text-secondary hover:text-foreground transition-colors group/link cursor-pointer"
                    >
                      <span>Enroll</span>
                      <ArrowRight className="h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-card border border-card-border rounded-2xl">
            <BookOpen className="h-12 w-12 text-clay mx-auto mb-4" />
            <h3 className="text-lg font-serif font-semibold text-foreground mb-2">No active courses found</h3>
            <p className="text-text-muted text-sm max-w-md mx-auto">
              We are currently setting up the course directory. Please check back shortly or contact the academy administrator.
            </p>
          </div>
        )}
      </section>

      {/* Key Institutional Features */}
      <section id="about" className="py-20 border-t border-card-border bg-card/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-card border border-card-border rounded-2xl">
              <ShieldCheck className="h-10 w-10 text-secondary mb-4" />
              <h3 className="text-lg font-serif font-bold text-foreground mb-2">Verifiable Credentialing</h3>
              <p className="text-text-muted text-sm leading-relaxed">
                Every certificate issued includes a tamper-proof QR code linking to our public validation system, allowing employers or financial institutions to verify completion instantly.
              </p>
            </div>
            <div className="p-6 bg-card border border-card-border rounded-2xl">
              <Sprout className="h-10 w-10 text-secondary mb-4" />
              <h3 className="text-lg font-serif font-bold text-foreground mb-2">Expert Seed Instruction</h3>
              <p className="text-text-muted text-sm leading-relaxed">
                Courses are curated and delivered by leading agricultural research scholars, experienced beekeepers, organic entrepreneurs, and drone engineers.
              </p>
            </div>
            <div className="p-6 bg-card border border-card-border rounded-2xl">
              <Award className="h-10 w-10 text-secondary mb-4" />
              <h3 className="text-lg font-serif font-bold text-foreground mb-2">Enterprise Incubation</h3>
              <p className="text-text-muted text-sm leading-relaxed">
                We go beyond training. Our faculty offers guidance on project reporting, government subsidies, organic certifications, and micro-loan approvals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-card-border bg-card py-12 mt-auto text-sm text-text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <div className="p-1 bg-primary/25 rounded text-foreground">
              <Sprout className="h-5 w-5 text-secondary" />
            </div>
            <span className="font-serif font-semibold text-foreground">AgriSkill Academy</span>
          </div>
          <p>© {new Date().getFullYear()} AgriSkill Academy. All rights reserved.</p>
          <div className="flex items-center space-x-4">
            <Link href="/login" className="hover:text-foreground transition-colors">Admin Console</Link>
            <span className="text-card-border">|</span>
            <Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
