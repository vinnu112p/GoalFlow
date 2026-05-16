import { create } from 'zustand';

const useGoalStore = create((set) => ({
  goals: [],
  sheet: null,
  cycle: null,
  loading: false,

  setGoals: (goals) => set({ goals }),
  setSheet: (sheet) => set({ sheet }),
  setCycle: (cycle) => set({ cycle }),
  setLoading: (loading) => set({ loading }),

  addGoal: (goal) => set((state) => ({ goals: [...state.goals, goal] })),

  updateGoal: (id, updated) =>
    set((state) => ({
      goals: state.goals.map((g) => (g._id === id ? { ...g, ...updated } : g)),
    })),

  removeGoal: (id) =>
    set((state) => ({ goals: state.goals.filter((g) => g._id !== id) })),

  reset: () => set({ goals: [], sheet: null, cycle: null }),
}));

export default useGoalStore;
