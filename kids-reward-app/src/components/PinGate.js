import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import "./PinGate.css";

export default function PinGate({ onClose }) {
  const { state, dispatch } = useApp();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (pin === state.parentPin) {
      dispatch({ type: "SET_VIEW", payload: "parent" });
      onClose();
    } else {
      setError("Wrong PIN. Try again!");
      setShake(true);
      setPin("");
      setTimeout(() => setShake(false), 500);
    }
  }

  return (
    <div className="pin-overlay" onClick={onClose}>
      <div
        className={`pin-modal ${shake ? "shake" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pin-icon">🔒</div>
        <h2>Parent Access</h2>
        <p>Enter your parent PIN to access the dashboard</p>
        <form onSubmit={handleSubmit}>
          <input
            className="pin-input"
            type="password"
            placeholder="Enter PIN"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setError("");
            }}
            autoFocus
            maxLength={10}
          />
          {error && <div className="pin-error-msg">{error}</div>}
          <div className="pin-hint">Default PIN: 1234</div>
          <div className="pin-actions">
            <button type="button" className="pin-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="pin-enter">
              Enter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
