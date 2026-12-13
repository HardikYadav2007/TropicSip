import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./components/common/CartContext";
import { ThemeProvider } from "./context/ThemeContext";
import HomePage from "./components/Pages/HomePage";
import { DataProvider } from "./context/DataContext";

// Lazy-loaded Admin Portal & Subviews (Code Splitting)
const AdminPage = lazy(() => import("./components/Pages/AdminPage"));
const DashboardView = lazy(() => import("./components/admin/views/DashboardView"));
const OrdersView = lazy(() => import("./components/admin/views/OrdersView"));
const PaymentsView = lazy(() => import("./components/admin/views/PaymentsView"));
const CustomersView = lazy(() => import("./components/admin/views/CustomersView"));
const FarmersView = lazy(() => import("./components/admin/views/FarmersView"));
const ReportsView = lazy(() => import("./components/admin/views/ReportsView"));
const StatisticsView = lazy(() => import("./components/admin/views/StatisticsView"));
const NotificationsView = lazy(() => import("./components/admin/views/NotificationsView"));
const HelpView = lazy(() => import("./components/admin/views/HelpView"));
const SettingsView = lazy(() => import("./components/admin/views/SettingsView"));

function RouteFallback() {
  return (
    <div style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
      Loading TropicSip module...
    </div>
  );
}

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
    <Suspense fallback={<RouteFallback />}>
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
    </Suspense>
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