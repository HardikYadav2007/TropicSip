import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useContext } from "react";
import { CartProvider, CartContext } from "../components/common/CartContext";
import { AuthContext } from "../context/AuthContext";

function CartTestHarness() {
    const { cart, addToCart, updateQuantity, clearCart } = useContext(CartContext);

    return (
        <div>
            <button
                type="button"
                onClick={() => addToCart({ id: "prod_1", name: "Orange Juice", quantity: 2 })}
            >
                Add Orange
            </button>
            <button type="button" onClick={() => updateQuantity("prod_1", 5)}>
                Set 5
            </button>
            <button type="button" onClick={() => updateQuantity("prod_1", 0)}>
                Remove Orange
            </button>
            <button type="button" onClick={clearCart}>
                Clear
            </button>
            <span data-testid="cart-count">{cart.length}</span>
            <span data-testid="orange-qty">{cart[0]?.quantity ?? 0}</span>
        </div>
    );
}

describe("CartContext", () => {
    it("adds, merges quantities, updates, and removes cart items for customers", () => {
        render(
            <AuthContext.Provider value={{ currentUser: { role: "user", name: "Rahul" } }}>
                <CartProvider>
                    <CartTestHarness />
                </CartProvider>
            </AuthContext.Provider>
        );

        fireEvent.click(screen.getByText("Add Orange"));
        expect(screen.getByTestId("cart-count")).toHaveTextContent("1");
        expect(screen.getByTestId("orange-qty")).toHaveTextContent("2");

        // Adding same item increments quantity cleanly
        fireEvent.click(screen.getByText("Add Orange"));
        expect(screen.getByTestId("cart-count")).toHaveTextContent("1");
        expect(screen.getByTestId("orange-qty")).toHaveTextContent("4");

        // Update to 5, then remove at 0
        fireEvent.click(screen.getByText("Set 5"));
        expect(screen.getByTestId("orange-qty")).toHaveTextContent("5");

        fireEvent.click(screen.getByText("Remove Orange"));
        expect(screen.getByTestId("cart-count")).toHaveTextContent("0");
    });

    it("blocks adding items when logged in as admin", () => {
        render(
            <AuthContext.Provider value={{ currentUser: { role: "admin", name: "Admin" } }}>
                <CartProvider>
                    <CartTestHarness />
                </CartProvider>
            </AuthContext.Provider>
        );

        fireEvent.click(screen.getByText("Add Orange"));
        expect(screen.getByTestId("cart-count")).toHaveTextContent("0");
    });
});
