import { Link } from "react-router-dom";
import CallToAction from "../components/CallToAction.jsx";

const principles = [
  { number: "01", title: "Make sharing simple", text: "Donors can list usable surplus with the details people need to arrange a pickup." },
  { number: "02", title: "Connect with care", text: "Verified NGOs claim what they can use, while food listings include a use-before time." },
  { number: "03", title: "Finish the handoff", text: "Volunteers help move donations to nearby organisations, and the delivery can be recorded." },
];

export default function About() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="wrap about-hero-grid">
          <div className="about-hero-copy">
            <p className="section-kicker">About Donation Network</p>
            <h1>Good things should reach people, not the bin.</h1>
            <p className="lead">We connect people with useful surplus food and clothes to nearby organisations that can put them to use.</p>
            <div className="about-actions">
              <Link className="btn btn-solid" to="/register">Join the network</Link>
              <Link className="text-link" to="/activity">See what we're working on</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-handoff-section">
        <div className="wrap about-handoff-row">
          <div className="about-handoff" aria-label="How a donation moves through the network">
            <div className="about-handoff-head">
              <span className="about-handoff-mark" aria-hidden="true">{"\u2197"}</span>
              <div><strong>A local handoff</strong><small>One clear route from extra to useful</small></div>
            </div>
            <div className="about-handoff-steps">
              <div><span>01</span><p><strong>A donor lists it</strong><small>Food or clothes, ready to share</small></p></div>
              <div><span>02</span><p><strong>An NGO claims it</strong><small>Matched to what they can use</small></p></div>
              <div><span>03</span><p><strong>A volunteer delivers</strong><small>Collected and marked complete</small></p></div>
            </div>
            <p className="about-handoff-note"><i className="fa-solid fa-circle-check" aria-hidden="true" /> A more useful way to pass things on.</p>
          </div>
          <div className="about-handoff-explainer">
            <p className="section-kicker">From extra to useful</p>
            <h2>One nearby network. A clear path forward.</h2>
            <p>Donors, verified organisations, and volunteers each play a part in helping useful food and clothes reach their next home.</p>
          </div>
        </div>
      </section>

      <section className="about-purpose">
        <div className="wrap about-purpose-grid">
          <div>
            <p className="section-kicker">Why we're here</p>
            <h2>Surplus is still valuable when it reaches the right hands.</h2>
            <p>Good food and wearable clothes can help someone nearby. Donation Network makes the connection between a donor, an organisation that needs it, and a volunteer who can help with the last mile.</p>
          </div>
        </div>
      </section>

      <section className="about-principles">
        <div className="wrap">
          <div className="about-section-heading">
            <div>
              <p className="section-kicker">Our approach</p>
              <h2>Thoughtful at every step.</h2>
              <p>Useful information and a clear handoff help people share with confidence.</p>
            </div>
          </div>
          <div className="about-principle-grid">
            {principles.map((principle) => (
              <article className="about-principle" key={principle.number}>
                <span className="about-principle-number">{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-community">
        <div className="wrap about-community-inner">
          <div>
            <p className="section-kicker">A place for everyone</p>
            <h2>It takes donors, NGOs, and volunteers.</h2>
            <p>Each person has a simple part to play. Together, those small actions help useful things reach their next home.</p>
          </div>
          <div className="about-community-links">
            <Link to="/register">Donate food or clothes <span aria-hidden="true">&rarr;</span></Link>
            <Link to="/register/ngo">Register your NGO <span aria-hidden="true">&rarr;</span></Link>
            <Link to="/register">Volunteer nearby <span aria-hidden="true">&rarr;</span></Link>
          </div>
        </div>
      </section>

      <CallToAction />
    </main>
  );
}
