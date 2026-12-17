import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  return (
    <div>
      <h1>Dashboard</h1>
      <p>Logged in as {user.name} ({user.role})</p>
      <Link to="/products">Products</Link> | <Link to="/customers">Customers</Link>
      <br />
      <button onClick={logout}>Log out</button>
    </div>
  );
}