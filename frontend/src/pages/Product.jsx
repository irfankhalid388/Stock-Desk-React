import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function Products(){
    const { user } = useAuth();
  const isAdmin = user?.role === "admin";
    const [products,setproducts]=useState([])
    const [loading,setlaoding]=useState(true)
    const [error,seterror]=useState('')
    const[page,setPage]=useState(1)
    const [pages,setPages]=useState(1)
    
    useEffect(()=>{
async function handleproduct(e) {
try{
    setlaoding(true)
const data=await api.get(`/api/products?page=${page}`)
setproducts(data.rows)
setPages(data.pages)
}   
catch(err){
seterror(err)
} 
finally{
    setlaoding(false)
}
}
    },[page])
 async function handledelte(id) {
     if (!window.confirm("Delete this product? This cannot be undone.")) return;
     seterror('')
    try{
await api.del(`/api/products/${id}`)
setproducts((e)=>e.filter((p)=>p.id!==id))
    }
    catch(err){
        seterror(err.message)
    }
    
 }   
  if(loading) return <p>loading...</p>
  return(
    <div>
    <h1>Products</h1>
    {isAdmin &&  <Link to="/products/new">+ Add product</Link>}
    {error && <p style={{ color: "crimson" }}>{error}</p>}
    {products.length===0?(<p>no products found</p>):(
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
                {rows.map((p)=>(
                    <tr key={p.id}>
                     <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.category_name || p.category_id}</td>
                <td>{p.sale_price}</td>
                {isAdmin && <td>{p.cost_price}</td>}
                <td>{p.quantity}</td>
                <td>{p.reorder_level}</td>
                {isAdmin &&
                (
                    <td>
                    <Link to={`/products/${p.id}/edit`}>Edit</Link>{" | "}
                    <button onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                )}
                    </tr>
                ))}
            </tbody>
        </table>
    )}

    <button diabled={page<1} onClick={() => setPage((prev) => prev - 1)}>previous</button>
    <span> Page {page} of {pages} </span>
    <button disabled={page >= pages} onClick={() => setPage((prev) => prev + 1)}>next</button>
    </div>

);
}