import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductGrid from "../components/user/ProductGrid";
import { DataContext } from "../context/DataContext";
import { AuthContext } from "../context/AuthContext";
import { CartProvider } from "../components/common/CartContext";

const sampleProducts = [
    {
        id: "prod_1",
        name: "Sunburst Orange Juice",
        flavor: "Valencia Citrus",
        category: "Citrus",
        pricePerCarton: 1200,
        unitsPerCarton: 24,
        stockCartons: 120,
        minOrderQty: 2,
        description: "Cold-pressed Valencia orange juice.",
        image: "orange.jpg",
        isPopular: true,
    },
    {
        id: "prod_2",
        name: "Wild Strawberry Glow",
        flavor: "Sweet Berry",
        category: "Berry",
        pricePerCarton: 1450,
        unitsPerCarton: 24,
        stockCartons: 0,
        minOrderQty: 2,
        description: "Wild strawberry nectar.",
        image: "strawberry.jpg",
        isPopular: false,
    },
];

function renderWithProviders(dataOverrides = {}, authOverrides = {}) {
    const defaultData = {
        products: sampleProducts,
        orders: [],
        customers: [],
        farmerApps: [],
        loading: false,
        error: null,
        refreshData: vi.fn(),
        ...dataOverrides,
    };
    const defaultAuth = {
        currentUser: null,
        ...authOverrides,
    };

    return {
        ...render(
            <AuthContext.Provider value={defaultAuth}>
                <DataContext.Provider value={defaultData}>
                    <CartProvider>
                        <ProductGrid />
                    </CartProvider>
                </DataContext.Provider>
            </AuthContext.Provider>
        ),
        refreshData: defaultData.refreshData,
    };
}

describe("ProductGrid", () => {
    it("renders loading state while fetching catalog", () => {
        renderWithProviders({ products: [], loading: true });
        expect(screen.getByText(/Loading Wholesale Catalog/i)).toBeInTheDocument();
    });

    it("renders error banner and retries when Retry Connection is clicked", () => {
        const { refreshData } = renderWithProviders({
            products: [],
            error: "Server offline",
        });
        expect(screen.getByText(/Could Not Load Products/i)).toBeInTheDocument();
        expect(screen.getByText("Server offline")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /Retry Connection/i }));
        expect(refreshData).toHaveBeenCalledTimes(1);
    });

    it("filters products by category and search, and resets empty state", () => {
        renderWithProviders();

        expect(screen.getByText("Sunburst Orange Juice")).toBeInTheDocument();
        expect(screen.getByText("Wild Strawberry Glow")).toBeInTheDocument();

        // Filter by Berry category
        fireEvent.click(screen.getByRole("button", { name: "Berry" }));
        expect(screen.queryByText("Sunburst Orange Juice")).not.toBeInTheDocument();
        expect(screen.getByText("Wild Strawberry Glow")).toBeInTheDocument();

        // Search with no matches shows empty state
        const searchInput = screen.getByPlaceholderText(/Search flavor or fruit/i);
        fireEvent.change(searchInput, { target: { value: "NonExistentJuice" } });
        expect(screen.getByText(/No Juices Found/i)).toBeInTheDocument();

        // Reset restores all items
        fireEvent.click(screen.getByRole("button", { name: /Reset All Filters/i }));
        expect(screen.getByText("Sunburst Orange Juice")).toBeInTheDocument();
        expect(screen.getByText("Wild Strawberry Glow")).toBeInTheDocument();
    });

    it("disables Add to Cart button when product is out of stock", () => {
        renderWithProviders();
        const outOfStockBtn = screen.getByRole("button", { name: /Out of Stock/i });
        expect(outOfStockBtn).toBeDisabled();
    });
});
