import { useState } from "react";
import { Link } from "react-router-dom";
import api, { parseError } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";

const FIELDS = ["first_name", "last_name", "email", "phone", "organization_name", "city", "address"];
const ROLE_LABEL = { donor: "Donor", ngo: "NGO", volunteer: "Volunteer", admin: "Administrator" };

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map((field) => [field, user[field] ?? ""])));
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNote("");
    setErrors({});
    try {
      const { data } = await api.patch("/auth/me/", form);
      setUser(data);
      setNote("Profile updated.");
    } catch (error) {
      const parsed = parseError(error);
      setErrors(parsed.fields);
      setNote(parsed.general);
    } finally {
      setBusy(false);
    }
  };

  const isDonor = user.role === "donor";
  const donorType = user.donor_type;
  const showHouseholdName = isDonor && donorType === "household";
  const showOrganizerName = isDonor && donorType === "event_host";
  const showDonorOrganization = isDonor && donorType === "institution";
  const showVolunteerName = user.role === "volunteer";
  const showNgoName = user.role === "ngo";
  const showAdminName = user.role === "admin" || (isDonor && !donorType);
  const showLocation = user.role === "ngo" || showVolunteerName;

  return (
    <section className="auth profile-page">
      <div className="wrap">
        <header className="profile-page__heading">
          <p className="profile-page__eyebrow">Account settings</p>
          <h1>My profile</h1>
          <p className="lead">Manage the contact details and security for your Donation Network account.</p>
        </header>

        <div className="profile-page__layout">
          <article className="profile-panel profile-panel--editor">
            <div className="profile-panel__heading">
              <span className="profile-avatar" aria-hidden="true">
                {(user.first_name || user.organization_name || user.username || "U").slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="profile-page__eyebrow">{ROLE_LABEL[user.role] || "Account"} profile</p>
                <h2>Contact details</h2>
                <p>Keep these details current so your network can coordinate with you.</p>
              </div>
            </div>

            <form className="profile-form" onSubmit={save}>
              {note && <div className={`notice ${Object.keys(errors).length ? "error" : "success"}`} role="status">{note}</div>}
              <div className="profile-form__grid">
                {showHouseholdName && (
                  <FormField label="Full name" name="first_name" value={form.first_name} onChange={change} error={errors.first_name} required />
                )}
                {showOrganizerName && (
                  <FormField label="Organizer name" name="first_name" value={form.first_name} onChange={change} error={errors.first_name} required />
                )}
                {showVolunteerName && (
                  <>
                    <FormField label="First name" name="first_name" value={form.first_name} onChange={change} error={errors.first_name} required />
                    <FormField label="Last name" name="last_name" value={form.last_name} onChange={change} error={errors.last_name} required />
                  </>
                )}
                {showNgoName && (
                  <>
                    <FormField label="Authorised representative" name="first_name" value={form.first_name} onChange={change} error={errors.first_name} required />
                    <FormField label="Organisation name" name="organization_name" value={form.organization_name} onChange={change} error={errors.organization_name} required />
                  </>
                )}
                {showDonorOrganization && (
                  <FormField label="Organisation name" name="organization_name" value={form.organization_name} onChange={change} error={errors.organization_name} required />
                )}
                {showAdminName && (
                  <>
                    <FormField label="First name" name="first_name" value={form.first_name} onChange={change} error={errors.first_name} />
                    <FormField label="Last name" name="last_name" value={form.last_name} onChange={change} error={errors.last_name} />
                  </>
                )}
                <FormField label="Email" name="email" type="email" value={form.email} onChange={change} error={errors.email} required />
                <FormField label="Phone number" name="phone" type="tel" value={form.phone} onChange={change} error={errors.phone} required />
                {showLocation && (
                  <>
                    <FormField label="City" name="city" value={form.city} onChange={change} error={errors.city} required />
                    <div className="profile-form__full">
                      <FormField as="textarea" rows={3} label="Address" name="address" value={form.address}
                                 onChange={change} error={errors.address} required />
                    </div>
                  </>
                )}
              </div>
              <div className="profile-form__actions">
                <button className="btn btn-solid" type="submit" disabled={busy}>
                  {busy ? "Saving…" : "Save changes"}
                </button>
              </div>
              <p className="profile-page__back profile-page__back--desktop"><Link to="/dashboard">&larr; Back to dashboard</Link></p>
            </form>
          </article>

          <aside className="profile-page__sidebar">
            <section className="profile-panel profile-account-card">
              <p className="profile-page__eyebrow">Account</p>
              <h2>{user.username}</h2>
              <p>Your sign-in username</p>
              <span className="profile-role-badge">{ROLE_LABEL[user.role] || user.role}</span>
              {isDonor && (
                <span className={`profile-verification ${user.is_verified ? "is-verified" : "is-pending"}`}>
                  {user.is_verified ? "Verified to donate" : "Awaiting donor verification"}
                </span>
              )}
            </section>
            <section className="profile-panel profile-security-card">
              <p className="profile-page__eyebrow">Security</p>
              <ChangePassword />
            </section>
          </aside>
        </div>
        <p className="profile-page__back profile-page__back--mobile"><Link to="/dashboard">&larr; Back to dashboard</Link></p>
      </div>
    </section>
  );
}

function ChangePassword() {
  const [form, setForm] = useState({ old_password: "", new_password: "" });
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState("");

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    setNote("");
    try {
      await api.post("/auth/password-change/", form);
      setForm({ old_password: "", new_password: "" });
      setNote("Password updated.");
    } catch (error) {
      const parsed = parseError(error);
      setErrors(parsed.fields);
      setNote(parsed.general);
    }
  };

  return (
    <form className="profile-password-form" onSubmit={submit}>
      <h2>Change password</h2>
      <p>Choose a strong password and keep your account secure.</p>
      {note && <div className={`notice ${Object.keys(errors).length ? "error" : "success"}`} role="status">{note}</div>}
      <FormField label="Current password" name="old_password" type="password" value={form.old_password}
                 onChange={change} error={errors.old_password} autoComplete="current-password" required />
      <FormField label="New password" name="new_password" type="password" value={form.new_password}
                 onChange={change} error={errors.new_password} autoComplete="new-password" required />
      <button className="btn btn-ghost" type="submit">Change password</button>
    </form>
  );
}
