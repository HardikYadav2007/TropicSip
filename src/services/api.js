import seedDb from "../../db.json";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const isHostedWithoutApi =
    !import.meta.env.VITE_API_URL &&
    typeof window !== "undefined" &&
    !["localhost", "127.0.0.1"].includes(window.location.hostname);

const STORAGE_PREFIX = "tropicsip_hosted_";

function readCollection(name) {
    const key = `${STORAGE_PREFIX}${name}`;
    try {
        const saved = localStorage.getItem(key);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch {
        // Fall through to seed data
    }
    const seeded = seedDb[name] || [];
    try {
        localStorage.setItem(key, JSON.stringify(seeded));
    } catch {
        // Ignore storage quota errors
    }
    return seeded;
}

function writeCollection(name, list) {
    try {
        localStorage.setItem(`${STORAGE_PREFIX}${name}`, JSON.stringify(list));
    } catch {
        // Ignore storage quota errors
    }
}

async function hostedRequest(endpoint, options = {}) {
    const [, resource, id] = endpoint.split("/");
    const method = (options.method || "GET").toUpperCase();
    const list = [...readCollection(resource)];
    const body = options.body ? JSON.parse(options.body) : null;

    if (method === "GET") {
        return list;
    }

    if (method === "POST") {
        const created = { ...body, id: body?.id || `${resource}_${Date.now()}` };
        list.push(created);
        writeCollection(resource, list);
        return created;
    }

    if (method === "PATCH") {
        const index = list.findIndex((item) => item.id === id);
        if (index === -1) {
            throw new Error(`Item ${id} not found in ${resource}`);
        }
        const updated = { ...list[index], ...body };
        list[index] = updated;
        writeCollection(resource, list);
        return updated;
    }

    if (method === "DELETE") {
        const filtered = list.filter((item) => item.id !== id);
        writeCollection(resource, filtered);
        return null;
    }

    return null;
}

async function request(endpoint, options = {}) {
    if (isHostedWithoutApi) {
        return hostedRequest(endpoint, options);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        ...options,
    });

    if (!response.ok) {
        throw new Error(`API Error (${response.status}): Failed to ${options.method || "GET"} ${endpoint}`);
    }

    if (response.status === 204) {
        return null;
    }

    return await response.json();
}

// 1. Products API
export const fetchProducts = () => request("/products");

export const createProduct = (productData) =>
    request("/products", {
        method: "POST",
        body: JSON.stringify(productData),
    });

export const updateProduct = (id, updates) =>
    request(`/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
    });

export const deleteProduct = (id) =>
    request(`/products/${id}`, {
        method: "DELETE",
    });

// 2. Orders API
export const fetchOrders = () => request("/orders");

export const createOrder = (orderData) =>
    request("/orders", {
        method: "POST",
        body: JSON.stringify(orderData),
    });

export const updateOrder = (id, updates) =>
    request(`/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
    });

// 3. Customers API
export const fetchCustomers = () => request("/customers");

export const createCustomer = (customerData) =>
    request("/customers", {
        method: "POST",
        body: JSON.stringify(customerData),
    });

export const updateCustomer = (id, updates) =>
    request(`/customers/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
    });

// 4. Farmer Applications API
export const fetchFarmerApps = () => request("/farmerApplications");

export const createFarmerApp = (appData) =>
    request("/farmerApplications", {
        method: "POST",
        body: JSON.stringify(appData),
    });

export const updateFarmerApp = (id, updates) =>
    request(`/farmerApplications/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
    });
