import { useState } from "react";

const contactEmail = "info@donationnetwork.com";

export default function Contact() {
  const [feedback, setFeedback] = useState("");

  const submitMessage = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name").trim();
    const email = form.get("email").trim();
    const topic = form.get("topic");
    const message = form.get("message").trim();
    const subject = topic ? `${topic} — message from ${name}` : `Message from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\nTopic: ${topic || "General enquiry"}\n\n${message}`;

    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setFeedback("Your email app should open with your message ready. Send it there to complete delivery.");
  };

  return (
    <main className="contact-page">
      <section className="contact-intro">
        <div className="wrap">
          <p className="section-kicker">We’re here to help</p>
          <h1>Let’s get in touch.</h1>
          <p className="lead">Questions, partnerships, or an NGO that wants to join? Send us a note and we’ll be glad to hear from you.</p>
        </div>
      </section>

      <section className="contact-content">
        <div className="wrap contact-layout">
          <aside className="contact-details">
            <p className="section-kicker">Contact details</p>
            <h2>Good conversations make good things happen.</h2>
            <p>Reach out about donating, volunteering, partnerships, or getting your organisation involved.</p>
            <div className="contact-detail-list">
              <a href={`mailto:${contactEmail}`}><span className="contact-detail-icon"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v.217l-8 4.8-8-4.8V4Zm0 1.383v6.817a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5.383l-7.484 4.49a1 1 0 0 1-1.032 0L0 5.383Z" /></svg></span><span><small>Email us</small></span></a>
              <a href="tel:+13103413870"><span className="contact-detail-icon"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.885.511a1.745 1.745 0 0 1 2.61.163l1.419 1.773c.32.4.376.967.14 1.421l-.682 1.365a.678.678 0 0 0 .145.797l2.457 2.457a.678.678 0 0 0 .797.145l1.365-.682a1.745 1.745 0 0 1 1.42.14l1.774 1.42a1.745 1.745 0 0 1 .163 2.61l-.638.638c-.99.99-2.447 1.261-3.74.697-2.401-1.047-4.56-2.706-6.314-4.46-1.754-1.754-3.413-3.913-4.46-6.314-.564-1.293-.293-2.75.697-3.74l.638-.638Z" /></svg></span><span><small>Call us</small></span></a>
              <div><span className="contact-detail-icon"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10Zm0-7.5A2.5 2.5 0 1 1 8 3.5a2.5 2.5 0 0 1 0 5Z" /></svg></span><span><small>Based in</small><strong>Ranchi</strong></span></div>
            </div>
          </aside>

          <form className="contact-form" onSubmit={submitMessage}>
            <div className="contact-form-heading">
              <div><p className="section-kicker">Send a message</p><h2>How can we help?</h2></div>
              <span aria-hidden="true"><i className="fa-regular fa-paper-plane" /></span>
            </div>
            <div className="contact-form-grid">
              <div className="contact-field">
                <label htmlFor="contact-name">Your name</label>
                <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="e.g. Alex Morgan" required maxLength={120} />
              </div>
              <div className="contact-field">
                <label htmlFor="contact-email">Email address</label>
                <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} />
              </div>
              <div className="contact-field contact-field-wide">
                <label htmlFor="contact-topic">What is this about? <span>(optional)</span></label>
                <select id="contact-topic" name="topic" defaultValue="">
                  <option value="">Choose a topic</option>
                  <option value="Donating">Donating</option>
                  <option value="Volunteering">Volunteering</option>
                  <option value="NGO partnership">NGO partnership</option>
                  <option value="Other enquiry">Other enquiry</option>
                </select>
              </div>
              <div className="contact-field contact-field-wide">
                <label htmlFor="contact-message">Your message</label>
                <textarea id="contact-message" name="message" rows="5" placeholder="Tell us a little about how we can help…" required maxLength={4000} />
              </div>
            </div>
            <div className="contact-form-bottom">
              <button className="btn btn-solid" type="submit">Open email to send <span aria-hidden="true">→</span></button>
              <p>We’ll open your email app with the details filled in.</p>
            </div>
            {feedback && <p className="contact-feedback" role="status">{feedback}</p>}
          </form>
        </div>
      </section>
    </main>
  );
}
