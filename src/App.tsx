
import { useEffect, useState } from "react";

import Watchlist from "./features/watchlist/Watchlist";
import Alerts from "./features/alerts/Alerts";
import PriceChart from "./features/charts/PriceChart";
import "./ThemeSystem.css";

type Appearance = "light" | "dark";

type AccentTheme = "orange" | "violet" | "emerald" | "blue" | "rose";

const accentThemes: {
  id: AccentTheme;
  name: string;
  color: string;
}[] = [
  { id: "orange", name: "Sunset Orange", color: "#F97316" },
  { id: "violet", name: "Electric Violet", color: "#9B72F2" },
  { id: "emerald", name: "Emerald Green", color: "#10B981" },
  { id: "blue", name: "Ocean Blue", color: "#3B82F6" },
  { id: "rose", name: "Rose Pink", color: "#F472B6" },
];

function App() {
  const [appearance, setAppearance] = useState<Appearance>(() => {
    const saved = localStorage.getItem("crypto-dashboard-theme");
    return saved === "dark" ? "dark" : "light";
  });

  const [accent, setAccent] = useState<AccentTheme>(() => {
    const saved = localStorage.getItem("crypto-dashboard-accent");

    return accentThemes.some((theme) => theme.id === saved)
      ? (saved as AccentTheme)
      : "orange";
  });

  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", appearance);
    document.documentElement.setAttribute("data-accent", accent);

    localStorage.setItem("crypto-dashboard-theme", appearance);
    localStorage.setItem("crypto-dashboard-accent", accent);
  }, [appearance, accent]);

  const toggleAppearance = () => {
    setAppearance((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  const selectedTheme = accentThemes.find(
    (theme) => theme.id === accent
  )!;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">₿</div>
          <span>CoinTrack</span>
        </div>

        <p className="nav-label">MENU</p>

        <nav className="sidebar-nav">
          <a className="nav-link active" href="#overview">
            <span>⌂</span>
            Overview
          </a>

          <a className="nav-link" href="#watchlist">
            <span>◈</span>
            Watchlist
          </a>

          <a className="nav-link" href="#charts">
            <span>▥</span>
            Price Charts
          </a>

          <a className="nav-link" href="#alerts">
            <span>♧</span>
            Price Alerts
          </a>
        </nav>

        <div className="sidebar-footer">
          <p>Crypto Watchlist</p>
          <span>Track your market.</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back. Here's your crypto overview.</p>
          </div>

          <div className="appearance-controls">
            <div className="palette-wrapper">
              <button
                type="button"
                className="palette-trigger"
                onClick={() => setPaletteOpen((open) => !open)}
                aria-label="Choose colour theme"
                aria-expanded={paletteOpen}
                title="Choose colour theme"
              >
                <span
                  className="palette-trigger-dot"
                  style={{ backgroundColor: selectedTheme.color }}
                />
                <span className="palette-trigger-arrow">⌄</span>
              </button>

              {paletteOpen && (
                <div className="palette-popover">
                  <p>ACCENT COLOUR</p>

                  <div className="palette-options">
                    {accentThemes.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        className={`palette-option ${
                          accent === theme.id ? "selected" : ""
                        }`}
                        onClick={() => {
                          setAccent(theme.id);
                          setPaletteOpen(false);
                        }}
                        aria-label={theme.name}
                        aria-pressed={accent === theme.id}
                        title={theme.name}
                      >
                        <span
                          className="palette-option-dot"
                          style={{ backgroundColor: theme.color }}
                        />
                        <span>{theme.name}</span>
                        {accent === theme.id && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              className="theme-toggle"
              type="button"
              onClick={toggleAppearance}
              aria-label={`Switch to ${appearance === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${appearance === "light" ? "dark" : "light"} mode`}
            >
              {appearance === "light" ? "☾" : "☀"}
            </button>
          </div>
        </header>

        <div className="dashboard-content" id="overview">
          <section id="watchlist" className="dashboard-section">
            <Watchlist />
          </section>

          <section id="charts" className="dashboard-section">
            <PriceChart />
          </section>

          <section id="alerts" className="dashboard-section">
            <Alerts />
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
