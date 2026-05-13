import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError("");
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/login`,
                formData
            );
            localStorage.setItem("token", res.data.token);
            navigate("/home");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid credentials. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{`
                * { box-sizing: border-box; margin: 0; padding: 0; }
                .auth-page {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #0d0d1a 0%, #1a1230 50%, #0d1a2a 100%);
                    font-family: 'Segoe UI', system-ui, sans-serif;
                    padding: 20px;
                    position: relative;
                    overflow: hidden;
                }
                /* Decorative blobs */
                .auth-page::before {
                    content: '';
                    position: absolute;
                    width: 400px; height: 400px;
                    background: radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%);
                    top: -100px; left: -100px;
                    border-radius: 50%;
                    pointer-events: none;
                }
                .auth-page::after {
                    content: '';
                    position: absolute;
                    width: 350px; height: 350px;
                    background: radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%);
                    bottom: -80px; right: -80px;
                    border-radius: 50%;
                    pointer-events: none;
                }
                .auth-card {
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.09);
                    border-radius: 20px;
                    padding: 36px 32px;
                    width: 100%;
                    max-width: 380px;
                    color: #e2e8f0;
                    position: relative;
                    z-index: 1;
                    backdrop-filter: blur(20px);
                }
                .auth-logo {
                    text-align: center;
                    margin-bottom: 28px;
                }
                .auth-logo-icon {
                    width: 60px; height: 60px;
                    background: linear-gradient(135deg, #6366f1, #8b5cf6);
                    border-radius: 16px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 28px;
                    margin-bottom: 14px;
                    box-shadow: 0 8px 24px rgba(99,102,241,0.35);
                }
                .auth-title {
                    font-size: 22px;
                    font-weight: 700;
                    color: #f1f5f9;
                    margin-bottom: 4px;
                }
                .auth-sub {
                    font-size: 13px;
                    color: rgba(255,255,255,0.38);
                }
                .auth-form { display: flex; flex-direction: column; gap: 13px; }
                .input-group { display: flex; flex-direction: column; gap: 5px; }
                .input-label {
                    font-size: 11px;
                    font-weight: 600;
                    color: rgba(255,255,255,0.45);
                    text-transform: uppercase;
                    letter-spacing: 0.8px;
                }
                .auth-input {
                    background: rgba(255,255,255,0.06);
                    border: 1px solid rgba(255,255,255,0.1);
                    color: #e2e8f0;
                    padding: 12px 14px;
                    border-radius: 10px;
                    font-size: 14px;
                    outline: none;
                    width: 100%;
                    transition: border-color 0.2s, background 0.2s;
                }
                .auth-input::placeholder { color: rgba(255,255,255,0.22); }
                .auth-input:focus {
                    border-color: rgba(99,102,241,0.6);
                    background: rgba(99,102,241,0.06);
                }
                .auth-error {
                    background: rgba(239,68,68,0.1);
                    border: 1px solid rgba(239,68,68,0.3);
                    color: #f87171;
                    font-size: 12px;
                    padding: 9px 13px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                .auth-btn {
                    background: linear-gradient(135deg, #6366f1, #8b5cf6);
                    color: #fff;
                    border: none;
                    padding: 13px;
                    border-radius: 10px;
                    font-weight: 700;
                    font-size: 15px;
                    cursor: pointer;
                    margin-top: 4px;
                    transition: opacity 0.2s, transform 0.1s;
                    box-shadow: 0 4px 16px rgba(99,102,241,0.3);
                }
                .auth-btn:hover { opacity: 0.88; transform: translateY(-1px); }
                .auth-btn:active { transform: translateY(0); }
                .auth-btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
                .auth-divider {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin: 4px 0;
                }
                .auth-divider-line {
                    flex: 1;
                    height: 1px;
                    background: rgba(255,255,255,0.08);
                }
                .auth-divider-text {
                    font-size: 11px;
                    color: rgba(255,255,255,0.25);
                }
                .auth-footer {
                    text-align: center;
                    margin-top: 20px;
                    font-size: 13px;
                    color: rgba(255,255,255,0.4);
                }
                .auth-link {
                    color: #a5b4fc;
                    font-weight: 600;
                    text-decoration: none;
                    transition: color 0.2s;
                }
                .auth-link:hover { color: #c7d2fe; }
            `}</style>

            <div className="auth-page">
                <div className="auth-card">

                    <div className="auth-logo">
                        <div className="auth-logo-icon">🔐</div>
                        <div className="auth-title">Welcome Back</div>
                        <div className="auth-sub">Sign in to your password vault</div>
                    </div>

                    <form className="auth-form" onSubmit={handleLogin}>

                        <div className="input-group">
                            <label className="input-label">Email</label>
                            <input
                                className="auth-input"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label">Password</label>
                            <input
                                className="auth-input"
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {error && (
                            <div className="auth-error">
                                <span>⚠️</span> {error}
                            </div>
                        )}

                        <button className="auth-btn" type="submit" disabled={loading}>
                            {loading ? "Signing in…" : "🔓 Sign In"}
                        </button>

                    </form>

                    <div className="auth-footer">
                        Don't have an account?{" "}
                        <Link to="/register" className="auth-link">Create one</Link>
                    </div>

                </div>
            </div>
        </>
    );
}

export default Login;
