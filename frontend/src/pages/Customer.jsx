import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function Customers() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // search: wait 400ms after the user stops typing, then go back to page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // LIST: load customers when the page or the search changes
  useEffect(() => {
    let cancelled = false;

    async function loadCustomers() {
      try {
        setLoading(true);
        const data = await api.get(
          `/api/customers?search=${encodeURIComponent(debouncedSearch)}&page=${page}`
        );
        if (cancelled) return;
        setCustomers(data.rows);
        setPages(data.pages);
        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(err.status ? err.message : "Could not reach the server. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCustomers();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch]);

  return (
    <div>
      <h1>Customers</h1>
      <Link to="/customers/new">+ Add customer</Link>

      <div>
        <label htmlFor="search">Search</label>
        <input
          id="search"
          type="text"
          placeholder="Search by name, phone, email or id"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {loading ? (
        <p>loading...</p>
      ) : customers.length === 0 ? (
        <p>no customers found</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.phone}</td>
                <td>{c.email}</td>
                <td>{c.address}</td>
                <td>
                  <Link to={`/customers/${c.id}/edit`}>Edit</Link>
                  {isAdmin && (
                    <>
                      {" | "}
                      <Link to={`/customers/${c.id}/summary`}>Summary</Link>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button disabled={page <= 1} onClick={() => setPage((prev) => prev - 1)}>
        previous
      </button>
      <span> Page {page} of {pages} </span>
      <button disabled={page >= pages} onClick={() => setPage((prev) => prev + 1)}>
        next
      </button>
    </div>
  );
}