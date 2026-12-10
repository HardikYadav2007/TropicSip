import { useState } from "react";
import Navbar from "../common/Navbar";
import Footer from "../common/Footer";
import Toast from "../common/Toast";
import LoginModal from "../auth/LoginModal";
import Hero from "../user/Hero";
import BottleMagic from "../user/bottleMagic";
import ProductGrid from "../user/ProductGrid";
import About from "../user/About";
import SellerForm from "../user/SellerForm";
import CartPage from '../user/Cart';
import { useAuth } from "../../context/AuthContext";

export default function HomePage() {
    const { currentUser } = useAuth();
    const isAdmin = currentUser?.role === "admin";

    const [isModalOpen, setIsModalOpen] = useState(false);
    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    const [isCartOpen, setIsCartOpen] = useState(false);
    const openCart = () => {
        if (!isAdmin) {
            setIsCartOpen(true);
        }
    };
    const closeCart = () => setIsCartOpen(false);

    const [toast, setToast] = useState({ title: "", message: "", image: "", type: "success" });

    const handleAddToCart = (product, quantity) => {
        if (isAdmin) return;
        setToast({
            title: product.name,
            message: `${quantity} ${quantity === 1 ? "carton" : "cartons"} added to cart`,
            image: product.image,
            type: "success"
        });
    };

    return (
        <div>
            {isModalOpen ? (
                <LoginModal closeModal={closeModal} />
            ) : (
                <>
                    <Navbar openModal={openModal} openCart={isAdmin ? null : openCart} />
                    <Hero />
                    <BottleMagic />
                    <ProductGrid onAddToCart={handleAddToCart} />
                    <About />
                    <SellerForm openModal={openModal} />
                    <Footer />

                    {(!isAdmin && isCartOpen) && (
                        <CartPage closeCart={closeCart} openModal={openModal} />
                    )}

                    <Toast
                        title={toast.title}
                        message={toast.message}
                        image={toast.image}
                        type={toast.type}
                        actionLabel={toast.type === "success" ? "View Cart ›" : ""}
                        onAction={openCart}
                        onClose={() => setToast({ title: "", message: "", image: "", type: "success" })}
                    />
                </>
            )}
        </div>
    );
}