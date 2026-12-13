import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DashboardView from "../components/admin/views/DashboardView";
import { DataContext } from "../context/DataContext";

const mockData = {
    products: [
        {
            id: "prod_1",
            name: "Sunburst Orange Juice",
            flavor: "Valencia Citrus",
            category: "Citrus",
            pricePerCarton: 1200,
            unitsPerCarton: 24,
            stockCartons: 120,
            minOrderQty: 2,
            imageKey: "orange",
            image: "orange.jpg",
        },
        {
            id: "prod_3",
            name: "Kiwi Lime Elixir",
            flavor: "Zesty Green",
            category: "Tropical",
            pricePerCarton: 1350,
            unitsPerCarton: 24,
            stockCartons: 15,
            minOrderQty: 3,
            imageKey: "kiwi",
            image: "kiwi.jpg",
        },
    ],
    orders: [
        { id: "TS-1001", totalAmount: 7450, status: "Delivered" },
        { id: "TS-1002", totalAmount: 5000, status: "Cancelled" },
    ],
    farmerApps: [
        { id: "SUB-1", status: "Pending Review" },
        { id: "SUB-2", status: "Approved" },
    ],
    loading: false,
    error: null,
    refreshData: vi.fn(),
    addProduct: vi.fn().mockResolvedValue({}),
    editProduct: vi.fn().mockResolvedValue({}),
    removeProduct: vi.fn().mockResolvedValue({}),
};

describe("DashboardView", () => {
    it("displays live KPI metrics and filters low stock items", () => {
        render(
            <DataContext.Provider value={mockData}>
                <DashboardView />
            </DataContext.Provider>
        );

        // Active revenue excludes Cancelled order (7450 only)
        expect(screen.getByText("₹7,450")).toBeInTheDocument();
        expect(screen.getByText("Sunburst Orange Juice")).toBeInTheDocument();
        expect(screen.getByText("Kiwi Lime Elixir")).toBeInTheDocument();

        // Filter to Low Stock (< 20 cartons)
        fireEvent.click(screen.getByRole("button", { name: "Low Stock" }));
        expect(screen.queryByText("Sunburst Orange Juice")).not.toBeInTheDocument();
        expect(screen.getByText("Kiwi Lime Elixir")).toBeInTheDocument();
    });

    it("adds a new product and triggers quick +10 restock", async () => {
        const addProduct = vi.fn().mockResolvedValue({});
        const editProduct = vi.fn().mockResolvedValue({});

        render(
            <DataContext.Provider value={{ ...mockData, addProduct, editProduct }}>
                <DashboardView />
            </DataContext.Provider>
        );

        // Quick +10 restock on first item
        const restockButtons = screen.getAllByRole("button", { name: "+10" });
        fireEvent.click(restockButtons[0]);
        await waitFor(() => {
            expect(editProduct).toHaveBeenCalledWith("prod_1", { stockCartons: 130 });
        });

        // Open Add modal and submit new product
        fireEvent.click(screen.getByRole("button", { name: /Add Juice Product/i }));
        fireEvent.change(screen.getByLabelText(/Product Name/i), { target: { value: "Mango Fresh" } });
        fireEvent.change(screen.getByLabelText(/Flavor Profile/i), { target: { value: "Alphonso" } });
        fireEvent.change(screen.getByLabelText(/Price \/ Carton/i), { target: { value: "1300" } });
        fireEvent.change(screen.getByLabelText(/Stock \(Cartons\)/i), { target: { value: "50" } });
        fireEvent.click(screen.getByRole("button", { name: /Create Product/i }));

        await waitFor(() => {
            expect(addProduct).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: "Mango Fresh",
                    flavor: "Alphonso",
                    pricePerCarton: 1300,
                    stockCartons: 50,
                })
            );
        });
    });
});
