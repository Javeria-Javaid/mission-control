import { useState } from "react";
import { defaultUser } from "../utils/storage";
import AuthForm from "../components/AuthForm";

/**
 * AuthPage — handles login and signup flow.
 * Receives users state + persistence helpers from App.jsx.
 * Ready for backend integration: handleAuth can be swapped for Axios calls.
 */
const AuthPage = ({ users, setUsers, onLoginSuccess }) => {
    const [authMode, setAuthMode] = useState("login");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");

    const handleAuth = () => {
        setError("");

        if (authMode === "signup") {
            if (!form.name || !form.email || !form.password) {
                setError("All fields required.");
                return;
            }
            if (users[form.email]) {
                setError("Email already registered.");
                return;
            }
            const newUser = {
                ...defaultUser(),
                name: form.name,
                email: form.email,
                password: form.password,
            };
            const newUsers = { ...users, [form.email]: newUser };
            setUsers(newUsers);
            setForm({ name: "", email: "", password: "" });
            onLoginSuccess(newUsers, form.email);
        } else {
            const u = users[form.email];
            if (!u || u.password !== form.password) {
                setError("Invalid credentials.");
                return;
            }
            setForm({ name: "", email: "", password: "" });
            onLoginSuccess(users, form.email);
        }
    };

    const handleSetAuthMode = (mode) => {
        setAuthMode(mode);
        setError("");
    };

    return (
        <AuthForm
            authMode={authMode}
            setAuthMode={handleSetAuthMode}
            form={form}
            setForm={setForm}
            error={error}
            onAuth={handleAuth}
        />
    );
};

export default AuthPage;
