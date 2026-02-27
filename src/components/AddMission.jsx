import { useState } from "react";

const FUEL_OPTIONS = [10, 20, 30];

const AddMission = ({ onAdd }) => {
    const [title, setTitle] = useState("");
    const [fuelReward, setFuelReward] = useState(10);

    const handleAdd = () => {
        if (!title.trim()) return;
        onAdd({ title: title.trim(), fuelReward });
        setTitle("");
        setFuelReward(10);
    };

    return (
        <div className="panel">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />

            <div className="panel-header">
                <div
                    className="dot"
                    style={{ background: "var(--green)", boxShadow: "0 0 8px var(--green)" }}
                />
                <h2>NEW MISSION</h2>
            </div>

            <div className="add-mission">
                <input
                    type="text"
                    placeholder="Mission designation..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                />

                <div
                    style={{
                        fontSize: "0.65rem",
                        color: "var(--muted)",
                        letterSpacing: 2,
                        textTransform: "uppercase",
                    }}
                >
                    Fuel Reward
                </div>

                <div className="fuel-options">
                    {FUEL_OPTIONS.map((o) => (
                        <button
                            key={o}
                            className={"fuel-opt" + (fuelReward === o ? " active" : "")}
                            onClick={() => setFuelReward(o)}
                        >
                            +{o}
                        </button>
                    ))}
                </div>

                <button className="btn-add" onClick={handleAdd} disabled={!title.trim()}>
                    ＋ LAUNCH MISSION
                </button>
            </div>
        </div>
    );
};

export default AddMission;
