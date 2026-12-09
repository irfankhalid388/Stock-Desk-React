import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/api";

// Chooses the message to show, based on what kind of failure it was
function messageFor(err) {
  if (!err.status) return "Could not reach the server. Please try again.";

  if (err.status === 422) {
    const text = Object.values(err.fieldErrors || {}).join(". ");
    return text || "Please check your details.";
  }
  if (err.status === 409) return "This email is already registered.";
  if (err.status === 429) return "Too many attempts. Please wait a minute and try again.";
  return err.message; // 403 (registration closed) and everything else
}

export default function Signup() {
  // all hooks first, before any return
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // still checking if someone is logged in: show nothing yet
  if (loading) return null;

  // already logged in: no reason to sign up
  if (user) return <Navigate to="/" replace />;

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.post("/api/auth/register", { name, email, password });
      // register does not log the user in, so send them to the login page
      navigate("/login");
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1>Sign up</h1>

      <form onSubmit={handleSignup}>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Signing up..." : "Sign up"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <p>
        Already have an account? <Link to="/login">Login now</Link>
      </p>
    </div>
  );
}