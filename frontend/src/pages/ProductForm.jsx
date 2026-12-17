import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  sku: "",
  name: "",
  category_id: "",
  cost_price: "",
  sale_price: "",
  quantity: "",
  reorder_level: "",
};

function errorText(err) {
  return err.status ? err.message : "Could not reach the server. Please try again.";
}

// Shows the message in red under an input. Shows nothing when there is no message.
function FieldError({ message }) {
  return message ? <p style={{ color: "red" }}>{message}</p> : null;
}

export default function ProductForm() {
  // hooks at the top of the function, before any return
  const { user } = useAuth();
  const { id } = useParams(); // undefined on /products/new
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  // states we need to remember
  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showQtyHint, setShowQtyHint] = useState(false);

  // categories for the dropdown
  useEffect(() => {
    async function loadCategories() {
      try {
        const list = await api.get("/api/categories");
        setCategories(list);
      } catch {
        setError("Could not load categories.");
      }
    }
    loadCategories();
  }, []);

  // edit mode only: load the product and fill the form
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;

    async function loadProduct() {
      try {
        const data = await api.get(`/api/products/${id}`);
        if (cancelled) return;
        const p = data.product;
        setForm({
          sku: p.sku,
          name: p.name,
          category_id: String(p.category_id),
          cost_price: String(p.cost_price),
          sale_price: String(p.sale_price),
          quantity: String(p.quantity),
          reorder_level: String(p.reorder_level),
        });
      } catch (err) {
        if (cancelled) return;
        if (err.status === 404) setNotFound(true);
        else setError(errorText(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  // only admins, loading, and not found
  if (user?.role !== "admin") return <Navigate to="/products" replace />;
  if (loading) return <p>loading...</p>;
  if (notFound) {
    return (
      <div>
        <p>Product not found.</p>
        <Link to="/products">Back to products</Link>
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

    const body = { ...form, sku: form.sku.trim(), name: form.name.trim() };

    try {
      if (isEdit) {
        await api.put(`/api/products/${id}`, body);
      } else {
        await api.post("/api/products", body);
      }
      navigate("/products");
    } catch (err) {
      if (err.status === 422) {
        setFieldErrors(err.fieldErrors || {});
      } else if (err.status === 409) {
        setFieldErrors({ sku: "This SKU already exists." });
      } else if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(errorText(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1>{isEdit ? "Edit product" : "Add product"}</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="sku">SKU</label>
        <input id="sku" name="sku" type="text" value={form.sku} onChange={handleChange} />
        <FieldError message={fieldErrors.sku} />

        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" value={form.name} onChange={handleChange} />
        <FieldError message={fieldErrors.name} />

        <label htmlFor="category_id">Category</label>
        <select
          id="category_id"
          name="category_id"
          value={form.category_id}
          onChange={handleChange}
        >
          <option value="">-- Select category --</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <FieldError message={fieldErrors.category_id} />

        <label htmlFor="cost_price">Cost price</label>
        <input
          id="cost_price"
          name="cost_price"
          type="number"
          step="0.01"
          min="0"
          value={form.cost_price}
          onChange={handleChange}
        />
        <FieldError message={fieldErrors.cost_price} />

        <label htmlFor="sale_price">Sale price</label>
        <input
          id="sale_price"
          name="sale_price"
          type="number"
          step="0.01"
          min="0"
          value={form.sale_price}
          onChange={handleChange}
        />
        <FieldError message={fieldErrors.sale_price} />
<input
  id="quantity"
  name="quantity"
  type="number"
  min="0"
  value={form.quantity}
  onChange={handleChange}
  readOnly={isEdit}
  onFocus={() => setShowQtyHint(true)}
  onBlur={() => setShowQtyHint(false)}
/>
{isEdit && showQtyHint && (
  <p style={{ color: "red" }}>Use Stock adjust to change the quantity.</p>
)}
<FieldError message={fieldErrors.quantity} />

        <label htmlFor="reorder_level">Reorder level</label>
        <input
          id="reorder_level"
          name="reorder_level"
          type="number"
          min="0"
          value={form.reorder_level}
          onChange={handleChange}
        />
        <FieldError message={fieldErrors.reorder_level} />

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Add product"}
        </button>
        <Link to="/products">Cancel</Link>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}