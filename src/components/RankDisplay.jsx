import { RANKS, LOCATIONS, LOCATION_ICONS } from "../constants/ranks";
import FuelBar from "./FuelBar";

const RankDisplay = ({ rank, totalFuel }) => {
    const idx = Math.min(rank, RANKS.length - 1);
    const rankName = RANKS[idx];
    const location = LOCATIONS[idx];
    const locIcon = LOCATION_ICONS[idx];

    return (
        <div className="panel">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <div className="corner-deco bl" />
            <div className="corner-deco br" />

            <div className="panel-header">
                <div className="dot" />
                <h2>STATUS</h2>
            </div>

            <div className="location-display">
                <span className="location-icon-big">{locIcon}</span>
                <div className="location-name">{location}</div>
                <div className="location-sub">📡 CURRENT LOCATION</div>
                <div className="rank-stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={"rank-star" + (i <= idx ? "" : " empty")}>
                            ⭐
                        </span>
                    ))}
                </div>
                <div
                    style={{
                        marginTop: 12,
                        fontSize: "0.75rem",
                        color: "var(--orange2)",
                        fontFamily: "'Orbitron', monospace",
                        letterSpacing: 2,
                    }}
                >
                    RANK {idx + 1}: {rankName}
                </div>
            </div>

            <hr className="divider" />

            <FuelBar fuel={Math.min(rank >= RANKS.length - 1 ? 100 : 0, 100)} />

            <div className="fuel-total">
                TOTAL FUEL CONSUMED: <strong>{totalFuel}</strong>
            </div>
            <div style={{ height: 16 }} />

            <div className="status-bar">
                <div className="status-dot" />
                SYSTEMS NOMINAL · MISSION ACTIVE
            </div>
        </div>
    );
};

export default RankDisplay;
