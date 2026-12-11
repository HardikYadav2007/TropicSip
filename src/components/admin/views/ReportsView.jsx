import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useData } from "../../../context/DataContext";
import { useAdminSettings } from "../../../hooks/useAdminSettings";

const periodMeta = {
    daily: {
        label: "Daily Orders",
        column: "Date",
        description: "Live order counts and sales grouped by day.",
    },
    weekly: {
        label: "Weekly Orders",
        column: "Week",
        description: "Live order counts and sales grouped by week.",
    },
    monthly: {
        label: "Monthly Orders",
        column: "Month",
        description: "Live order counts and sales grouped by month.",
    },
};

function formatOrderPeriod(dateValue, period) {
    const d = dateValue ? new Date(dateValue) : new Date();
    if (Number.isNaN(d.getTime())) {
        return "Recent";
    }

    if (period === "monthly") {
        return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
    }

    if (period === "weekly") {
        const startOfWeek = new Date(d);
        startOfWeek.setDate(d.getDate() - d.getDay());
        return `Week of ${startOfWeek.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;
    }

    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function ReportsView() {
    const { currentUser } = useAuth();
    const { orders, loading, error, refreshData } = useData();
    const { defaultReportPeriod } = useAdminSettings(currentUser?.id);
    const [period, setPeriod] = useState(defaultReportPeriod);

    const selectedMeta = periodMeta[period] || periodMeta.daily;

    // Group live orders from DataContext by the selected period
    const groupedRows = {};
    [...orders].reverse().forEach((order) => {
        const key = formatOrderPeriod(order.date, period);
        if (!groupedRows[key]) {
            groupedRows[key] = { date: key, totalOrders: 0, totalSales: 0 };
        }
        groupedRows[key].totalOrders += 1;
        groupedRows[key].totalSales += Number(order.totalAmount || 0);
    });

    const reportRows = Object.values(groupedRows);
    const totalOrders = reportRows.reduce((total, row) => total + row.totalOrders, 0);
    const totalSales = reportRows.reduce((total, row) => total + row.totalSales, 0);

    return (
        <div style={{ padding: "30px", color: "#fff", width: "100%", boxSizing: "border-box" }}>
            <div style={{ borderBottom: "2px solid #333", paddingBottom: "16px", marginBottom: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "12px" }}>
                    <h2 style={{ color: "#ff7b00", margin: 0 }}>Reports</h2>
                    <button
                        type="button"
                        onClick={refreshData}
                        style={{ background: "#2a2a3d", color: "#ff7b00", border: "1px solid #444", borderRadius: "6px", padding: "8px 14px", fontFamily: "inherit", fontSize: "0.88rem", fontWeight: 600, cursor: "pointer" }}
                    >
                        Refresh
                    </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "12px" }}>
                    <label htmlFor="report-period" style={{ color: "#bbb", fontSize: "0.95rem" }}>Report period</label>
                    <select
                        id="report-period"
                        value={period}
                        onChange={(event) => setPeriod(event.target.value)}
                        style={{ background: "#2a2a3d", color: "#ff7b00", border: "1px solid #444", borderRadius: "6px", padding: "10px 12px", fontFamily: "inherit", fontSize: "0.92rem", fontWeight: 600, cursor: "pointer", maxWidth: "100%" }}
                    >
                        {Object.entries(periodMeta).map(([value, meta]) => (
                            <option key={value} value={value}>{meta.label}</option>
                        ))}
                    </select>
                </div>
                <p style={{ color: "#aaa", margin: 0, fontSize: "0.95rem" }}>
                    {selectedMeta.description}
                </p>
            </div>

            {loading ? (
                <div style={{ padding: "32px", background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", textAlign: "center", color: "#aaa" }}>
                    Loading live report data...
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
            ) : reportRows.length === 0 ? (
                <div style={{ padding: "32px", background: "#1e1e2f", border: "1px solid #2a2a3d", borderRadius: "10px", textAlign: "center", color: "#aaa" }}>
                    No orders found in DataContext yet.
                </div>
            ) : (
                <div style={{ overflowX: "auto" }}>
                    <table aria-label={`${selectedMeta.label} (live data)`} style={{ width: "100%", borderCollapse: "collapse", background: "#1e1e2f", borderRadius: "10px", overflow: "hidden", fontSize: "0.92rem" }}>
                        <thead>
                            <tr style={{ background: "#2a2a3d", textAlign: "left", color: "#bbb" }}>
                                <th scope="col" style={{ padding: "14px", borderBottom: "1px solid #333" }}>{selectedMeta.column}</th>
                                <th scope="col" style={{ padding: "14px", borderBottom: "1px solid #333" }}>Total Orders</th>
                                <th scope="col" style={{ padding: "14px", borderBottom: "1px solid #333" }}>Total Sales</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportRows.map((report) => (
                                <tr key={report.date} style={{ borderBottom: "1px solid #2a2a3d" }}>
                                    <td style={{ padding: "14px", color: "#ddd" }}>{report.date}</td>
                                    <td style={{ padding: "14px" }}>{report.totalOrders}</td>
                                    <td style={{ padding: "14px", color: "#34d399", fontWeight: 600 }}>₹{report.totalSales.toLocaleString("en-IN")}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr style={{ background: "#2a2a3d", textAlign: "left", fontWeight: 700 }}>
                                <th scope="row" style={{ padding: "14px", color: "#ff7b00" }}>Total</th>
                                <td style={{ padding: "14px" }}>{totalOrders}</td>
                                <td style={{ padding: "14px", color: "#34d399" }}>₹{totalSales.toLocaleString("en-IN")}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </div>
    );
}
