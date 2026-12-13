import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SellerForm from "../components/user/SellerForm";
import { AuthContext } from "../context/AuthContext";
import { DataContext } from "../context/DataContext";

function renderSellerForm({ user = null, submitFarmerApp = vi.fn().mockResolvedValue({}) } = {}) {
    return {
        ...render(
            <AuthContext.Provider value={{ currentUser: user }}>
                <DataContext.Provider
                    value={{
                        customers: [],
                        farmerApps: [],
                        submitFarmerApp,
                    }}
                >
                    <SellerForm openModal={vi.fn()} />
                </DataContext.Provider>
            </AuthContext.Provider>
        ),
        submitFarmerApp,
    };
}

describe("SellerForm", () => {
    it("prompts guest users to sign in when clicking Sell Now", () => {
        renderSellerForm({ user: null });
        fireEvent.click(screen.getByRole("button", { name: /Sell Now/i }));
        expect(screen.getByText(/Sign In Required to Apply/i)).toBeInTheDocument();
    });

    it("validates Step 1 phone/pincode and Step 2 Aadhaar/PAN before submitting to API", async () => {
        const submitFarmerApp = vi.fn().mockResolvedValue({ id: "SUB-1" });
        renderSellerForm({
            user: { id: "usr_1", name: "Rahul Sharma", email: "rahul@farm.in", role: "user" },
            submitFarmerApp,
        });

        fireEvent.click(screen.getByRole("button", { name: /Sell Now/i }));

        // Fill Step 1 with invalid phone and pincode first
        fireEvent.change(screen.getByLabelText(/First Name/i), { target: { value: "Rahul" } });
        fireEvent.change(screen.getByLabelText(/Last Name/i), { target: { value: "Sharma" } });
        fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "rahul@farm.in" } });
        fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "12345" } });
        fireEvent.change(screen.getByLabelText(/Street \/ Farm Address/i), { target: { value: "Plot 12" } });
        fireEvent.change(screen.getByLabelText(/City \/ District/i), { target: { value: "Nagpur" } });
        fireEvent.change(screen.getByLabelText(/State/i), { target: { value: "Maharashtra" } });
        fireEvent.change(screen.getByLabelText(/Pincode/i), { target: { value: "440" } });

        fireEvent.click(screen.getByRole("button", { name: /Next: Fruit Details/i }));
        expect(screen.getByText(/Enter a valid 10-digit mobile number/i)).toBeInTheDocument();
        expect(screen.getByText(/Enter a valid 6-digit pincode/i)).toBeInTheDocument();

        // Fix Step 1 and advance
        fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "9876543210" } });
        fireEvent.change(screen.getByLabelText(/Pincode/i), { target: { value: "440001" } });
        fireEvent.click(screen.getByRole("button", { name: /Next: Fruit Details/i }));

        expect(screen.getByText(/Step 2: Identification & Crop Details/i)).toBeInTheDocument();

        // Fill invalid Aadhaar & PAN first
        fireEvent.change(screen.getByLabelText(/Aadhaar Number/i), { target: { value: "111" } });
        fireEvent.change(screen.getByLabelText(/PAN Number/i), { target: { value: "BADPAN" } });
        fireEvent.change(screen.getByLabelText(/Estimated Supply Quantity/i), { target: { value: "500" } });
        fireEvent.click(screen.getByLabelText(/I agree to the/i));
        fireEvent.click(screen.getByRole("button", { name: /Submit Application/i }));

        expect(screen.getByText(/Aadhaar number must be exactly 12 digits/i)).toBeInTheDocument();
        expect(screen.getByText(/Enter a valid 10-character PAN/i)).toBeInTheDocument();
        expect(screen.getByText(/Please select at least one fruit/i)).toBeInTheDocument();

        // Fix Step 2 and submit
        fireEvent.change(screen.getByLabelText(/Aadhaar Number/i), { target: { value: "123456789012" } });
        fireEvent.change(screen.getByLabelText(/PAN Number/i), { target: { value: "ABCDE1234F" } });
        fireEvent.click(screen.getByText("Oranges"));
        fireEvent.click(screen.getByRole("button", { name: /Submit Application/i }));

        await waitFor(() => {
            expect(submitFarmerApp).toHaveBeenCalledTimes(1);
        });
        expect(screen.getByText(/Thanks for joining TropicSip!/i)).toBeInTheDocument();
    });
});
