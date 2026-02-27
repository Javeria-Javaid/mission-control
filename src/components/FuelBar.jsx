const FuelBar = ({ fuel }) => (
    <div className="fuel-section">
        <div className="fuel-header">
            <span className="fuel-label">⚡ FUEL TANK</span>
            <span className="fuel-pct">{fuel}%</span>
        </div>
        <div className="fuel-bar-outer">
            <div className="fuel-bar-fill" style={{ width: fuel + "%" }} />
        </div>
        <div className="fuel-segments">
            <span className="fuel-seg">0</span>
            <span className="fuel-seg">25</span>
            <span className="fuel-seg">50</span>
            <span className="fuel-seg">75</span>
            <span className="fuel-seg">100</span>
        </div>
    </div>
);

export default FuelBar;
