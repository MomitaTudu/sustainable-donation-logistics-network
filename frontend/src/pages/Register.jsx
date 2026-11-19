import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { parseError } from "../api.js";
import FormField from "../components/FormField.jsx";

const EMPTY = { role: "", first_name: "", email: "",
                last_name: "", organization_name: "", fssai_number: "",
                phone: "", address: "",
                donor_type: "",
                is_over_18: false, code_of_conduct_accepted: false,
                password: "", password2: "" };
const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState("");
  const [busy, setBusy] = useState(false);
  const [hygieneOpen, setHygieneOpen] = useState(false);
  const [hygieneAccepted, setHygieneAccepted] = useState(false);
  const [hygieneError, setHygieneError] = useState("");
  const [volunteerGuidelinesOpen, setVolunteerGuidelinesOpen] = useState(false);
  const [volunteerGuidelinesAccepted, setVolunteerGuidelinesAccepted] = useState(false);
  const [volunteerGuidelinesError, setVolunteerGuidelinesError] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [profileImageError, setProfileImageError] = useState("");
  const donorNameLabel = {
                household: "Full name",
    event_host: "Organizer name",
    institution: "Organisation name",
  }[form.donor_type];
  const donorNameField = form.donor_type === "institution" ? "organization_name" : "first_name";

  if (user) return <Navigate to="/dashboard" replace />;

  const change = (e) => {
    if (e.target.name === "role" && e.target.value === "ngo") {
      navigate("/register/ngo");
      return;
    }
    const value = e.target.type === "checkbox"
      ? e.target.checked
      : e.target.name === "phone"
        ? e.target.value.replace(/\D/g, "").slice(0, 10)
        : e.target.value;
    setErrors((previous) => {
      const next = { ...previous };
      delete next[e.target.name];
      return next;
    });
    if (e.target.name === "role" && value !== "donor") {
      setForm({ ...form, role: value, donor_type: "" });
      return;
    }
    setForm({ ...form, [e.target.name]: value });
  };

  const changeProfileImage = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > MAX_PROFILE_IMAGE_BYTES) {
      setProfileImage(null);
      setProfileImageError("Choose an image that is 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setProfileImage(null);
      setProfileImageError("Choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }
    setProfileImage(file);
    setProfileImageError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setGeneral("");
    if (!form.role) {
      setErrors({ role: "Please select one option." });
      return;
    }
    if (form.password !== form.password2) {
      setErrors({ password2: "The two passwords do not match." });
      return;
    }
    if (form.role === "volunteer" || form.role === "donor") {
      const eligibilityErrors = {};
      if (!/^\d{10}$/.test(form.phone.trim())) {
        eligibilityErrors.phone = "Enter a valid 10-digit mobile number.";
      }
      if (form.role === "donor") {
        if (!form.donor_type) eligibilityErrors.donor_type = "Please choose what kind of donor you are.";
        if (["household", "event_host"].includes(form.donor_type) && !form.first_name.trim()) {
          eligibilityErrors.first_name = "Please enter your name.";
        }
        if (form.donor_type === "institution" && !form.organization_name.trim()) {
          eligibilityErrors.organization_name = "Please enter the organisation name.";
        }
        if (form.donor_type === "food_business" && !/^\d{14}$/.test(form.fssai_number)) {
          eligibilityErrors.fssai_number = "Enter a valid 14-digit FSSAI number.";
        }
        if (form.donor_type === "household" && !form.is_over_18) {
          eligibilityErrors.is_over_18 = "Please confirm you are 18 or older.";
        }
      }
      if (form.role === "volunteer") {
        if (!form.first_name.trim()) eligibilityErrors.first_name = "Enter your first name.";
        if (!form.last_name.trim()) eligibilityErrors.last_name = "Enter your last name.";
        if (!form.address.trim()) eligibilityErrors.address = "Enter your address.";
      }
      if (Object.keys(eligibilityErrors).length) {
        setErrors(eligibilityErrors);
        return;
      }
    }
    setErrors({});
    if (form.role === "donor") {
      setHygieneAccepted(false);
      setHygieneError("");
      setHygieneOpen(true);
      return;
    }
    if (form.role === "volunteer") {
      setVolunteerGuidelinesAccepted(false);
      setVolunteerGuidelinesError("");
      setVolunteerGuidelinesOpen(true);
      return;
    }
    await createAccount();
  };

  const createAccount = async (overrides = {}) => {
    setBusy(true);
    try {
      const payload = { ...form, ...overrides };
      delete payload.password2;
      if (payload.role === "volunteer") {
        const multipartPayload = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          multipartPayload.append(key, String(value));
        });
        if (profileImage) multipartPayload.append("profile_image", profileImage);
        await register(multipartPayload);
      } else {
        await register(payload);
      }
      navigate("/dashboard");
    } catch (err) {
      const parsed = parseError(err);
      setErrors(parsed.fields);
      setGeneral(parsed.general);
    } finally {
      setBusy(false);
    }
  };

  const confirmDonorGuidelines = async () => {
    if (!hygieneAccepted) {
      setHygieneError("Please confirm the donation safety guidelines to continue.");
      return;
    }
    setHygieneOpen(false);
    await createAccount();
  };

  const confirmVolunteerGuidelines = async () => {
    if (!volunteerGuidelinesAccepted) {
      setVolunteerGuidelinesError("Please agree to the volunteer code of conduct to continue.");
      return;
    }
    setVolunteerGuidelinesOpen(false);
    await createAccount({ code_of_conduct_accepted: true });
  };

  return (
    <section className="auth register-page">
      <div className="wrap">
        <div className={`auth-card${form.role === "volunteer" ? " volunteer-registration" : ""}`}>
          <h1>{form.role === "volunteer" ? "Join as a volunteer" : "Create your account"}</h1>
          <p className="lead">
            {form.role === "volunteer"
              ? "Tell us how to reach you and where you can help with local pickups."
              : "Create an account to take part in local donation and delivery efforts."}
          </p>
          <form onSubmit={submit} noValidate>
            {general && <div className="flash" role="alert">{general}</div>}

            <FormField as="select" label="I want to join as" name="role" value={form.role} onChange={change} error={errors.role} required>
              <option value="">Select one</option>
              <option value="donor">Donor</option>
              <option value="volunteer">Volunteer</option>
              <option value="ngo">Represent an NGO? Start an organisation application</option>
            </FormField>
            {form.role === "donor" && (
              <FormField as="select" label="I’m donating as" name="donor_type" value={form.donor_type}
                         onChange={change} error={errors.donor_type} required>
                <option value="">Select one</option>
                <option value="household">Household / Individual</option>
                <option value="event_host">Event Host</option>
                <option value="institution">Institution</option>
                <option value="food_business">Food Business</option>
              </FormField>
            )}
            {form.role === "volunteer" && (
              <FormField label="First name" name="first_name" value={form.first_name} onChange={change}
                         error={errors.first_name} autoComplete="given-name" required />
            )}
            {form.role === "donor" && donorNameLabel && (
              <FormField label={donorNameLabel} name={donorNameField} value={form[donorNameField]}
                         onChange={change} error={errors[donorNameField]} autoComplete="name" required />
            )}
            {form.role === "donor" && form.donor_type === "food_business" && (
              <FormField label="14-digit FSSAI number" name="fssai_number" value={form.fssai_number}
                         onChange={change} error={errors.fssai_number} inputMode="numeric" maxLength={14}
                         placeholder="Enter FSSAI number" required />
            )}
            {form.role === "volunteer" && (
              <FormField label="Last name" name="last_name" value={form.last_name} onChange={change}
                         error={errors.last_name} autoComplete="family-name" required />
            )}
            <FormField label="Email" name="email" type="email" value={form.email} onChange={change}
                       error={errors.email} autoComplete="email" required />
            <FormField label={`Mobile number${form.role === "ngo" ? " (optional)" : ""}`} name="phone"
                       type="tel" value={form.phone} onChange={change} error={errors.phone}
                       autoComplete="tel-national" inputMode="numeric" maxLength={10} pattern="[0-9]{10}"
                       placeholder="10-digit mobile number" required={form.role !== "ngo"}
                       help={form.role !== "donor"
                         ? "Needed to coordinate pickup handoffs. You can also sign in with this number."
                         : "A working number is needed to coordinate donation pickups."} />
            {form.role === "volunteer" && (
              <>
                <FormField as="textarea" rows={3} label="Your address" name="address" value={form.address}
                           onChange={change} error={errors.address} autoComplete="street-address"
                           help="Used to understand your service area; it is not shown to donors."
                           required />
                <div className="field">
                  <label htmlFor="volunteer-profile-image">Profile photo (optional)</label>
                  <input id="volunteer-profile-image" type="file" accept="image/jpeg,image/png,image/webp"
                         onChange={changeProfileImage} />
                  <small>JPG, PNG, or WEBP · up to 5 MB.</small>
                  {profileImage && <small>{profileImage.name}</small>}
                  {profileImageError && <span className="err" role="alert">{profileImageError}</span>}
                </div>
              </>
            )}
            {form.role === "donor" && form.donor_type === "household" && (
              <div className="volunteer-registration__agreements">
                <label className="volunteer-registration__agreement" htmlFor="is_over_18">
                  <input id="is_over_18" name="is_over_18" type="checkbox"
                         checked={form.is_over_18} onChange={change} />
                  <span>I confirm that I am 18 years of age or older.</span>
                </label>
                {errors.is_over_18 && <span className="err" role="alert">{errors.is_over_18}</span>}
              </div>
            )}
            <FormField label="Password" name="password" type="password" value={form.password} onChange={change}
                       error={errors.password} autoComplete="new-password"
                       help="At least 8 characters, not too common, not only numbers." required />
            <FormField label="Confirm password" name="password2" type="password" value={form.password2}
                       onChange={change} error={errors.password2} autoComplete="new-password" required />

            <button className="btn btn-solid" type="submit" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
          </form>
          <p className="auth-links">
            <Link to="/login">Already registered? Sign in</Link>
          </p>
        </div>
      </div>
      {hygieneOpen && (
        <div className="donor-guidelines-backdrop" role="presentation">
          <section className="donor-guidelines" role="dialog" aria-modal="true" aria-labelledby="donor-guidelines-title">
            <p className="donor-guidelines__eyebrow">Before you join</p>
            <h2 id="donor-guidelines-title">Help keep every donation safe</h2>
            <p>By donating, you agree to share items that are safe, clean, and accurately described.</p>
            <ul>
              <li><strong>Food:</strong> donate only wholesome food that has been handled and stored hygienically. Share preparation or use-by timing and known allergens, and never offer food that is spoiled, contaminated, or past its safe date.</li>
              <li><strong>Clothing and household items:</strong> offer clean, usable items and describe any wear or faults honestly.</li>
              <li><strong>Handoff:</strong> package items safely, keep them ready for the agreed pickup, and communicate changes promptly.</li>
            </ul>
            <label className="donor-guidelines__check">
              <input type="checkbox" checked={hygieneAccepted} onChange={(event) => {
                setHygieneAccepted(event.target.checked);
                setHygieneError("");
              }} />
              <span>I have read and agree to these donation safety and handoff guidelines.</span>
            </label>
            {hygieneError && <p className="err" role="alert">{hygieneError}</p>}
            <div className="donor-guidelines__actions">
              <button className="btn btn-ghost" type="button" onClick={() => setHygieneOpen(false)}>Go back</button>
              <button className="btn btn-solid" type="button" onClick={confirmDonorGuidelines} disabled={busy}>
                {busy ? "Creating account…" : "Agree and create account"}
              </button>
            </div>
          </section>
        </div>
      )}
      {volunteerGuidelinesOpen && (
        <div className="donor-guidelines-backdrop" role="presentation">
          <section className="donor-guidelines" role="dialog" aria-modal="true" aria-labelledby="volunteer-guidelines-title">
            <p className="donor-guidelines__eyebrow">Before you join</p>
            <h2 id="volunteer-guidelines-title">Volunteer code of conduct</h2>
            <p>Help make every pickup safe, reliable, and respectful.</p>
            <ul>
              <li>Handle food hygienically and deliver every item you collect.</li>
              <li>Never charge money or take anything from a donation.</li>
              <li>Respect donors’ privacy and communicate pickup changes promptly.</li>
            </ul>
            <label className="donor-guidelines__check">
              <input type="checkbox" checked={volunteerGuidelinesAccepted} onChange={(event) => {
                setVolunteerGuidelinesAccepted(event.target.checked);
                setVolunteerGuidelinesError("");
              }} />
              <span>I have read and agree to the volunteer code of conduct.</span>
            </label>
            {volunteerGuidelinesError && <p className="err" role="alert">{volunteerGuidelinesError}</p>}
            <div className="donor-guidelines__actions">
              <button className="btn btn-ghost" type="button" onClick={() => setVolunteerGuidelinesOpen(false)}>Go back</button>
              <button className="btn btn-solid" type="button" onClick={confirmVolunteerGuidelines} disabled={busy}>
                {busy ? "Creating account…" : "Agree and create account"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
