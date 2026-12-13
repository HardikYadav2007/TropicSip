import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import PaymentsView from "../components/admin/views/PaymentsView";
import { DataContext } from "../context/DataContext";

const sampleOrders = [
    {
        id: "TS-1001",
        orderId: "TS-1001",
        customerName: "Rahul Sharma",
        customerUsername: "customer",
        date: "2026-12-08T10:30:00.000Z",
        paymentMethod: "UPI",
        totalAmount: 3000,
        paymentStatus: "Paid",
    },
    {
        id: "TS-1002",
        orderId: "TS-1002",
        customerName: "Priya Nair",
        customerUsername: "priyanair",
        date: "2026-12-10T15:15:00.000Z",
        paymentMethod: "Wholesale Net-30 / Credit Terms",
        totalAmount: 7550,
        paymentStatus: "Pending Net-30",
    },
    {
        id: "TS-1003",
        orderId: "TS-1003",
        customerName: "FreshMart Retail",
        customerUsername: "freshmart",
        date: "2026-12-11T09:00:00.000Z",
        paymentMethod: "Card",
        totalAmount: 4450,
        paymentStatus: "Paid",
    },
    {
        id: "TS-1004",
        orderId: "TS-1004",
        customerName: "Sunrise Cafe",
        customerUsername: "sunrise",
        date: "2026-12-12T12:00:00.000Z",
        paymentMethod: "Card",
        totalAmount: 2200,
        paymentStatus: "Failed",
    },
];

function renderPaymentsView(overrides = {}) {
    const mockData = {
        orders: sampleOrders,
        loading: false,
        error: null,
        refreshData: vi.fn(),
        updateOrderPaymentStatus: vi.fn().mockResolvedValue({}),
        ...overrides,
    };

    return {
        ...render(
            <DataContext.Provider value={mockData}>
                <PaymentsView />
            </DataContext.Provider>
        ),
        refreshData: mockData.refreshData,
        updateOrderPaymentStatus: mockData.updateOrderPaymentStatus,
    };
}

describe("PaymentsView", () => {
    it("renders loading and error states with retry button", () => {
        renderPaymentsView({ orders: [], loading: true });
        expect(screen.getByText(/Loading live payment records/i)).toBeInTheDocument();

        const { refreshData } = renderPaymentsView({
            orders: [],
            error: "Server offline",
        });
        expect(screen.getByText("Server offline")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /Retry Connection/i }));
        expect(refreshData).toHaveBeenCalledTimes(1);
    });

    it("calculates summary totals and renders all live payment rows", () => {
        renderPaymentsView();

        // Paid orders: 3000 + 4450 = 7450; Pending Net-30: 7550; Total count: 4
        const receivedCard = screen.getByText("Total Received").closest("div");
        const pendingCard = screen
            .getByText("Pending Net-30", { selector: ".payment-stat-label" })
            .closest("div");
        const totalCard = screen.getByText("Total Transactions").closest("div");

        expect(within(receivedCard).getByText("₹7,450")).toBeInTheDocument();
        expect(within(pendingCard).getByText("₹7,550")).toBeInTheDocument();
        expect(within(totalCard).getByText("4")).toBeInTheDocument();

        expect(screen.getByText("TS-1001")).toBeInTheDocument();
        expect(screen.getByText("TS-1002")).toBeInTheDocument();
        expect(screen.getByText("TS-1003")).toBeInTheDocument();
        expect(screen.getByText("TS-1004")).toBeInTheDocument();
    });

    it("filters by status, payment method, and search, and resets empty state", () => {
        renderPaymentsView();

        // Filter by Paid status tab
        fireEvent.click(screen.getByRole("button", { name: "Paid" }));
        expect(screen.getByText("TS-1001")).toBeInTheDocument();
        expect(screen.getByText("TS-1003")).toBeInTheDocument();
        expect(screen.queryByText("TS-1002")).not.toBeInTheDocument();
        expect(screen.queryByText("TS-1004")).not.toBeInTheDocument();

        // Switch back to All and filter by payment method
        fireEvent.click(screen.getByRole("button", { name: "All" }));
        fireEvent.change(screen.getByLabelText(/Filter by payment method/i), {
            target: { value: "UPI" },
        });
        expect(screen.getByText("TS-1001")).toBeInTheDocument();
        expect(screen.queryByText("TS-1003")).not.toBeInTheDocument();

        // Search with no matching result shows empty state
        const searchInput = screen.getByPlaceholderText(/Search order ID or customer/i);
        fireEvent.change(searchInput, { target: { value: "NonExistentOrder" } });
        expect(screen.getByText(/No payments match your selected filters/i)).toBeInTheDocument();

        // Reset Filters restores all 4 rows
        fireEvent.click(screen.getByRole("button", { name: /Reset Filters/i }));
        expect(screen.getByText("TS-1001")).toBeInTheDocument();
        expect(screen.getByText("TS-1002")).toBeInTheDocument();
        expect(screen.getByText("TS-1003")).toBeInTheDocument();
        expect(screen.getByText("TS-1004")).toBeInTheDocument();

        // Search by customer name and clear search
        fireEvent.change(searchInput, { target: { value: "Priya" } });
        expect(screen.getByText("TS-1002")).toBeInTheDocument();
        expect(screen.queryByText("TS-1001")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /Clear search/i }));
        expect(screen.getByText("TS-1001")).toBeInTheDocument();
    });

    it("updates payment status via DataContext and shows feedback alerts", async () => {
        const updateOrderPaymentStatus = vi.fn().mockResolvedValue({});
        renderPaymentsView({ updateOrderPaymentStatus });

        fireEvent.change(screen.getByLabelText("Payment status for TS-1002"), {
            target: { value: "Paid" },
        });

        await waitFor(() => {
            expect(updateOrderPaymentStatus).toHaveBeenCalledWith("TS-1002", "Paid");
        });
        expect(
            screen.getByText('Payment status for TS-1002 updated to "Paid".')
        ).toBeInTheDocument();

        // Error feedback when API call rejects
        const failingUpdate = vi.fn().mockRejectedValue(new Error("Network failure"));
        renderPaymentsView({ updateOrderPaymentStatus: failingUpdate });

        const selects = screen.getAllByLabelText("Payment status for TS-1002");
        fireEvent.change(selects[selects.length - 1], {
            target: { value: "Failed" },
        });

        await waitFor(() => {
            expect(screen.getByText("Network failure")).toBeInTheDocument();
        });
    });
});
