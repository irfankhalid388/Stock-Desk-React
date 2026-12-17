import { useState } from "react";
import { api } from "../api/api";

// reasons are fixed at the backend validate.js
const REASONS = [
  { value: "purchase", label: "Purchase (new stock arrived)" },
  { value: "sale", label: "Sale (manual)" },
  { value: "return", label: "Return" },
  { value: "adjustment", label: "Adjustment (correction)" },
];

function errorText(err) {
  return err.status
    ? err.message
    : "Could not reach the server. Please try again.";
}

export default function StockAdjustPanel({ product, onDone, onCancel }) {
  const [changeQty, setChangeQty] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      await api.post(`/api/products/${product.id}/adjust`, {
        change_qty: Number(changeQty),
        reason,
        note: note.trim(),
      });
      onDone(); // parent closes the panel and reloads the list
    } catch (err) {
      const hasFieldErrors = Object.keys(err.fieldErrors || {}).length > 0;
      if (err.status === 422 && hasFieldErrors) {
        setFieldErrors(err.fieldErrors);
      } else if (err.status === 422) {
        setError("Not enough stock for this change, or the product no longer exists.");
      } else {
        setError(errorText(err));
      }
      setSubmitting(false); // only on failure: on success the panel is already closed
    }
  }

  return (
    <div style={{ marginTop: 20, border: "1px solid #ccc", padding: 10 }}>
      <h3>Adjust stock: {product.name}</h3>
      <p>Current quantity: {product.quantity}</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="change_qty">Change </label>
        <input
          id="change_qty"
          type="number"
          step="1"
          value={changeQty}
          onChange={(e) => setChangeQty(e.target.value)}
        />
        {fieldErrors.change_qty && <p style={{ color: "red" }}>{fieldErrors.change_qty}</p>}

        <label htmlFor="reason">Reason</label>
        <select id="reason" value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="">-- Select reason --</option>
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        {fieldErrors.reason && <p style={{ color: "red" }}>{fieldErrors.reason}</p>}

        <label htmlFor="note">Note (optional)</label>
        <input
          id="note"
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        {fieldErrors.note && <p style={{ color: "red" }}>{fieldErrors.note}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}