"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaEnvelope, FaLock, FaFilm, FaBookmark, FaStar } from "react-icons/fa";
import { supabase } from "@/lib/supabaseClient";

export default function AccountPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchTab = (tab: "login" | "register") => {
    setActiveTab(tab);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      if (activeTab === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setError(
            error.message === "Invalid login credentials"
              ? "Invalid email or password."
              : error.message,
          );
          return;
        }
        router.push("/Account/dashboard");
      } else {
        if (password !== confirmPassword) {
          setError("Passwords do not match!");
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          return;
        }
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          setError(
            error.message.includes("User already registered")
              ? "This email is already registered."
              : error.message,
          );
          return;
        }
        setSuccess("Check your email for confirmation!");
        setActiveTab("login");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const input =
    "w-full rounded-xl border border-white/10 bg-neutral-950 py-3 pl-11 pr-4 text-white placeholder:text-neutral-600 transition focus:border-yellow-400/60 focus:outline-none focus:ring-2 focus:ring-yellow-400/30";

  return (
    <div className="relative isolate overflow-hidden">
      <div className="absolute left-1/2 top-0 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-yellow-400/10 blur-3xl" />

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-12 px-4 pb-16 pt-28 md:px-8 lg:grid-cols-2">
        {/* Lijeva strana: zasto se prijaviti */}
        <div className="hidden animate-fade-up lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-yellow-400">
            Your account
          </p>
          <h1 className="mt-3 text-5xl font-extrabold leading-tight tracking-tight text-white">
            Everything you watch,
            <br />
            <span className="text-yellow-400">in one place.</span>
          </h1>
          <ul className="mt-10 space-y-5">
            {[
              { icon: <FaBookmark />, title: "Build a watchlist", text: "Save movies and shows to watch later." },
              { icon: <FaStar />, title: "Rate and review", text: "Share what you think with other viewers." },
              { icon: <FaFilm />, title: "Discover more", text: "Filter by genre, year and rating." },
            ].map((f) => (
              <li key={f.title} className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-yellow-400/10 text-yellow-400 ring-1 ring-yellow-400/20">
                  {f.icon}
                </span>
                <div>
                  <p className="font-semibold text-white">{f.title}</p>
                  <p className="text-neutral-400">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Obrazac */}
        <div className="mx-auto w-full max-w-md animate-fade-up rounded-3xl border border-white/10 bg-neutral-900/70 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <h2 className="text-2xl font-bold text-white">
            {activeTab === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            {activeTab === "login"
              ? "Log in to see your watchlist and reviews."
              : "It only takes a minute."}
          </p>

          {/* Kartice */}
          <div className="mt-6 grid grid-cols-2 rounded-xl border border-white/10 bg-neutral-950 p-1">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => switchTab(tab)}
                className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                  activeTab === tab
                    ? "bg-yellow-400 text-neutral-950 shadow"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {tab === "login" ? "Log in" : "Register"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-sm font-medium text-red-300 animate-fade-in">
                {error}
              </p>
            )}
            {success && (
              <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center text-sm font-medium text-emerald-300 animate-fade-in">
                {success}
              </p>
            )}

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-neutral-300">
                Email
              </label>
              <div className="relative">
                <FaEnvelope className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={input}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-neutral-300">
                Password
              </label>
              <div className="relative">
                <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  id="password"
                  type="password"
                  autoComplete={activeTab === "login" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                  className={input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {activeTab === "register" && (
              <div className="animate-fade-in">
                <label htmlFor="confirm" className="mb-2 block text-sm font-medium text-neutral-300">
                  Confirm password
                </label>
                <div className="relative">
                  <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    id="confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className={input}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-yellow-400 py-3 font-semibold text-neutral-950 shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : activeTab === "login"
                  ? "Log in"
                  : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
