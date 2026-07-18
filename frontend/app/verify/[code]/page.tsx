import React from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Sprout, CheckCircle2, XCircle, Award, Calendar, ShieldAlert } from "lucide-react";

interface VerificationResult {
  certificate_number: string;
  full_name: string;
  title: string;
  issued_at: string;
  is_valid: boolean;
}

export const revalidate = 0; // Dynamic page, no caching

export default async function VerifyPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  let verifiedData: VerificationResult | null = null;
  let error: string | null = null;

  try {
    // Call DB RPC 'verify_certificate'
    const { data, error: dbErr } = await supabase.rpc("verify_certificate", {
      p_verification_code: code,
    });

    if (dbErr) throw dbErr;

    if (data && data.length > 0) {
      verifiedData = data[0] as VerificationResult;
    } else {
      error = "No credential matching this verification code was found.";
    }
  } catch (err: any) {
    console.error("Verification query failed:", err);
    error = "System error querying credential repository.";
  }

  return (
    <div className="flex-1 min-h-screen bg-background p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center">
      {/* Academy Brand Header */}
      <div className="flex flex-col items-center mb-8 text-center">
        <Link href="/" className="flex items-center space-x-2 mb-2 group">
          <div className="p-1.5 bg-primary rounded-lg text-foreground">
            <Sprout className="h-6 w-6 text-secondary" />
          </div>
          <span className="font-serif text-xl font-bold tracking-wide">AgriSkill Academy</span>
        </Link>
        <span className="text-[10px] uppercase font-bold text-text-muted tracking-widest font-sans">
          Public Credential Verification Registry
        </span>
      </div>

      <div className="w-full max-w-lg bg-card border border-card-border rounded-2xl shadow-xl overflow-hidden p-6 sm:p-10 text-center">
        {verifiedData && verifiedData.is_valid ? (
          <div className="space-y-6">
            <div className="inline-flex p-4 bg-primary/20 border border-primary/45 rounded-full text-secondary mx-auto">
              <CheckCircle2 className="h-16 w-16 text-secondary" />
            </div>
            
            <div className="space-y-2">
              <h1 id="verification-status" className="text-2xl font-serif font-bold text-foreground">
                Verified Credential
              </h1>
              <p className="text-xs text-secondary font-semibold font-mono tracking-wider">
                CERTIFICATE ID: {verifiedData.certificate_number}
              </p>
            </div>

            <div className="h-0.5 bg-card-border" />

            <div className="text-left space-y-4 py-2 font-sans text-sm">
              <div>
                <span className="text-xs text-text-muted block font-medium uppercase tracking-wide mb-1">
                  Recipient Name
                </span>
                <span className="font-bold text-foreground text-base">
                  {verifiedData.full_name.toUpperCase()}
                </span>
              </div>
              
              <div>
                <span className="text-xs text-text-muted block font-medium uppercase tracking-wide mb-1">
                  Course Completed
                </span>
                <span className="font-bold text-foreground">
                  {verifiedData.title}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-text-muted block font-medium uppercase tracking-wide mb-1">
                    Date of Issue
                  </span>
                  <span className="font-semibold text-foreground flex items-center space-x-1">
                    <Calendar className="h-4 w-4 text-secondary shrink-0 mr-1" />
                    <span>
                      {new Date(verifiedData.issued_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block font-medium uppercase tracking-wide mb-1">
                    Institution
                  </span>
                  <span className="font-semibold text-foreground flex items-center space-x-1">
                    <Award className="h-4 w-4 text-secondary shrink-0 mr-1" />
                    <span>AgriSkill Academy</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="h-0.5 bg-card-border" />

            <p className="text-xs text-text-muted leading-relaxed font-sans">
              This verification record confirms that the recipient named above has successfully met all academic and field requirements of the course program listed, under direct supervision of the AgriSkill Academy faculty board.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="inline-flex p-4 bg-clay/20 border border-clay/45 rounded-full text-clay mx-auto">
              <ShieldAlert className="h-16 w-16 text-clay animate-pulse" />
            </div>

            <div className="space-y-2">
              <h1 id="verification-status" className="text-2xl font-serif font-bold text-foreground">
                Verification Failed
              </h1>
              <p className="text-xs text-clay font-semibold font-mono tracking-wider">
                CODE: {code}
              </p>
            </div>

            <p className="text-sm text-text-muted max-w-sm mx-auto leading-relaxed font-sans">
              {error || "This certificate record is marked as suspended, invalid, or has been revoked."}
            </p>

            <div className="pt-4 border-t border-card-border">
              <Link
                href="/"
                className="inline-flex items-center justify-center px-6 py-2.5 bg-card hover:bg-card-border border border-card-border rounded-xl text-text-muted hover:text-foreground text-xs font-semibold transition-all"
              >
                Return to Academy Homepage
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
