import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import StatisticsView from "../components/admin/views/StatisticsView";
import { DataContext } from "../context/DataContext";

const sampleData = {
    products: [
        { id: "prod_1", name: "Orange Juice" },
        { id: "prod_2", name: "Strawberry Glow" },
        { id: "prod_3", name: "Kiwi Elixir" },
        { id: "prod_4", name: "Plum Nectar" },
        { id: "prod_5", name: "Mango Bliss" },
    ],
    orders: [
        {
            id: "TS-1001",
            totalAmount: 7000,
            status: "Delivered",
            date: "2026-12-08T12:00:00.000Z",
        },
        {
            id: "TS-1002",
            totalAmount: 5500,
            status: "Processing",
            date: "2026-12-10T09:00:00.000Z",
        },
        {
            id: "TS-1003",
            totalAmount: 2500,
            status: "Cancelled",
            date: "2026-12-10T12:00:00.000Z",
        },
    ],
    customers: [
        { id: "cust_1", name: "Rahul" },
        { id: "cust_2", name: "Priya" },
        { id: "cust_3", name: "Amit" },
        { id: "cust_4", name: "Neha" },
    ],
    farmerApps: [
        { id: "SUB-1", status: "Approved" },
        { id: "SUB-2", status: "Pending Review" },
    ],
    loading: false,
    error: null,
    refreshData: vi.fn(),
};

function renderStatisticsView(overrides = {}) {
    const mockData = {
        ...sampleData,
        refreshData: vi.fn(),
        ...overrides,
    };

    return {
        ...render(
            <DataContext.Provider value={mockData}>
                <StatisticsView />
            </DataContext.Provider>
        ),
        refreshData: mockData.refreshData,
    };
}

describe("StatisticsView", () => {
    it("renders loading and error states with retry action", () => {
        renderStatisticsView({ loading: true });
        expect(screen.getByText(/Loading live statistics/i)).toBeInTheDocument();

        const { refreshData } = renderStatisticsView({ error: "Backend offline" });
        expect(screen.getByText("Backend offline")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /Retry Connection/i }));
        expect(refreshData).toHaveBeenCalledTimes(1);
    });

    it("computes live KPI cards and triggers manual refresh", () => {
        const { refreshData } = renderStatisticsView();

        const checkCard = (label, expectedValue) => {
            const card = screen.getByText(label).closest("div");
            expect(within(card).getByText(expectedValue)).toBeInTheDocument();
        };

        checkCard("Total Orders", "3");
        checkCard("Total Sales", "₹15,000");
        checkCard("Total Farmers", "2");
        checkCard("Total Customers", "4");
        checkCard("Delivered Orders", "1");
        checkCard("Pending Orders", "1");
        checkCard("Total Products", "5");

        fireEvent.click(screen.getByRole("button", { name: /Refresh/i }));
        expect(refreshData).toHaveBeenCalledTimes(1);
    });

    it("renders the daily orders SVG chart and handles empty orders", () => {
        renderStatisticsView();

        expect(screen.getByRole("img", { name: /Live daily orders overview/i })).toBeInTheDocument();
        expect(screen.getByText("08 Dec")).toBeInTheDocument();
        expect(screen.getByText("10 Dec")).toBeInTheDocument();

        renderStatisticsView({ orders: [] });
        expect(screen.getByText(/No orders placed yet/i)).toBeInTheDocument();
    });
});
