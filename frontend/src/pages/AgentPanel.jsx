import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function AgentPanel() {
  const [trackingId, setTrackingId] = useState("");
  const [status, setStatus] = useState("in-transit");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { logout } = useAuth();
  const navigate = useNavigate();

  async function updateStatus(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const { data } = await api.patch(
        `/parcels/${encodeURIComponent(trackingId.trim())}/status`,
        { status }
      );

      setMessage(
        `${data.parcel.trackingId}: ${data.parcel.status}`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/");
        return;
      }

      setError(
        err.response?.data?.message || "Update failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-card">
      <h1>Agent Panel</h1>
      <p>Delivery agent status update tools.</p>

      <form onSubmit={updateStatus}>
        <label>Tracking ID</label>
        <input
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          required
        />

        <label>Next Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="in-transit">In Transit</option>
          <option value="out-for-delivery">
            Out For Delivery
          </option>
          <option value="delivered">Delivered</option>
        </select>

        <button disabled={loading}>
          {loading ? "Updating..." : "Update Status"}
        </button>
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}