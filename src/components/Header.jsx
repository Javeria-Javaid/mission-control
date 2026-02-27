import { RANKS } from "../constants/ranks";

const Header = ({ user, missions, isCompletedToday, onLogout }) => {
    const completedCount = missions.filter((m) => isCompletedToday(m.id)).length;

    return (
        <div className="topbar">
            <div className="topbar-left">
                <div className="mission-control-title">⬡ MISSION CONTROL</div>
                <div className="greeting">
                    WELCOME BACK, {user?.name?.toUpperCase() || "ASTRONAUT"}
                </div>
            </div>

            <div className="topbar-center">
                <div className="stat-badge">
                    <div className="label">RANK</div>
                    <div className="value rank-value">
                        {RANKS[Math.min(user?.rank || 0, RANKS.length - 1)]}
                    </div>
                </div>
                <div style={{ width: 1, height: 32, background: "var(--border)" }} />
                <div className="stat-badge">
                    <div className="label">FUEL</div>
                    <div className="value">{user?.fuel || 0}%</div>
                </div>
                <div style={{ width: 1, height: 32, background: "var(--border)" }} />
                <div className="stat-badge">
                    <div className="label">MISSIONS</div>
                    <div className="value">
                        {completedCount}/{missions.length}
                    </div>
                </div>
            </div>

            <div className="topbar-right">
                <button className="logout-btn" onClick={onLogout}>
                    ⏏ LOGOUT
                </button>
            </div>
        </div>
    );
};

export default Header;
