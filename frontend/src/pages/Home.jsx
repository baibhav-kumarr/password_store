import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Home() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const [passwords, setPasswords] = useState([]);
    const [formData, setFormData] = useState({ appName: "", username: "", password: "" });
    const [showAddForm, setShowAddForm] = useState(false);
    const [file, setFile] = useState(null); 
    // PIN Modal
    const [showModal, setShowModal] = useState(false);
    const [currentVaultId, setCurrentVaultId] = useState(null);
    const [pinInput, setPinInput] = useState("");
    const [pinError, setPinError] = useState("");
    const [pinLoading, setPinLoading] = useState(false);

    // { vaultId: { password, countdown } }
    const [visiblePasswords, setVisiblePasswords] = useState({});
    const timersRef = useRef({});

    useEffect(() => {
        if (!token) navigate("/login");
    }, [token, navigate]);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const getPasswords = async () => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/vault/get`,
                { headers: { Authorization: token } }
            );
            setPasswords(res.data);
        } catch (e) { console.error(e); }
    };

const addPassword = async (e) => {
    e.preventDefault();
    if (!formData.appName) return;
    try {
        const data = new FormData();
        data.append("appName", formData.appName);
        data.append("username", formData.username);
        // Password optional
        if (formData.password) {
            data.append("password", formData.password);
        }
        // File optional
        if (file) {
            data.append("file", file);
        }
        await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}/api/vault/add`,
            data,
            {
                headers: {
                    Authorization: token,
                    "Content-Type": "multipart/form-data"
                }
            }
        );
        setFormData({
            appName: "",
            username: "",
            password: ""
        });
        setFile(null);
        setShowAddForm(false);
        getPasswords();
    } catch (e) {
        console.error(e);
    }
};

    const deletePassword = async (id) => {
        try {
            await axios.delete(
                `${import.meta.env.VITE_BACKEND_URL}/api/vault/delete/${id}`,
                { headers: { Authorization: token } }
            );
            if (timersRef.current[id]) {
                clearInterval(timersRef.current[id].interval);
                clearTimeout(timersRef.current[id].timeout);
                delete timersRef.current[id];
            }
            setVisiblePasswords((p) => { const n = { ...p }; delete n[id]; return n; });
            getPasswords();
        } catch (e) { console.error(e); }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const openPinModal = (id) => {
        setCurrentVaultId(id);
        setPinInput("");
        setPinError("");
        setShowModal(true);
    };

    const closePinModal = () => {
        setShowModal(false);
        setCurrentVaultId(null);
        setPinInput("");
        setPinError("");
    };

    const handleShowPassword = async () => {
        if (pinInput.length !== 4) { setPinError("Enter a 4-digit PIN."); return; }
        setPinLoading(true);
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/vault/show-password`,
                { vaultId: currentVaultId, pin: pinInput },
                { headers: { Authorization: token } }
            );
            const vaultId = currentVaultId;
            closePinModal();

            if (timersRef.current[vaultId]) {
                clearInterval(timersRef.current[vaultId].interval);
                clearTimeout(timersRef.current[vaultId].timeout);
            }

            setVisiblePasswords((p) => ({ ...p, [vaultId]: { password: res.data.password, countdown: 5 } }));

            let count = 4;
            const interval = setInterval(() => {
                setVisiblePasswords((p) => p[vaultId] ? { ...p, [vaultId]: { ...p[vaultId], countdown: count-- } } : p);
            }, 1000);

            const timeout = setTimeout(() => {
                clearInterval(interval);
                setVisiblePasswords((p) => { const n = { ...p }; delete n[vaultId]; return n; });
                delete timersRef.current[vaultId];
            }, 5000);

            timersRef.current[vaultId] = { interval, timeout };
        } catch {
            setPinError("Incorrect PIN. Try again.");
        } finally {
            setPinLoading(false);
        }
    };

    useEffect(() => {
        getPasswords();
        return () => Object.values(timersRef.current).forEach(({ interval, timeout }) => {
            clearInterval(interval); clearTimeout(timeout);
        });
    }, []);

    return (
        <>
            <style>{`
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body { background: #0d0d1a; }
                .vault-wrap {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #0d0d1a 0%, #1a1230 50%, #0d1a2a 100%);
                    font-family: 'Segoe UI', system-ui, sans-serif;
                    color: #e2e8f0;
                    padding: 20px;
                    max-width: 700px;
                    margin: 0 auto;
                }
                /* Header */
                .header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 14px;
                    padding: 14px 20px;
                    margin-bottom: 18px;
                }
                .header-left { display: flex; align-items: center; gap: 10px; }
                .header-icon { font-size: 26px; }
                .header-title { font-size: 18px; font-weight: 700; letter-spacing: 0.3px; }
                .header-sub { font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 1px; }
                .btn-logout {
                    background: rgba(239,68,68,0.12);
                    border: 1px solid rgba(239,68,68,0.35);
                    color: #f87171;
                    padding: 8px 16px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 600;
                    transition: background 0.2s;
                }
                .btn-logout:hover { background: rgba(239,68,68,0.25); }

                /* Add Password Toggle Bar */
                .add-toggle {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: rgba(99,102,241,0.1);
                    border: 1px solid rgba(99,102,241,0.25);
                    border-radius: 12px;
                    padding: 12px 18px;
                    cursor: pointer;
                    margin-bottom: 12px;
                    transition: background 0.2s;
                    user-select: none;
                }
                .add-toggle:hover { background: rgba(99,102,241,0.18); }
                .add-toggle-left { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #a5b4fc; }
                .add-toggle-arrow { font-size: 12px; color: #a5b4fc; transition: transform 0.25s; }
                .add-toggle-arrow.open { transform: rotate(180deg); }

                /* Collapsible Form */
                .add-form-wrap {
                    overflow: hidden;
                    transition: max-height 0.3s ease, opacity 0.25s ease;
                    max-height: 0;
                    opacity: 0;
                }
                .add-form-wrap.open {
                    max-height: 400px;
                    opacity: 1;
                }
                .add-form {
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 12px;
                    padding: 18px;
                    margin-bottom: 16px;
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;
                }
                .add-form input {
                    background: rgba(255,255,255,0.06);
                    border: 1px solid rgba(255,255,255,0.1);
                    color: #e2e8f0;
                    padding: 10px 13px;
                    border-radius: 8px;
                    font-size: 13px;
                    outline: none;
                    width: 100%;
                    transition: border-color 0.2s;
                }
                .add-form input::placeholder { color: rgba(255,255,255,0.3); }
                .add-form input:focus { border-color: rgba(99,102,241,0.6); }
                .add-form input.full { grid-column: 1 / -1; }
                .btn-save {
                    grid-column: 1 / -1;
                    background: linear-gradient(135deg, #6366f1, #8b5cf6);
                    color: #fff;
                    border: none;
                    padding: 11px;
                    border-radius: 9px;
                    font-weight: 700;
                    font-size: 14px;
                    cursor: pointer;
                    transition: opacity 0.2s;
                }
                .btn-save:hover { opacity: 0.88; }

                /* Section heading */
                .section-head {
                    font-size: 12px;
                    font-weight: 600;
                    color: rgba(255,255,255,0.35);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 10px;
                }

                /* Empty state */
                .empty {
                    text-align: center;
                    padding: 40px 20px;
                    background: rgba(255,255,255,0.02);
                    border: 1px dashed rgba(255,255,255,0.08);
                    border-radius: 14px;
                    color: rgba(255,255,255,0.25);
                }
                .empty-icon { font-size: 40px; margin-bottom: 10px; }

                /* Password Cards */
                .card-list { display: flex; flex-direction: column; gap: 10px; }
                .card {
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.07);
                    border-left: 3px solid transparent;
                    border-radius: 12px;
                    padding: 14px 16px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    transition: border-color 0.3s, background 0.2s;
                }
                .card:hover { background: rgba(255,255,255,0.06); }
                .card.revealed { border-left-color: #6366f1; }
                .card-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    background: linear-gradient(135deg, #6366f1, #8b5cf6);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                    font-weight: 700;
                    flex-shrink: 0;
                    color: #fff;
                    letter-spacing: 0;
                }
                .card-info { flex: 1; min-width: 0; }
                .card-name { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .card-user { font-size: 12px; color: rgba(255,255,255,0.4); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .card-pw {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    margin-top: 6px;
                    background: rgba(99,102,241,0.12);
                    border: 1px solid rgba(99,102,241,0.3);
                    border-radius: 6px;
                    padding: 4px 10px;
                }
                .card-pw-text { font-family: monospace; font-size: 13px; font-weight: 600; color: #a5b4fc; }
                .card-pw-badge {
                    background: rgba(99,102,241,0.35);
                    color: #c7d2fe;
                    font-size: 10px;
                    font-weight: 700;
                    padding: 1px 7px;
                    border-radius: 20px;
                    min-width: 20px;
                    text-align: center;
                }
                .card-dots { font-size: 16px; color: rgba(255,255,255,0.15); letter-spacing: 3px; margin-top: 5px; }
                .card-actions { display: flex; gap: 8px; flex-shrink: 0; }
                .btn-show {
                    background: rgba(99,102,241,0.12);
                    border: 1px solid rgba(99,102,241,0.35);
                    color: #a5b4fc;
                    padding: 7px 13px;
                    border-radius: 7px;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 600;
                    transition: background 0.2s;
                }
                .btn-show:hover { background: rgba(99,102,241,0.28); }
                .btn-del {
                    background: rgba(239,68,68,0.08);
                    border: 1px solid rgba(239,68,68,0.3);
                    color: #f87171;
                    padding: 7px 13px;
                    border-radius: 7px;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 600;
                    transition: background 0.2s;
                }
                .btn-del:hover { background: rgba(239,68,68,0.22); }

                /* PIN Modal */
                .modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(0,0,0,0.75);
                    backdrop-filter: blur(8px);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 999;
                }
                .modal-box {
                    background: linear-gradient(145deg, #1a1535, #0d1a2a);
                    border: 1px solid rgba(99,102,241,0.35);
                    border-radius: 20px;
                    padding: 32px 28px;
                    width: 300px;
                    text-align: center;
                    box-shadow: 0 30px 80px rgba(0,0,0,0.6);
                }
                .modal-icon { font-size: 40px; margin-bottom: 10px; }
                .modal-title { font-size: 18px; font-weight: 700; margin-bottom: 4px; }
                .modal-sub { font-size: 12px; color: rgba(255,255,255,0.4); margin-bottom: 20px; line-height: 1.5; }
                .pin-input {
                    background: rgba(255,255,255,0.06);
                    border: 1px solid rgba(99,102,241,0.4);
                    color: #e2e8f0;
                    padding: 12px;
                    border-radius: 10px;
                    font-size: 22px;
                    text-align: center;
                    letter-spacing: 12px;
                    width: 100%;
                    outline: none;
                    margin-bottom: 8px;
                }
                .pin-error {
                    background: rgba(239,68,68,0.1);
                    border: 1px solid rgba(239,68,68,0.3);
                    color: #f87171;
                    font-size: 12px;
                    padding: 7px 12px;
                    border-radius: 7px;
                    margin-bottom: 12px;
                }
                .modal-btns { display: flex; gap: 10px; margin-top: 10px; }
                .btn-cancel {
                    flex: 1;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.12);
                    color: rgba(255,255,255,0.6);
                    padding: 11px;
                    border-radius: 9px;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 600;
                }
                .btn-reveal {
                    flex: 1;
                    background: linear-gradient(135deg, #6366f1, #8b5cf6);
                    border: none;
                    color: #fff;
                    padding: 11px;
                    border-radius: 9px;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 700;
                    transition: opacity 0.2s;
                }
                .btn-reveal:disabled { opacity: 0.4; cursor: not-allowed; }
            `}</style>

            <div className="vault-wrap">

                {/* ── HEADER ── */}
                <div className="header">
                    <div className="header-left">
                        <span className="header-icon">🔐</span>
                        <div>
                            <div className="header-title">Password Vault</div>
                            <div className="header-sub">Your secrets, locked tight</div>
                        </div>
                    </div>
                    <button className="btn-logout" onClick={handleLogout}>🚪 Logout</button>
                </div>

                {/* ── ADD PASSWORD TOGGLE ── */}
                <div className="add-toggle" onClick={() => setShowAddForm(!showAddForm)}>
                    <span className="add-toggle-left">
                        <span>➕</span> Add New Password
                    </span>
                    <span className={`add-toggle-arrow ${showAddForm ? "open" : ""}`}>▼</span>
                </div>

                {/* ── COLLAPSIBLE FORM ── */}
                <div className={`add-form-wrap ${showAddForm ? "open" : ""}`}>
                    <form className="add-form" onSubmit={addPassword}>

    <input
        className="full"
        type="text"
        name="appName"
        placeholder="App / Website  (e.g. Gmail)"
        value={formData.appName}
        onChange={handleChange}
        required
    />

    <input
        type="text"
        name="username"
        placeholder="Username / Email"
        value={formData.username}
        onChange={handleChange}
    />

    <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
    />

    <input
        className="full"
        type="file"
        accept="audio/*,video/*,.pdf"
        onChange={(e) => setFile(e.target.files[0])}
    />

    <button type="submit" className="btn-save">
        💾 Save
    </button>

</form>
                </div>

                {/* ── SAVED PASSWORDS ── */}
                <div className="section-head">
                    Saved Passwords — {passwords.length} {passwords.length === 1 ? "entry" : "entries"}
                </div>

                {passwords.length === 0 ? (
                    <div className="empty">
                        <div className="empty-icon">🔒</div>
                        <div style={{ fontSize: "14px" }}>No passwords yet</div>
                        <div style={{ fontSize: "12px", marginTop: "4px" }}>Click "Add New Password" above to get started</div>
                    </div>
                ) : (
                    <div className="card-list">
                        {passwords.map((item) => {
                            const visible = visiblePasswords[item._id];
                            const initial = item.appName?.[0]?.toUpperCase() || "?";
                            return (
                                <div key={item._id} className={`card ${visible ? "revealed" : ""}`}>
                                    <div className="card-avatar">{initial}</div>
                                    <div className="card-info">

    <div className="card-name">{item.appName}</div>

    <div className="card-user">
        {item.username || "—"}
    </div>

    {
        item.encryptedPassword && (
            visible ? (
                <div className="card-pw">
                    <span className="card-pw-text">
                        {visible.password}
                    </span>

                    <span className="card-pw-badge">
                        {visible.countdown}s
                    </span>
                </div>
            ) : (
                <div className="card-dots">
                    ••••••••
                </div>
            )
        )
    }

{
    item.audioUrl && (
        <div style={{ marginTop: "8px" }}>
            🎵 Audio Attached
            <audio
                controls
                src={item.audioUrl}
                style={{
                    width: "180px",
                    height: "30px",
                    display: "block",
                    marginTop: "5px"
                }}
            />
        </div>
    )
}
    {
        item.videoUrl && (
            <video
                controls
                width="250"
                src={item.videoUrl}
                style={{
                    marginTop: "10px",
                    borderRadius: "8px"
                }}
            />
        )
    }

    {
        item.pdfUrl && (
            <div style={{ marginTop: "10px" }}>
                <a
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                        color: "#a5b4fc",
                        textDecoration: "none",
                        fontSize: "13px",
                        fontWeight: "600"
                    }}
                >
                    📄 Open PDF
                </a>
            </div>
        )
    }

</div>
                                    <div className="card-actions">
                                        <button className="btn-show" onClick={() => openPinModal(item._id)}>
                                            👁 Show
                                        </button>
                                        <button className="btn-del" onClick={() => deletePassword(item._id)}>
                                            🗑
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* ── PIN MODAL ── */}
            {showModal && (
                <div className="modal-overlay" onClick={closePinModal}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon">🔑</div>
                        <div className="modal-title">Enter PIN</div>
                        <div className="modal-sub">Your 4-digit PIN to reveal the password for 5 seconds</div>
                        <input
                            className="pin-input"
                            type="password"
                            maxLength={4}
                            inputMode="numeric"
                            placeholder="••••"
                            value={pinInput}
                            autoFocus
                            onChange={(e) => {
                                setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4));
                                setPinError("");
                            }}
                            onKeyDown={(e) => e.key === "Enter" && handleShowPassword()}
                        />
                        {pinError && <div className="pin-error">⚠️ {pinError}</div>}
                        <div className="modal-btns">
                            <button className="btn-cancel" onClick={closePinModal}>Cancel</button>
                            <button
                                className="btn-reveal"
                                onClick={handleShowPassword}
                                disabled={pinLoading || pinInput.length !== 4}
                            >
                                {pinLoading ? "Checking…" : "✓ Reveal"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Home;
