import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { parseError } from "../api";

export default function Footer() {
  const footerRef = useRef(null);
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 560px)");
    const syncSections = () => {
      footerRef.current?.querySelectorAll(".footer-col").forEach((section) => {
        section.open = !mobileQuery.matches;
      });
    };

    syncSections();
    mobileQuery.addEventListener("change", syncSections);
    return () => mobileQuery.removeEventListener("change", syncSections);
  }, []);

  const subscribe = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/subscribe/", { email });
      setNote(data.detail);
      setEmail("");
    } catch (err) {
      const { fields, general } = parseError(err);
      setNote(fields.email || general);
    }
  };

  return (
    <footer className="site-footer">
      <div className="wrap" ref={footerRef}>
        <div className="foot-grid">
          <details open className="footer-col footer-col-brand">
            <summary>Donation Network</summary>
            <p>A community network that moves surplus food and clothes to people who need them, with volunteers doing the last mile.</p>
            <div className="social">
              <a className="social-icon" href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Open Facebook">
                f
              </a>
              <a className="social-icon social-icon-x" href="https://x.com/" target="_blank" rel="noopener noreferrer" aria-label="Open X">
                X
              </a>
              <a className="social-icon" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Open Instagram">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle className="social-icon__dot" cx="17.5" cy="6.5" r="1" />
                </svg>
              </a>
              <a className="social-icon" href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="Open YouTube">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
              <a className="social-icon social-icon-linkedin" href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="Open LinkedIn">
                in
              </a>
            </div>
          </details>
          <details open className="footer-col footer-col-explore">
            <summary>Explore</summary>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/activity">Activity</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/register">Join the network</Link></li>
            </ul>
          </details>
          <details open className="footer-col footer-col-newsletter">
            <summary>Monthly update</summary>
            <p>One short email a month on what was saved and where.</p>
            <form className="sub" onSubmit={subscribe}>
              <input type="email" placeholder="Your email" aria-label="Email address" required
                     value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit">Join</button>
            </form>
            {note && <p role="status" style={{ marginTop: ".5rem" }}>{note}</p>}
          </details>
          <details open className="footer-col footer-col-contact">
            <summary>Reach us</summary>
            <div className="footer-contact">
              <a href="mailto:info@donationnetwork.com" aria-label="Email Donation Network">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v.217l-8 4.8-8-4.8V4Zm0 1.383v6.817a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5.383l-7.484 4.49a1 1 0 0 1-1.032 0L0 5.383Z" /></svg>
                <span>info@donationnetwork.com</span>
              </a>
              <a href="tel:+13103413870" aria-label="Call Donation Network">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.885.511a1.745 1.745 0 0 1 2.61.163l1.419 1.773c.32.4.376.967.14 1.421l-.682 1.365a.678.678 0 0 0 .145.797l2.457 2.457a.678.678 0 0 0 .797.145l1.365-.682a1.745 1.745 0 0 1 1.42.14l1.774 1.42a1.745 1.745 0 0 1 .163 2.61l-.638.638c-.99.99-2.447 1.261-3.74.697-2.401-1.047-4.56-2.706-6.314-4.46-1.754-1.754-3.413-3.913-4.46-6.314-.564-1.293-.293-2.75.697-3.74l.638-.638Z" /></svg>
                <span>+1 (310) 341-3870</span>
              </a>
            </div>
          </details>
        </div>
        <p className="copy">&copy; {new Date().getFullYear()} Donation Network. Helping useful goods reach the people who need them.</p>
      </div>
    </footer>
  );
}
