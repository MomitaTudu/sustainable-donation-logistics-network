import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="auth">
      <div className="wrap">
        <div className="auth-card">
          <h1>Page not found</h1>
          <p className="lead">That address does not exist. It may have moved.</p>
          <Link className="btn btn-solid" to="/">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
