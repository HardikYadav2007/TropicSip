import { useEffect, useState } from "react";
import { useData } from "../../../context/DataContext";

const readNotificationsKey = "tropicsip_read_notifications_v1";

export default function NotificationsView() {
    const { products, orders, farmerApps, loading, error, refreshData } = useData();

    const [readIds, setReadIds] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(readNotificationsKey));
            if (Array.isArray(saved)) {
                return saved;
            }
        } catch {
            return [];
        }
        return [];
    });

    useEffect(() => {
        try {
            localStorage.setItem(readNotificationsKey, JSON.stringify(readIds));
        } catch {
            // Read states still work for the current visit.
        }
    }, [readIds]);

    // Build live notifications from DataContext collections
    const liveNotifications = [];

    orders.forEach((order) => {
        const orderId = order.orderId || order.id;
        const customer = order.customerName || order.customerUsername || "Customer";
        const amount = Number(order.totalAmount || 0).toLocaleString("en-IN");
        const payment = order.paymentStatus || "Pending Net-30";

        liveNotifications.push({
            id: `order-${order.id}`,
            title: `Order ${orderId} (${order.status || "Processing"})`,
            message: `${customer} placed an order of ₹${amount}. Payment: ${payment}.`,
        });
    });

    farmerApps.forEach((app) => {
        const fruits = Array.isArray(app.fruits) ? app.fruits.join(", ") : "Fruits";
        liveNotifications.push({
            id: `farmer-${app.id}`,
            title: `Farmer Application ${app.contractNumber || app.id}`,
            message: `${app.farmerName || "Farmer"} submitted ${app.quantity || 0} Kgs (${fruits}) — Status: ${app.status || "Pending Review"}.`,
        });
    });

    products
        .filter((product) => Number(product.stockCartons) <= 20)
        .forEach((product) => {
            liveNotifications.push({
                id: `stock-${product.id}`,
                title: `Low Stock Alert: ${product.name}`,
                message: `Only ${product.stockCartons} cartons remaining in inventory.`,
            });
        });

    const markAsRead = (id) => {
        setReadIds((previous) => (previous.includes(id) ? previous : [...previous, id]));
    };

    const notificationSections = [
        {
            id: "unread",
            title: "Unread",
            isRead: false,
            notifications: liveNotifications.filter((notification) => !readIds.includes(notification.id)),
        },
        {
            id: "read",
            title: "Read",
            isRead: true,
            notifications: liveNotifications.filter((notification) => readIds.includes(notification.id)),
        },
    ];

    return (
        <div style={{ padding: "30px", color: "#fff", width: "100%", maxWidth: "900px", boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", borderBottom: "2px solid #333", paddingBottom: "16px", marginBottom: "20px" }}>
                <div>
                    <h2 style={{ color: "#ff7b00", margin: "0 0 6px 0" }}>Notifications</h2>
                    <p style={{ color: "#aaa", margin: 0, fontSize: "0.95rem" }}>
                        Live updates for orders, farmer submissions, and low-stock products from DataContext.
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
                    Loading live notifications...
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
                <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                    {notificationSections.map((section) => (
                        <section key={section.id} aria-labelledby={`${section.id}-notifications-heading`}>
                            <h3 id={`${section.id}-notifications-heading`} style={{ color: section.isRead ? "#ccc" : "#ff7b00", margin: "0 0 12px", fontSize: "1rem" }}>
                                {section.title} ({section.notifications.length})
                            </h3>

                            {section.notifications.length === 0 ? (
                                <p style={{ color: "#aaa", background: "#181827", border: "1px solid #2a2a3d", borderRadius: "10px", padding: "16px", margin: 0, fontSize: "0.88rem" }}>
                                    {section.isRead ? "No read notifications yet." : "No unread notifications."}
                                </p>
                            ) : (
                                <ul style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0, margin: 0 }}>
                                    {section.notifications.map((notification) => (
                                        <li key={notification.id} style={{ background: section.isRead ? "#181827" : "#1e1e2f", border: "1px solid #2a2a3d", borderLeft: `3px solid ${section.isRead ? "#343447" : "#ff7b00"}`, borderRadius: "10px", padding: "16px" }}>
                                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                                                <h4 style={{ color: section.isRead ? "#ccc" : "#ff7b00", margin: 0, fontSize: "0.95rem" }}>
                                                    {notification.title}
                                                </h4>
                                                <span style={{ background: section.isRead ? "rgba(16, 185, 129, 0.12)" : "rgba(255, 123, 0, 0.12)", color: section.isRead ? "#34d399" : "#ff9f43", borderRadius: "20px", padding: "3px 9px", fontSize: "0.75rem", fontWeight: 600 }}>
                                                    {section.title}
                                                </span>
                                            </div>
                                            <p style={{ color: "#bbb", margin: "8px 0 0", fontSize: "0.88rem", lineHeight: 1.5 }}>
                                                {notification.message}
                                            </p>
                                            {!section.isRead && (
                                                <button
                                                    type="button"
                                                    aria-label={`Mark ${notification.title} as read`}
                                                    onClick={() => markAsRead(notification.id)}
                                                    style={{ background: "transparent", color: "#ff9f43", border: "1px solid #76502b", borderRadius: "6px", padding: "6px 10px", marginTop: "12px", fontFamily: "inherit", fontSize: "0.8rem", cursor: "pointer" }}
                                                >
                                                    Mark as read
                                                </button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}
