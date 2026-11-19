import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

const LABEL = { donor: "Donor", ngo: "NGO", volunteer: "Volunteer", admin: "Administrator" };
const DONOR_TYPE_LABEL = {
  household: "Household / Individual",
  event_host: "Event host",
  institution: "Institution",
  food_business: "Food business",
};
const ORGANIZATION_TYPE_LABEL = {
  trust: "Public charitable trust",
  society: "Registered society",
  section_8: "Section 8 company",
  other: "Other registered entity",
};

/** Heading + profile buttons shared by every dashboard. */
export default function DashShell({ children, badge }) {
  const { user } = useAuth();
  return (
    <section className="dash">
      <div className="wrap">
        <div className="dash-head">
          <div>
            <h1>Hello, {user.first_name || user.username}</h1>
            <p className="lead">
              {LABEL[user.role]}
              {user.role === "donor" && DONOR_TYPE_LABEL[user.donor_type]
                ? ` · ${DONOR_TYPE_LABEL[user.donor_type]}`
                : ""}
              {user.city ? ` in ${user.city}` : ""}
              {badge}
            </p>
          </div>
          <div className="cta-row" style={{ margin: 0 }}>
            <Link className="btn btn-ghost" to="/profile">Edit profile</Link>
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

export function Card({ title, children }) {
  return (
    <article className="dash-card">
      <h3>{title}</h3>
      {children}
    </article>
  );
}

export function Details({ user }) {
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
  return (
    <Card title="Your details">
      <dl>
        <dt>Username</dt><dd>{user.username}</dd>
        {(user.role !== "donor" || user.donor_type === "household") && fullName && (
          <><dt>Name</dt><dd>{fullName}</dd></>
        )}
        {user.role === "donor" && user.donor_type && (
          <><dt>Donor type</dt><dd>{DONOR_TYPE_LABEL[user.donor_type] || user.donor_type}</dd></>
        )}
        {user.role === "donor" && user.donor_type === "event_host" && fullName && (
          <><dt>Organizer name</dt><dd>{fullName}</dd></>
        )}
        {user.organization_name && (
          <><dt>Organisation</dt><dd>{user.organization_name}</dd></>
        )}
        {user.organization_type && (
          <><dt>Legal structure</dt><dd>{ORGANIZATION_TYPE_LABEL[user.organization_type] || user.organization_type}</dd></>
        )}
        {user.registration_number && (
          <><dt>Registration number</dt><dd>{user.registration_number}</dd></>
        )}
        {user.registration_authority && (
          <><dt>Registration authority</dt><dd>{user.registration_authority}</dd></>
        )}
        {user.pan && <><dt>Organisation PAN</dt><dd>{user.pan}</dd></>}
        {user.ngo_darpan_id && <><dt>NGO Darpan ID</dt><dd>{user.ngo_darpan_id}</dd></>}
        {user.role === "ngo" && user.fssai_number && (
          <><dt>FSSAI number</dt><dd>{user.fssai_number}</dd></>
        )}
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Phone</dt><dd>{user.phone || "Not set"}</dd>
        {user.city && <><dt>City</dt><dd>{user.city}</dd></>}
        {user.address && <><dt>Address</dt><dd>{user.address}</dd></>}
        {user.role === "donor" && user.donor_type === "household" && (
          <><dt>Age confirmation</dt><dd>{user.is_over_18 ? "Confirmed" : "Not confirmed"}</dd></>
        )}
        {user.role === "volunteer" && (
          <><dt>Code of conduct</dt><dd>{user.code_of_conduct_accepted ? "Accepted" : "Not accepted"}</dd></>
        )}
        {user.role === "ngo" && (
          <><dt>Registration certificate</dt><dd>{user.has_registration_certificate ? "Submitted" : "Not submitted"}</dd></>
        )}
      </dl>
    </Card>
  );
}
