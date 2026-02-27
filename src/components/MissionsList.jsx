import MissionCard from "./MissionCard";

const MissionsList = ({ missions, onComplete, onDelete, isCompletedToday }) => (
    <div className="panel missions-panel" style={{ minHeight: 400 }}>
        <div className="corner-deco tl" />
        <div className="corner-deco tr" />

        <div className="panel-header">
            <div
                className="dot"
                style={{ background: "#ff9500", boxShadow: "0 0 8px #ff9500" }}
            />
            <h2>TODAY'S MISSIONS</h2>
            <span style={{ marginLeft: "auto", fontSize: "0.65rem", color: "var(--muted)" }}>
                {new Date()
                    .toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                    })
                    .toUpperCase()}
            </span>
        </div>

        <div className="missions-list">
            {missions.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">🛸</span>
                    NO MISSIONS ASSIGNED
                    <br />
                    CREATE YOUR FIRST MISSION
                    <br />
                    TO BEGIN YOUR JOURNEY
                </div>
            ) : (
                missions.map((m) => (
                    <MissionCard
                        key={m.id}
                        mission={m}
                        completedToday={isCompletedToday(m.id)}
                        onComplete={onComplete}
                        onDelete={onDelete}
                    />
                ))
            )}
        </div>
    </div>
);

export default MissionsList;
