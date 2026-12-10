import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./components/common/CartContext";
import { ThemeProvider } from "./context/ThemeContext";
import HomePage from "./components/Pages/HomePage";
import AdminPage from "./components/Pages/AdminPage";
import { DataProvider } from "./context/DataContext";

// Admin Subviews
import DashboardView from "./components/admin/views/DashboardView";
import OrdersView from "./components/admin/views/OrdersView";
import PaymentsView from "./components/admin/views/PaymentsView";
import CustomersView from "./components/admin/views/CustomersView";
import FarmersView from "./components/admin/views/FarmersView";
import ReportsView from "./components/admin/views/ReportsView";
import StatisticsView from "./components/admin/views/StatisticsView";
import NotificationsView from "./components/admin/views/NotificationsView";
import HelpView from "./components/admin/views/HelpView";
import SettingsView from "./components/admin/views/SettingsView";

// Route Guard for Admin Portal
function ProtectedAdminRoute({ children }) {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === "admin";

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* 1. Customer Storefront (Home Page) */}
      <Route path="/" element={<HomePage />} />

      {/* 2. Admin Portal with Nested Sub-Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute>
            <AdminPage />
          </ProtectedAdminRoute>
        }
      >
        <Route index element={<DashboardView />} />
        <Route path="dashboard" element={<Navigate to="/admin" replace />} />
        <Route path="orders" element={<OrdersView />} />
        <Route path="payments" element={<PaymentsView />} />
        <Route path="customers" element={<CustomersView />} />
        <Route path="farmers" element={<FarmersView />} />
        <Route path="reports" element={<ReportsView />} />
        <Route path="statistics" element={<StatisticsView />} />
        <Route path="notifications" element={<NotificationsView />} />
        <Route path="help" element={<HelpView />} />
        <Route path="settings" element={<SettingsView />} />
      </Route>

      {/* Fallback Catch-all: Redirect unknown URLs to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <CartProvider>
              <AppRoutes />
            </CartProvider>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;