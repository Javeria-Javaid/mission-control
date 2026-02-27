import { RANKS } from "../constants/ranks";
import FuelBar from "./FuelBar";

const FuelTankPanel = ({ user }) => (
    <div className="panel">
        <div className="corner-deco tl" />
        <div className="corner-deco tr" />

        <div className="panel-header">
            <div
                className="dot"
                style={{ background: "var(--cyan)", boxShadow: "0 0 8px var(--cyan)" }}
            />
            <h2>FUEL TANK</h2>
        </div>

        <FuelBar fuel={user?.fuel || 0} />

        <div className="fuel-total" style={{ marginBottom: 16 }}>
            TOTAL ACCUMULATED: <strong>{user?.totalFuel || 0}</strong>
        </div>

        <hr className="divider" />

        <div
            style={{
                padding: "12px 20px",
                fontSize: "0.65rem",
                color: "var(--muted)",
                letterSpacing: 1,
            }}
        >
            {user?.rank < RANKS.length - 1
                ? `🔋 ${100 - (user?.fuel || 0)} FUEL UNTIL RANK UP`
                : "🏆 MAX RANK ACHIEVED"}
        </div>
    </div>
);

export default FuelTankPanel;
