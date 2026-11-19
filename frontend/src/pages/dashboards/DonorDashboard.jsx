import { useCallback, useEffect, useState } from "react";
import api, { parseError } from "../../api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import DashShell, { Card, Details } from "./DashShell.jsx";

const EMPTY_FORM = {
  donor_type: "household",
  category: "",
  subcategory: "",
  description: "",
  quantity: "",
  pickup_address: "",
  food_safety_confirmed: false,
  cooked_at: "",
  packing_details: "",
  clothes_clean_folded: false,
  expiry_time: "",
};

const DONATION_TYPES = {
  food: ["Cooked meals", "Packed snacks", "Fruit and vegetables", "Dry groceries"],
  clothes: ["Winter wear", "School uniforms", "Blankets and bedding", "Everyday clothes"],
};

export default function DonorDashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    donor_type: user?.donor_type || EMPTY_FORM.donor_type,
  }));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDonations = useCallback(async () => {
    setLoadError("");
    try {
      const { data } = await api.get("/donations/");
      setDonations(data);
    } catch (error) {
      setLoadError(parseError(error).general || "Could not load donations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  useEffect(() => {
    if (user?.donor_type) {
      setForm((current) => ({ ...current, donor_type: user.donor_type }));
    }
  }, [user?.donor_type]);

  const change = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => name === "category"
      ? { ...current, category: value, subcategory: DONATION_TYPES[value]?.[0] || "" }
      : { ...current, [name]: type === "checkbox" ? checked : value });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.pickup_address.trim()) {
      setFormError("Enter a pickup address before posting the donation.");
      return;
    }
    setBusy(true);
    setFormError("");
    setNotice("");

    try {
      const payload = {
        ...form,
        title: form.subcategory,
        unit: "items",
        quantity: Number(form.quantity),
        pickup_address: form.pickup_address.trim(),
        cooked_at: form.cooked_at ? new Date(form.cooked_at).toISOString() : null,
        expiry_time: form.expiry_time
          ? new Date(form.expiry_time).toISOString()
          : null,
      };
      delete payload.subcategory;
      await api.post("/donations/", payload);
      setForm({
        ...EMPTY_FORM,
        donor_type: user?.donor_type || EMPTY_FORM.donor_type,
      });
      setNotice("Donation posted.");
      await loadDonations();
    } catch (error) {
      const parsed = parseError(error);
      setFormError(
        Object.values(parsed.fields).join(" ") ||
          parsed.general ||
          "Could not create donation.",
      );
    } finally {
      setBusy(false);
    }
  };

  const badge = (
    <span className={`badge ${user.is_verified ? "ok" : "wait"}`}>
      {user.is_verified ? "Verified" : "Awaiting verification"}
    </span>
  );

  return (
    <DashShell badge={badge}>
      {!user.is_verified && (
        <div className="notice info" role="status">
          Your donor account is awaiting admin verification. You can post donations after it is approved.
        </div>
      )}
      <div className="dash-grid">
        <Card title="Give something">
          <p>List surplus food or clothes. A nearby NGO will claim it.</p>
          <form onSubmit={submit}>
            <label className="field">
              <span>Category</span>
              <select name="category" value={form.category} onChange={change} required>
                <option value="">Select one</option>
                <option value="food">Food</option>
                <option value="clothes">Clothes</option>
              </select>
            </label>
            {form.category && (
              <label className="field">
                <span>{form.category === "food" ? "Food type" : "Clothing type"}</span>
                <select name="subcategory" value={form.subcategory} onChange={change} required>
                  {DONATION_TYPES[form.category].map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="field">
              <span>Description</span>
              <textarea name="description" value={form.description} onChange={change} />
            </label>
            <label className="field">
              <span>Quantity</span>
              <input
                name="quantity"
                type="number"
                min="1"
                step="1"
                value={form.quantity}
                onChange={change}
                required
              />
            </label>
            <label className="field">
              <span>Pickup address</span>
              <textarea
                name="pickup_address"
                value={form.pickup_address}
                onChange={change}
                required
              />
            </label>
            {form.category === "food" && (
              <>
                {(form.donor_type === "household" || form.donor_type === "event_host") && (
                  <label className="field">
                    <span>{form.donor_type === "event_host" ? "When was it cooked?" : "When was the food made?"}</span>
                    <input name="cooked_at" type="datetime-local" value={form.cooked_at}
                           onChange={change} required />
                  </label>
                )}
                {form.donor_type === "household" && (
                  <>
                    <label className="field">
                      <span>Use-before date and time</span>
                      <input name="expiry_time" type="datetime-local" value={form.expiry_time}
                             onChange={change} required />
                    </label>
                  </>
                )}
                {form.donor_type === "event_host" && (
                  <label className="field">
                    <span>How is the food packed?</span>
                    <textarea name="packing_details" value={form.packing_details}
                              onChange={change} required />
                  </label>
                )}
                <label className="volunteer-registration__agreement">
                  <input name="food_safety_confirmed" type="checkbox"
                         checked={form.food_safety_confirmed} onChange={change} required />
                  <span>I confirm this food has been handled and stored safely.</span>
                </label>
              </>
            )}
            {form.category === "clothes" && (
              <label className="volunteer-registration__agreement">
                <input name="clothes_clean_folded" type="checkbox"
                       checked={form.clothes_clean_folded} onChange={change} required />
                <span>I confirm these clothes are clean and folded.</span>
              </label>
            )}
            {formError && <p className="flash" role="alert">{formError}</p>}
            {notice && <p className="notice success" role="status">{notice}</p>}
            <button className="btn btn-solid" type="submit" disabled={busy || !user.is_verified}>
              {busy ? "Posting…" : "Post donation"}
            </button>
          </form>
        </Card>
        <Card title="My donations">
          {loading ? (
            <p>Loading donations…</p>
          ) : loadError ? (
            <>
              <p className="flash" role="alert">{loadError}</p>
              <button className="btn btn-ghost" type="button" onClick={loadDonations}>
                Try again
              </button>
            </>
          ) : donations.length === 0 ? (
            <p className="muted">You haven’t posted any donations yet.</p>
          ) : (
            <ul>
              {donations.map((donation) => (
                <li key={donation.id}>
                  <strong>{donation.title}</strong>
                  {" — "}
                  {donation.quantity} {donation.unit}
                  {" · "}
                  {donation.status.replaceAll("_", " ")}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Details user={user} />
      </div>
    </DashShell>
  );
}
