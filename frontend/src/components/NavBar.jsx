import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        SwiftParcel
      </Link>

      <div className="nav-links">
        {!token && <Link to="/">Login</Link>}

        {token && role === "customer" && (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}

        {token && role === "agent" && (
          <Link to="/agent">Agent Panel</Link>
        )}

        {token && (
          <>
            <span>{customer?.name}</span>

            <button
              className="logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}