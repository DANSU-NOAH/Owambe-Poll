"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string };

/**
 * One action for both tabs. The hidden "intent" field says which one to run,
 * so the tab you see can never run the wrong action.
 */
export async function authenticate(_: AuthState, formData: FormData): Promise<AuthState> {
  const intent = String(formData.get("intent") ?? "login");
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email) return { error: "Enter your email." };
  if (!password) return { error: "Enter your password." };

  const supabase = await createClient();

  if (intent === "signup") {
    if (password.length < 6) return { error: "Password must be at least 6 characters." };
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    // Supabase hides existing accounts: a repeat sign-up returns a user with no identities.
    if (data.user && data.user.identities?.length === 0) {
      return { error: "An account with this email already exists. Use the Log in tab instead." };
    }
    if (!data.session) {
      return { message: "Account created. Check your email to confirm it, then log in." };
    }
    redirect("/dashboard");
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (/not confirmed/i.test(error.message)) {
      return { error: "Your email is not confirmed yet. Check your inbox, or ask the admin to turn off email confirmation." };
    }
    return { error: error.message };
  }
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
