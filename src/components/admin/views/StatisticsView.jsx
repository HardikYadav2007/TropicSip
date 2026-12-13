import { useData } from "../../../context/DataContext";
import "./StatisticsView.css";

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
        <div className="admin-view-container">
            <div className="stats-header">
                <div>
                    <h2 className="stats-title">Statistics</h2>
                    <p className="stats-subtitle">
                        Live totals for orders, sales, farmers, customers, and products from DataContext.
                    </p>
                </div>
                <button
                    type="button"
                    className="stats-refresh-btn"
                    onClick={refreshData}
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="stats-state-box">Loading live statistics...</div>
            ) : error ? (
                <div className="stats-state-box">
                    <p className="stats-error-text">{error}</p>
                    <button
                        type="button"
                        className="stats-retry-btn"
                        onClick={refreshData}
                    >
                        Retry Connection
                    </button>
                </div>
            ) : (
                <>
                    <dl className="stats-kpi-grid">
                        {liveStatistics.map((statistic) => (
                            <div key={statistic.label} className="stats-kpi-card">
                                <dt className="stats-kpi-label">{statistic.label}</dt>
                                <dd className="stats-kpi-value">{statistic.value}</dd>
                            </div>
                        ))}
                    </dl>

                    <figure className="stats-chart-card">
                        <figcaption className="stats-chart-caption">
                            <h3 className="stats-chart-title">Orders Overview</h3>
                            <p className="stats-subtitle">
                                Live daily order counts from DataContext.
                            </p>
                        </figcaption>

                        {dailyOrders.length === 0 ? (
                            <p className="stats-subtitle">No orders placed yet.</p>
                        ) : (
                            <div className="stats-chart-scroll">
                                <svg
                                    viewBox="0 0 760 300"
                                    role="img"
                                    aria-labelledby="orders-chart-title"
                                    className="stats-chart-svg"
                                >
                                    <title id="orders-chart-title">Live daily orders overview</title>
                                    <text x="48" y="20" className="stats-axis-text" fontSize="13">
                                        Orders
                                    </text>
                                    {yTicks.map((tick, idx) => {
                                        const y = 240 - (tick / maxOrders) * 200;

                                        return (
                                            <g key={`${tick}-${idx}`}>
                                                <line
                                                    x1="48"
                                                    x2="736"
                                                    y1={y}
                                                    y2={y}
                                                    className={tick === 0 ? "stats-grid-base" : "stats-grid-line"}
                                                />
                                                <text
                                                    x="36"
                                                    y={y + 5}
                                                    className="stats-axis-text"
                                                    fontSize="14"
                                                    textAnchor="end"
                                                >
                                                    {tick}
                                                </text>
                                            </g>
                                        );
                                    })}
                                    {dailyOrders.map((day, index) => {
                                        const step = 640 / dailyOrders.length;
                                        const x = 70 + index * step + (step - 46) / 2;
                                        const height = (day.orders / maxOrders) * 200;

                                        return (
                                            <g key={day.date}>
                                                <rect
                                                    x={x}
                                                    y={240 - height}
                                                    width="46"
                                                    height={height}
                                                    rx="4"
                                                    className="stats-bar-rect"
                                                />
                                                <text
                                                    x={x + 23}
                                                    y={228 - height}
                                                    className="stats-bar-value"
                                                    fontSize="15"
                                                    fontWeight="600"
                                                    textAnchor="middle"
                                                >
                                                    {day.orders}
                                                </text>
                                                <text
                                                    x={x + 23}
                                                    y="269"
                                                    className="stats-axis-text"
                                                    fontSize="14"
                                                    textAnchor="middle"
                                                >
                                                    {day.date}
                                                </text>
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
