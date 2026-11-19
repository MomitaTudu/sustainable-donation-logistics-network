import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { parseError } from "../api.js";
import FormField from "../components/FormField.jsx";

const MAX_CERTIFICATE_BYTES = 5 * 1024 * 1024;
const ORGANIZATION_TYPES = [
  ["trust", "Public charitable trust"],
  ["society", "Registered society"],
  ["section_8", "Section 8 company"],
  ["other", "Other registered entity"],
];

const EMPTY = {
  organization_name: "",
  organization_type: "trust",
  registration_number: "",
  registration_authority: "",
  pan: "",
  ngo_darpan_id: "",
  fssai_number: "",
  first_name: "",
  phone: "",
  city: "",
  address: "",
  email: "",
  password: "",
  password2: "",
};

export default function RegisterNgo() {
  const { user, registerNgo } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [certificate, setCertificate] = useState(null);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [authorityConfirmed, setAuthorityConfirmed] = useState(false);
  const [confirmationError, setConfirmationError] = useState("");
  const applicationForm = useRef(null);

  if (user) return <Navigate to="/dashboard" replace />;

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "pan"
        ? value.toUpperCase()
        : name === "phone"
          ? value.replace(/\D/g, "").slice(0, 10)
          : value,
    }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const pickCertificate = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > MAX_CERTIFICATE_BYTES) {
      setErrors((current) => ({
        ...current,
        registration_certificate: "Choose a file that is 5 MB or smaller.",
      }));
      event.target.value = "";
      setCertificate(null);
      return;
    }
    if (file && !/\.(pdf|jpe?g|png)$/i.test(file.name)) {
      setErrors((current) => ({
        ...current,
        registration_certificate: "Choose a PDF, JPG, JPEG, or PNG file.",
      }));
      event.target.value = "";
      setCertificate(null);
      return;
    }
    setErrors((current) => ({ ...current, registration_certificate: undefined }));
    setCertificate(file);
  };

  const submit = async (event) => {
    event.preventDefault();
    setGeneral("");
    if (form.password !== form.password2) {
      setErrors({ password2: "The passwords do not match." });
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      setErrors({ phone: "Enter a valid 10-digit mobile number." });
      return;
    }
    setErrors({});
    setAuthorityConfirmed(false);
    setConfirmationError("");
    applicationForm.current = event.currentTarget;
    setConfirmationOpen(true);
  };

  const confirmApplication = async () => {
    if (!authorityConfirmed) {
      setConfirmationError("Please confirm you are authorised to submit this application.");
      return;
    }
    setBusy(true);
    try {
      const payload = new FormData(applicationForm.current);
      payload.delete("password2");
      payload.delete("confirm_authority");
      setConfirmationOpen(false);
      await registerNgo(payload);
      navigate("/dashboard");
    } catch (error) {
      const parsed = parseError(error);
      setErrors(parsed.fields);
      setGeneral(parsed.general || (Object.keys(parsed.fields).length
        ? "Review the highlighted fields and try again."
        : ""));
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth ngo-application">
      <div className="wrap">
        <div className="ngo-application__heading">
          <p className="ngo-application__eyebrow">Organisation onboarding</p>
          <h1>Apply to join as an NGO</h1>
          <p className="lead">
            Share your organisation’s registration details so our team can review your application.
            You can use your account while approval is pending.
          </p>
        </div>

        <div className="ngo-application__layout">
          <form className="auth-card ngo-application__form" onSubmit={submit}>
            {general && <div className="flash" role="alert">{general}</div>}

            <fieldset className="ngo-application__section">
              <legend><span>01</span> Organisation details</legend>
              <FormField
                label="Registered organisation name"
                name="organization_name"
                value={form.organization_name}
                onChange={change}
                error={errors.organization_name}
                help="Enter the name exactly as it appears on your registration record."
                autoComplete="organization"
                required
              />
              <FormField
                as="select"
                label="Legal structure"
                name="organization_type"
                value={form.organization_type}
                onChange={change}
                error={errors.organization_type}
                required
              >
                {ORGANIZATION_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </FormField>
              <FormField
                label="Registration number"
                name="registration_number"
                value={form.registration_number}
                onChange={change}
                error={errors.registration_number}
                required
              />
              <FormField
                label="Registration authority"
                name="registration_authority"
                value={form.registration_authority}
                onChange={change}
                error={errors.registration_authority}
                help="Name the registrar or authority shown on your certificate."
                required
              />
              <FormField
                label="Organisation PAN"
                name="pan"
                value={form.pan}
                onChange={change}
                error={errors.pan}
                help="Enter the organisation’s PAN, not an individual’s PAN."
                autoCapitalize="characters"
                maxLength={10}
                required
              />
              <FormField
                label="NGO Darpan ID"
                name="ngo_darpan_id"
                value={form.ngo_darpan_id}
                onChange={change}
                error={errors.ngo_darpan_id}
                help="Optional. Add this if your organisation has a Darpan registration."
              />
              <FormField
                label="FSSAI licence number"
                name="fssai_number"
                value={form.fssai_number}
                onChange={change}
                error={errors.fssai_number}
                help="Optional. Provide it if your organisation handles food donations."
                inputMode="numeric"
                maxLength={14}
              />
            </fieldset>

            <fieldset className="ngo-application__section">
              <legend><span>02</span> Registration document</legend>
              <div className="field">
                <label htmlFor="registration_certificate">Registration certificate</label>
                <input
                  id="registration_certificate"
                  name="registration_certificate"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={pickCertificate}
                  aria-invalid={Boolean(errors.registration_certificate)}
                  required
                />
                <small>
                  Upload a clear, current certificate as PDF, JPG, JPEG, or PNG. Maximum size: 5 MB.
                  It is stored for application review and is not included in your public profile.
                </small>
                {certificate && <small className="ngo-application__filename">{certificate.name}</small>}
                {errors.registration_certificate && (
                  <span className="err" role="alert">{errors.registration_certificate}</span>
                )}
              </div>
            </fieldset>

            <fieldset className="ngo-application__section">
              <legend><span>03</span> Contact and service location</legend>
              <FormField
                label="Authorised representative"
                name="first_name"
                value={form.first_name}
                onChange={change}
                error={errors.first_name}
                help="We’ll use this name for the account contact."
                autoComplete="name"
                required
              />
              <FormField
                label="Organisation phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={change}
                error={errors.phone}
                help="Enter a 10-digit mobile number where donation coordinators can reach your team."
                autoComplete="tel-national"
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                required
              />
              <FormField
                label="City"
                name="city"
                value={form.city}
                onChange={change}
                error={errors.city}
                autoComplete="address-level2"
                required
              />
              <FormField
                as="textarea"
                rows={3}
                label="Address for donation coordination"
                name="address"
                value={form.address}
                onChange={change}
                error={errors.address}
                autoComplete="street-address"
                required
              />
            </fieldset>

            <fieldset className="ngo-application__section">
              <legend><span>04</span> Account access</legend>
              <FormField
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={change}
                error={errors.email}
                autoComplete="email"
                required
              />
              <FormField
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={change}
                error={errors.password}
                autoComplete="new-password"
                help="Use at least 8 characters and avoid common or all-number passwords."
                required
              />
              <FormField
                label="Confirm password"
                name="password2"
                type="password"
                value={form.password2}
                onChange={change}
                error={errors.password2}
                autoComplete="new-password"
                required
              />
            </fieldset>

            <button className="btn btn-solid" type="submit" disabled={busy}>
              {busy ? "Submitting application…" : "Submit NGO application"}
            </button>
            <p className="ngo-application__secure-note">
              Applications are reviewed before an organisation can claim donations.
            </p>
            <p className="auth-links ngo-application__signin"><Link to="/login">Already registered? Sign in</Link></p>
          </form>

          <aside className="ngo-application__aside" aria-label="Application information">
            <div className="ngo-application__aside-card">
              <span className="ngo-application__aside-mark" aria-hidden="true">DN</span>
              <h2>What happens next?</h2>
              <ol>
                <li><strong>Submit your details</strong><span>Use information that matches your registration records.</span></li>
                <li><strong>Our team reviews it</strong><span>We check the organisation details and certificate.</span></li>
                <li><strong>Access opens after approval</strong><span>You can sign in while the review is in progress; claiming donations requires verification.</span></li>
              </ol>
              <p className="ngo-application__privacy">
                Your certificate is kept out of public profile information and can be opened by authorised reviewers.
              </p>
            </div>
            <p className="ngo-application__aside-links">
              Need a personal account? <Link to="/register">Register as a donor or volunteer</Link>.
            </p>
          </aside>
        </div>
      </div>
      {confirmationOpen && (
        <div className="donor-guidelines-backdrop" role="presentation">
          <section className="donor-guidelines" role="dialog" aria-modal="true" aria-labelledby="ngo-confirm-title">
            <p className="donor-guidelines__eyebrow">One last step</p>
            <h2 id="ngo-confirm-title">Confirm your authority</h2>
            <p>Before submitting, please make sure that:</p>
            <ul>
              <li>You are authorised to apply on behalf of this organisation.</li>
              <li>The organisation details match its registration records.</li>
              <li>The uploaded certificate belongs to this organisation and may be shared for review.</li>
            </ul>
            <label className="donor-guidelines__check">
              <input type="checkbox" checked={authorityConfirmed} onChange={(event) => {
                setAuthorityConfirmed(event.target.checked);
                setConfirmationError("");
              }} />
              <span>I have read and confirm all of the statements above.</span>
            </label>
            {confirmationError && <p className="err" role="alert">{confirmationError}</p>}
            <div className="donor-guidelines__actions">
              <button className="btn btn-ghost" type="button" onClick={() => setConfirmationOpen(false)}>Go back</button>
              <button className="btn btn-solid" type="button" onClick={confirmApplication} disabled={busy}>
                {busy ? "Submitting application…" : "Confirm and submit application"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
