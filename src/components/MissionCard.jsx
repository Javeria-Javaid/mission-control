const MissionCard = ({ mission, onComplete, onDelete, completedToday }) => (
    <div className={"mission-card" + (completedToday ? " completed" : "")}>
        <div className="card-left">
            <div className="mission-title">🎯 {mission.title}</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span className="fuel-badge">+{mission.fuelReward} FUEL</span>
                {completedToday && <span className="completed-badge">✓ DONE</span>}
            </div>
        </div>

        <div className="card-actions">
            <button
                className="btn-complete"
                onClick={() => onComplete(mission.id)}
                disabled={completedToday}
            >
                {completedToday ? "DONE" : "LAUNCH ▶"}
            </button>
            <button className="btn-delete" onClick={() => onDelete(mission.id)}>
                ✕
            </button>
        </div>
    </div>
);

export default MissionCard;
