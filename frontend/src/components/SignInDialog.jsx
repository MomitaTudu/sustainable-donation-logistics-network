import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoginForm from "./LoginForm.jsx";

/** The "Sign in" pop-up opened from the navbar. */
export default function SignInDialog() {
  const { user, signInOpen, signInDestination, closeSignIn } = useAuth();
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (signInOpen && !dialog.open) dialog.showModal();
    if (!signInOpen && dialog.open) dialog.close();
  }, [signInOpen]);

  if (user) return null;

  return (
    <dialog ref={ref} className="modal" aria-labelledby="signinTitle"
            onClose={closeSignIn}
            onClick={(e) => e.target === ref.current && closeSignIn()}>
      <button className="modal-close" type="button" onClick={closeSignIn} aria-label="Close">&times;</button>
      <h2 id="signinTitle">Welcome back</h2>
      <LoginForm onSuccess={() => { closeSignIn(); navigate(signInDestination || "/dashboard"); }} onLink={closeSignIn} />
    </dialog>
  );
}

