import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORY_META, TASK_CATEGORIES } from "../data/tasks";
import "./ParentView.css";

const AVATARS = ["🦁", "🐸", "🦊", "🐼", "🦄", "🐯", "🐨", "🐧", "🦋", "🐙"];

const REWARD_COLORS = [
  "#6C63FF", "#FF6B6B", "#2ECC71", "#F39C12",
  "#3498DB", "#E74C3C", "#9B59B6", "#1ABC9C",
];

export default function ParentView() {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState("approvals");
  const [newKidName, setNewKidName] = useState("");
  const [newKidAvatar, setNewKidAvatar] = useState("🦁");
  const [newTaskForm, setNewTaskForm] = useState({
    title: "",
    description: "",
    category: TASK_CATEGORIES.CHORES,
    points: 10,
    frequency: "daily",
  });
  const [newRewardForm, setNewRewardForm] = useState({
    title: "",
    description: "",
    emoji: "🎁",
    cost: 50,
    color: "#6C63FF",
  });
  const [pinForm, setPinForm] = useState({ current: "", next: "", confirm: "" });
  const [pinError, setPinError] = useState("");
  const [pinSuccess, setPinSuccess] = useState(false);

  const pendingCompletions = state.completions.filter(
    (c) => c.status === "pending"
  );
  const pendingRedemptions = state.redemptions.filter(
    (r) => r.status === "pending"
  );

  function addKid() {
    if (!newKidName.trim()) return;
    dispatch({
      type: "ADD_KID",
      payload: { name: newKidName.trim(), avatar: newKidAvatar },
    });
    setNewKidName("");
  }

  function addTask() {
    if (!newTaskForm.title.trim() || !newTaskForm.description.trim()) return;
    dispatch({ type: "ADD_TASK", payload: { ...newTaskForm, points: Number(newTaskForm.points) } });
    setNewTaskForm({
      title: "",
      description: "",
      category: TASK_CATEGORIES.CHORES,
      points: 10,
      frequency: "daily",
    });
  }

  function addReward() {
    if (!newRewardForm.title.trim() || !newRewardForm.description.trim()) return;
    dispatch({ type: "ADD_REWARD", payload: { ...newRewardForm, cost: Number(newRewardForm.cost) } });
    setNewRewardForm({
      title: "",
      description: "",
      emoji: "🎁",
      cost: 50,
      color: "#6C63FF",
    });
  }

  function changePin() {
    if (pinForm.current !== state.parentPin) {
      setPinError("Current PIN is incorrect.");
      return;
    }
    if (pinForm.next.length < 4) {
      setPinError("New PIN must be at least 4 digits.");
      return;
    }
    if (pinForm.next !== pinForm.confirm) {
      setPinError("New PINs don't match.");
      return;
    }
    dispatch({ type: "CHANGE_PIN", payload: pinForm.next });
    setPinForm({ current: "", next: "", confirm: "" });
    setPinError("");
    setPinSuccess(true);
    setTimeout(() => setPinSuccess(false), 2500);
  }

  const kidStats = state.kids.map((kid) => {
    const approved = state.completions.filter(
      (c) => c.kidId === kid.id && c.status === "approved"
    ).length;
    const pending = state.completions.filter(
      (c) => c.kidId === kid.id && c.status === "pending"
    ).length;
    const redeemed = state.redemptions.filter(
      (r) => r.kidId === kid.id && r.status === "approved"
    ).length;
    return { ...kid, approved, pending, redeemed };
  });

  return (
    <div className="parent-view">
      <div className="parent-header">
        <h1>👨‍👩‍👧 Parent Dashboard</h1>
        <button
          className="switch-btn"
          onClick={() => dispatch({ type: "SET_VIEW", payload: "kid" })}
        >
          Switch to Kid View
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-row">
        <div className="summary-card">
          <span className="summary-num">{pendingCompletions.length}</span>
          <span className="summary-label">Tasks to Approve</span>
        </div>
        <div className="summary-card">
          <span className="summary-num">{pendingRedemptions.length}</span>
          <span className="summary-label">Rewards to Grant</span>
        </div>
        <div className="summary-card">
          <span className="summary-num">{state.kids.length}</span>
          <span className="summary-label">Kids</span>
        </div>
      </div>

      <div className="parent-tabs">
        {[
          { key: "approvals", label: "✅ Approvals" },
          { key: "kids", label: "👦 Kids" },
          { key: "tasks", label: "📋 Tasks" },
          { key: "rewards", label: "🎁 Rewards" },
          { key: "settings", label: "⚙️ Settings" },
        ].map(({ key, label }) => (
          <button
            key={key}
            className={`parent-tab ${activeTab === key ? "active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
            {key === "approvals" &&
              pendingCompletions.length + pendingRedemptions.length > 0 && (
                <span className="badge">
                  {pendingCompletions.length + pendingRedemptions.length}
                </span>
              )}
          </button>
        ))}
      </div>

      <div className="parent-content">
        {/* Approvals Tab */}
        {activeTab === "approvals" && (
          <div>
            <section>
              <h2 className="section-header">Task Submissions</h2>
              {pendingCompletions.length === 0 ? (
                <div className="empty-state">No pending task submissions. Great job!</div>
              ) : (
                pendingCompletions.map((c) => {
                  const task = state.tasks.find((t) => t.id === c.taskId);
                  const kid = state.kids.find((k) => k.id === c.kidId);
                  if (!task || !kid) return null;
                  const meta = CATEGORY_META[task.category];
                  return (
                    <div key={c.id} className="approval-card">
                      <div className="approval-left">
                        <span className="approval-emoji">{meta?.emoji}</span>
                        <div className="approval-info">
                          <div className="approval-kid">
                            {kid.avatar} {kid.name}
                          </div>
                          <div className="approval-task">{task.title}</div>
                          {c.note && (
                            <div className="approval-note">"{c.note}"</div>
                          )}
                          <div className="approval-meta">
                            ⭐ {task.points} pts &middot;{" "}
                            {new Date(c.date).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="approval-actions">
                        <button
                          className="approve-btn"
                          onClick={() =>
                            dispatch({
                              type: "APPROVE_COMPLETION",
                              payload: { completionId: c.id },
                            })
                          }
                        >
                          ✅ Approve
                        </button>
                        <button
                          className="reject-btn"
                          onClick={() =>
                            dispatch({
                              type: "REJECT_COMPLETION",
                              payload: { completionId: c.id },
                            })
                          }
                        >
                          ❌ Reject
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </section>

            <section style={{ marginTop: 28 }}>
              <h2 className="section-header">Reward Requests</h2>
              {pendingRedemptions.length === 0 ? (
                <div className="empty-state">No pending reward requests.</div>
              ) : (
                pendingRedemptions.map((r) => {
                  const reward = state.rewards.find((rw) => rw.id === r.rewardId);
                  const kid = state.kids.find((k) => k.id === r.kidId);
                  if (!reward || !kid) return null;
                  return (
                    <div key={r.id} className="approval-card">
                      <div className="approval-left">
                        <span className="approval-emoji">{reward.emoji}</span>
                        <div className="approval-info">
                          <div className="approval-kid">
                            {kid.avatar} {kid.name}
                          </div>
                          <div className="approval-task">{reward.title}</div>
                          <div className="approval-meta">
                            ⭐ {reward.cost} pts &middot;{" "}
                            {new Date(r.date).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="approval-actions">
                        <button
                          className="approve-btn"
                          onClick={() =>
                            dispatch({
                              type: "APPROVE_REDEMPTION",
                              payload: { redemptionId: r.id },
                            })
                          }
                        >
                          ✅ Grant
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          </div>
        )}

        {/* Kids Tab */}
        {activeTab === "kids" && (
          <div>
            <h2 className="section-header">Kids Overview</h2>
            <div className="kids-grid">
              {kidStats.map((kid) => (
                <div key={kid.id} className="kid-stat-card">
                  <div className="kid-stat-avatar">{kid.avatar}</div>
                  <div className="kid-stat-name">{kid.name}</div>
                  <div className="kid-stat-row">
                    <span>⭐ Points</span>
                    <strong>{kid.points}</strong>
                  </div>
                  <div className="kid-stat-row">
                    <span>📊 Total Earned</span>
                    <strong>{kid.totalEarned}</strong>
                  </div>
                  <div className="kid-stat-row">
                    <span>✅ Approved Tasks</span>
                    <strong>{kid.approved}</strong>
                  </div>
                  <div className="kid-stat-row">
                    <span>⏳ Pending</span>
                    <strong>{kid.pending}</strong>
                  </div>
                  <div className="kid-stat-row">
                    <span>🎁 Rewards Granted</span>
                    <strong>{kid.redeemed}</strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-card">
              <h3>Add New Kid</h3>
              <div className="form-row">
                <input
                  className="form-input"
                  placeholder="Child's name"
                  value={newKidName}
                  onChange={(e) => setNewKidName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addKid()}
                />
              </div>
              <div className="avatar-picker">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    className={`avatar-btn ${newKidAvatar === av ? "selected" : ""}`}
                    onClick={() => setNewKidAvatar(av)}
                  >
                    {av}
                  </button>
                ))}
              </div>
              <button className="add-btn" onClick={addKid}>
                Add Kid
              </button>
            </div>
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === "tasks" && (
          <div>
            <h2 className="section-header">Manage Tasks</h2>
            <div className="items-list">
              {state.tasks.map((task) => {
                const meta = CATEGORY_META[task.category];
                return (
                  <div key={task.id} className="manage-item" style={{ borderLeftColor: meta?.color }}>
                    <span className="manage-emoji">{meta?.emoji}</span>
                    <div className="manage-info">
                      <span className="manage-title">{task.title}</span>
                      <span className="manage-sub">{task.description}</span>
                      <span className="manage-sub">⭐ {task.points} pts · {task.frequency}</span>
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() =>
                        dispatch({ type: "REMOVE_TASK", payload: task.id })
                      }
                    >
                      🗑️
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="form-card">
              <h3>Add Custom Task</h3>
              <input
                className="form-input"
                placeholder="Task title"
                value={newTaskForm.title}
                onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
              />
              <input
                className="form-input"
                placeholder="Description"
                value={newTaskForm.description}
                onChange={(e) => setNewTaskForm({ ...newTaskForm, description: e.target.value })}
              />
              <div className="form-row">
                <select
                  className="form-select"
                  value={newTaskForm.category}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, category: e.target.value })}
                >
                  {Object.entries(CATEGORY_META).map(([key, meta]) => (
                    <option key={key} value={key}>
                      {meta.emoji} {meta.label}
                    </option>
                  ))}
                </select>
                <select
                  className="form-select"
                  value={newTaskForm.frequency}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, frequency: e.target.value })}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="one-time">One-time</option>
                </select>
              </div>
              <div className="form-row">
                <label className="form-label">Points:</label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  max="999"
                  value={newTaskForm.points}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, points: e.target.value })}
                  style={{ maxWidth: 100 }}
                />
              </div>
              <button className="add-btn" onClick={addTask}>
                Add Task
              </button>
            </div>
          </div>
        )}

        {/* Rewards Tab */}
        {activeTab === "rewards" && (
          <div>
            <h2 className="section-header">Manage Rewards</h2>
            <div className="items-list">
              {state.rewards.map((reward) => (
                <div
                  key={reward.id}
                  className="manage-item"
                  style={{ borderLeftColor: reward.color }}
                >
                  <span className="manage-emoji">{reward.emoji}</span>
                  <div className="manage-info">
                    <span className="manage-title">{reward.title}</span>
                    <span className="manage-sub">{reward.description}</span>
                    <span className="manage-sub">⭐ {reward.cost} pts</span>
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() =>
                      dispatch({ type: "REMOVE_REWARD", payload: reward.id })
                    }
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>

            <div className="form-card">
              <h3>Add Custom Reward</h3>
              <input
                className="form-input"
                placeholder="Reward title"
                value={newRewardForm.title}
                onChange={(e) => setNewRewardForm({ ...newRewardForm, title: e.target.value })}
              />
              <input
                className="form-input"
                placeholder="Description"
                value={newRewardForm.description}
                onChange={(e) => setNewRewardForm({ ...newRewardForm, description: e.target.value })}
              />
              <div className="form-row">
                <input
                  className="form-input"
                  placeholder="Emoji"
                  value={newRewardForm.emoji}
                  onChange={(e) => setNewRewardForm({ ...newRewardForm, emoji: e.target.value })}
                  style={{ maxWidth: 80 }}
                />
                <label className="form-label">Points cost:</label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  value={newRewardForm.cost}
                  onChange={(e) => setNewRewardForm({ ...newRewardForm, cost: e.target.value })}
                  style={{ maxWidth: 100 }}
                />
              </div>
              <div className="form-row">
                <label className="form-label">Color:</label>
                <div className="color-picker">
                  {REWARD_COLORS.map((c) => (
                    <button
                      key={c}
                      className={`color-btn ${newRewardForm.color === c ? "selected" : ""}`}
                      style={{ background: c }}
                      onClick={() => setNewRewardForm({ ...newRewardForm, color: c })}
                    />
                  ))}
                </div>
              </div>
              <button className="add-btn" onClick={addReward}>
                Add Reward
              </button>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div>
            <h2 className="section-header">Settings</h2>
            <div className="form-card">
              <h3>Change Parent PIN</h3>
              <p style={{ color: "#888", fontSize: "0.9rem" }}>
                The PIN is used to switch to the Parent Dashboard.
              </p>
              <input
                className="form-input"
                type="password"
                placeholder="Current PIN"
                value={pinForm.current}
                onChange={(e) => setPinForm({ ...pinForm, current: e.target.value })}
                maxLength={10}
              />
              <input
                className="form-input"
                type="password"
                placeholder="New PIN"
                value={pinForm.next}
                onChange={(e) => setPinForm({ ...pinForm, next: e.target.value })}
                maxLength={10}
              />
              <input
                className="form-input"
                type="password"
                placeholder="Confirm New PIN"
                value={pinForm.confirm}
                onChange={(e) => setPinForm({ ...pinForm, confirm: e.target.value })}
                maxLength={10}
              />
              {pinError && <div className="pin-error">{pinError}</div>}
              {pinSuccess && <div className="pin-success">PIN changed successfully!</div>}
              <button className="add-btn" onClick={changePin}>
                Update PIN
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
