import React, { useState } from "react";
import { useApp, useActiveKid } from "../context/AppContext";
import { CATEGORY_META } from "../data/tasks";
import "./KidView.css";

export default function KidView() {
  const { state, dispatch } = useApp();
  const activeKid = useActiveKid();
  const [activeTab, setActiveTab] = useState("tasks");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [submittingTask, setSubmittingTask] = useState(null);
  const [taskNote, setTaskNote] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [redeemingReward, setRedeemingReward] = useState(null);
  const [showRedeemSuccess, setShowRedeemSuccess] = useState(null);

  const today = new Date().toDateString();

  const todayCompletions = state.completions.filter(
    (c) => c.kidId === activeKid.id && new Date(c.date).toDateString() === today
  );

  const isTaskDoneToday = (taskId) =>
    todayCompletions.some(
      (c) => c.taskId === taskId && c.status !== "rejected"
    );

  const filteredTasks =
    selectedCategory === "all"
      ? state.tasks
      : state.tasks.filter((t) => t.category === selectedCategory);

  const pendingCompletions = state.completions.filter(
    (c) => c.kidId === activeKid.id && c.status === "pending"
  );
  const pendingRedemptions = state.redemptions.filter(
    (r) => r.kidId === activeKid.id && r.status === "pending"
  );

  function handleSubmitTask(task) {
    dispatch({
      type: "SUBMIT_TASK",
      payload: { taskId: task.id, kidId: activeKid.id, note: taskNote },
    });
    setSubmittingTask(null);
    setTaskNote("");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2500);
  }

  function handleRedeem(reward) {
    if (activeKid.points < reward.cost) return;
    dispatch({
      type: "REDEEM_REWARD",
      payload: { rewardId: reward.id, kidId: activeKid.id },
    });
    setRedeemingReward(null);
    setShowRedeemSuccess(reward);
    setTimeout(() => setShowRedeemSuccess(null), 3000);
  }

  const level = Math.floor(activeKid.totalEarned / 100) + 1;
  const levelProgress = activeKid.totalEarned % 100;

  return (
    <div className="kid-view">
      {/* Header */}
      <div className="kid-header">
        <div className="kid-selector">
          {state.kids.map((kid) => (
            <button
              key={kid.id}
              className={`kid-chip ${kid.id === activeKid.id ? "active" : ""}`}
              onClick={() =>
                dispatch({ type: "SET_ACTIVE_KID", payload: kid.id })
              }
            >
              {kid.avatar} {kid.name}
            </button>
          ))}
        </div>
        <div className="kid-stats">
          <div className="points-badge">
            <span className="points-star">⭐</span>
            <span className="points-num">{activeKid.points}</span>
            <span className="points-label">points</span>
          </div>
          <div className="level-badge">
            <span>Level {level}</span>
            <div className="level-bar">
              <div
                className="level-fill"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
            <span className="level-sub">{levelProgress}/100 to next</span>
          </div>
        </div>
      </div>

      {/* Success toasts */}
      {showSuccess && (
        <div className="toast toast-success">
          🎉 Task submitted! Waiting for parent approval.
        </div>
      )}
      {showRedeemSuccess && (
        <div className="toast toast-reward">
          🎁 Reward requested: {showRedeemSuccess.emoji} {showRedeemSuccess.title}!
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === "tasks" ? "active" : ""}`}
          onClick={() => setActiveTab("tasks")}
        >
          📋 My Tasks
        </button>
        <button
          className={`tab ${activeTab === "rewards" ? "active" : ""}`}
          onClick={() => setActiveTab("rewards")}
        >
          🎁 Rewards Store
        </button>
        <button
          className={`tab ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          📜 History
        </button>
      </div>

      {/* Tasks Tab */}
      {activeTab === "tasks" && (
        <div className="tab-content">
          <div className="category-filters">
            <button
              className={`cat-btn ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              All
            </button>
            {Object.entries(CATEGORY_META).map(([key, meta]) => (
              <button
                key={key}
                className={`cat-btn ${selectedCategory === key ? "active" : ""}`}
                style={
                  selectedCategory === key
                    ? { background: meta.color, color: "#fff" }
                    : {}
                }
                onClick={() => setSelectedCategory(key)}
              >
                {meta.emoji} {meta.label}
              </button>
            ))}
          </div>

          <div className="tasks-grid">
            {filteredTasks.map((task) => {
              const meta = CATEGORY_META[task.category];
              const done = isTaskDoneToday(task.id);
              return (
                <div
                  key={task.id}
                  className={`task-card ${done ? "done" : ""}`}
                  style={{ borderColor: meta.color, background: done ? "#f0fff4" : meta.bg }}
                >
                  <div className="task-cat-badge" style={{ background: meta.color }}>
                    {meta.emoji} {meta.label}
                  </div>
                  <div className="task-title">{task.title}</div>
                  <div className="task-desc">{task.description}</div>
                  <div className="task-footer">
                    <span className="task-points" style={{ color: meta.color }}>
                      ⭐ {task.points} pts
                    </span>
                    {done ? (
                      <span className="task-done-badge">✅ Submitted!</span>
                    ) : (
                      <button
                        className="task-btn"
                        style={{ background: meta.color }}
                        onClick={() => setSubmittingTask(task)}
                      >
                        Mark Done!
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {pendingCompletions.length > 0 && (
            <div className="pending-section">
              <h3>⏳ Waiting for Parent Approval ({pendingCompletions.length})</h3>
              {pendingCompletions.map((c) => {
                const task = state.tasks.find((t) => t.id === c.taskId);
                return task ? (
                  <div key={c.id} className="pending-item">
                    <span>{CATEGORY_META[task.category]?.emoji} {task.title}</span>
                    <span className="pending-pts">+{task.points} pts pending</span>
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>
      )}

      {/* Rewards Tab */}
      {activeTab === "rewards" && (
        <div className="tab-content">
          <div className="points-display">
            <span>You have</span>
            <span className="big-points">⭐ {activeKid.points}</span>
            <span>points to spend!</span>
          </div>
          <div className="rewards-grid">
            {state.rewards.map((reward) => {
              const canAfford = activeKid.points >= reward.cost;
              return (
                <div
                  key={reward.id}
                  className={`reward-card ${!canAfford ? "cant-afford" : ""}`}
                  style={{ borderColor: reward.color }}
                >
                  <div className="reward-emoji">{reward.emoji}</div>
                  <div className="reward-title">{reward.title}</div>
                  <div className="reward-desc">{reward.description}</div>
                  <div className="reward-footer">
                    <span className="reward-cost" style={{ color: reward.color }}>
                      ⭐ {reward.cost} pts
                    </span>
                    <button
                      className="reward-btn"
                      style={{
                        background: canAfford ? reward.color : "#ccc",
                        cursor: canAfford ? "pointer" : "not-allowed",
                      }}
                      disabled={!canAfford}
                      onClick={() => setRedeemingReward(reward)}
                    >
                      {canAfford ? "Redeem!" : "Need more points"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {pendingRedemptions.length > 0 && (
            <div className="pending-section">
              <h3>🎁 Pending Rewards ({pendingRedemptions.length})</h3>
              {pendingRedemptions.map((r) => {
                const reward = state.rewards.find((rw) => rw.id === r.rewardId);
                return reward ? (
                  <div key={r.id} className="pending-item">
                    <span>{reward.emoji} {reward.title}</span>
                    <span className="pending-status">Waiting for parent...</span>
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div className="tab-content">
          <h3 className="section-title">Recent Task History</h3>
          {state.completions
            .filter((c) => c.kidId === activeKid.id)
            .slice()
            .reverse()
            .slice(0, 20)
            .map((c) => {
              const task = state.tasks.find((t) => t.id === c.taskId);
              if (!task) return null;
              const meta = CATEGORY_META[task.category];
              return (
                <div key={c.id} className={`history-item status-${c.status}`}>
                  <span className="history-emoji">{meta?.emoji}</span>
                  <div className="history-info">
                    <span className="history-title">{task.title}</span>
                    <span className="history-date">
                      {new Date(c.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="history-right">
                    <span
                      className={`status-badge ${c.status}`}
                    >
                      {c.status === "approved"
                        ? "✅ +" + task.points + " pts"
                        : c.status === "rejected"
                        ? "❌ Rejected"
                        : "⏳ Pending"}
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Task Submission Modal */}
      {submittingTask && (
        <div className="modal-overlay" onClick={() => setSubmittingTask(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-emoji">
                {CATEGORY_META[submittingTask.category]?.emoji}
              </span>
              <h2>{submittingTask.title}</h2>
            </div>
            <p>{submittingTask.description}</p>
            <p className="modal-points">
              You'll earn ⭐ {submittingTask.points} points when approved!
            </p>
            <textarea
              className="task-note-input"
              placeholder="Add a note (optional): e.g., 'I ate broccoli and carrots!'"
              value={taskNote}
              onChange={(e) => setTaskNote(e.target.value)}
              rows={3}
            />
            <div className="modal-actions">
              <button
                className="modal-cancel"
                onClick={() => setSubmittingTask(null)}
              >
                Cancel
              </button>
              <button
                className="modal-confirm"
                style={{
                  background: CATEGORY_META[submittingTask.category]?.color,
                }}
                onClick={() => handleSubmitTask(submittingTask)}
              >
                Submit for Approval!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Redeem Confirm Modal */}
      {redeemingReward && (
        <div className="modal-overlay" onClick={() => setRedeemingReward(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-emoji">{redeemingReward.emoji}</span>
              <h2>{redeemingReward.title}</h2>
            </div>
            <p>{redeemingReward.description}</p>
            <p className="modal-points">
              This costs ⭐ {redeemingReward.cost} points. You have ⭐{" "}
              {activeKid.points}.
            </p>
            <div className="modal-actions">
              <button
                className="modal-cancel"
                onClick={() => setRedeemingReward(null)}
              >
                Cancel
              </button>
              <button
                className="modal-confirm"
                style={{ background: redeemingReward.color }}
                onClick={() => handleRedeem(redeemingReward)}
              >
                Yes, Redeem!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
