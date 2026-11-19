import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout, openSignIn } = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const menuRef = useRef(null);
  const navRef = useRef(null);
  const navToggleRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const primaryActionLabel = !user
    ? "Donate now"
    : user.role === "volunteer"
      ? "Find pickups"
      : user.role === "ngo"
        ? "Find donations"
        : user.role === "admin"
          ? "Admin dashboard"
          : "Donate now";
  const primaryActionPath = user ? "/dashboard" : "/register";

  useEffect(() => setNavOpen(false), [pathname]);

  useEffect(() => {
    const close = (event) => {
      if (!navOpen || navRef.current?.contains(event.target) || navToggleRef.current?.contains(event.target)) return;
      setNavOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [navOpen]);

  // close the account menu when clicking elsewhere
  useEffect(() => {
    const close = (e) => {
      if (menuRef.current?.open && !menuRef.current.contains(e.target)) menuRef.current.removeAttribute("open");
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const handleLogout = async () => {
    menuRef.current?.removeAttribute("open");
    await logout();
    navigate("/");
  };

  return (
    <header className="site-header">
      <div className="wrap bar">
        <button ref={navToggleRef} className="nav-toggle" aria-label="Menu" aria-expanded={navOpen} aria-controls="mainNav"
                onClick={() => setNavOpen((o) => !o)}>
          <svg className="nav-toggle-icon" viewBox="0 0 16 16" focusable="false" aria-hidden="true">
            <path fillRule="evenodd" d="M5 11.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5m-3 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2m0 4a1 1 0 1 0 0-2 1 1 0 0 0 0 2m0 4a1 1 0 1 0 0-2 1 1 0 0 0 0 2" />
          </svg>
        </button>

        <Link className="brand" to="/" aria-label="Donation Network home">
          <span className="mark" aria-hidden="true">
            <span className="mark-name">DoNate</span>
          </span>
          <span>Donation Network</span>
        </Link>

        <nav ref={navRef} className={`main-nav${navOpen ? " open" : ""}`} id="mainNav" aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/activity">Activity</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          {user && (
            pathname === "/profile"
              ? <NavLink to="/profile">Profile</NavLink>
              : pathname === "/dashboard"
                ? <NavLink to="/dashboard">Dashboard</NavLink>
                : null
          )}
          <Link className="main-nav__donate-mobile" to={primaryActionPath}>{primaryActionLabel}</Link>
        </nav>

        <div className="actions">
          {user ? (
            <details className="account" ref={menuRef}>
              <summary className="btn btn-ghost"><i className="fa-regular fa-user"></i> {user.username}</summary>
              <div className="account-menu">
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/profile">My profile</Link>
                <button type="button" onClick={handleLogout}>Log out</button>
              </div>
            </details>
          ) : (
            <button className="btn btn-ghost sign-in-btn" type="button" onClick={openSignIn}>Login</button>
          )}
          <Link className="btn btn-gold hide-sm" to={primaryActionPath}>{primaryActionLabel}</Link>
        </div>
      </div>
    </header>
  );
}
