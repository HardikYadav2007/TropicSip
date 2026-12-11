import { useData } from "../../../context/DataContext";

export default function StatisticsView() {
    const { products, orders, customers, farmerApps, loading, error, refreshData } = useData();

    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
    const deliveredOrders = orders.filter((order) => order.status === "Delivered").length;
    const pendingOrders = orders.filter(
        (order) => order.status !== "Delivered" && order.status !== "Cancelled"
    ).length;

    const liveStatistics = [
        { label: "Total Orders", value: String(totalOrders) },
        { label: "Total Sales", value: `₹${totalSales.toLocaleString("en-IN")}` },
        { label: "Total Farmers", value: String(farmerApps.length) },
        { label: "Total Customers", value: String(customers.length) },
        { label: "Delivered Orders", value: String(deliveredOrders) },
        { label: "Pending Orders", value: String(pendingOrders) },
        { label: "Total Products", value: String(products.length) },
    ];

    // Group orders by date in chronological order for the bar chart
    const ordersByDate = {};
    [...orders].reverse().forEach((order) => {
        const label = order.date
            ? new Date(order.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
            : "Recent";
        ordersByDate[label] = (ordersByDate[label] || 0) + 1;
    });

    const dailyOrders = Object.entries(ordersByDate)
        .map(([date, count]) => ({ date, orders: count }))
        .slice(-6);

    const maxOrders = Math.max(...dailyOrders.map((day) => day.orders), 4);
    const yTicks = [0, 1, 2, 3, 4].map((step) => Math.round((step / 4) * maxOrders));

    return (
        <div style={{ padding: "30px", color: "#fff", width: "100%", boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", borderBottom: "2px solid #333", paddingBottom: "16px", marginBottom: "20px" }}>
                <div>
                    <h2 style={{ color: "#ff7b00", margin: "0 0 6px 0" }}>Statistics</h2>
                    <p style={{ color: "#aaa", margin: 0, fontSize: "0.95rem" }}>
                        Live totals for orders, sales, farmers, customers, and products from DataContext.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={refreshData}
                    style={{ background: "#2a2a3d", color: "#ff7b00", border: "1px solid #444", borderRadius: "6px", padding: "8px 14px", fontFamily: "inherit", fontSize: "0.88rem", fontWeight: 600, cursor: "pointer" }}
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <div style={{ padding: "32px", background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", textAlign: "center", color: "#aaa" }}>
                    Loading live statistics...
                </div>
            ) : error ? (
                <div style={{ padding: "32px", background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", textAlign: "center", color: "#fca5a5" }}>
                    <p style={{ margin: "0 0 12px 0" }}>{error}</p>
                    <button
                        type="button"
                        onClick={refreshData}
                        style={{ background: "#ff7b00", color: "#15151f", border: "none", borderRadius: "6px", padding: "8px 16px", fontWeight: 700, cursor: "pointer" }}
                    >
                        Retry Connection
                    </button>
                </div>
            ) : (
                <>
                    <dl style={{ display: "flex", flexWrap: "wrap", gap: "16px", margin: 0 }}>
                        {liveStatistics.map((statistic) => (
                            <div key={statistic.label} style={{ flex: "1 1 220px", minWidth: 0, background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", padding: "24px" }}>
                                <dt style={{ color: "#bbb", fontSize: "0.92rem", marginBottom: "12px" }}>
                                    {statistic.label}
                                </dt>
                                <dd style={{ color: "#ff7b00", fontSize: "2rem", fontWeight: 700, margin: 0 }}>
                                    {statistic.value}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <figure style={{ margin: "24px 0 0", padding: "24px", background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", overflow: "hidden" }}>
                        <figcaption style={{ marginBottom: "20px" }}>
                            <h3 style={{ color: "#ff7b00", margin: "0 0 6px", fontSize: "1.15rem" }}>Orders Overview</h3>
                            <p style={{ color: "#aaa", margin: 0, fontSize: "0.95rem" }}>
                                Live daily order counts from DataContext.
                            </p>
                        </figcaption>

                        {dailyOrders.length === 0 ? (
                            <p style={{ color: "#aaa", margin: 0 }}>No orders placed yet.</p>
                        ) : (
                            <div style={{ width: "100%", overflowX: "auto" }}>
                                <svg viewBox="0 0 760 300" role="img" aria-labelledby="orders-chart-title" style={{ display: "block", width: "100%", minWidth: "600px", height: "auto" }}>
                                    <title id="orders-chart-title">Live daily orders overview</title>
                                    <text x="48" y="20" fill="#bbb" fontSize="13">Orders</text>
                                    {yTicks.map((tick, idx) => {
                                        const y = 240 - (tick / maxOrders) * 200;

                                        return (
                                            <g key={`${tick}-${idx}`}>
                                                <line x1="48" x2="736" y1={y} y2={y} stroke={tick === 0 ? "#777" : "#343447"} />
                                                <text x="36" y={y + 5} fill="#bbb" fontSize="14" textAnchor="end">{tick}</text>
                                            </g>
                                        );
                                    })}
                                    {dailyOrders.map((day, index) => {
                                        const step = 640 / dailyOrders.length;
                                        const x = 70 + index * step + (step - 46) / 2;
                                        const height = (day.orders / maxOrders) * 200;

                                        return (
                                            <g key={day.date}>
                                                <rect x={x} y={240 - height} width="46" height={height} rx="4" fill="#ff7b00" />
                                                <text x={x + 23} y={228 - height} fill="#fff" fontSize="15" fontWeight="600" textAnchor="middle">{day.orders}</text>
                                                <text x={x + 23} y="269" fill="#bbb" fontSize="14" textAnchor="middle">{day.date}</text>
                                            </g>
                                        );
                                    })}
                                </svg>
                            </div>
                        )}
                    </figure>
                </>
            )}
        </div>
    );
}
