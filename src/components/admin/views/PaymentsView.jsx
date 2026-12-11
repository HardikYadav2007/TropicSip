import { useState } from "react";
import { CreditCard, Search, RotateCcw } from "lucide-react";
import { useData } from "../../../context/DataContext";
import "./PaymentsView.css";

const statusOptions = ["All", "Paid", "Pending Net-30", "Failed"];
const editableStatuses = ["Paid", "Pending Net-30", "Failed"];

const statusBadgeClasses = {
    Paid: "status-badge status-paid",
    "Pending Net-30": "status-badge status-pending",
    Failed: "status-badge status-failed",
};

export default function PaymentsView() {
    const { orders, loading, error, refreshData, updateOrderPaymentStatus } = useData();

    const [selectedStatus, setSelectedStatus] = useState("All");
    const [selectedMethod, setSelectedMethod] = useState("All");
    const [searchText, setSearchText] = useState("");
    const [statusMessage, setStatusMessage] = useState(null);

    // Build clean payment rows from live orders in DataContext
    const payments = orders.map((order) => {
        const orderId = order.orderId || order.id;
        const amount = Number(order.totalAmount || 0);
        const method = order.paymentMethod || "Wholesale Net-30 / Credit Terms";
        const status = order.paymentStatus || "Pending Net-30";

        return {
            id: order.id,
            orderId,
            customerName: order.customerName || order.customerUsername || "Customer",
            customerUsername: order.customerUsername || "",
            date: order.date ? new Date(order.date).toLocaleDateString("en-IN") : "Recent",
            method,
            amount,
            status,
        };
    });

    // Collect unique payment methods for the dropdown
    const methodOptions = ["All"];
    payments.forEach((payment) => {
        if (!methodOptions.includes(payment.method)) {
            methodOptions.push(payment.method);
        }
    });

    // Calculate summary totals
    const totalReceived = payments
        .filter((payment) => payment.status === "Paid")
        .reduce((sum, payment) => sum + payment.amount, 0);

    const pendingAmount = payments
        .filter((payment) => payment.status === "Pending Net-30")
        .reduce((sum, payment) => sum + payment.amount, 0);

    // Filter payments by status, method, and search text
    const filteredPayments = payments.filter((payment) => {
        const matchesStatus =
            selectedStatus === "All" || payment.status === selectedStatus;

        const matchesMethod =
            selectedMethod === "All" || payment.method === selectedMethod;

        const query = searchText.trim().toLowerCase();
        const matchesSearch =
            payment.orderId.toLowerCase().includes(query) ||
            payment.customerName.toLowerCase().includes(query) ||
            payment.customerUsername.toLowerCase().includes(query);

        return matchesStatus && matchesMethod && matchesSearch;
    });

    const handleResetFilters = () => {
        setSelectedStatus("All");
        setSelectedMethod("All");
        setSearchText("");
    };

    const handlePaymentStatusChange = async (orderId, newStatus) => {
        setStatusMessage(null);
        try {
            await updateOrderPaymentStatus(orderId, newStatus);
            setStatusMessage({
                type: "success",
                text: `Payment status for ${orderId} updated to "${newStatus}".`,
            });
        } catch (err) {
            setStatusMessage({
                type: "error",
                text: err.message || "Could not update payment status.",
            });
        }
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
                        View live order payments from DataContext and filter by status, method, or search.
                    </p>
                </div>

                <button
                    type="button"
                    className="reset-filter-btn"
                    onClick={refreshData}
                >
                    <RotateCcw size={15} />
                    <span>Refresh</span>
                </button>
            </div>

            {statusMessage && (
                <div className={`payments-alert ${statusMessage.type}`}>
                    {statusMessage.text}
                </div>
            )}

            {loading ? (
                <div className="payments-empty-state">
                    <p>Loading live payment records...</p>
                </div>
            ) : error ? (
                <div className="payments-empty-state">
                    <p>{error}</p>
                    <button
                        type="button"
                        className="reset-filter-btn"
                        onClick={refreshData}
                    >
                        <RotateCcw size={15} />
                        <span>Retry Connection</span>
                    </button>
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="payments-summary-grid">
                        <div className="payment-stat-card">
                            <span className="payment-stat-label">Total Received</span>
                            <p className="payment-stat-value paid">
                                ₹{totalReceived.toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="payment-stat-card">
                            <span className="payment-stat-label">Pending Net-30</span>
                            <p className="payment-stat-value pending">
                                ₹{pendingAmount.toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="payment-stat-card">
                            <span className="payment-stat-label">Total Transactions</span>
                            <p className="payment-stat-value">{payments.length}</p>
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
                                    placeholder="Search order ID or customer..."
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
                        <strong>{payments.length}</strong> payments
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
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Method</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Update Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPayments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td className="payment-id-cell">{payment.orderId}</td>
                                            <td>
                                                <div>{payment.customerName}</div>
                                                {payment.customerUsername && (
                                                    <div className="payment-customer-sub">
                                                        @{payment.customerUsername}
                                                    </div>
                                                )}
                                            </td>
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
                                            <td>
                                                <select
                                                    className="payment-status-select"
                                                    value={payment.status}
                                                    onChange={(e) => handlePaymentStatusChange(payment.id, e.target.value)}
                                                    aria-label={`Payment status for ${payment.orderId}`}
                                                >
                                                    {editableStatuses.map((status) => (
                                                        <option key={status} value={status}>
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
