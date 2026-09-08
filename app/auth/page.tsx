"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Mode = "login" | "signup" | "new-password";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // -----------------------------------------------------
  // SAFE REDIRECT
  // -----------------------------------------------------

  function getRedirectPath() {
    if (typeof window === "undefined") {
      return "/";
    }

    const redirect = new URLSearchParams(
      window.location.search
    ).get("redirect");

    // Only allow our own internal pages
    if (redirect === "/cart") {
      return "/cart";
    }

    if (redirect === "/checkout") {
      return "/checkout";
    }

    return "/";
  }

  // -----------------------------------------------------
  // PASSWORD RECOVERY
  // -----------------------------------------------------

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("new-password");
        setMessage("");
        setPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // -----------------------------------------------------
  // LOGIN
  // -----------------------------------------------------

  async function handleLogin() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

    if (error) {
      console.error("SUPABASE LOGIN ERROR:", error);

      setMessage("Invalid email or password.");
      return;
    }

    if (!data.user) {
      setMessage(
        "Login failed. User session was not created."
      );
      return;
    }

    // ---------------------------------------------------
    // CHECK PROFILE ROLE
    // ---------------------------------------------------

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

    if (profileError) {
      console.error("PROFILE ERROR:", profileError);

      setMessage(
        "Login succeeded, but the account role could not be checked."
      );

      return;
    }

    // ---------------------------------------------------
    // ADMIN
    // ---------------------------------------------------

    if (profile?.role === "admin") {
      setMessage(
        "Admin login successful. Opening Admin Studio..."
      );

      setTimeout(() => {
        window.location.href = "/admin";
      }, 700);

      return;
    }

    // ---------------------------------------------------
    // CUSTOMER
    // ---------------------------------------------------

    const redirectPath = getRedirectPath();

    setMessage("Login successful. Continuing...");

    setTimeout(() => {
      window.location.href = redirectPath;
    }, 700);
  }

  // -----------------------------------------------------
  // SIGN UP
  // -----------------------------------------------------

  async function handleSignup() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setMessage("Please enter an email and password.");
      return;
    }

    if (password.length < 6) {
      setMessage(
        "Password must be at least 6 characters."
      );
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
    });

    if (error) {
      console.error("SIGNUP ERROR:", error);
      setMessage(error.message);
      return;
    }

    if (!data.user) {
      setMessage(
        "Account creation failed. Please try again."
      );
      return;
    }

    // ---------------------------------------------------
    // EMAIL CONFIRMATION DISABLED
    // ---------------------------------------------------

    if (data.session) {
      const redirectPath = getRedirectPath();

      setMessage("Account created successfully.");

      setTimeout(() => {
        window.location.href = redirectPath;
      }, 700);

      return;
    }

    // ---------------------------------------------------
    // EMAIL CONFIRMATION ENABLED
    // ---------------------------------------------------

    setMessage(
      "Account created. Please check your email and verify your account."
    );
  }

  // -----------------------------------------------------
  // NEW PASSWORD
  // -----------------------------------------------------

  async function handleNewPassword() {
    if (!newPassword) {
      setMessage("Please enter a new password.");
      return;
    }

    if (newPassword.length < 6) {
      setMessage(
        "Password must be at least 6 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    const { error } =
      await supabase.auth.updateUser({
        password: newPassword,
      });

    if (error) {
      console.error(
        "PASSWORD UPDATE ERROR:",
        error
      );

      setMessage(error.message);
      return;
    }

    setMessage(
      "Password updated successfully. Opening your account..."
    );

    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  }

  // -----------------------------------------------------
  // SUBMIT
  // -----------------------------------------------------

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      if (mode === "login") {
        await handleLogin();
      } else if (mode === "signup") {
        await handleSignup();
      } else if (mode === "new-password") {
        await handleNewPassword();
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

  // -----------------------------------------------------
  // UI
  // -----------------------------------------------------

  const title =
    mode === "signup"
      ? "Create Account"
      : mode === "new-password"
      ? "New Password"
      : "Welcome Back";

  const subtitle =
    mode === "signup"
      ? "Join ZACH DARKWEAR."
      : mode === "new-password"
      ? "Create a new password for your account."
      : "Sign in to continue shopping.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-white">
      <div className="w-full max-w-md">

        {/* HEADER */}

        <div className="mb-10 text-center">
          <p className="text-xs tracking-[0.4em] text-[#cdbb98]">
            ZACH DARKWEAR
          </p>

          <h1 className="mt-4 font-serif text-5xl">
            {title}
          </h1>

          <p className="mt-3 text-sm text-white/40">
            {subtitle}
          </p>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/[0.03] p-7"
        >

          {/* EMAIL */}

          {mode !== "new-password" && (
            <>
              <label className="text-sm text-white/60">
                Email
              </label>

              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="you@example.com"
                className="mt-2 mb-5 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
              />
            </>
          )}

          {/* LOGIN / SIGNUP PASSWORD */}

          {(mode === "login" ||
            mode === "signup") && (
            <>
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
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="••••••••"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
              />
            </>
          )}

          {/* NEW PASSWORD */}

          {mode === "new-password" && (
            <>
              <label className="text-sm text-white/60">
                New Password
              </label>

              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
                placeholder="••••••••"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
              />

              <label className="mt-5 block text-sm text-white/60">
                Confirm New Password
              </label>

              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                placeholder="••••••••"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
              />
            </>
          )}

          {/* SUBMIT */}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-[#e5d4b1] py-3 font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : mode === "signup"
              ? "Create Account"
              : "Update Password"}
          </button>

          {/* MESSAGE */}

          {message && (
            <p className="mt-4 text-center text-sm text-white/60">
              {message}
            </p>
          )}
        </form>

        {/* LOGIN / SIGNUP */}

        {(mode === "login" ||
          mode === "signup") && (
          <button
            type="button"
            onClick={() => {
              setMode(
                mode === "login"
                  ? "signup"
                  : "login"
              );

              setMessage("");
              setPassword("");
            }}
            className="mt-6 w-full text-center text-sm text-white/50 hover:text-white"
          >
            {mode === "login"
              ? "Don't have an account? Create one"
              : "Already have an account? Sign in"}
          </button>
        )}

        {/* BACK TO STORE */}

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