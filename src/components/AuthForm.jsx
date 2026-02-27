const AuthForm = ({ authMode, setAuthMode, form, setForm, error, onAuth }) => (
    <div className="auth-wrapper">
        <div className="auth-panel">
            <div className="auth-logo">
                <span className="rocket-icon">🚀</span>
                <div className="main-title">MISSION CONTROL</div>
                <div className="sub">SPACE MISSION GAMIFIED TRACKER</div>
            </div>

            {error && <div className="error-msg">⚠ {error}</div>}

            {authMode === "signup" && (
                <div className="form-group">
                    <label>Astronaut Name</label>
                    <input
                        type="text"
                        placeholder="Commander Smith"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    />
                </div>
            )}

            <div className="form-group">
                <label>Email</label>
                <input
                    type="email"
                    placeholder="astronaut@space.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && onAuth()}
                />
            </div>

            <div className="form-group">
                <label>Password</label>
                <input
                    type="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && onAuth()}
                />
            </div>

            <button className="btn-primary" onClick={onAuth}>
                {authMode === "login" ? "▶ INITIATE LAUNCH" : "▶ ENLIST NOW"}
            </button>

            <div className="auth-switch">
                {authMode === "login" ? (
                    <>
                        New recruit?{" "}
                        <span
                            onClick={() => {
                                setAuthMode("signup");
                            }}
                        >
                            Enlist here
                        </span>
                    </>
                ) : (
                    <>
                        Already enlisted?{" "}
                        <span
                            onClick={() => {
                                setAuthMode("login");
                            }}
                        >
                            Log in
                        </span>
                    </>
                )}
            </div>
        </div>
    </div>
);

export default AuthForm;
