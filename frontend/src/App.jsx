import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Product";
import ProductForm from "./pages/ProductForm";
import Customers from "./pages/Customer";          
import CustomerForm from "./pages/CustomerForm";   
import CustomerSummary from "./pages/CustomerSummary";


export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* only for logged-in users */ }
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

      <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
      <Route path="/products/new" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
      <Route path="/products/:id/edit" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />

      <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
       <Route path="/customers/:id/edit" element={<ProtectedRoute><CustomerForm /></ProtectedRoute>} />
        <Route path="/customers/new" element={<ProtectedRoute><CustomerForm /></ProtectedRoute>} />
<Route path="/customers/:id/summary" element={<ProtectedRoute><CustomerSummary /></ProtectedRoute>} />
        {/* anything else   */}
      <Route path="*" element={<h1>Not found</h1>} />
    </Routes>
  );
}