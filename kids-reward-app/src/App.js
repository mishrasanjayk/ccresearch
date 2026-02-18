import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import KidView from "./components/KidView";
import ParentView from "./components/ParentView";
import PinGate from "./components/PinGate";
import "./App.css";

function AppContent() {
  const { state } = useApp();
  const [showPinGate, setShowPinGate] = useState(false);

  const pendingCount =
    state.completions.filter((c) => c.status === "pending").length +
    state.redemptions.filter((r) => r.status === "pending").length;

  return (
    <div className="app">
      <div className="app-nav">
        <div className="app-logo">
          <span className="logo-icon">⭐</span>
          <span className="logo-text">KidStars</span>
        </div>
        <div className="nav-actions">
          {state.view === "kid" && (
            <button
              className="parent-access-btn"
              onClick={() => setShowPinGate(true)}
            >
              👨‍👩‍👧 Parent
              {pendingCount > 0 && (
                <span className="nav-badge">{pendingCount}</span>
              )}
            </button>
          )}
        </div>
      </div>

      {state.view === "kid" ? <KidView /> : <ParentView />}

      {showPinGate && <PinGate onClose={() => setShowPinGate(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
