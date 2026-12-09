import { useState } from "react";
import { Link, Navigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext";

export default function Login(){
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const {loading,user,login}=useAuth()
  
  if(loading){
    return null
  }

  if(user){
    return <Navigate to="/" replace />

  }

  function messageFor(err){
if(!err.status) return 'could not reach the server. try again later.'
if(err.status===422){
     const text = Object.values(err.fieldErrors || {}).join(". ");
    return text || "Please check your details.";
}
if (err.status === 401) return "Incorrect email or password.";
  if (err.status === 429) return "Too many attempts. Please wait a minute and try again.";
  return err.message; // 403 and everything else
}

  async function handleSubmit(e){
     e.preventDefault();
     setError('')
     setSubmitting(true)
     try{
    await login(email,password)
     }
     catch(err){
setError(messageFor(err))
     }
     finally{
        setSubmitting(false)
     }
  }
    return (
    <div>
      <h1>Login</h1>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <p>
        Don't have an account yet? <Link to="/signup">Sign up now</Link>
      </p>
      <Link to="/forgot-password">Forgot password?</Link>
    </div>
  );
}