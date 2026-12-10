import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/api";

// Chooses the message to show, based on what kind of failure it was
function messageFor(err) {
  if (!err.status) return "Could not reach the server. Please try again.";

  if (err.status === 422) {
    const text = Object.values(err.fieldErrors || {}).join(". ");
    return text || "Please check your password.";
  }
  if (err.status === 400) {
    return "This reset link is invalid or has expired. Please request a new one.";
  }
  if (err.status === 429) return "Too many attempts. Please wait a minute and try again.";
  return err.message;
}

export default function ResetPassword() {
  // all hooks first, before any return
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // the link looks like /reset-password?token=abc123
  const token = searchParams.get("token");

  // no token in the URL: no point showing the form
  if (!token) {
    return (
      <div>
        <h1>Reset password</h1>
        <p style={{ color: "red" }}>This reset link is invalid.</p>
        <Link to="/forgot-password">Request a new link</Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await api.post("/api/auth/reset-password", { token, newPassword });
      setMessage(data.message || "Password updated. Please log in.");
      // let the user read the message, then go to login
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1>Set new password</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="newPassword">New password</label>
        <input
          id="newPassword"
          type="password"
          placeholder="New password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <small>At least 8 characters, one capital letter and one number.</small>

        {/* stays disabled after success */}
        <button type="submit" disabled={submitting || message !== ""}>
          {submitting ? "Updating..." : "Update password"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      <Link to="/login">Back to login</Link>
    </div>
  );
}