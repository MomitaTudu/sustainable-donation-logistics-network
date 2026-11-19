import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { parseError } from "../api.js";
import FormField from "../components/FormField.jsx";

/** Opened from the link in the reset email: /reset/:uid/:token */
export default function ResetPassword() {
  const { uid, token } = useParams();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setGeneral("");
    if (pw !== pw2) {
      setErrors({ pw2: "The two passwords do not match." });
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await api.post("/auth/password-reset/confirm/", { uid, token, new_password: pw });
      setDone(true);
    } catch (err) {
      const parsed = parseError(err);
      setErrors({ pw: parsed.fields.new_password });
      setGeneral(parsed.general);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <section className="auth"><div className="wrap"><div className="auth-card">
        <h1>Password changed</h1>
        <p className="lead">You can now sign in with your new password.</p>
        <Link className="btn btn-solid" to="/login">Sign in</Link>
      </div></div></section>
    );
  }

  return (
    <section className="auth">
      <div className="wrap">
        <div className="auth-card">
          <h1>Choose a new password</h1>
          <form onSubmit={submit}>
            {general && (
              <div className="flash" role="alert">
                {general} <Link to="/forgot-password">Request a new link</Link>
              </div>
            )}
            <FormField label="New password" name="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)}
                       error={errors.pw} autoComplete="new-password" required />
            <FormField label="Confirm new password" name="pw2" type="password" value={pw2}
                       onChange={(e) => setPw2(e.target.value)} error={errors.pw2} autoComplete="new-password" required />
            <button className="btn btn-solid" type="submit" disabled={busy}>{busy ? "Saving…" : "Save password"}</button>
          </form>
        </div>
      </div>
    </section>
  );
}
