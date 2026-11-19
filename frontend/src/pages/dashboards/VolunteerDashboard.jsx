import { useCallback, useEffect, useState } from "react";
import api, { parseError } from "../../api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import DashShell, { Card, Details } from "./DashShell.jsx";

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const fetchDeliveries = useCallback(async () => {
    const { data } = await api.get("/logistics/deliveries/");
    return data;
  }, []);

  const loadDeliveries = useCallback(async () => {
    try {
      setDeliveries(await fetchDeliveries());
      setLoadError("");
    } catch (error) {
      setLoadError(parseError(error).general || "Could not load deliveries.");
    } finally {
      setLoading(false);
    }
  }, [fetchDeliveries]);

  useEffect(() => {
    let active = true;
    fetchDeliveries()
      .then((data) => {
        if (active) setDeliveries(data);
      })
      .catch((error) => {
        if (active) setLoadError(parseError(error).general || "Could not load deliveries.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchDeliveries]);

  const updateDelivery = async (delivery, action) => {
    setBusyId(delivery.id);
    setActionError("");
    try {
      if (action === "claim") {
        await api.post(`/logistics/deliveries/${delivery.id}/claim/`);
      } else {
        await api.post(`/logistics/deliveries/${delivery.id}/status/`, { status: action });
      }
      await loadDeliveries();
    } catch (error) {
      setActionError(parseError(error).general || "Could not update this delivery.");
    } finally {
      setBusyId(null);
    }
  };

  const openPickups = deliveries.filter(
    (delivery) => !delivery.volunteer && delivery.status === "assigned",
  );
  const myDeliveries = deliveries.filter((delivery) => delivery.volunteer === user.id);
  const formatDate = (value) => value ? new Date(value).toLocaleString() : null;

  const renderLoadingOrError = () => {
    if (loading) return <p>Loading deliveries…</p>;
    if (loadError) {
      return (
        <>
          <p className="flash" role="alert">{loadError}</p>
          <button className="btn btn-ghost" type="button" onClick={loadDeliveries}>
            Try again
          </button>
        </>
      );
    }
    return null;
  };

  const renderDelivery = (delivery, isMine = false) => {
    const donation = delivery.donation;
    return (
      <li key={delivery.id}>
        <strong>{donation.title}</strong>
        {" — "}
        {donation.quantity} {donation.unit}
        {" · "}
        {isMine && donation.pickup_address
          ? `Pickup: ${donation.pickup_address}`
          : "Pickup address shared after accepting"}
        {" · "}
        NGO: {delivery.ngo_name}
        {isMine && (
          <>
            <p>Status: {delivery.status.replaceAll("_", " ")}</p>
            {delivery.picked_at && <p>Picked up: {formatDate(delivery.picked_at)}</p>}
            {delivery.delivered_at && <p>Delivered: {formatDate(delivery.delivered_at)}</p>}
          </>
        )}
        {!isMine && (
          <button
            className="btn btn-solid"
            type="button"
            disabled={busyId !== null}
            onClick={() => updateDelivery(delivery, "claim")}
          >
            {busyId === delivery.id ? "Accepting…" : "Accept pickup"}
          </button>
        )}
        {isMine && delivery.status === "assigned" && (
          <button
            className="btn btn-solid"
            type="button"
            disabled={busyId !== null}
            onClick={() => updateDelivery(delivery, "picked_up")}
          >
            {busyId === delivery.id ? "Updating…" : "Mark picked up"}
          </button>
        )}
        {isMine && delivery.status === "picked_up" && (
          <button
            className="btn btn-solid"
            type="button"
            disabled={busyId !== null}
            onClick={() => updateDelivery(delivery, "delivered")}
          >
            {busyId === delivery.id ? "Updating…" : "Mark delivered"}
          </button>
        )}
      </li>
    );
  };

  return (
    <DashShell>
      {actionError && <p className="flash" role="alert">{actionError}</p>}
      <div className="dash-grid">
        <Card title="Pickups near you">
          <p>Accept a delivery and complete the last mile.</p>
          {renderLoadingOrError()}
          {!loading && !loadError && (
            openPickups.length ? (
              <ul>{openPickups.map((delivery) => renderDelivery(delivery))}</ul>
            ) : <p className="muted">No open pickups right now.</p>
          )}
        </Card>
        <Card title="My deliveries">
          <p>Your completed handoffs will be listed here.</p>
          {renderLoadingOrError()}
          {!loading && !loadError && (
            myDeliveries.length ? (
              <ul>{myDeliveries.map((delivery) => renderDelivery(delivery, true))}</ul>
            ) : <p className="muted">You haven’t accepted any deliveries yet.</p>
          )}
        </Card>
        <Details user={user} />
      </div>
    </DashShell>
  );
}
