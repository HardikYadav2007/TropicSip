import { createContext, useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

export const CartContext = createContext({
    cart: [],
    addToCart: () => {},
    updateQuantity: () => {},
    clearCart: () => {},
    setCart: () => {}
});

export function CartProvider({ children }) {
    const [cart, setCart] = useState([]);
    const { currentUser } = useAuth();
    const isAdmin = currentUser?.role === "admin";

    // Clear cart if admin logs in or is active
    useEffect(() => {
        if (isAdmin && cart.length > 0) {
            setCart([]);
        }
    }, [isAdmin, cart.length]);

    const addToCart = (product) => {
        if (isAdmin) return;

        const incomingQty = product.quantity || 1;

        setCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.id === product.id);
            if (existingItem) {
                return prevCart.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + incomingQty }
                        : item
                );
            }
            return [...prevCart, { ...product, quantity: incomingQty }];
        });
    };

    const updateQuantity = (id, newQty) => {
        if (isAdmin) return;

        if (newQty <= 0) {
            setCart((prevCart) => prevCart.filter((product) => product.id !== id));
        } else {
            setCart((prevCart) =>
                prevCart.map((product) =>
                    product.id === id ? { ...product, quantity: newQty } : product
                )
            );
        }
    };

    const clearCart = () => {
        setCart([]);
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, updateQuantity, clearCart, setCart }}>
            {children}
        </CartContext.Provider>
    );
}