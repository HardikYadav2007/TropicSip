import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    fetchOrders,
    createOrder,
    updateOrder,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    fetchFarmerApps,
    createFarmerApp,
    updateFarmerApp,
} from "../services/api";
import { productImages } from "../data/productImage";

export const DataContext = createContext(null);

const attachProductImage = (product) => ({
    ...product,
    image: productImages[product.imageKey] || product.image || productImages.orange,
});

export function DataProvider({ children }) {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [farmerApps, setFarmerApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchAllCollections = useCallback(async () => {
        const [prodData, orderData, custData, farmerData] = await Promise.all([
            fetchProducts(),
            fetchOrders(),
            fetchCustomers(),
            fetchFarmerApps(),
        ]);

        return {
            products: prodData.map(attachProductImage),
            orders: [...orderData].reverse(),
            customers: custData,
            farmerApps: [...farmerData].reverse(),
        };
    }, []);

    // Load all 4 collections on manual retry / refresh
    const refreshData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchAllCollections();
            setProducts(data.products);
            setOrders(data.orders);
            setCustomers(data.customers);
            setFarmerApps(data.farmerApps);
        } catch (err) {
            setError(err.message || "Failed to load data. Make sure json-server is running on port 3001.");
        } finally {
            setLoading(false);
        }
    }, [fetchAllCollections]);

    useEffect(() => {
        let cancelled = false;

        async function loadInitialData() {
            try {
                const data = await fetchAllCollections();
                if (!cancelled) {
                    setProducts(data.products);
                    setOrders(data.orders);
                    setCustomers(data.customers);
                    setFarmerApps(data.farmerApps);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Failed to load data. Make sure json-server is running on port 3001.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadInitialData();
        return () => {
            cancelled = true;
        };
    }, [fetchAllCollections]);

    // --- Product CRUD (Admin DashboardView) ---
    const addProduct = async (newProduct) => {
        const created = await createProduct({
            ...newProduct,
            id: newProduct.id || `prod_${Date.now()}`,
        });
        const enriched = attachProductImage(created);
        setProducts((prev) => [...prev, enriched]);
        return enriched;
    };

    const editProduct = async (id, updates) => {
        const updated = await updateProduct(id, updates);
        const enriched = attachProductImage(updated);
        setProducts((prev) => prev.map((p) => (p.id === id ? enriched : p)));
        return enriched;
    };

    const removeProduct = async (id) => {
        await deleteProduct(id);
        setProducts((prev) => prev.filter((p) => p.id !== id));
    };

    // --- Orders + Real-Time Stock Sync (Cart & OrdersView & PaymentsView) ---
    const placeOrder = async (orderData) => {
        const orderPayload = {
            ...orderData,
            id: orderData.id || orderData.orderId,
            paymentStatus: orderData.paymentStatus || "Pending Net-30",
        };
        const createdOrder = await createOrder(orderPayload);

        // Deduct ordered cartons from each product in db.json
        const updatedProducts = await Promise.all(
            (orderPayload.items || []).map(async (item) => {
                const current = products.find((p) => p.id === item.id);
                if (!current) return null;
                const orderedQty = Number(item.qty || item.quantity || 1);
                const newStock = Math.max(0, Number(current.stockCartons) - orderedQty);
                const updated = await updateProduct(current.id, { stockCartons: newStock });
                return attachProductImage(updated);
            })
        );

        setProducts((prev) =>
            prev.map((p) => updatedProducts.find((u) => u && u.id === p.id) || p)
        );
        setOrders((prev) => [createdOrder, ...prev]);
        return createdOrder;
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        const targetOrder = orders.find((o) => o.id === orderId || o.orderId === orderId);
        if (!targetOrder) return null;

        const prevStatus = targetOrder.status;
        const updatedOrder = await updateOrder(targetOrder.id, { status: newStatus });

        // Auto-restock items if an active order is cancelled
        if (newStatus === "Cancelled" && prevStatus !== "Cancelled") {
            const restocked = await Promise.all(
                (targetOrder.items || []).map(async (item) => {
                    const current = products.find((p) => p.id === item.id);
                    if (!current) return null;
                    const qty = Number(item.qty || item.quantity || 1);
                    const updated = await updateProduct(current.id, {
                        stockCartons: Number(current.stockCartons) + qty,
                    });
                    return attachProductImage(updated);
                })
            );
            setProducts((prev) =>
                prev.map((p) => restocked.find((u) => u && u.id === p.id) || p)
            );
        }

        setOrders((prev) => prev.map((o) => (o.id === targetOrder.id ? updatedOrder : o)));
        return updatedOrder;
    };

    const updateOrderPaymentStatus = async (orderId, paymentStatus) => {
        const targetOrder = orders.find((o) => o.id === orderId || o.orderId === orderId);
        if (!targetOrder) return null;

        const updatedOrder = await updateOrder(targetOrder.id, { paymentStatus });
        setOrders((prev) => prev.map((o) => (o.id === targetOrder.id ? updatedOrder : o)));
        return updatedOrder;
    };

    // --- Customers (Auth, Cart Address & CustomersView) ---
    const saveCustomerProfile = async (customerData) => {
        const existing = customers.find(
            (c) =>
                c.username?.toLowerCase() === customerData.username?.toLowerCase() ||
                c.email?.toLowerCase() === customerData.email?.toLowerCase()
        );

        if (existing) {
            const updated = await updateCustomer(existing.id, customerData);
            setCustomers((prev) => prev.map((c) => (c.id === existing.id ? updated : c)));
            return updated;
        }

        const created = await createCustomer({
            ...customerData,
            id: customerData.id || `cust_${Date.now()}`,
            joinDate: customerData.joinDate || new Date().toLocaleDateString('en-GB'),
        });
        setCustomers((prev) => [created, ...prev]);
        return created;
    };

    // --- Farmer Applications (SellerForm & FarmersView) ---
    const submitFarmerApp = async (appData) => {
        const created = await createFarmerApp(appData);
        setFarmerApps((prev) => [created, ...prev]);
        return created;
    };

    const changeFarmerStatus = async (id, status, adminNotes) => {
        const updates = adminNotes !== undefined ? { status, adminNotes } : { status };
        const updated = await updateFarmerApp(id, updates);
        setFarmerApps((prev) => prev.map((a) => (a.id === id ? updated : a)));
        return updated;
    };

    return (
        <DataContext.Provider
            value={{
                products,
                orders,
                customers,
                farmerApps,
                loading,
                error,
                refreshData,
                addProduct,
                editProduct,
                removeProduct,
                placeOrder,
                updateOrderStatus,
                updateOrderPaymentStatus,
                saveCustomerProfile,
                submitFarmerApp,
                changeFarmerStatus,
            }}
        >
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error("useData must be used inside a DataProvider");
    }
    return context;
}