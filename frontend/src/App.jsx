import { Routes, Route } from "react-router-dom";
import Login from "./pages/login";
import Signup from "./pages/Signup";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<h1>Dashboard</h1>} />
      <Route path="/signup" element={<Signup />} />
      <Route path="*" element={<h1>Not found</h1>} />
    </Routes>
  );
}