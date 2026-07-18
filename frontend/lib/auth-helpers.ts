import { supabase } from "./supabase";

export interface UserProfile {
  id: string;
  role: "student" | "admin" | "faculty";
  full_name: string;
  email: string;
  phone?: string;
  student_code?: string;
  avatar_url?: string;
}

export async function signInWithCodeOrEmail(identifier: string, password: string) {
  let email = identifier.trim();

  // If it's a student code format, query the profile to resolve the email
  if (identifier.toUpperCase().startsWith("AGRI-")) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("email")
      .eq("student_code", identifier.trim())
      .single();

    if (error || !profile) {
      return { data: null, error: new Error("Invalid Student Code.") };
    }
    email = profile.email;
  }

  // Attempt login using resolved email
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { data, error };
}

export async function getCurrentProfile(): Promise<UserProfile | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile as UserProfile | null;
}

export async function signOut() {
  await supabase.auth.signOut();
}
