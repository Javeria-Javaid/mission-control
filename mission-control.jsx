import { useState, useEffect, useRef } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const RANKS = ["Cadet", "Pilot", "Commander", "Captain", "Elite Astronaut"];
const LOCATIONS = ["Earth Orbit", "Moon Base", "Mars Station", "Jupiter Outpost", "Deep Space"];
const LOCATION_ICONS = ["🌍", "🌕", "🔴", "🟠", "🌌"];

// ─── Storage Helpers ─────────────────────────────────────────────────────────
const STORAGE_KEY = "mission_control_v2";
const getState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};
const saveState = (s) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
};

const defaultUser = () => ({
  name: "",
  email: "",
  password: "",
  fuel: 0,
  rank: 0,
  totalFuel: 0,
  createdAt: new Date().toISOString(),
});

const todayStr = () => new Date().toISOString().split("T")[0];

// ─── Styles ───────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Share+Tech+Mono&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0e27;
    --bg2: #0f1535;
    --panel: rgba(15, 30, 70, 0.75);
    --panel2: rgba(20, 45, 100, 0.6);
    --cyan: #00d4ff;
    --cyan2: #7ee8ff;
    --orange: #ff6b35;
    --orange2: #ff9500;
    --green: #39ff14;
    --red: #ff2d55;
    --white: #e8f4f8;
    --muted: rgba(200, 230, 255, 0.45);
    --border: rgba(0, 212, 255, 0.2);
    --glow: 0 0 20px rgba(0, 212, 255, 0.3);
    --glow2: 0 0 30px rgba(0, 212, 255, 0.5);
    --orange-glow: 0 0 20px rgba(255, 107, 53, 0.4);
  }

  html, body { height: 100%; }

  body {
    font-family: 'Share Tech Mono', monospace;
    background: var(--bg);
    color: var(--white);
    overflow-x: hidden;
    min-height: 100vh;
  }

  /* ── Starfield ── */
  .starfield {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    overflow: hidden;
  }
  .star {
    position: absolute; border-radius: 50%; background: white;
    animation: twinkle var(--dur) ease-in-out infinite alternate;
  }
  @keyframes twinkle {
    from { opacity: var(--min-op); transform: scale(1); }
    to { opacity: var(--max-op); transform: scale(1.5); }
  }

  /* Planet decorations */
  .planet-saturn {
    position: fixed; top: 6%; right: 8%; width: 80px; height: 80px;
    background: radial-gradient(circle at 35% 35%, #6a8fc8, #1a3060);
    border-radius: 50%; z-index: 0; pointer-events: none;
    box-shadow: 0 0 30px rgba(100, 150, 255, 0.3);
    animation: float1 12s ease-in-out infinite;
  }
  .planet-saturn::after {
    content: ''; position: absolute; top: 50%; left: -20px; right: -20px;
    height: 12px; margin-top: -6px;
    border-radius: 50%;
    border: 3px solid rgba(100, 160, 255, 0.5);
    transform: rotateX(70deg);
  }
  .planet-mars {
    position: fixed; bottom: 12%; left: 4%; width: 50px; height: 50px;
    background: radial-gradient(circle at 35% 30%, #e05c3a, #8b2500);
    border-radius: 50%; z-index: 0; pointer-events: none;
    box-shadow: 0 0 20px rgba(220, 80, 30, 0.4);
    animation: float2 9s ease-in-out infinite;
  }
  .shooting-star {
    position: fixed; width: 2px; height: 2px;
    background: white; border-radius: 50%;
    z-index: 0; pointer-events: none;
    animation: shoot var(--dur) linear infinite;
  }
  @keyframes shoot {
    0% { transform: translate(0,0) rotate(-30deg); opacity: 1; width: 2px; }
    100% { transform: translate(300px, 200px) rotate(-30deg); opacity: 0; width: 80px; }
  }
  @keyframes float1 {
    0%,100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-15px) rotate(5deg); }
  }
  @keyframes float2 {
    0%,100% { transform: translateY(0); }
    50% { transform: translateY(12px); }
  }

  /* Mars horizon at bottom */
  .mars-horizon {
    position: fixed; bottom: 0; left: 0; right: 0; height: 120px;
    background: linear-gradient(to top, #d44000 0%, #e05c20 30%, #c03800 50%, transparent 100%);
    z-index: 0; pointer-events: none; clip-path: ellipse(60% 100% at 50% 100%);
  }

  /* ── App shell ── */
  .app { position: relative; z-index: 1; min-height: 100vh; }

  /* ── Auth ── */
  .auth-wrapper {
    display: flex; align-items: center; justify-content: center;
    min-height: 100vh; padding: 20px;
  }
  .auth-panel {
    background: var(--panel); border: 1px solid var(--border);
    border-radius: 16px; padding: 48px 40px; width: 100%; max-width: 420px;
    backdrop-filter: blur(20px);
    box-shadow: var(--glow), inset 0 1px 0 rgba(255,255,255,0.05);
    animation: panelIn 0.6s ease;
  }
  @keyframes panelIn {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .auth-logo {
    text-align: center; margin-bottom: 32px;
  }
  .auth-logo .main-title {
    font-family: 'Orbitron', monospace; font-size: 1.6rem; font-weight: 900;
    color: var(--cyan); text-shadow: 0 0 20px rgba(0,212,255,0.6);
    letter-spacing: 3px;
  }
  .auth-logo .sub {
    font-size: 0.7rem; color: var(--muted); letter-spacing: 2px;
    margin-top: 4px;
  }
  .rocket-icon { font-size: 2.5rem; display: block; margin-bottom: 10px;
    animation: float1 4s ease-in-out infinite; }

  .form-group { margin-bottom: 20px; }
  .form-group label {
    display: block; font-size: 0.7rem; letter-spacing: 2px;
    color: var(--cyan2); margin-bottom: 8px; text-transform: uppercase;
  }
  .form-group input {
    width: 100%; padding: 12px 16px;
    background: rgba(0, 20, 60, 0.8); border: 1px solid var(--border);
    border-radius: 8px; color: var(--white); font-family: inherit;
    font-size: 0.9rem; transition: all 0.3s;
    outline: none;
  }
  .form-group input:focus {
    border-color: var(--cyan); box-shadow: 0 0 15px rgba(0,212,255,0.25);
  }

  .btn-primary {
    width: 100%; padding: 14px; background: linear-gradient(135deg, #0077a8, #00b4d8);
    border: none; border-radius: 8px; color: white;
    font-family: 'Orbitron', monospace; font-size: 0.85rem; font-weight: 700;
    letter-spacing: 2px; cursor: pointer; transition: all 0.3s;
    text-transform: uppercase;
    box-shadow: 0 4px 20px rgba(0,180,216,0.4);
  }
  .btn-primary:hover {
    background: linear-gradient(135deg, #0090c8, #00d4ff);
    box-shadow: var(--glow2); transform: translateY(-2px);
  }
  .btn-primary:active { transform: translateY(0); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .auth-switch {
    text-align: center; margin-top: 20px; font-size: 0.8rem; color: var(--muted);
  }
  .auth-switch span {
    color: var(--cyan); cursor: pointer; text-decoration: underline;
  }
  .auth-switch span:hover { color: var(--cyan2); }

  .error-msg {
    background: rgba(255, 45, 85, 0.15); border: 1px solid rgba(255,45,85,0.4);
    border-radius: 6px; padding: 10px 14px; font-size: 0.8rem; color: #ff6b8a;
    margin-bottom: 16px; text-align: center;
  }

  /* ── Dashboard ── */
  .dashboard { max-width: 1100px; margin: 0 auto; padding: 24px 20px 80px; }

  /* Top bar */
  .topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 24px; margin-bottom: 28px;
    background: var(--panel); border: 1px solid var(--border);
    border-radius: 12px; backdrop-filter: blur(16px);
    box-shadow: var(--glow);
  }
  .topbar-left .mission-control-title {
    font-family: 'Orbitron', monospace; font-size: 1.2rem; font-weight: 900;
    color: var(--cyan); letter-spacing: 3px;
    text-shadow: 0 0 15px rgba(0,212,255,0.5);
  }
  .topbar-left .greeting {
    font-size: 0.7rem; color: var(--muted); letter-spacing: 1px; margin-top: 2px;
  }
  .topbar-center {
    display: flex; gap: 24px; align-items: center;
  }
  .stat-badge {
    text-align: center;
  }
  .stat-badge .label {
    font-size: 0.6rem; letter-spacing: 2px; color: var(--muted); text-transform: uppercase;
  }
  .stat-badge .value {
    font-family: 'Orbitron', monospace; font-size: 1rem; font-weight: 700; color: var(--cyan);
  }
  .stat-badge .value.rank-value { color: var(--orange2); text-shadow: var(--orange-glow); }
  .topbar-right .logout-btn {
    background: rgba(255,45,85,0.15); border: 1px solid rgba(255,45,85,0.3);
    border-radius: 8px; padding: 8px 16px; color: #ff6b8a;
    cursor: pointer; font-family: inherit; font-size: 0.7rem;
    letter-spacing: 2px; transition: all 0.3s; text-transform: uppercase;
  }
  .topbar-right .logout-btn:hover { background: rgba(255,45,85,0.3); box-shadow: 0 0 15px rgba(255,45,85,0.3); }

  /* Grid */
  .grid2 { display: grid; grid-template-columns: 340px 1fr; gap: 20px; align-items: start; }
  @media(max-width: 768px) { .grid2 { grid-template-columns: 1fr; } }

  /* Panels */
  .panel {
    background: var(--panel); border: 1px solid var(--border);
    border-radius: 12px; backdrop-filter: blur(16px);
    box-shadow: 0 4px 24px rgba(0,0,0,0.4);
    overflow: hidden;
  }
  .panel-header {
    padding: 16px 20px; border-bottom: 1px solid var(--border);
    background: rgba(0,100,180,0.15);
    display: flex; align-items: center; gap: 10px;
  }
  .panel-header h2 {
    font-family: 'Orbitron', monospace; font-size: 0.75rem;
    font-weight: 700; letter-spacing: 3px; color: var(--cyan);
    text-transform: uppercase;
  }
  .panel-header .dot {
    width: 8px; height: 8px; border-radius: 50%; background: var(--cyan);
    box-shadow: 0 0 8px var(--cyan); animation: pulse 2s infinite;
  }
  @keyframes pulse {
    0%,100% { opacity: 1; } 50% { opacity: 0.3; }
  }
  .panel-body { padding: 20px; }

  /* Location Panel */
  .location-display {
    text-align: center; padding: 20px;
  }
  .location-icon-big { font-size: 4rem; display: block; margin-bottom: 12px;
    animation: float1 6s ease-in-out infinite; }
  .location-name {
    font-family: 'Orbitron', monospace; font-size: 1.1rem; font-weight: 700;
    color: var(--orange2); text-shadow: var(--orange-glow); margin-bottom: 6px;
  }
  .location-sub { font-size: 0.7rem; color: var(--muted); letter-spacing: 2px; }

  /* Rank stars */
  .rank-stars { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
  .rank-star { font-size: 1rem; filter: drop-shadow(0 0 4px gold); }
  .rank-star.empty { filter: none; opacity: 0.25; }

  /* Fuel bar */
  .fuel-section { padding: 20px; }
  .fuel-header {
    display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;
  }
  .fuel-label { font-size: 0.7rem; letter-spacing: 2px; color: var(--muted); text-transform: uppercase; }
  .fuel-pct { font-family: 'Orbitron', monospace; font-size: 1.2rem; color: var(--cyan); font-weight: 700; }
  .fuel-bar-outer {
    height: 22px; background: rgba(0,20,60,0.8); border-radius: 11px;
    border: 1px solid var(--border); overflow: hidden; position: relative;
  }
  .fuel-bar-fill {
    height: 100%; border-radius: 11px;
    background: linear-gradient(90deg, #004d7a, #00b4d8, #7ee8ff);
    transition: width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: 0 0 20px rgba(0,212,255,0.5), inset 0 1px 0 rgba(255,255,255,0.2);
    position: relative;
  }
  .fuel-bar-fill::after {
    content: ''; position: absolute; right: 0; top: 0; bottom: 0; width: 4px;
    background: white; border-radius: 2px; opacity: 0.7;
    box-shadow: 0 0 12px 4px rgba(0,212,255,0.8);
  }
  .fuel-segments {
    display: flex; justify-content: space-between; margin-top: 6px;
    padding: 0 2px;
  }
  .fuel-seg { font-size: 0.6rem; color: var(--muted); }
  .fuel-total {
    text-align: center; margin-top: 14px; font-size: 0.7rem; color: var(--muted);
  }
  .fuel-total strong { color: var(--cyan2); }

  /* Rank up toast */
  .rankup-toast {
    position: fixed; top: 80px; left: 50%; transform: translateX(-50%);
    background: linear-gradient(135deg, #003060, #004080);
    border: 1px solid var(--cyan); border-radius: 12px;
    padding: 16px 32px; text-align: center; z-index: 100;
    box-shadow: var(--glow2);
    animation: toastIn 0.5s ease, toastOut 0.5s ease 2.5s forwards;
  }
  .rankup-toast .toast-title {
    font-family: 'Orbitron', monospace; font-size: 0.85rem; color: var(--cyan);
    letter-spacing: 3px; margin-bottom: 4px;
  }
  .rankup-toast .toast-rank {
    font-family: 'Orbitron', monospace; font-size: 1.3rem; font-weight: 900;
    color: var(--orange2); text-shadow: var(--orange-glow);
  }
  @keyframes toastIn { from { opacity:0; transform:translateX(-50%) translateY(-20px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
  @keyframes toastOut { to { opacity:0; transform:translateX(-50%) translateY(-20px); } }

  /* Add Mission */
  .add-mission { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
  .add-mission input {
    padding: 11px 14px; background: rgba(0,20,60,0.8);
    border: 1px solid var(--border); border-radius: 8px;
    color: var(--white); font-family: inherit; font-size: 0.88rem; outline: none;
    transition: all 0.3s;
  }
  .add-mission input:focus { border-color: var(--cyan); box-shadow: 0 0 12px rgba(0,212,255,0.2); }
  .add-mission input::placeholder { color: rgba(200,230,255,0.25); }
  .fuel-options { display: flex; gap: 8px; }
  .fuel-opt {
    flex: 1; padding: 8px 4px; background: rgba(0,20,60,0.7);
    border: 1px solid var(--border); border-radius: 6px;
    color: var(--muted); font-family: inherit; font-size: 0.75rem;
    cursor: pointer; transition: all 0.2s; text-align: center; text-transform: uppercase;
    letter-spacing: 1px;
  }
  .fuel-opt:hover, .fuel-opt.active {
    border-color: var(--cyan); color: var(--cyan);
    background: rgba(0, 80, 150, 0.5); box-shadow: 0 0 10px rgba(0,212,255,0.2);
  }
  .btn-add {
    padding: 12px; background: linear-gradient(135deg, #005a2b, #00b050);
    border: none; border-radius: 8px; color: white;
    font-family: 'Orbitron', monospace; font-size: 0.75rem; font-weight: 700;
    letter-spacing: 2px; cursor: pointer; transition: all 0.3s;
    box-shadow: 0 4px 15px rgba(57, 255, 20, 0.3);
    text-transform: uppercase;
  }
  .btn-add:hover { box-shadow: 0 0 20px rgba(57,255,20,0.5); transform: translateY(-1px); }
  .btn-add:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  /* Missions list */
  .missions-panel { }
  .missions-list { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
  .empty-state {
    text-align: center; padding: 40px 20px; color: var(--muted); font-size: 0.8rem;
    line-height: 2; letter-spacing: 1px;
  }
  .empty-state .empty-icon { font-size: 2.5rem; display: block; margin-bottom: 12px; opacity: 0.5; }

  /* Mission Card */
  .mission-card {
    background: var(--panel2); border: 1px solid var(--border);
    border-radius: 10px; padding: 16px 18px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px; transition: all 0.3s;
    animation: cardIn 0.4s ease;
  }
  @keyframes cardIn { from { opacity:0; transform:translateX(-20px); } to { opacity:1; transform:translateX(0); } }
  .mission-card:hover { border-color: rgba(0,212,255,0.4); box-shadow: 0 0 15px rgba(0,212,255,0.1); }
  .mission-card.completed {
    opacity: 0.55; border-color: rgba(57,255,20,0.2);
    background: rgba(0,40,10,0.4);
  }
  .mission-card .card-left { flex: 1; min-width: 0; }
  .mission-card .mission-title {
    font-size: 0.9rem; font-weight: 600; color: var(--white);
    margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .mission-card.completed .mission-title { text-decoration: line-through; color: var(--muted); }
  .mission-card .fuel-badge {
    display: inline-block; padding: 3px 10px;
    background: rgba(0,180,216,0.15); border: 1px solid rgba(0,180,216,0.3);
    border-radius: 20px; font-size: 0.7rem; color: var(--cyan2); letter-spacing: 1px;
  }
  .completed-badge {
    display: inline-block; padding: 3px 10px;
    background: rgba(57,255,20,0.1); border: 1px solid rgba(57,255,20,0.3);
    border-radius: 20px; font-size: 0.65rem; color: #39ff14; letter-spacing: 2px;
    text-transform: uppercase;
  }
  .card-actions { display: flex; gap: 8px; flex-shrink: 0; }
  .btn-complete {
    padding: 8px 14px; background: linear-gradient(135deg, #003d7a, #0077cc);
    border: 1px solid rgba(0,180,216,0.4); border-radius: 6px;
    color: var(--cyan); font-family: inherit; font-size: 0.7rem;
    cursor: pointer; transition: all 0.2s; letter-spacing: 1px; white-space: nowrap;
  }
  .btn-complete:hover { box-shadow: 0 0 15px rgba(0,180,216,0.4); transform: translateY(-1px); }
  .btn-complete:disabled { opacity: 0.3; cursor: not-allowed; transform: none; box-shadow: none; }
  .btn-delete {
    padding: 8px 12px; background: rgba(255,45,85,0.1);
    border: 1px solid rgba(255,45,85,0.25); border-radius: 6px;
    color: #ff6b8a; font-family: inherit; font-size: 0.7rem;
    cursor: pointer; transition: all 0.2s;
  }
  .btn-delete:hover { background: rgba(255,45,85,0.25); box-shadow: 0 0 12px rgba(255,45,85,0.3); }

  /* Fuel animation burst */
  .fuel-burst {
    position: fixed; z-index: 50; pointer-events: none;
    font-family: 'Orbitron', monospace; font-size: 1rem; font-weight: 700;
    color: var(--cyan); text-shadow: 0 0 10px var(--cyan);
    animation: burst 1.2s ease forwards;
  }
  @keyframes burst {
    0% { opacity: 1; transform: translateY(0) scale(1); }
    100% { opacity: 0; transform: translateY(-80px) scale(1.4); }
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(0,180,216,0.3); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(0,180,216,0.6); }

  /* Scanner line effect on panels */
  .panel::before {
    content: ''; position: absolute; left: 0; right: 0;
    height: 1px; background: linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent);
    animation: scan 4s ease-in-out infinite;
    pointer-events: none; z-index: 1;
  }
  .panel { position: relative; }
  @keyframes scan {
    0% { top: 0%; opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { top: 100%; opacity: 0; }
  }

  /* Decorative corner brackets */
  .corner-deco {
    position: absolute; width: 20px; height: 20px; pointer-events: none;
  }
  .corner-deco.tl { top: 8px; left: 8px; border-top: 2px solid var(--cyan); border-left: 2px solid var(--cyan); opacity: 0.5; }
  .corner-deco.tr { top: 8px; right: 8px; border-top: 2px solid var(--cyan); border-right: 2px solid var(--cyan); opacity: 0.5; }
  .corner-deco.bl { bottom: 8px; left: 8px; border-bottom: 2px solid var(--cyan); border-left: 2px solid var(--cyan); opacity: 0.5; }
  .corner-deco.br { bottom: 8px; right: 8px; border-bottom: 2px solid var(--cyan); border-right: 2px solid var(--cyan); opacity: 0.5; }

  .left-col { display: flex; flex-direction: column; gap: 20px; }

  /* Divider */
  .divider { border: none; border-top: 1px solid var(--border); margin: 0 20px; }

  /* Status bar */
  .status-bar {
    display: flex; align-items: center; gap: 16px; padding: 10px 20px;
    font-size: 0.65rem; color: var(--muted); letter-spacing: 1px;
  }
  .status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green);
    box-shadow: 0 0 6px var(--green); animation: pulse 2s infinite; flex-shrink: 0; }
`;

// ─── Star field generator ─────────────────────────────────────────────────────
const Starfield = () => {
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
    <div className="starfield">
      {stars.map(s => (
        <div key={s.id} className="star" style={{
          left: s.x + "%", top: s.y + "%",
          width: s.size + "px", height: s.size + "px",
          "--dur": s.dur, "--min-op": s.minOp, "--max-op": s.maxOp,
          animationDelay: s.delay,
        }} />
      ))}
      {shoots.map(s => (
        <div key={s.id} className="shooting-star" style={{
          left: s.x + "%", top: s.y + "%",
          "--dur": s.dur, animationDelay: s.delay,
        }} />
      ))}
    </div>
  );
};

// ─── Components ──────────────────────────────────────────────────────────────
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

const LocationPanel = ({ rank, totalFuel }) => {
  const idx = Math.min(rank, RANKS.length - 1);
  const rankName = RANKS[idx];
  const location = LOCATIONS[idx];
  const locIcon = LOCATION_ICONS[idx];
  return (
    <div className="panel">
      <div className="corner-deco tl" /><div className="corner-deco tr" />
      <div className="corner-deco bl" /><div className="corner-deco br" />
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
            <span key={i} className={"rank-star" + (i <= idx ? "" : " empty")}>⭐</span>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: "0.75rem", color: "var(--orange2)", fontFamily: "'Orbitron', monospace", letterSpacing: 2 }}>
          RANK {idx + 1}: {rankName}
        </div>
      </div>
      <hr className="divider" />
      <FuelBar fuel={Math.min(rank >= RANKS.length - 1 ? 100 : 0, 100)} />
      <div className="fuel-total">TOTAL FUEL CONSUMED: <strong>{totalFuel}</strong></div>
      <div style={{ height: 16 }} />
      <div className="status-bar">
        <div className="status-dot" />
        SYSTEMS NOMINAL · MISSION ACTIVE
      </div>
    </div>
  );
};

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
      <button className="btn-complete" onClick={() => onComplete(mission.id)} disabled={completedToday}>
        {completedToday ? "DONE" : "LAUNCH ▶"}
      </button>
      <button className="btn-delete" onClick={() => onDelete(mission.id)}>✕</button>
    </div>
  </div>
);

const AddMission = ({ onAdd }) => {
  const [title, setTitle] = useState("");
  const [fuelReward, setFuelReward] = useState(10);
  const options = [10, 20, 30];
  const handleAdd = () => {
    if (!title.trim()) return;
    onAdd({ title: title.trim(), fuelReward });
    setTitle("");
    setFuelReward(10);
  };
  return (
    <div className="panel">
      <div className="corner-deco tl" /><div className="corner-deco tr" />
      <div className="panel-header">
        <div className="dot" style={{ background: "var(--green)", boxShadow: "0 0 8px var(--green)" }} />
        <h2>NEW MISSION</h2>
      </div>
      <div className="add-mission">
        <input
          type="text" placeholder="Mission designation..."
          value={title} onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleAdd()}
        />
        <div style={{ fontSize: "0.65rem", color: "var(--muted)", letterSpacing: 2, textTransform: "uppercase" }}>
          Fuel Reward
        </div>
        <div className="fuel-options">
          {options.map(o => (
            <button key={o} className={"fuel-opt" + (fuelReward === o ? " active" : "")}
              onClick={() => setFuelReward(o)}>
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

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  // Inject styles
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = STYLES;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const initialData = getState();
  const [view, setView] = useState(initialData?.loggedIn ? "dashboard" : "login");
  const [authMode, setAuthMode] = useState("login");
  const [users, setUsers] = useState(initialData?.users || {});
  const [currentEmail, setCurrentEmail] = useState(initialData?.currentEmail || "");
  const [missions, setMissions] = useState(initialData?.missions || {});
  const [logs, setLogs] = useState(initialData?.logs || {});
  const [rankupMsg, setRankupMsg] = useState(null);
  const [burstEl, setBurstEl] = useState(null);
  const burstRef = useRef(null);

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const persist = (u, m, l, email) => {
    saveState({ users: u, missions: m, logs: l, currentEmail: email, loggedIn: !!email });
  };

  const currentUser = users[currentEmail];
  const myMissions = Object.values(missions).filter(m => m.userId === currentEmail);
  const today = todayStr();

  // ── Auth handlers ──
  const handleAuth = () => {
    setError("");
    if (authMode === "signup") {
      if (!form.name || !form.email || !form.password) { setError("All fields required."); return; }
      if (users[form.email]) { setError("Email already registered."); return; }
      const newUser = { ...defaultUser(), name: form.name, email: form.email, password: form.password };
      const newUsers = { ...users, [form.email]: newUser };
      setUsers(newUsers); setCurrentEmail(form.email);
      persist(newUsers, missions, logs, form.email);
      setView("dashboard"); setForm({ name: "", email: "", password: "" });
    } else {
      const u = users[form.email];
      if (!u || u.password !== form.password) { setError("Invalid credentials."); return; }
      setCurrentEmail(form.email);
      persist(users, missions, logs, form.email);
      setView("dashboard"); setForm({ name: "", email: "", password: "" });
    }
  };

  const handleLogout = () => {
    setCurrentEmail(""); setView("login");
    saveState({ ...getState(), loggedIn: false, currentEmail: "" });
  };

  // ── Mission handlers ──
  const addMission = ({ title, fuelReward }) => {
    const id = "m_" + Date.now();
    const newMissions = { ...missions, [id]: { id, title, fuelReward, userId: currentEmail, createdAt: new Date().toISOString() } };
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

  const completeMission = (id, e) => {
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
    const newLogs = { ...logs, [logKey]: { missionId: id, date: today, completed: true } };
    setUsers(newUsers);
    setLogs(newLogs);
    persist(newUsers, missions, newLogs, currentEmail);
    if (ranked) {
      setRankupMsg(RANKS[user.rank]);
      setTimeout(() => setRankupMsg(null), 3000);
    }
    // Fuel burst
    if (e) {
      const rect = e.target.getBoundingClientRect();
      const el = { x: rect.left, y: rect.top, fuel: "+" + reward + " FUEL", key: Date.now() };
      setBurstEl(el);
      setTimeout(() => setBurstEl(null), 1300);
    }
  };

  const isCompletedToday = (id) => !!logs[currentEmail + "_" + id + "_" + today];

  // ── Render ──
  return (
    <div className="app">
      <style>{STYLES}</style>
      <Starfield />
      <div className="planet-saturn" />
      <div className="planet-mars" />
      <div className="mars-horizon" />

      {rankupMsg && (
        <div className="rankup-toast">
          <div className="toast-title">🚀 RANK UP!</div>
          <div className="toast-rank">{rankupMsg}</div>
          <div style={{ fontSize: "0.65rem", color: "var(--muted)", marginTop: 4, letterSpacing: 2 }}>
            NEW LOCATION UNLOCKED
          </div>
        </div>
      )}

      {burstEl && (
        <div className="fuel-burst" style={{ left: burstEl.x, top: burstEl.y }}>
          {burstEl.fuel}
        </div>
      )}

      {view !== "dashboard" ? (
        <div className="auth-wrapper">
          <div className="auth-panel">
            <div className="auth-logo">
              <span className="rocket-icon">🚀</span>
              <div className="main-title">MISSION CONTROL</div>
              <div className="sub">SPACE MISSION GAMIFIED TRACKER</div>
            </div>
            {error && <div className="error-msg">⚠ {error}</div>}
            {authMode === "signup" && (
              <div className="form-group">
                <label>Astronaut Name</label>
                <input type="text" placeholder="Commander Smith" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
            )}
            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="astronaut@space.com" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleAuth()} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="••••••••" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleAuth()} />
            </div>
            <button className="btn-primary" onClick={handleAuth}>
              {authMode === "login" ? "▶ INITIATE LAUNCH" : "▶ ENLIST NOW"}
            </button>
            <div className="auth-switch">
              {authMode === "login"
                ? <>New recruit? <span onClick={() => { setAuthMode("signup"); setError(""); }}>Enlist here</span></>
                : <>Already enlisted? <span onClick={() => { setAuthMode("login"); setError(""); }}>Log in</span></>}
            </div>
          </div>
        </div>
      ) : (
        <div className="dashboard">
          {/* Top bar */}
          <div className="topbar">
            <div className="topbar-left">
              <div className="mission-control-title">⬡ MISSION CONTROL</div>
              <div className="greeting">WELCOME BACK, {currentUser?.name?.toUpperCase() || "ASTRONAUT"}</div>
            </div>
            <div className="topbar-center">
              <div className="stat-badge">
                <div className="label">RANK</div>
                <div className="value rank-value">{RANKS[Math.min(currentUser?.rank || 0, RANKS.length - 1)]}</div>
              </div>
              <div style={{ width: 1, height: 32, background: "var(--border)" }} />
              <div className="stat-badge">
                <div className="label">FUEL</div>
                <div className="value">{currentUser?.fuel || 0}%</div>
              </div>
              <div style={{ width: 1, height: 32, background: "var(--border)" }} />
              <div className="stat-badge">
                <div className="label">MISSIONS</div>
                <div className="value">{myMissions.filter(m => isCompletedToday(m.id)).length}/{myMissions.length}</div>
              </div>
            </div>
            <div className="topbar-right">
              <button className="logout-btn" onClick={handleLogout}>⏏ LOGOUT</button>
            </div>
          </div>

          <div className="grid2">
            {/* Left column */}
            <div className="left-col">
              <LocationPanel rank={currentUser?.rank || 0} totalFuel={currentUser?.totalFuel || 0} />
              {/* Fuel bar panel */}
              <div className="panel">
                <div className="corner-deco tl" /><div className="corner-deco tr" />
                <div className="panel-header">
                  <div className="dot" style={{ background: "var(--cyan)", boxShadow: "0 0 8px var(--cyan)" }} />
                  <h2>FUEL TANK</h2>
                </div>
                <FuelBar fuel={currentUser?.fuel || 0} />
                <div className="fuel-total" style={{ marginBottom: 16 }}>
                  TOTAL ACCUMULATED: <strong>{currentUser?.totalFuel || 0}</strong>
                </div>
                <hr className="divider" />
                <div style={{ padding: "12px 20px", fontSize: "0.65rem", color: "var(--muted)", letterSpacing: 1 }}>
                  {currentUser?.rank < RANKS.length - 1
                    ? `🔋 ${100 - (currentUser?.fuel || 0)} FUEL UNTIL RANK UP`
                    : "🏆 MAX RANK ACHIEVED"}
                </div>
              </div>
              <AddMission onAdd={addMission} />
            </div>

            {/* Right column - Missions */}
            <div className="panel missions-panel" style={{ minHeight: 400 }}>
              <div className="corner-deco tl" /><div className="corner-deco tr" />
              <div className="panel-header">
                <div className="dot" style={{ background: "#ff9500", boxShadow: "0 0 8px #ff9500" }} />
                <h2>TODAY'S MISSIONS</h2>
                <span style={{ marginLeft: "auto", fontSize: "0.65rem", color: "var(--muted)" }}>
                  {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).toUpperCase()}
                </span>
              </div>
              <div className="missions-list">
                {myMissions.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-icon">🛸</span>
                    NO MISSIONS ASSIGNED<br />
                    CREATE YOUR FIRST MISSION<br />
                    TO BEGIN YOUR JOURNEY
                  </div>
                ) : (
                  myMissions.map(m => (
                    <MissionCard
                      key={m.id}
                      mission={m}
                      completedToday={isCompletedToday(m.id)}
                      onComplete={(id) => {
                        const btn = document.querySelector(`[data-mid="${id}"]`);
                        completeMission(id, { target: { getBoundingClientRect: () => ({ left: window.innerWidth/2, top: 200 }) } });
                      }}
                      onDelete={deleteMission}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
