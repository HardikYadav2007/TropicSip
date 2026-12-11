import { useState, useMemo } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    Package,
    AlertTriangle,
    ShoppingBag,
    IndianRupee,
    Wheat,
    Search,
    RotateCcw,
    X,
} from "lucide-react";
import { useData } from "../../../context/DataContext";
import { productImages } from "../../../data/productImage";
import "./DashboardView.css";

const CATEGORIES = ["Citrus", "Tropical", "Berry", "Organic"];
const IMAGE_KEYS = Object.keys(productImages);

const EMPTY_FORM = {
    name: "",
    flavor: "",
    category: "Citrus",
    pricePerCarton: "",
    unitsPerCarton: 24,
    stockCartons: "",
    minOrderQty: 2,
    imageKey: "orange",
    description: "",
    isPopular: false,
};

export default function DashboardView() {
    const {
        products,
        orders,
        farmerApps,
        loading,
        error,
        refreshData,
        addProduct,
        editProduct,
        removeProduct,
    } = useData();

    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [alert, setAlert] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const showAlert = (type, text) => {
        setAlert({ type, text });
        setTimeout(() => setAlert(null), 3500);
    };

    const kpis = useMemo(() => {
        const lowStockCount = products.filter((p) => Number(p.stockCartons) < 20).length;
        const revenue = orders
            .filter((o) => o.status !== "Cancelled")
            .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
        const pendingFarmers = farmerApps.filter(
            (a) => a.status === "Pending Review" || a.status === "Under Inspection"
        ).length;

        return {
            totalProducts: products.length,
            lowStockCount,
            totalOrders: orders.length,
            revenue,
            pendingFarmers,
        };
    }, [products, orders, farmerApps]);

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return products.filter((p) => {
            const matchesCat =
                selectedCategory === "All"
                    ? true
                    : selectedCategory === "Low Stock"
                    ? Number(p.stockCartons) < 20
                    : p.category === selectedCategory;

            const matchesSearch =
                !q ||
                (p.name || "").toLowerCase().includes(q) ||
                (p.flavor || "").toLowerCase().includes(q) ||
                (p.category || "").toLowerCase().includes(q);

            return matchesCat && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]);

    const openAddModal = () => {
        setEditingProduct(null);
        setForm(EMPTY_FORM);
        setFormError("");
        setIsModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setForm({
            name: product.name || "",
            flavor: product.flavor || "",
            category: product.category || "Citrus",
            pricePerCarton: product.pricePerCarton ?? "",
            unitsPerCarton: product.unitsPerCarton ?? 24,
            stockCartons: product.stockCartons ?? "",
            minOrderQty: product.minOrderQty ?? 2,
            imageKey: product.imageKey || "orange",
            description: product.description || "",
            isPopular: Boolean(product.isPopular),
        });
        setFormError("");
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        const price = Number(form.pricePerCarton);
        const stock = Number(form.stockCartons);
        const units = Number(form.unitsPerCarton);
        const minOrder = Number(form.minOrderQty);

        if (!form.name.trim() || !form.flavor.trim()) {
            setFormError("Product name and flavor are required.");
            return;
        }
        if (!Number.isFinite(price) || price <= 0) {
            setFormError("Price per carton must be greater than 0.");
            return;
        }
        if (!Number.isFinite(stock) || stock < 0) {
            setFormError("Stock cartons cannot be negative.");
            return;
        }
        if (!Number.isFinite(minOrder) || minOrder < 1) {
            setFormError("Minimum order quantity must be at least 1.");
            return;
        }

        const payload = {
            name: form.name.trim(),
            flavor: form.flavor.trim(),
            category: form.category,
            pricePerCarton: price,
            unitsPerCarton: units > 0 ? units : 24,
            stockCartons: stock,
            minOrderQty: minOrder,
            imageKey: form.imageKey,
            description:
                form.description.trim() ||
                `100% cold-pressed ${form.name.trim()} crafted from farm-fresh fruits.`,
            isPopular: Boolean(form.isPopular),
            bgGradient: editingProduct?.bgGradient || "linear-gradient(135deg, #FFF3E0, #FFE0B2)",
        };

        try {
            setSaving(true);
            if (editingProduct) {
                await editProduct(editingProduct.id, payload);
                showAlert("success", `Updated "${payload.name}" in inventory.`);
            } else {
                await addProduct(payload);
                showAlert("success", `Added "${payload.name}" to catalog.`);
            }
            setIsModalOpen(false);
        } catch (err) {
            setFormError(err.message || "Failed to save product.");
        } finally {
            setSaving(false);
        }
    };

    const handleQuickRestock = async (product) => {
        try {
            const newStock = Number(product.stockCartons || 0) + 10;
            await editProduct(product.id, { stockCartons: newStock });
            showAlert("success", `Restocked "${product.name}" (+10 cartons → ${newStock}).`);
        } catch (err) {
            showAlert("error", err.message || "Could not restock item.");
        }
    };

    const handleDelete = async (product) => {
        if (!window.confirm(`Delete "${product.name}" from the wholesale catalog?`)) {
            return;
        }
        try {
            await removeProduct(product.id);
            showAlert("success", `Deleted "${product.name}".`);
        } catch (err) {
            showAlert("error", err.message || "Could not delete product.");
        }
    };

    return (
        <div className="dashboard-view">
            {/* Header */}
            <div className="dashboard-header">
                <div>
                    <h2 className="dashboard-title">Admin Dashboard & Inventory</h2>
                    <p className="dashboard-subtitle">
                        Live wholesale stock control synced directly with the customer storefront.
                    </p>
                </div>
                <div className="dashboard-header-actions">
                    <button type="button" className="dash-btn-secondary" onClick={refreshData}>
                        <RotateCcw size={15} />
                        <span>Refresh</span>
                    </button>
                    <button type="button" className="dash-btn-primary" onClick={openAddModal}>
                        <Plus size={16} />
                        <span>Add Juice Product</span>
                    </button>
                </div>
            </div>

            {alert && <div className={`dash-alert ${alert.type}`}>{alert.text}</div>}

            {loading ? (
                <div className="dash-state-box">Loading dashboard and inventory from server...</div>
            ) : error ? (
                <div className="dash-state-box">
                    <p style={{ color: "#ef4444", marginBottom: "12px" }}>{error}</p>
                    <button type="button" className="dash-btn-primary" onClick={refreshData}>
                        Retry Connection
                    </button>
                </div>
            ) : (
                <>
                    {/* KPI Summary Cards */}
                    <div className="dash-kpi-grid">
                        <div className="dash-kpi-card">
                            <div className="dash-kpi-top">
                                <span>Juice Products</span>
                                <Package size={18} color="#ff6b35" />
                            </div>
                            <span className="dash-kpi-value">{kpis.totalProducts}</span>
                        </div>

                        <div className="dash-kpi-card">
                            <div className="dash-kpi-top">
                                <span>Low Stock (&lt;20)</span>
                                <AlertTriangle size={18} color="#f59e0b" />
                            </div>
                            <span className="dash-kpi-value warning">{kpis.lowStockCount}</span>
                        </div>

                        <div className="dash-kpi-card">
                            <div className="dash-kpi-top">
                                <span>Wholesale Orders</span>
                                <ShoppingBag size={18} color="#3b82f6" />
                            </div>
                            <span className="dash-kpi-value">{kpis.totalOrders}</span>
                        </div>

                        <div className="dash-kpi-card">
                            <div className="dash-kpi-top">
                                <span>Active Revenue</span>
                                <IndianRupee size={18} color="#10b981" />
                            </div>
                            <span className="dash-kpi-value accent">
                                ₹{kpis.revenue.toLocaleString("en-IN")}
                            </span>
                        </div>

                        <div className="dash-kpi-card">
                            <div className="dash-kpi-top">
                                <span>Pending Farmers</span>
                                <Wheat size={18} color="#8b5cf6" />
                            </div>
                            <span className="dash-kpi-value">{kpis.pendingFarmers}</span>
                        </div>
                    </div>

                    {/* Inventory Filter Toolbar */}
                    <div className="dash-toolbar">
                        <div className="dash-filter-pills">
                            {["All", ...CATEGORIES, "Low Stock"].map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    className={`dash-pill ${selectedCategory === cat ? "active" : ""}`}
                                    onClick={() => setSelectedCategory(cat)}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <div className="dash-search-wrap">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Search juice or flavor..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Inventory Table */}
                    {filteredProducts.length === 0 ? (
                        <div className="dash-state-box">
                            No products match your current filter.
                        </div>
                    ) : (
                        <div className="dash-table-wrap">
                            <table className="dash-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Price / Carton</th>
                                        <th>Stock Status</th>
                                        <th>Min Order</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.map((product) => {
                                        const stock = Number(product.stockCartons || 0);
                                        const badgeClass =
                                            stock === 0 ? "out" : stock < 20 ? "low" : "ok";
                                        const stockLabel =
                                            stock === 0
                                                ? "Out of Stock"
                                                : stock < 20
                                                ? `Low (${stock})`
                                                : `${stock} cartons`;

                                        return (
                                            <tr key={product.id}>
                                                <td>
                                                    <div className="dash-prod-cell">
                                                        <img
                                                            src={product.image}
                                                            alt={product.name}
                                                            className="dash-prod-thumb"
                                                        />
                                                        <div>
                                                            <div className="dash-prod-name">
                                                                {product.name}
                                                            </div>
                                                            <div className="dash-prod-flavor">
                                                                {product.flavor}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{product.category}</td>
                                                <td>
                                                    <strong>
                                                        ₹{Number(product.pricePerCarton).toLocaleString("en-IN")}
                                                    </strong>
                                                </td>
                                                <td>
                                                    <span className={`dash-badge ${badgeClass}`}>
                                                        {stockLabel}
                                                    </span>
                                                </td>
                                                <td>{product.minOrderQty} cartons</td>
                                                <td>
                                                    <div className="dash-actions">
                                                        <button
                                                            type="button"
                                                            className="dash-icon-btn restock"
                                                            onClick={() => handleQuickRestock(product)}
                                                            title="Add 10 cartons"
                                                        >
                                                            +10
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="dash-icon-btn edit"
                                                            onClick={() => openEditModal(product)}
                                                            aria-label={`Edit ${product.name}`}
                                                        >
                                                            <Pencil size={14} />
                                                            <span>Edit</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="dash-icon-btn delete"
                                                            onClick={() => handleDelete(product)}
                                                            aria-label={`Delete ${product.name}`}
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {/* Add / Edit Product Modal */}
            {isModalOpen && (
                <div className="dash-modal-backdrop" onClick={() => setIsModalOpen(false)}>
                    <div className="dash-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="dash-modal-header">
                            <h3>{editingProduct ? "Edit Juice Product" : "Add New Juice Product"}</h3>
                            <button
                                type="button"
                                className="dash-icon-btn"
                                onClick={() => setIsModalOpen(false)}
                                aria-label="Close modal"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleFormSubmit}>
                            <div className="dash-form-grid">
                                <div className="dash-field">
                                    <label htmlFor="prod-name">Product Name *</label>
                                    <input
                                        id="prod-name"
                                        type="text"
                                        required
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="e.g. Valencia Orange Juice"
                                    />
                                </div>

                                <div className="dash-field">
                                    <label htmlFor="prod-flavor">Flavor Profile *</label>
                                    <input
                                        id="prod-flavor"
                                        type="text"
                                        required
                                        value={form.flavor}
                                        onChange={(e) => setForm({ ...form, flavor: e.target.value })}
                                        placeholder="e.g. Sweet Citrus"
                                    />
                                </div>

                                <div className="dash-field">
                                    <label htmlFor="prod-category">Category</label>
                                    <select
                                        id="prod-category"
                                        value={form.category}
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    >
                                        {CATEGORIES.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="dash-field">
                                    <label htmlFor="prod-imageKey">Juice Image</label>
                                    <select
                                        id="prod-imageKey"
                                        value={form.imageKey}
                                        onChange={(e) => setForm({ ...form, imageKey: e.target.value })}
                                    >
                                        {IMAGE_KEYS.map((key) => (
                                            <option key={key} value={key}>
                                                {key}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="dash-field">
                                    <label htmlFor="prod-price">Price / Carton (₹) *</label>
                                    <input
                                        id="prod-price"
                                        type="number"
                                        min="1"
                                        required
                                        value={form.pricePerCarton}
                                        onChange={(e) =>
                                            setForm({ ...form, pricePerCarton: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="dash-field">
                                    <label htmlFor="prod-stock">Stock (Cartons) *</label>
                                    <input
                                        id="prod-stock"
                                        type="number"
                                        min="0"
                                        required
                                        value={form.stockCartons}
                                        onChange={(e) =>
                                            setForm({ ...form, stockCartons: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="dash-field">
                                    <label htmlFor="prod-min">Min Order Qty</label>
                                    <input
                                        id="prod-min"
                                        type="number"
                                        min="1"
                                        value={form.minOrderQty}
                                        onChange={(e) =>
                                            setForm({ ...form, minOrderQty: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="dash-field">
                                    <label htmlFor="prod-units">Units / Carton</label>
                                    <input
                                        id="prod-units"
                                        type="number"
                                        min="1"
                                        value={form.unitsPerCarton}
                                        onChange={(e) =>
                                            setForm({ ...form, unitsPerCarton: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="dash-field full">
                                    <label htmlFor="prod-desc">Description</label>
                                    <textarea
                                        id="prod-desc"
                                        rows={2}
                                        value={form.description}
                                        onChange={(e) =>
                                            setForm({ ...form, description: e.target.value })
                                        }
                                        placeholder="Short wholesale product description..."
                                    />
                                </div>

                                <div className="dash-field full">
                                    <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                        <input
                                            type="checkbox"
                                            checked={form.isPopular}
                                            onChange={(e) =>
                                                setForm({ ...form, isPopular: e.target.checked })
                                            }
                                        />
                                        <span>Mark as Bestseller</span>
                                    </label>
                                </div>
                            </div>

                            {formError && <p className="dash-field-error">{formError}</p>}

                            <div className="dash-modal-footer">
                                <button
                                    type="button"
                                    className="dash-btn-secondary"
                                    onClick={() => setIsModalOpen(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="dash-btn-primary" disabled={saving}>
                                    {saving
                                        ? "Saving..."
                                        : editingProduct
                                        ? "Save Changes"
                                        : "Create Product"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
