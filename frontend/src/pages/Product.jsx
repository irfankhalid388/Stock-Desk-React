import StockAdjustPanel from '../components/StockAdjustPanel'
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function Products() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search,setsearch]=useState('')
  const[debouncesearch,setdebouncesearch]=useState('')
  const [refresh,setrefresh]=useState(0)
  const [categoryNames, setCategoryNames] = useState({}); // NEW
  const [adjusting, setAdjusting] = useState(null); // NEW: the product being adjusted
   // NEW: category names (the products list only sends category_id)
  useEffect(() => {
    async function loadCategories() {
      try {
        const list = await api.get("/api/categories");
        const names = {};
        list.forEach((c) => {
          names[c.id] = c.name;
        });
        setCategoryNames(names);
      } catch {
        // names are optional: the table falls back to the id
      }
    }
    loadCategories();
  }, []);


  // search
  useEffect(()=>{
    const timer=setTimeout(() => {
      setdebouncesearch(search)
      setPage(1)
    },400 );
    return()=> clearTimeout(timer)
  },[search])

  // LIST: load the products whenever the page number changes
  useEffect(() => {
    let cancelled=false
    async function loadProducts() {
      try {
        
        setLoading(true);
        const data = await api.get(`/api/products?search=${encodeURIComponent(debouncesearch)}&page=${page}`);
        if(cancelled) return
        setProducts(data.rows);
        setPages(data.pages);
        setError("");
      } catch (err) {
        if(!cancelled){
        setError(err.status ? err.message : "Could not reach the server. Please try again.")};
      } finally {
        if(!cancelled){
        setLoading(false)};
      }
    }
    loadProducts();
    return()=>{
      cancelled=true
    }
  }, [page,debouncesearch,refresh]);

  // DELETE
  async function handleDelete(id) {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setError("");
    try {
      await api.del(`/api/products/${id}`);
        if (adjusting && adjusting.id === id) setAdjusting(null);
      if(products.length===1 && page>1){
        setPage((prev)=>prev-1)
      }
      else{
        setrefresh((k)=>k+1)
      }
    } catch (err) {
      setError(err.status ? err.message : "Could not reach the server. Please try again.");
    }
  }
return (
    <div>
      <h1>Products</h1>
      {isAdmin && <Link to="/products/new">+ Add product</Link>}

      {/* SEARCH: outside the loading check, so it never disappears while typing */}
      <div>
        <label htmlFor="search">Search</label>
        <input
          id="search"
          type="text"
          placeholder="Search by name or SKU"
          value={search}
          onChange={(e) => setsearch(e.target.value)}
        />
      </div>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {loading ? (
        <p>loading...</p>
      ) : products.length === 0 ? (
        <p>no products found</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Category</th>
              <th>Sale price</th>
              {isAdmin && <th>Cost price</th>}
              <th>Qty</th>
              <th>Reorder level</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{categoryNames[p.category_id] ?? p.category_id}</td>
                <td>{p.sale_price}</td>
                {isAdmin && <td>{p.cost_price}</td>}
                <td>{p.quantity}</td>
                <td>{p.reorder_level}</td>
                {isAdmin && (
                  <td>
                    <Link to={`/products/${p.id}/edit`}>Edit</Link>
                    {" | "}
                    <button onClick={() => handleDelete(p.id)}>Delete</button>
                    {" | "}
                    <button onClick={() => setAdjusting(p)}>Stock adjust</button> 
                  </td>
                )}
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

      {/* NEW: the panel sits outside the table, so a reload never hides it */}
      {adjusting && (
        <StockAdjustPanel
          key={adjusting.id}
          product={adjusting}
          onDone={() => {
            setAdjusting(null);
            setrefresh((k) => k + 1);
          }}
          onCancel={() => setAdjusting(null)}
        />
      )}
    </div>
  );
}