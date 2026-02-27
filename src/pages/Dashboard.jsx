import { useState } from "react";
import { saveState } from "../utils/storage";
import Header from "../components/Header";
import RankDisplay from "../components/RankDisplay";
import FuelTankPanel from "../components/FuelTankPanel";
import AddMission from "../components/AddMission";
import MissionsList from "../components/MissionsList";
import { RANKS } from "../constants/ranks";

const todayStr = () => new Date().toISOString().split("T")[0];

/**
 * Dashboard — the main app view once a user is logged in.
 *
 * State structure (backend-ready):
 *   users    — { [email]: { name, email, password, fuel, rank, totalFuel, createdAt } }
 *   missions — { [id]:    { id, title, fuelReward, userId, createdAt } }
 *   logs     — { [email_missionId_date]: { missionId, date, completed } }
 *
 * All handlers are colocated here for easy future migration to Axios API calls.
 */
const Dashboard = ({ users, setUsers, currentEmail, missions, setMissions, logs, setLogs, onLogout }) => {
    const [rankupMsg, setRankupMsg] = useState(null);
    const [burstEl, setBurstEl] = useState(null);

    const today = todayStr();
    const currentUser = users[currentEmail];
    const myMissions = Object.values(missions).filter(
        (m) => m.userId === currentEmail
    );

    const persist = (u, m, l, email) => {
        saveState({ users: u, missions: m, logs: l, currentEmail: email, loggedIn: !!email });
    };

    // ── Mission handlers (ready for Axios replacement) ──

    const addMission = ({ title, fuelReward }) => {
        const id = "m_" + Date.now();
        const newMissions = {
            ...missions,
            [id]: {
                id,
                title,
                fuelReward,
                userId: currentEmail,
                createdAt: new Date().toISOString(),
            },
        };
        setMissions(newMissions);
        persist(users, newMissions, logs, currentEmail);
    };

    const deleteMission = (id) => {
        const newMissions = { ...missions };
        delete newMissions[id];
        const newLogs = { ...logs };
        delete newLogs[currentEmail + "_" + id + "_" + today];
        setMissions(newMissions);
        setLogs(newLogs);
        persist(users, newMissions, newLogs, currentEmail);
    };

    const completeMission = (id) => {
        const logKey = currentEmail + "_" + id + "_" + today;
        if (logs[logKey]) return;

        const mission = missions[id];
        let user = { ...currentUser };
        const reward = mission.fuelReward;
        user.fuel += reward;
        user.totalFuel += reward;

        let ranked = false;
        while (user.fuel >= 100 && user.rank < RANKS.length - 1) {
            user.fuel -= 100;
            user.rank += 1;
            ranked = true;
        }
        if (user.rank >= RANKS.length - 1) user.fuel = Math.min(user.fuel, 100);

        const newUsers = { ...users, [currentEmail]: user };
        const newLogs = {
            ...logs,
            [logKey]: { missionId: id, date: today, completed: true },
        };
        setUsers(newUsers);
        setLogs(newLogs);
        persist(newUsers, missions, newLogs, currentEmail);

        if (ranked) {
            setRankupMsg(RANKS[user.rank]);
            setTimeout(() => setRankupMsg(null), 3000);
        }

        // Fuel burst animation (centered)
        const el = {
            x: window.innerWidth / 2,
            y: 200,
            fuel: "+" + reward + " FUEL",
            key: Date.now(),
        };
        setBurstEl(el);
        setTimeout(() => setBurstEl(null), 1300);
    };

    const isCompletedToday = (id) =>
        !!logs[currentEmail + "_" + id + "_" + today];

    return (
        <div className="dashboard">
            {/* Rank-up toast */}
            {rankupMsg && (
                <div className="rankup-toast">
                    <div className="toast-title">🚀 RANK UP!</div>
                    <div className="toast-rank">{rankupMsg}</div>
                    <div
                        style={{
                            fontSize: "0.65rem",
                            color: "var(--muted)",
                            marginTop: 4,
                            letterSpacing: 2,
                        }}
                    >
                        NEW LOCATION UNLOCKED
                    </div>
                </div>
            )}

            {/* Fuel burst */}
            {burstEl && (
                <div className="fuel-burst" style={{ left: burstEl.x, top: burstEl.y }}>
                    {burstEl.fuel}
                </div>
            )}

            <Header
                user={currentUser}
                missions={myMissions}
                isCompletedToday={isCompletedToday}
                onLogout={onLogout}
            />

            <div className="grid2">
                {/* Left column */}
                <div className="left-col">
                    <RankDisplay
                        rank={currentUser?.rank || 0}
                        totalFuel={currentUser?.totalFuel || 0}
                    />
                    <FuelTankPanel user={currentUser} />
                    <AddMission onAdd={addMission} />
                </div>

                {/* Right column */}
                <MissionsList
                    missions={myMissions}
                    onComplete={completeMission}
                    onDelete={deleteMission}
                    isCompletedToday={isCompletedToday}
                />
            </div>
        </div>
    );
};

export default Dashboard;
