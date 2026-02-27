export const STORAGE_KEY = "mission_control_v2";

export const getState = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const saveState = (s) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch { }
};

export const defaultUser = () => ({
    name: "",
    email: "",
    password: "",
    fuel: 0,
    rank: 0,
    totalFuel: 0,
    createdAt: new Date().toISOString(),
});

export const todayStr = () => new Date().toISOString().split("T")[0];
