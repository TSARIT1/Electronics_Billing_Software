import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import Dashboard from "../pages/Dashboard";
import Inventory from "../pages/Inventory";
import Billing from "../pages/Billing";
import Purchase from "../pages/Purchase";
import BillHistory from "../pages/BillHistory";
import Reports from "../pages/Reports";

const hasAuthToken = () => Boolean(localStorage.getItem("token"));

const AppRoutes = () => {
  const isAuthenticated = hasAuthToken();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
      />
      <Route
        path="/dashboard"
        element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
      />
      <Route
        element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />}
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/purchase" element={<Purchase />} />
        <Route path="/bill-history" element={<BillHistory />} />
        <Route path="/reports" element={<Reports />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
      />
    </Routes>
  );
};

export default AppRoutes;
