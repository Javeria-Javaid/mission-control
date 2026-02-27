const SpaceBackground = () => {
    const stars = Array.from({ length: 120 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 0.5,
        dur: (Math.random() * 3 + 2).toFixed(1) + "s",
        minOp: (Math.random() * 0.2 + 0.1).toFixed(2),
        maxOp: (Math.random() * 0.6 + 0.3).toFixed(2),
        delay: (Math.random() * 4).toFixed(1) + "s",
    }));
    const shoots = Array.from({ length: 3 }, (_, i) => ({
        id: i,
        x: Math.random() * 60,
        y: Math.random() * 40,
        dur: (Math.random() * 4 + 6).toFixed(1) + "s",
        delay: (Math.random() * 8).toFixed(1) + "s",
    }));

    return (
        <>
            <div className="starfield">
                {stars.map((s) => (
                    <div
                        key={s.id}
                        className="star"
                        style={{
                            left: s.x + "%",
                            top: s.y + "%",
                            width: s.size + "px",
                            height: s.size + "px",
                            "--dur": s.dur,
                            "--min-op": s.minOp,
                            "--max-op": s.maxOp,
                            animationDelay: s.delay,
                        }}
                    />
                ))}
                {shoots.map((s) => (
                    <div
                        key={s.id}
                        className="shooting-star"
                        style={{
                            left: s.x + "%",
                            top: s.y + "%",
                            "--dur": s.dur,
                            animationDelay: s.delay,
                        }}
                    />
                ))}
            </div>
            <div className="planet-saturn" />
            <div className="planet-mars" />
            <div className="mars-horizon" />
        </>
    );
};

export default SpaceBackground;
