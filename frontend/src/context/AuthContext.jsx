import { createContext, useContext, useEffect, useState } from "react";
import { api, doRefresh, setAccessToken, setSessionExpiredHandler } from "../api/api";

const AuthContext = createContext(null);

 function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // logic 1: page reload par access token ghayab ho jata hai,
  // lekin refresh cookie browser mein hoti hai, to session wapas lao
  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await doRefresh();
        if (token) {
          const me = await api.get("/api/auth/me");
          setUser(me);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
  }, []);

  // logic 2: jab session hamesha ke liye khatam ho, api.js yeh function bulata hai
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
    });
  }, []);

  // logic 3: login (error yahan nahi pakarte, login page dikhayega)
  async function login(email, password) {
    const data = await api.post("/api/auth/login", { email, password });
    setAccessToken(data.accesstoken);
    const me = await api.get("/api/auth/me");
    setUser(me);
  }

  // logic 4: logout
  async function logout() {
    try {
      await api.post("/api/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

 function useAuth() {
  return useContext(AuthContext);
}
 export{AuthProvider,useAuth}

