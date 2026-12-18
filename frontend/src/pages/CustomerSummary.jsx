import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

function errorText(err) {
  return err.status ? err.message : "Could not reach the server. Please try again.";
}

export default function CustomerSummary() {
  // all hooks first, before any return
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { id } = useParams(); // from /customers/:id/summary

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  // load the summary when the page opens (admin only)
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    async function loadSummary() {
      try {
        const data = await api.get(`/api/customers/${id}/summary`);
        if (cancelled) return;
        setSummary(data);
      } catch (err) {
        if (cancelled) return;
        if (err.status === 404) setNotFound(true);
        else setError(errorText(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadSummary();

    return () => {
      cancelled = true;
    };
  }, [id, isAdmin]);

  // staff cannot see this page
  if (!isAdmin) return <Navigate to="/customers" replace />;

  if (loading) return <p>loading...</p>;

  if (notFound) {
    return (
      <div>
        <p>Customer not found.</p>
        <Link to="/customers">Back to customers</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <p style={{ color: "red" }}>{error}</p>
        <Link to="/customers">Back to customers</Link>
      </div>
    );
  }

  return (
    <div>
      <h1>Customer summary</h1>

      <table>
        <tbody>
          <tr>
            <th>Name</th>
            <td>{summary.name}</td>
          </tr>
          <tr>
            <th>Email</th>
            <td>{summary.email || "-"}</td>
          </tr>
          <tr>
            <th>Phone</th>
            <td>{summary.phone || "-"}</td>
          </tr>
          <tr>
            <th>Address</th>
            <td>{summary.address || "-"}</td>
          </tr>
          <tr>
            <th>Total invoices</th>
            <td>{summary.invoice_count}</td>
          </tr>
          <tr>
            <th>Total spent</th>
            <td>{Number(summary.total_spent).toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <Link to={`/customers/${id}/edit`}>Edit customer</Link>
      {" | "}
      <Link to="/customers">Back to customers</Link>
    </div>
  );
}