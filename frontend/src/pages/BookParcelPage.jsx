import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState("standard");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [trackingId, setTrackingId] = useState("");

  const { logout } = useAuth();
  const navigate = useNavigate();

  // Derived value: not stored in state
  const estimate = Math.round(
    (50 + 20 * Number(weightKg)) *
    (serviceType === "express" ? 1.5 : 1)
  );

  useEffect(() => {
    async function fetchHubs() {
      try {
        const { data } = await api.get("/hubs");
        setHubs(data.hubs);
      } catch {
        setError("Unable to load hubs");
      } finally {
        setLoading(false);
      }
    }

    fetchHubs();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    setSubmitting(true);
    setError("");
    setTrackingId("");

    try {
      const { data } = await api.post("/parcels", {
        originHubId,
        destinationCity,
        weightKg: Number(weightKg),
        serviceType
      });

      setTrackingId(data.trackingId);

      setDestinationCity("");
      setWeightKg(1);
      setServiceType("standard");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/");
        return;
      }

      setError(
        err.response?.data?.message || "Booking failed"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="loading">Loading hubs...</p>;
  }

  return (
    <div className="form-card">
      <h2>Book a Parcel</h2>

      <form onSubmit={handleSubmit}>
        <label>Origin Hub</label>

        <select
          value={originHubId}
          onChange={(e) => setOriginHubId(e.target.value)}
          required
        >
          <option value="">Select hub</option>

          {hubs.map((hub) => (
            <option
              key={hub._id}
              value={hub._id}
              disabled={!hub.isOperational}
            >
              {hub.name} - {hub.city}
              {!hub.isOperational ? " (Closed)" : ""}
            </option>
          ))}
        </select>

        <label>Destination City</label>
        <input
          value={destinationCity}
          onChange={(e) =>
            setDestinationCity(e.target.value)
          }
          required
        />

        <label>Weight (kg)</label>
        <input
          type="number"
          min="0.1"
          max="30"
          step="0.1"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          required
        />

        <label>Service Type</label>
        <select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <div className="estimate">
          Estimated charge: ₹{estimate}
        </div>

        <button disabled={submitting}>
          {submitting ? "Booking..." : "Book Parcel"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {trackingId && (
        <div className="success">
          <strong>Parcel booked successfully!</strong>
          <p>Tracking ID: {trackingId}</p>

          <button onClick={() => navigate("/my-parcels")}>
            View My Parcels
          </button>
        </div>
      )}
    </div>
  );
}