import { useEffect, useRef, useState } from "react";
import api, { API_URL, parseError } from "../../api.js";
import DashShell, { Card } from "./DashShell.jsx";

const ADMIN_URL = new URL("/admin/", API_URL).toString();
let sessionRequest;

function establishAdminSession() {
  if (!sessionRequest) {
    sessionRequest = api
      .post("/admin/session/", null, { withCredentials: true })
      .finally(() => {
        sessionRequest = null;
      });
  }
  return sessionRequest;
}

export default function AdminDashboard() {
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const active = useRef(false);

  useEffect(() => {
    active.current = true;
    establishAdminSession()
      .then(() => {
        if (active.current) window.location.replace(ADMIN_URL);
      })
      .catch((requestError) => {
        if (active.current) {
          setError(
            parseError(requestError).general ||
              "Could not open the Django admin interface.",
          );
        }
      });

    return () => {
      active.current = false;
    };
  }, []);

  const retry = async () => {
    setRetrying(true);
    setError("");
    try {
      await establishAdminSession();
      window.location.replace(ADMIN_URL);
    } catch (requestError) {
      setError(
        parseError(requestError).general ||
          "Could not open the Django admin interface.",
      );
      setRetrying(false);
    }
  };

  return (
    <DashShell>
      <div className="admin-dashboard">
        <Card title="Opening Django admin">
          {error ? (
            <>
              <p className="admin-dashboard__error" role="alert">{error}</p>
              <button
                className="btn btn-gold"
                type="button"
                onClick={retry}
                disabled={retrying}
              >
                {retrying ? "Connecting…" : "Try again"}
              </button>
            </>
          ) : (
            <p className="admin-dashboard__loading" role="status">
              Connecting your admin account…
            </p>
          )}
        </Card>
      </div>
    </DashShell>
  );
}
