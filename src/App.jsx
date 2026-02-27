import { useState } from "react";
import { getState, saveState } from "./utils/storage";
import SpaceBackground from "./components/SpaceBackground";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";

const initialData = getState();

const App = () => {
  const [view, setView] = useState(initialData?.loggedIn ? "dashboard" : "login");
  const [users, setUsers] = useState(initialData?.users || {});
  const [currentEmail, setCurrentEmail] = useState(initialData?.currentEmail || "");
  const [missions, setMissions] = useState(initialData?.missions || {});
  const [logs, setLogs] = useState(initialData?.logs || {});

  const handleLoginSuccess = (updatedUsers, email) => {
    setUsers(updatedUsers);
    setCurrentEmail(email);
    saveState({
      users: updatedUsers,
      missions,
      logs,
      currentEmail: email,
      loggedIn: true,
    });
    setView("dashboard");
  };

  const handleLogout = () => {
    setCurrentEmail("");
    setView("login");
    saveState({ ...getState(), loggedIn: false, currentEmail: "" });
  };

  return (
    <div className="app">
      <SpaceBackground />

      {view !== "dashboard" ? (
        <AuthPage
          users={users}
          setUsers={setUsers}
          onLoginSuccess={handleLoginSuccess}
        />
      ) : (
        <Dashboard
          users={users}
          setUsers={setUsers}
          currentEmail={currentEmail}
          missions={missions}
          setMissions={setMissions}
          logs={logs}
          setLogs={setLogs}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
};

export default App;
