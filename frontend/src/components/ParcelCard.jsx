const STATUS_COLORS = {
  booked: "#2563eb",
  "in-transit": "#ea580c",
  "out-for-delivery": "#9333ea",
  delivered: "#16a34a",
  cancelled: "#6b7280"
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="card-header">
        <h3>{trackingId}</h3>

        <span
          className="badge"
          style={{
            backgroundColor: STATUS_COLORS[status]
          }}
        >
          {status}
        </span>
      </div>

      {serviceType === "express" && (
        <span className="express-tag">EXPRESS</span>
      )}

      <p>
        <strong>Destination:</strong> {destinationCity}
      </p>

      <p>
        <strong>Weight:</strong> {weightKg} kg
      </p>

      <p>
        <strong>Service:</strong> {serviceType}
      </p>

      <p>
        <strong>Charge:</strong> ₹{charge}
      </p>

      {status === "booked" && (
        <button
          className="danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}