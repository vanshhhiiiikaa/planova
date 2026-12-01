
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Zap, LoaderCircle } from "lucide-react";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleAuth(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });

        if (error) throw error;

        if (data.session) {
          router.replace("/");
        } else {
          setMessage(
            "Account created! Check your email to verify your account."
          );
        }

      } else {
        const { error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;

        router.replace("/");
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900 p-5">

      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-sm p-8">

        <div className="text-center mb-8">

          <div className="bg-violet-600 w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Zap className="text-white" size={28} />
          </div>

          <h1 className="text-3xl font-bold">
            Planova AI
          </h1>

          <p className="text-gray-500 mt-2">
            Your intelligent productivity companion.
          </p>

        </div>

        <h2 className="text-xl font-semibold mb-6">
          {isSignup ? "Create your account" : "Welcome back"}
        </h2>

        <form onSubmit={handleAuth} className="space-y-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              minLength={8}
              required
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-violet-500"
            />
          </div>

          {error && (
            <p role="alert" className="text-red-600 text-sm">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="text-green-600 text-sm">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading && (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            )}

            {loading
              ? "Please wait..."
              : isSignup
              ? "Create account"
              : "Sign in"}
          </button>

        </form>

        <p className="text-center text-sm text-gray-500 mt-6">

          {isSignup
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            disabled={loading}
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
              setMessage("");
            }}
            className="text-violet-600 font-medium ml-2"
          >
            {isSignup ? "Sign in" : "Sign up"}
          </button>

        </p>

      </div>
    </div>
  );
}
