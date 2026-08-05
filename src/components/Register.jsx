import React, { useState } from "react";
import { Atom, Lock, User, Mail, AlertCircle } from "lucide-react";
import Input from "./ui/Input.jsx";
import Button from "./ui/Button.jsx";
import {
  authApi,
  setAuthCredentials,
  verifyCredentials,
  getErrorMessage,
} from "../lib/api.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register({ onRegistered, onNavigateToLogin }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!username.trim()) e.username = "Username is required.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address.";
    if (!password) e.password = "Password is required.";
    else if (password.length < 6) e.password = "Password must be at least 6 characters.";
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await authApi.registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
      });

      // Registration succeeded — sign the new user straight in rather than
      // making them re-enter their credentials on a separate login screen.
      setAuthCredentials(username.trim(), password);
      try {
        await verifyCredentials();
        onRegistered(username.trim());
      } catch {
        // Account was created but Basic Auth verification didn't go through
        // (e.g. eventual consistency on the backend). Send them to Login
        // with their username ready to go instead of leaving them stuck.
        setAuthCredentials(null, null);
        onNavigateToLogin(username.trim());
      }
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-ink-950">
            <Atom className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-ink-900">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Join the Krypto operations console</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
        >
          <Input
            label="Username"
            name="username"
            icon={User}
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={fieldErrors.username}
            placeholder="jane_doe"
          />
          <Input
            label="Email"
            name="email"
            type="email"
            icon={Mail}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            placeholder="jane@company.com"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            placeholder="At least 6 characters"
          />

          {formError && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <Button type="submit" loading={loading} className="mt-1 w-full">
            Create account
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => onNavigateToLogin()}
            className="font-medium text-brand-600 hover:text-brand-700 hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
