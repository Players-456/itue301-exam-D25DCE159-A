import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function LoginPage() {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (register) {
        await api.post("/auth/register", {
          name,
          email,
          password,
          phone
        });

        setRegister(false);
        setMessage("Registration successful. Please login.");
      } else {
        const { data } = await api.post("/auth/login", {
          email,
          password
        });

        login(data.customer, data.token);

        navigate(
          data.customer.role === "agent"
            ? "/agent"
            : "/my-parcels"
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Request failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-card">
      <h1>SwiftParcel</h1>

      <p>Book and track your courier parcels.</p>

      <h2>{register ? "Register" : "Login"}</h2>

      <form onSubmit={handleSubmit}>
        {register && (
          <>
            <label>Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </>
        )}

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        <button disabled={loading}>
          {loading
            ? "Please wait..."
            : register
            ? "Register"
            : "Login"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <button
        className="secondary"
        onClick={() => {
          setRegister(!register);
          setError("");
          setMessage("");
        }}
      >
        {register
          ? "Already registered? Login"
          : "New customer? Register"}
      </button>
    </div>
  );
}