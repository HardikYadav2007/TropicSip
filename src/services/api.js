const BASE_URL = "http://localhost:3001";

async function request(endpoint, options = {}) {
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