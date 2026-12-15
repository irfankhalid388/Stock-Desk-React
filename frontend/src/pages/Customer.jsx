import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function Customer(){
    const {user}=useAuth()
  const[Customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search,setsearch]=useState('')
  const[debouncesearch,setdebouncesearch]=useState('')
  const [refresh,setrefresh]=useState(0)

//   search
useEffect(()=>{
    let timer=setTimeout(() => {
        debouncesearch(search)
        setPage(1)
    }, 400);
    return()=>clearTimeout(timer)
},[search])


// search customer whenever the page changes 

 useEffect(()=>{
    let cancelled=false
async function Loadcustomer() {
    try{
        setLoading(true)
const data=await api.get(`/api/customer?search=${encodeURIComponent(debouncesearch)}&page=${page}`)
setCustomers(data.rows)
setPages(data.pages)
setError('')
    }
    catch(err){
        if(!cancelled)
setError(err.status ? err.message : "Could not reach the server. Please try again.")
    }
    finally{
        if(!cancelled)
        setLoading(false)
    }
    Loadcustomer()
    return()=>{
        cancelled=true
    }
}
 },[page,debouncesearch])

 return(
    <div>
        <h1>
            customer
        </h1>
        <div>
            <label htmlFor="search">Searh</label>
            <input type="text"
            id="search"
            placeholder="search by name or id " 
            value={search}
            onChange={(e)=>setsearch(e.target.value)}/>
            </div>
             {error && <p style={{ color: "crimson" }}>{error}</p>}
{loading ?(
    <p>loading</p>
):Customers.length===0?(
    <p>Customers not found</p>
):(
    
)}

    </div>
 )



}