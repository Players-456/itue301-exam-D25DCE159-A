import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";
import api from "../api";

const STATUSES = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled"
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [actionError, setActionError] = useState("");

  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role !== "customer") {
      setLoading(false);
      return;
    }

    async function fetchParcels() {
      try {
        setLoading(true);

        const { data } = await api.get("/parcels/my", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setParcels(data.parcels);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate("/");
          return;
        }

        setError(
          "Unable to load your parcels. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchParcels();
  }, [token, role, logout, navigate]);

  async function handleCancel(trackingId) {
    if (!window.confirm("Cancel this parcel?")) {
      return;
    }

    setActionError("");

    try {
      const { data } = await api.patch(
        `/parcels/${trackingId}/cancel`
      );

      setParcels((previous) =>
        previous.map((parcel) =>
          parcel.trackingId === trackingId
            ? data.parcel
            : parcel
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/");
        return;
      }

      setActionError(
        err.response?.data?.message || "Cancellation failed"
      );
    }
  }

  // Client-side derived filter
  const filteredParcels =
    filter === "All"
      ? parcels
      : parcels.filter(
          (parcel) => parcel.status === filter
        );

  if (role !== "customer") {
    return (
      <div className="container">
        <h2>Customer parcels</h2>
        <p>This page is for customer accounts.</p>
        {role === "agent" && (
          <Link to="/agent">Open Agent Panel</Link>
        )}
      </div>
    );
  }

  if (loading) {
    return <p className="loading">Loading your parcels...</p>;
  }

  if (error) {
    return <p className="error center">{error}</p>;
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p>Track and manage your courier bookings.</p>
        </div>

        <Link className="button-link" to="/book">
          + Book Parcel
        </Link>
      </div>

      <div className="filter-row">
        <label>Filter by status:</label>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <span>{filteredParcels.length} parcel(s)</span>
      </div>

      {actionError && (
        <p className="error">{actionError}</p>
      )}

      <div className="parcel-grid">
        {filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>

      {filteredParcels.length === 0 && (
        <p className="empty">No parcels found.</p>
      )}
    </main>
  );
}