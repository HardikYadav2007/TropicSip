import fruitbg from '../../assets/fruit.jpg';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './LoginModal.css';

export default function Login({ closeModal }) {
    const { login, signupUser } = useAuth();
    const navigate = useNavigate();
    const [view, setView] = useState("Login");

    // Login Form State
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Signup Form State
    const [signupData, setSignupData] = useState({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const handleLoginSubmit = (e) => {
        if (e) e.preventDefault();
        setError("");

        if (!username.trim() || !password.trim()) {
            setError("Please enter both username/email and password.");
            return;
        }

        const res = login(username, password);
        if (res.success) {
            if (res.user?.role === "admin") {
                navigate("/admin");
            }
            if (closeModal) closeModal();
        } else {
            setError(res.error || "Invalid username or password.");
        }
    };

    const fillDemoCredentials = (demoUser, demoPass) => {
        setError("");
        setUsername(demoUser);
        setPassword(demoPass);
    };

    const handleSignupSubmit = (e) => {
        if (e) e.preventDefault();
        setError("");

        if (!signupData.username.trim() || !signupData.email.trim() || !signupData.password.trim()) {
            setError("Please fill in all required fields.");
            return;
        }

        if (signupData.password !== signupData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        const res = signupUser({
            name: signupData.name,
            username: signupData.username,
            email: signupData.email,
            password: signupData.password
        });

        if (res.success) {
            if (closeModal) closeModal();
        } else {
            setError(res.error || "Failed to create account.");
        }
    };

    return (
        <div className="login-shell">
            <div
                className="login-shell-bg"
                style={{ backgroundImage: `url('${fruitbg}')` }}
            />

            {closeModal && (
                <button
                    className="btn btn-secondary"
                    onClick={closeModal}
                    style={{ position: 'absolute', top: '20px', left: '20px', cursor: 'pointer', padding: '6px 14px', fontSize: '0.85rem', zIndex: 10 }}
                >
                    ← Back to Home
                </button>
            )}

            <div className="login-card-main">
                {view === "Login" ? (
                    <>
                        <div className="login-side-banner">
                            <h1 className="login-side-title">Welcome back!</h1>
                            <p>Enter credentials to access Customer or Admin portal.</p>
                        </div>

                        <div className="login-form-panel">
                            {error && (
                                <div className="login-error-alert">
                                    ⚠️ {error}
                                </div>
                            )}

                            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%' }}>
                                <div className="login-field">
                                    <p>Username or Email</p>
                                    <input
                                        type="text"
                                        placeholder="Enter 'admin' or username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                <div className="login-field">
                                    <p>Password</p>
                                    <input
                                        type="password"
                                        placeholder="Enter your Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                                <button type="submit" className="login-submit-btn">LOGIN</button>
                            </form>

                            <div className="login-demo-box">
                                <span className="login-demo-label">Demo Quick-Fill:</span>
                                <button
                                    type="button"
                                    className="login-demo-btn"
                                    onClick={() => fillDemoCredentials("customer", "user123")}
                                >
                                    Demo Customer
                                </button>
                                <button
                                    type="button"
                                    className="login-demo-btn"
                                    onClick={() => fillDemoCredentials("admin", "admin123")}
                                >
                                    Demo Admin
                                </button>
                            </div>

                            <div className="login-switch-link">
                                <h5>New to TropicSip? <span onClick={() => { setView("Signup"); setError(""); }}>Create Account</span></h5>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="login-side-banner">
                            <h1 className="login-side-title">Hello User!</h1>
                            <p>Create your account and dive into wholesale shopping with us.</p>
                        </div>

                        <div className="login-form-panel">
                            {error && (
                                <div className="login-error-alert">
                                    ⚠️ {error}
                                </div>
                            )}

                            <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                                <div className="login-field">
                                    <p>Full Name</p>
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        value={signupData.name}
                                        onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                                    />
                                </div>
                                <div className="login-field">
                                    <p>Username</p>
                                    <input
                                        type="text"
                                        placeholder="Choose a username"
                                        value={signupData.username}
                                        onChange={(e) => setSignupData({ ...signupData, username: e.target.value })}
                                    />
                                </div>
                                <div className="login-field">
                                    <p>Email</p>
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={signupData.email}
                                        onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                                    />
                                </div>
                                <div className="login-field">
                                    <p>Password</p>
                                    <input
                                        type="password"
                                        placeholder="Enter your Password"
                                        value={signupData.password}
                                        onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                                    />
                                </div>
                                <div className="login-field">
                                    <p>Confirm Password</p>
                                    <input
                                        type="password"
                                        placeholder="Confirm your Password"
                                        value={signupData.confirmPassword}
                                        onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                                    />
                                </div>
                                <button type="submit" className="login-submit-btn">CREATE ACCOUNT</button>
                            </form>

                            <div className="login-switch-link">
                                <h5>Already have an account? <span onClick={() => { setView("Login"); setError(""); }}>Login</span></h5>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
