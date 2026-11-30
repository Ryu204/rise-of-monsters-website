// src/scenes/LoginScreen.tsx
import {
  useState,
  type SubmitEvent,
  type HTMLInputAutoCompleteAttribute,
} from "react";
import { describeError, type UiError } from "@/api/errors";
import { validateSignup } from "@/api/validation";
import type { ResponsedUser } from "@/api/endpoints";
import { session } from "@/api/auth";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  invalid: boolean;
  autoComplete?: HTMLInputAutoCompleteAttribute;
};

function Field({
  label,
  value,
  onChange,
  type = "text",
  invalid,
  autoComplete,
}: FieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm text-slate-300">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`rounded border-2 bg-slate-700 px-3 py-2 text-white focus:outline-hidden focus:border-sky-400 ${
          invalid ? "border-red-500" : "border-transparent"
        }`}
        autoComplete={autoComplete}
      />
    </label>
  );
}

type Props = { onLoggedIn: (user: ResponsedUser) => void };

export default function LoginScreen({ onLoggedIn }: Props) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [form, setForm] = useState({ name: "", username: "", password: "" });
  const [error, setError] = useState<UiError | null>(null);
  const [busy, setBusy] = useState(false);

  function setField(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function switchMode() {
    setMode(mode === "login" ? "signup" : "login");
    setError(null);
  }

  async function submit(e: SubmitEvent) {
    e.preventDefault();

    const invalid = mode === "signup" ? validateSignup(form) : null;
    if (invalid) return setError(invalid);

    setBusy(true);
    setError(null);

    const { name, username, password } = form;
    const result =
      mode === "signup"
        ? await session.signup({ name, username, password })
        : await session.login({ username, password });
    setBusy(false);

    if (!result.ok) return setError(describeError(result.status, result.body));
    onLoggedIn(result.data);
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-900">
      <form
        onSubmit={submit}
        className="flex w-80 flex-col gap-3 rounded-xl bg-slate-800 p-6"
      >
        <h1 className="text-center text-2xl font-bold text-white">
          {mode === "login" ? "Login" : "Sign up"}
        </h1>

        {mode === "signup" && (
          <Field
            label="Name"
            value={form.name}
            onChange={(v) => setField("name", v)}
            invalid={error?.field === "name"}
            autoComplete="name"
          />
        )}
        <Field
          label="Username"
          value={form.username}
          onChange={(v) => setField("username", v)}
          invalid={error?.field === "username"}
          autoComplete="username"
        />
        <Field
          label="Password"
          type="password"
          value={form.password}
          onChange={(v) => setField("password", v)}
          invalid={error?.field === "password"}
          autoComplete="current-password"
        />

        {error && <p className="text-sm text-red-400">{error.text}</p>}

        <button
          disabled={busy}
          className="rounded bg-sky-500 py-2 font-semibold text-white hover:bg-sky-400 disabled:opacity-50"
        >
          {busy ? "..." : mode === "login" ? "Login" : "Create account"}
        </button>
        <button
          type="button"
          onClick={switchMode}
          className="text-sm text-slate-400 hover:text-white"
        >
          {mode === "login" ? "No account? Sign up" : "Have an account? Login"}
        </button>
      </form>
    </div>
  );
}
