import { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../admin/AdminSidebar";
import { Menu } from "lucide-react";
import "../admin/AdminPortal.css";

export default function AdminPage() {
    const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

    return (
        <div className="admin-portal-wrapper">
            {/* 1. Left Side Drawer Navigation */}
            <AdminSidebar
                isOpen={isMobileDrawerOpen}
                onClose={() => setIsMobileDrawerOpen(false)}
            />

            {/* 2. Main Viewport Area */}
            <main className="admin-main-viewport">
                {/* Mobile Top Header (only visible on small mobile screens to trigger drawer) */}
                <div className="admin-mobile-topbar">
                    <button
                        type="button"
                        className="mobile-menu-trigger"
                        onClick={() => setIsMobileDrawerOpen(true)}
                        aria-label="Open navigation drawer"
                    >
                        <Menu size={22} />
                    </button>
                    <span style={{ fontWeight: 700, fontSize: "1.1rem" }}>
                        TropicSip <span style={{ color: "var(--primary-orange)" }}>Admin</span>
                    </span>
                    <div style={{ width: 22 }} />
                </div>

                {/* Nested Admin Sub-view renders here via React Router */}
                <Outlet />
            </main>
        </div>
    );
}

