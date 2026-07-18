"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentProfile, UserProfile } from "@/lib/auth-helpers";
import { Loader2 } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles: Array<"student" | "admin" | "faculty">;
}

export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const currentProfile = await getCurrentProfile();
        if (!currentProfile) {
          router.push("/login");
          return;
        }
        if (!allowedRoles.includes(currentProfile.role)) {
          // If unauthorized, redirect to their corresponding dashboard
          router.push(currentProfile.role === "student" ? "/dashboard" : "/admin");
          return;
        }
        setLoading(false);
      } catch (err) {
        console.error("Auth guard error:", err);
        router.push("/login");
      }
    }
    checkAuth();
  }, [router, allowedRoles]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-text-muted text-sm font-sans">Checking authorization...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
