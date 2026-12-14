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

    // Signup Form State & Per-Field Errors
    const [signupData, setSignupData] = useState({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const [fieldErrors, setFieldErrors] = useState({});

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

    // Updates signup input and clears that field's error as the user types
    const handleSignupChange = (field, value) => {
        setSignupData((prev) => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) {
            setFieldErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    // Validates all 5 signup fields and populates fieldErrors
    const validateSignup = () => {
        const errs = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!signupData.name.trim()) {
            errs.name = "Full name is required.";
        }
        if (signupData.username.trim().length < 3 || /\s/.test(signupData.username)) {
            errs.username = "Username must be at least 3 characters with no spaces.";
        }
        if (!emailRegex.test(signupData.email.trim())) {
            errs.email = "Enter a valid email address.";
        }
        if (signupData.password.trim().length < 6) {
            errs.password = "Password must be at least 6 characters.";
        }
        if (signupData.password !== signupData.confirmPassword) {
            errs.confirmPassword = "Passwords do not match.";
        }

        setFieldErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSignupSubmit = (e) => {
        if (e) e.preventDefault();
        setError("");

        if (!validateSignup()) return;

        const res = signupUser({
            name: signupData.name.trim(),
            username: signupData.username.trim(),
            email: signupData.email.trim(),
            password: signupData.password.trim()
        });

        if (res.success) {
            if (closeModal) closeModal();
        } else {
            // Catches duplicate username/email errors from AuthContext
            setError(res.error || "Failed to create account.");
        }
    };

    const switchView = (targetView) => {
        setView(targetView);
        setError("");
        setFieldErrors({});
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
                                <h5>New to TropicSip? <span onClick={() => switchView("Signup")}>Create Account</span></h5>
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

                            <form onSubmit={handleSignupSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                                <div className="login-field">
                                    <p>Full Name</p>
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        value={signupData.name}
                                        onChange={(e) => handleSignupChange("name", e.target.value)}
                                        className={fieldErrors.name ? "input-error" : ""}
                                    />
                                    {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
                                </div>

                                <div className="login-field">
                                    <p>Username</p>
                                    <input
                                        type="text"
                                        placeholder="Choose a username"
                                        value={signupData.username}
                                        onChange={(e) => handleSignupChange("username", e.target.value)}
                                        className={fieldErrors.username ? "input-error" : ""}
                                    />
                                    {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
                                </div>

                                <div className="login-field">
                                    <p>Email</p>
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={signupData.email}
                                        onChange={(e) => handleSignupChange("email", e.target.value)}
                                        className={fieldErrors.email ? "input-error" : ""}
                                    />
                                    {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                                </div>

                                <div className="login-field">
                                    <p>Password</p>
                                    <input
                                        type="password"
                                        placeholder="Enter your Password"
                                        value={signupData.password}
                                        onChange={(e) => handleSignupChange("password", e.target.value)}
                                        className={fieldErrors.password ? "input-error" : ""}
                                    />
                                    {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
                                </div>

                                <div className="login-field">
                                    <p>Confirm Password</p>
                                    <input
                                        type="password"
                                        placeholder="Confirm your Password"
                                        value={signupData.confirmPassword}
                                        onChange={(e) => handleSignupChange("confirmPassword", e.target.value)}
                                        className={fieldErrors.confirmPassword ? "input-error" : ""}
                                    />
                                    {fieldErrors.confirmPassword && <span className="field-error">{fieldErrors.confirmPassword}</span>}
                                </div>

                                <button type="submit" className="login-submit-btn">CREATE ACCOUNT</button>
                            </form>

                            <div className="login-switch-link">
                                <h5>Already have an account? <span onClick={() => switchView("Login")}>Login</span></h5>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}