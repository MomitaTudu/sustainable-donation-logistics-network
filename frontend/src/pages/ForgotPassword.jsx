import { useState } from "react";
import { Link } from "react-router-dom";
import api, { parseError } from "../api.js";
import FormField from "../components/FormField.jsx";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/auth/password-reset/", { email });
      setSent(true);
    } catch (err) {
      const { fields, general } = parseError(err);
      setError(fields.email || general);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <div className="wrap">
        <div className="auth-card">
          {sent ? (
            <>
              <h1>Check your inbox</h1>
              <p className="lead">If that email belongs to an account, a reset link is on its way. It works for 3 days.</p>
              <Link className="btn btn-solid" to="/">Back to home</Link>
            </>
          ) : (
            <>
              <h1>Forgot your password?</h1>
              <p className="lead">Enter the email you registered with. We will send a reset link.</p>
              <form onSubmit={submit}>
                {error && <div className="flash" role="alert">{error}</div>}
                <FormField label="Email" name="email" type="email" value={email}
                           onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                <button className="btn btn-solid" type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
              </form>
              <p className="auth-links"><Link to="/login">Back to sign in</Link></p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
