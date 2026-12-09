import { Routes, Route } from "react-router-dom";
import Login from "./pages/login";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<h1>Dashboard</h1>} />
      <Route path="*" element={<h1>Not found</h1>} />
    </Routes>
  );
}