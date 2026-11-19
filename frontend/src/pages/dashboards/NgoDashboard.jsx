import { useCallback, useEffect, useState } from "react";
import api, { parseError } from "../../api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import DashShell, { Card, Details } from "./DashShell.jsx";

export default function NgoDashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [claimingId, setClaimingId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    const [donationsResponse, deliveriesResponse] = await Promise.all([
      api.get("/donations/"),
      api.get("/logistics/deliveries/"),
    ]);
    return {
      donations: donationsResponse.data,
      deliveries: deliveriesResponse.data,
    };
  }, []);

  const loadDashboardData = useCallback(async () => {
    try {
      const data = await fetchDashboardData();
      setDonations(data.donations);
      setDeliveries(data.deliveries);
      setLoadError("");
    } catch (error) {
      setLoadError(parseError(error).general || "Could not load donations and delivery details.");
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      fetchDashboardData()
        .then((data) => {
          if (active) {
            setDonations(data.donations);
            setDeliveries(data.deliveries);
            setLoadError("");
          }
        })
        .catch((error) => {
          if (active) {
            setLoadError(parseError(error).general || "Could not load donations and delivery details.");
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };
    refresh();
    const refreshInterval = window.setInterval(refresh, 15000);
    return () => {
      active = false;
      window.clearInterval(refreshInterval);
    };
  }, [fetchDashboardData]);

  const claimDonation = async (id) => {
    setClaimingId(id);
    setActionError("");
    try {
      await api.post(`/donations/${id}/claim/`);
      await loadDashboardData();
    } catch (error) {
      setActionError(parseError(error).general || "Could not claim this donation.");
    } finally {
      setClaimingId(null);
    }
  };

  const availableDonations = donations.filter((donation) => donation.status === "available");
  const formatDate = (value) => value ? new Date(value).toLocaleString() : null;

  const renderLoadState = (emptyMessage) => {
    if (loading) return <p>Loading donations…</p>;
    if (loadError) {
      return (
        <>
          <p className="flash" role="alert">{loadError}</p>
          <button className="btn btn-ghost" type="button" onClick={loadDashboardData}>
            Try again
          </button>
        </>
      );
    }
    if (!emptyMessage) return null;
    return <p className="muted">{emptyMessage}</p>;
  };

  const renderDonations = (items) => {
    const emptyState = renderLoadState(items.length ? "" : "Nothing available right now.");
    if (loading || loadError || !items.length) return emptyState;
    return (
      <ul>
        {items.map((donation) => (
          <li key={donation.id}>
            <strong>{donation.title}</strong>
            {" — "}
            {donation.quantity} {donation.unit}
            {" · "}
            {donation.category}
            {" · "}
            <button
              className="btn btn-solid"
              type="button"
              disabled={!user.is_verified || claimingId !== null}
              onClick={() => claimDonation(donation.id)}
            >
              {claimingId === donation.id ? "Claiming…" : "Claim"}
            </button>
          </li>
        ))}
      </ul>
    );
  };

  const renderDeliveries = () => {
    const emptyState = renderLoadState("You haven’t claimed any donations yet.");
    if (loading || loadError || !deliveries.length) return emptyState;
    return (
      <ul>
        {deliveries.map((delivery) => {
          const donation = delivery.donation;
          return (
            <li key={delivery.id}>
              <strong>{donation.title}</strong>
              {" — "}
              {donation.quantity} {donation.unit} · {donation.category}
              <p>Pickup address: {donation.pickup_address}</p>
              <p>Status: {delivery.status.replaceAll("_", " ")}</p>
              <p>Volunteer: {delivery.volunteer_name || "Waiting for a volunteer"}</p>
              {delivery.picked_at && <p>Picked up: {formatDate(delivery.picked_at)}</p>}
              {delivery.delivered_at && <p>Delivered: {formatDate(delivery.delivered_at)}</p>}
            </li>
          );
        })}
      </ul>
    );
  };

  const badge = (
    <span className={`badge ${user.is_verified ? "ok" : "wait"}`}>
      {user.is_verified ? "Verified" : "Awaiting verification"}
    </span>
  );
  return (
    <DashShell badge={badge}>
      {!user.is_verified && (
        <div className="notice info">
          We are checking your organisation's details. You can look around now, and claim donations once an admin verifies you.
        </div>
      )}
      {actionError && <p className="flash" role="alert">{actionError}</p>}
      <div className="dash-grid">
        <Card title="Available near you">
          <p>Food and clothes waiting to be claimed.</p>
          {!user.is_verified ? (
            <span className="muted">Opens after verification</span>
          ) : renderDonations(availableDonations)}
        </Card>
        <Card title="Claimed by you">
          <p>Track pickups and deliveries to your organisation.</p>
          {renderDeliveries()}
        </Card>
        <Details user={user} />
      </div>
    </DashShell>
  );
}
