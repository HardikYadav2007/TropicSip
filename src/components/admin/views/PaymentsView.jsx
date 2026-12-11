import { useState } from "react";
import { CreditCard, Search, RotateCcw } from "lucide-react";
import "./PaymentsView.css";

const samplePayments = [
    {
        id: "PAY-1001",
        orderId: "TS-1001",
        customerName: "Rahul Sharma",
        date: "08 Dec 2026",
        method: "UPI",
        amount: 7450,
        status: "Paid",
    },
    {
        id: "PAY-1002",
        orderId: "TS-1002",
        customerName: "Priya Nair",
        date: "10 Dec 2026",
        method: "Net-30 Credit",
        amount: 7550,
        status: "Pending",
    },
    {
        id: "PAY-1003",
        orderId: "TS-1003",
        customerName: "FreshMart Retail",
        date: "11 Dec 2026",
        method: "Card",
        amount: 4050,
        status: "Paid",
    },
    {
        id: "PAY-1004",
        orderId: "TS-1004",
        customerName: "Green Leaf Organics",
        date: "12 Dec 2026",
        method: "Net Banking",
        amount: 6200,
        status: "Pending",
    },
    {
        id: "PAY-1005",
        orderId: "TS-1005",
        customerName: "Sunrise Cafe",
        date: "13 Dec 2026",
        method: "Card",
        amount: 3600,
        status: "Failed",
    },
    {
        id: "PAY-1006",
        orderId: "TS-1006",
        customerName: "Metro Juice Bar",
        date: "14 Dec 2026",
        method: "UPI",
        amount: 5400,
        status: "Paid",
    },
];

const statusOptions = ["All", "Paid", "Pending", "Failed"];
const methodOptions = ["All", "UPI", "Card", "Net Banking", "Net-30 Credit"];

const statusBadgeClasses = {
    Paid: "status-badge status-paid",
    Pending: "status-badge status-pending",
    Failed: "status-badge status-failed",
};

export default function PaymentsView() {
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [selectedMethod, setSelectedMethod] = useState("All");
    const [searchText, setSearchText] = useState("");

    // Calculate summary card totals
    const totalReceived = samplePayments
        .filter((payment) => payment.status === "Paid")
        .reduce((sum, payment) => sum + payment.amount, 0);

    const pendingAmount = samplePayments
        .filter((payment) => payment.status === "Pending")
        .reduce((sum, payment) => sum + payment.amount, 0);

    // Filter payments by status, method, and search text
    const filteredPayments = samplePayments.filter((payment) => {
        const matchesStatus =
            selectedStatus === "All" || payment.status === selectedStatus;

        const matchesMethod =
            selectedMethod === "All" || payment.method === selectedMethod;

        const query = searchText.trim().toLowerCase();
        const matchesSearch =
            payment.id.toLowerCase().includes(query) ||
            payment.orderId.toLowerCase().includes(query) ||
            payment.customerName.toLowerCase().includes(query);

        return matchesStatus && matchesMethod && matchesSearch;
    });

    const handleResetFilters = () => {
        setSelectedStatus("All");
        setSelectedMethod("All");
        setSearchText("");
    };

    return (
        <div className="admin-view-container">
            {/* Page Header */}
            <div className="payments-header">
                <div>
                    <h2 className="payments-title">
                        <CreditCard size={24} />
                        <span>Payments</span>
                    </h2>
                    <p className="payments-subtitle">
                        View wholesale order payments and filter transactions by status, method, or search.
                    </p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="payments-summary-grid">
                <div className="payment-stat-card">
                    <span className="payment-stat-label">Total Received</span>
                    <p className="payment-stat-value paid">
                        ₹{totalReceived.toLocaleString("en-IN")}
                    </p>
                </div>

                <div className="payment-stat-card">
                    <span className="payment-stat-label">Pending Amount</span>
                    <p className="payment-stat-value pending">
                        ₹{pendingAmount.toLocaleString("en-IN")}
                    </p>
                </div>

                <div className="payment-stat-card">
                    <span className="payment-stat-label">Total Transactions</span>
                    <p className="payment-stat-value">{samplePayments.length}</p>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="payments-filters-card">
                <div className="status-tabs">
                    {statusOptions.map((status) => (
                        <button
                            key={status}
                            type="button"
                            className={`status-tab-btn ${selectedStatus === status ? "active" : ""}`}
                            onClick={() => setSelectedStatus(status)}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                <div className="payments-filter-controls">
                    <div className="payments-search-box">
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Search ID, order, or customer..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                        />
                        {searchText && (
                            <button
                                type="button"
                                className="clear-input-btn"
                                onClick={() => setSearchText("")}
                                aria-label="Clear search"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <select
                        className="method-select"
                        value={selectedMethod}
                        onChange={(e) => setSelectedMethod(e.target.value)}
                        aria-label="Filter by payment method"
                    >
                        {methodOptions.map((method) => (
                            <option key={method} value={method}>
                                {method === "All" ? "All Methods" : method}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        className="reset-filter-btn"
                        onClick={handleResetFilters}
                    >
                        <RotateCcw size={15} />
                        <span>Reset</span>
                    </button>
                </div>
            </div>

            {/* Results Count */}
            <p className="payments-results-text">
                Showing <strong>{filteredPayments.length}</strong> of{" "}
                <strong>{samplePayments.length}</strong> payments
            </p>

            {/* Payments Table or Empty State */}
            {filteredPayments.length === 0 ? (
                <div className="payments-empty-state">
                    <p>No payments match your selected filters.</p>
                    <button
                        type="button"
                        className="reset-filter-btn"
                        onClick={handleResetFilters}
                    >
                        <RotateCcw size={15} />
                        <span>Reset Filters</span>
                    </button>
                </div>
            ) : (
                <div className="payments-table-wrapper">
                    <table className="payments-table">
                        <thead>
                            <tr>
                                <th>Payment ID</th>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Method</th>
                                <th>Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.map((payment) => (
                                <tr key={payment.id}>
                                    <td className="payment-id-cell">{payment.id}</td>
                                    <td>{payment.orderId}</td>
                                    <td>{payment.customerName}</td>
                                    <td className="payment-date-cell">{payment.date}</td>
                                    <td>{payment.method}</td>
                                    <td className="payment-amount-cell">
                                        ₹{payment.amount.toLocaleString("en-IN")}
                                    </td>
                                    <td>
                                        <span className={statusBadgeClasses[payment.status] || "status-badge"}>
                                            {payment.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
