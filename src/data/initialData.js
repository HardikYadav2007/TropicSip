// Seed Authentication Accounts (kept separate from db.json so credentials are not exposed via public REST endpoints)

// 1. Regular Customer / Wholesale Buyer Accounts
export const initialUsers = [
    {
        id: "usr_1",
        name: "Rahul Sharma",
        username: "customer",
        email: "customer@tropicsip.com",
        password: "user123",
        role: "user",
        company: "FreshMart Retail & Grocers",
        phone: "+91 98765 43210"
    },
    {
        id: "usr_2",
        name: "Priya Nair",
        username: "priyanair",
        email: "priya@greenorganic.in",
        password: "user123",
        role: "user",
        company: "Green Leaf Organics",
        phone: "+91 98234 56789"
    }
];

// 2. Admin Account
export const initialAdmins = [
    {
        id: "admin_1",
        name: "TropicSip Admin",
        username: "admin",
        email: "admin@tropicsip.com",
        password: "admin123",
        role: "admin",
        department: "Stock & Inventory Management",
        isSystem: false
    }
];
