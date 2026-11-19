import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { parseError } from "../api.js";
import FormField from "./FormField.jsx";

/** Shared sign-in form shown in the navbar dialog. */
export default function LoginForm({ onSuccess, onLink }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await login(form.username.trim(), form.password);
      onSuccess?.(user);
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "That email, phone or password is not right."
          : parseError(err).general
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {error && <div className="flash" role="alert">{error}</div>}
      <FormField label="Email or phone" name="username" value={form.username} onChange={change}
                 autoComplete="username" required />
      <FormField label="Password" name="password" type="password" value={form.password} onChange={change}
                 autoComplete="current-password" required />
      <button className="btn btn-solid login-submit-button" type="submit" disabled={busy}>{busy ? "Signing in…" : "Log in"}</button>
      <p className="auth-links">
        <Link to="/register" onClick={onLink}>Create an account</Link>
        <Link to="/forgot-password" onClick={onLink}>Forgot your password?</Link>
      </p>
    </form>
  );
}
