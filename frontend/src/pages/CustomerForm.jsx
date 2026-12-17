import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

function errorText(err) {
  return err.status ? err.message : "Could not reach the server. Please try again.";
}

// Shows the message in red under an input. Shows nothing when there is no message.
function FieldError({ message }) {
  return message ? <p style={{ color: "red" }}>{message}</p> : null;
}

export default function CustomerForm() {
  // hooks at the top of the function, before any return
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { id } = useParams(); // undefined on /customers/new
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // edit mode only (admin only): load the customer and fill the form
  useEffect(() => {
    if (!isEdit || !isAdmin) return;
    let cancelled = false;

    async function loadCustomer() {
      try {
        const c = await api.get(`/api/customers/${id}`);
        if (cancelled) return;
        setForm({
          name: c.name ?? "",
          phone: c.phone ?? "",
          email: c.email ?? "",
          address: c.address ?? "",
        });
      } catch (err) {
        if (cancelled) return;
        if (err.status === 404) setNotFound(true);
        else setError(errorText(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCustomer();

    return () => {
      cancelled = true;
    };
  }, [id, isEdit, isAdmin]);

  // adding is open to everyone, editing is admin only
  if (isEdit && !isAdmin) return <Navigate to="/customers" replace />;
  if (loading) return <p>loading...</p>;
  if (notFound) {
    return (
      <div>
        <p>Customer not found.</p>
        <Link to="/customers">Back to customers</Link>
      </div>
    );
  }

  // one handler for every input: the input's name tells which field changed
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);

    const body = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
    };

    try {
      if (isEdit) {
        await api.put(`/api/customers/${id}`, body);
      } else {
        await api.post("/api/customers", body);
      }
      navigate("/customers");
    } catch (err) {
      if (err.status === 422) {
        setFieldErrors(err.fieldErrors || {});
      } else if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(errorText(err)); // includes 403 "You do not have permission"
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1>{isEdit ? "Edit customer" : "Add customer"}</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" value={form.name} onChange={handleChange} />
        <FieldError message={fieldErrors.name} />

        <label htmlFor="phone">Phone</label>
        <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
        <FieldError message={fieldErrors.phone} />

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
        <FieldError message={fieldErrors.email} />

        <label htmlFor="address">Address</label>
        <input id="address" name="address" type="text" value={form.address} onChange={handleChange} />
        <FieldError message={fieldErrors.address} />

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Add customer"}
        </button>
        <Link to="/customers">Cancel</Link>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}