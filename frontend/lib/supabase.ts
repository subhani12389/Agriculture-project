import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jcyvbitvbslahkmtnkll.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjeXZiaXR2YnNsYWhrbXRua2xsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyMTkwMjQsImV4cCI6MjA5OTc5NTAyNH0.cYKkssPTcp56aTSwxJsFt048DKNCIvMuIy_XtCyBWn0";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
