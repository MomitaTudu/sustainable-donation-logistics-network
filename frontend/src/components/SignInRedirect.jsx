import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/** Keeps old /login links working by opening the navbar sign-in dialog. */
export default function SignInRedirect() {
  const { openSignIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    openSignIn(location.state?.from || "/dashboard");
    navigate("/", { replace: true });
  }, [location.state, navigate, openSignIn]);

  return null;
}
