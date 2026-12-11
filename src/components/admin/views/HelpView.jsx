import { useData } from "../../../context/DataContext";

export default function HelpView() {
    const { products, orders, customers, farmerApps, loading, error, refreshData } = useData();

    const helpQuestions = [
        {
            question: "What information is shown in Orders?",
            answer: "Orders show customer details, juice items, total amounts, and delivery statuses.",
        },
        {
            question: "How does Payments work?",
            answer: "Payments shows each order's payment method, amount, and status from DataContext, with filters and a dropdown to mark orders as Paid, Pending Net-30, or Failed.",
        },
        {
            question: "What are farmer submissions?",
            answer: "These are applications from farmers who want to supply fruit, showing their fruit types, quantities, and application statuses.",
        },
        {
            question: "What do Reports and Statistics show?",
            answer: "Statistics displays live totals and a daily order chart, while Reports groups live orders by day, week, or month.",
        },
        {
            question: "How do Notifications work?",
            answer: "Notifications lists live updates for orders, farmer submissions, and low-stock products, and lets you mark each item as read.",
        },
    ];

    return (
        <div style={{ padding: "30px", color: "#fff", width: "100%", boxSizing: "border-box" }}>
            <div style={{ borderBottom: "2px solid #333", paddingBottom: "16px", marginBottom: "20px" }}>
                <h2 style={{ color: "#ff7b00", margin: "0 0 6px 0" }}>Help</h2>
                <p style={{ color: "#aaa", margin: 0, fontSize: "0.95rem" }}>
                    Simple answers to common admin questions and live server status.
                </p>
            </div>

            {/* Live DataContext Status */}
            <div style={{ background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", padding: "20px", marginBottom: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "12px" }}>
                    <h3 style={{ color: "#ff7b00", margin: 0, fontSize: "1rem" }}>Live Data Connection</h3>
                    <button
                        type="button"
                        onClick={refreshData}
                        style={{ background: "#2a2a3d", color: "#ff7b00", border: "1px solid #444", borderRadius: "6px", padding: "7px 14px", fontFamily: "inherit", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer" }}
                    >
                        Refresh Data
                    </button>
                </div>

                {loading ? (
                    <p style={{ color: "#aaa", margin: 0, fontSize: "0.9rem" }}>Connecting to json-server on port 3001...</p>
                ) : error ? (
                    <p style={{ color: "#fca5a5", margin: 0, fontSize: "0.9rem" }}>{error}</p>
                ) : (
                    <p style={{ color: "#34d399", margin: 0, fontSize: "0.9rem" }}>
                        Connected — {products.length} products, {orders.length} orders, {customers.length} customers, {farmerApps.length} farmer applications loaded.
                    </p>
                )}
            </div>

            <dl style={{ display: "flex", flexDirection: "column", gap: "16px", margin: 0 }}>
                {helpQuestions.map((item) => (
                    <div key={item.question} style={{ background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", padding: "20px" }}>
                        <dt style={{ color: "#ff7b00", marginBottom: "8px", fontSize: "1rem", fontWeight: 700 }}>
                            {item.question}
                        </dt>
                        <dd style={{ color: "#bbb", margin: 0, fontSize: "0.92rem", lineHeight: 1.6 }}>
                            {item.answer}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
