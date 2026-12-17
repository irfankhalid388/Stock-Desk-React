import { useState } from "react";
import {  useNavigate } from "react-router-dom";
import { api } from "../api/api";
import { Link } from "react-router-dom";

function messageFor(err){
      if (!err.status) return "Could not reach the server. Please try again.";

  if (err.status === 422) {
    const text = Object.values(err.fieldErrors || {}).join(". ");
    return text || "Please check your email.";
  }
  if (err.status === 429) return "Too many attempts. Please wait a minute and try again.";
  return err.message; // 500 (e.g. email could not be sent) and everything else
}

export default function ForgotPassword(){
     const navigate = useNavigate();
      const [email, setEmail] = useState("");
      const [error,seterror]=useState('')
      const [submitting, setSubmitting] = useState(false);
      const [message,setmessage]=useState('')

      async function handleforgot(e){
      e.preventDefault()
      setSubmitting(true)
      seterror('')
      setmessage('')
          try{
const data=await api.post('/api/auth/forgot-password',{email})
setmessage(data.message || 'If that email exist,the link has been sent to that email')
      }
      catch(err){
            seterror(messageFor(err))
      }
      finally{
            setSubmitting(false)
      }
      }

      return(
<div>
<h1>Forgot passowrd</h1>

<form onSubmit={handleforgot}>
      <label htmlFor="email">
            <input type="email"
            placeholder="Please enter your email"
            id="email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)} />
      </label>

      <button type="submit" disabled={submitting || message!==''}>
            {
                  submitting? 'sending....': message? 'link sent' : 'send reset link'
            }
      </button>
      
</form>
 {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

   <Link to="/login">Back to login</Link>
</div>

      )
}