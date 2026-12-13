# 🍹 TropicSip Wholesale

**TropicSip** is a B2B wholesale fruit juice e-commerce and direct farm-sourcing web application built with **React 19**, **Vite**, **React Router v7**, and **`json-server`**. The platform connects fruit growers directly with TropicSip procurement and lets wholesale buyers order cold-pressed juice cartons in bulk, synced in real time with the Admin Console.

---

## ✨ Key Features

### Customer Storefront & Farmers Portal (`/`)
- **Wholesale Juice Catalog (`ProductGrid` & `ProductCard`):** Category tabs (`All`, `Citrus`, `Tropical`, `Berry`, `Organic`, `🔥 Bestsellers`), live search, low-stock / out-of-stock indicators, and minimum-order carton selectors.
- **Wholesale Cart & Toast Feedback (`CartContext`, `Cart`, `Toast`):** Persistent wholesale cart drawer with quantity controls, saved delivery addresses, and non-blocking toast notifications.
- **Farmers Direct Portal (`SellerForm`):** Multi-step grower onboarding form with validation (10-digit phone, 6-digit pincode, 12-digit Aadhaar, 10-character PAN) and live contract status tracking (`TS-xxxxxx`).
- **Role-Based Auth & Theme (`AuthContext`, `LoginModal`, `ThemeContext`):** Customer & Admin authentication with Demo Quick-Fill buttons and Light/Dark mode toggle.

### Admin Console (`/admin/*` — Protected & Code-Split)
- **Dashboard & Inventory CRUD (`DashboardView`):** Live KPI cards (`Juice Products`, `Low Stock <20`, `Wholesale Orders`, `Active Revenue`, `Pending Farmers`), category/low-stock filtering, `+10` quick restock, and Add / Edit / Delete product modal backed by `json-server`.
- **Farmer Submissions (`FarmersView`):** Review all direct grower sourcing applications and update inspection/approval statuses in real time.
- **Payments Ledger (`PaymentsView`):** Filterable wholesale invoice & payment ledger (`Paid`, `Pending Net-30`, `Failed`) with inline status updates.
- **Analytics, Reports & Alerts (`StatisticsView`, `ReportsView`, `NotificationsView`, `HelpView`, `SettingsView`):** Live order/sales metrics, SVG bar chart, daily/weekly/monthly reports, and low-stock/order/farmer notifications.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 8, React Router DOM v7, Lucide React
- **State & Architecture:** Context API (`AuthContext`, `DataContext`, `CartContext`, `ThemeContext`), `React.lazy` + `Suspense` code splitting, `useMemo` / `useCallback`
- **REST API:** `json-server` (`db.json`) with `async/await` + `fetch` (`src/services/api.js`)
- **Testing:** Vitest + React Testing Library + `@testing-library/jest-dom`

---

## 🚀 Local Setup & Commands

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the `json-server` REST API (Terminal 1 — Port `3001`):**
   ```bash
   npm run server
   ```
3. **Start the React + Vite frontend (Terminal 2 — Port `5173`):**
   ```bash
   npm run dev
   ```
4. **Run Unit & UI Tests:**
   ```bash
   npm test
   ```
5. **Build for Production:**
   ```bash
   npm run build
   ```

---

## 🔑 Demo Credentials

| Role | Username | Password |
| :--- | :--- | :--- |
| **Wholesale Customer** | `customer` | `user123` |
| **Admin** | `admin` | `admin123` |

*(You can also click **Demo Customer** or **Demo Admin** inside the Login modal.)*

---

## 👥 Team Members (Evaluation-III)

- **Hardik Yadav (Team Leader):** `json-server` & `DataContext` API backbone, Storefront catalog, Admin `DashboardView` (Inventory CRUD), `SellerForm` validation & `FarmersView` sync, `LoginModal` polish, `React.lazy` code splitting, and Vitest test setup.
- **Suman Jyotishi:** `Toast` notification system, `CartContext` & `ProductCard` quantity alignment, Cart checkout integration, `OrdersView`, and `CustomersView`.
- **Priyanshu:** `PaymentsView` ledger & filters, live `StatisticsView` chart & metrics, `ReportsView` period grouping, `NotificationsView` live alerts, `HelpView`, and `SettingsView`.
