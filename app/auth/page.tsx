"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      // =========================
      // LOGIN
      // =========================
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setMessage(error.message);
          return;
        }

        // Get logged-in user
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setMessage("Login successful, but user session was not found.");
          return;
        }

        // Check user's role
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (profileError) {
          setMessage("Could not check account role: " + profileError.message);
          return;
        }

        // ADMIN
        if (profile?.role === "admin") {
          setMessage("Admin login successful. Opening Admin Studio...");

          setTimeout(() => {
            window.location.assign("/admin");
          }, 500);

          return;
        }

        // CUSTOMER
        setMessage("Login successful. Opening store...");

        setTimeout(() => {
          window.location.assign("/");
        }, 500);

        return;
      }

      // =========================
      // SIGN UP
      // =========================
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      if (data.user) {
        setMessage(
          "Account created. Please check your email and verify your account."
        );
      }
    } catch (error) {
      console.error("AUTH ERROR:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-white">
      <div className="w-full max-w-md">

        {/* HEADER */}

        <div className="mb-10 text-center">

          <p className="text-xs tracking-[0.4em] text-[#cdbb98]">
            SAMEER COLLECTION
          </p>

          <h1 className="mt-4 font-serif text-5xl">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>

          <p className="mt-3 text-sm text-white/40">
            {mode === "login"
              ? "Sign in to continue shopping."
              : "Join Sameer Collection."}
          </p>

        </div>


        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/[0.03] p-7"
        >

          {/* EMAIL */}

          <label className="text-sm text-white/60">
            Email
          </label>

          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-2 mb-5 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
          />


          {/* PASSWORD */}

          <label className="text-sm text-white/60">
            Password
          </label>

          <input
            type="password"
            required
            minLength={6}
            autoComplete={
              mode === "login"
                ? "current-password"
                : "new-password"
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
          />


          {/* BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-[#e5d4b1] py-3 font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>


          {/* MESSAGE */}

          {message && (
            <p className="mt-4 text-center text-sm text-white/60">
              {message}
            </p>
          )}

        </form>


        {/* SWITCH LOGIN / SIGNUP */}

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setMessage("");
          }}
          className="mt-6 w-full text-center text-sm text-white/50 hover:text-white"
        >
          {mode === "login"
            ? "Don't have an account? Create one"
            : "Already have an account? Sign in"}
        </button>


        {/* BACK */}

        <a
          href="/"
          className="mt-8 block text-center text-xs tracking-widest text-white/30"
        >
          ← BACK TO STORE
        </a>

      </div>
    </main>
  );
}