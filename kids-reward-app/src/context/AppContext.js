import React, { createContext, useContext, useReducer, useEffect } from "react";
import { DEFAULT_TASKS, DEFAULT_REWARDS } from "../data/tasks";

const AppContext = createContext();

const initialState = {
  kids: [
    { id: "kid1", name: "Alex", avatar: "🦁", points: 0, totalEarned: 0 },
  ],
  activeKidId: "kid1",
  tasks: DEFAULT_TASKS,
  rewards: DEFAULT_REWARDS,
  completions: [], // { id, taskId, kidId, date, status: 'pending'|'approved'|'rejected' }
  redemptions: [], // { id, rewardId, kidId, date, status: 'pending'|'approved' }
  view: "kid", // 'kid' | 'parent'
  parentPin: "1234",
};

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

function reducer(state, action) {
  switch (action.type) {
    case "SET_VIEW":
      return { ...state, view: action.payload };

    case "SET_ACTIVE_KID":
      return { ...state, activeKidId: action.payload };

    case "ADD_KID": {
      const newKid = {
        id: generateId(),
        name: action.payload.name,
        avatar: action.payload.avatar,
        points: 0,
        totalEarned: 0,
      };
      return {
        ...state,
        kids: [...state.kids, newKid],
        activeKidId: newKid.id,
      };
    }

    case "SUBMIT_TASK": {
      const completion = {
        id: generateId(),
        taskId: action.payload.taskId,
        kidId: action.payload.kidId,
        date: new Date().toISOString(),
        status: "pending",
        note: action.payload.note || "",
      };
      return { ...state, completions: [...state.completions, completion] };
    }

    case "APPROVE_COMPLETION": {
      const completion = state.completions.find(
        (c) => c.id === action.payload.completionId
      );
      if (!completion) return state;
      const task = state.tasks.find((t) => t.id === completion.taskId);
      const points = task ? task.points : 0;
      return {
        ...state,
        completions: state.completions.map((c) =>
          c.id === action.payload.completionId
            ? { ...c, status: "approved" }
            : c
        ),
        kids: state.kids.map((k) =>
          k.id === completion.kidId
            ? { ...k, points: k.points + points, totalEarned: k.totalEarned + points }
            : k
        ),
      };
    }

    case "REJECT_COMPLETION":
      return {
        ...state,
        completions: state.completions.map((c) =>
          c.id === action.payload.completionId
            ? { ...c, status: "rejected" }
            : c
        ),
      };

    case "REDEEM_REWARD": {
      const reward = state.rewards.find(
        (r) => r.id === action.payload.rewardId
      );
      const kid = state.kids.find((k) => k.id === action.payload.kidId);
      if (!reward || !kid || kid.points < reward.cost) return state;
      const redemption = {
        id: generateId(),
        rewardId: action.payload.rewardId,
        kidId: action.payload.kidId,
        date: new Date().toISOString(),
        status: "pending",
      };
      return {
        ...state,
        kids: state.kids.map((k) =>
          k.id === action.payload.kidId
            ? { ...k, points: k.points - reward.cost }
            : k
        ),
        redemptions: [...state.redemptions, redemption],
      };
    }

    case "APPROVE_REDEMPTION":
      return {
        ...state,
        redemptions: state.redemptions.map((r) =>
          r.id === action.payload.redemptionId
            ? { ...r, status: "approved" }
            : r
        ),
      };

    case "ADD_TASK": {
      const newTask = { id: generateId(), ...action.payload };
      return { ...state, tasks: [...state.tasks, newTask] };
    }

    case "ADD_REWARD": {
      const newReward = { id: generateId(), ...action.payload };
      return { ...state, rewards: [...state.rewards, newReward] };
    }

    case "REMOVE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload),
      };

    case "REMOVE_REWARD":
      return {
        ...state,
        rewards: state.rewards.filter((r) => r.id !== action.payload),
      };

    case "CHANGE_PIN":
      return { ...state, parentPin: action.payload };

    case "LOAD_STATE":
      return { ...action.payload };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem("kidsRewardApp");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge to ensure new default fields exist
        return { ...init, ...parsed };
      }
    } catch (e) {}
    return init;
  });

  useEffect(() => {
    try {
      localStorage.setItem("kidsRewardApp", JSON.stringify(state));
    } catch (e) {}
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

export function useActiveKid() {
  const { state } = useApp();
  return state.kids.find((k) => k.id === state.activeKidId) || state.kids[0];
}
