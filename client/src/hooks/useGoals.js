import { useCallback } from 'react';
import toast from 'react-hot-toast';
import useGoalStore from '../store/goalStore';
import { goalService } from '../services/goal.service';

const useGoals = () => {
  const { goals, sheet, cycle, loading, setGoals, setSheet, setCycle, setLoading, addGoal, updateGoal, removeGoal } = useGoalStore();

  const fetchMyGoals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await goalService.getMyGoals();
      const { goals, sheet, cycle } = res.data.data;
      setGoals(goals);
      setSheet(sheet);
      setCycle(cycle);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load goals');
    } finally {
      setLoading(false);
    }
  }, [setGoals, setSheet, setCycle, setLoading]);

  const createGoal = useCallback(async (data) => {
    const res = await goalService.createGoal(data);
    addGoal(res.data.data);
    toast.success('Goal created');
    return res.data.data;
  }, [addGoal]);

  const editGoal = useCallback(async (id, data) => {
    const res = await goalService.updateGoal(id, data);
    updateGoal(id, res.data.data);
    toast.success('Goal updated');
    return res.data.data;
  }, [updateGoal]);

  const deleteGoal = useCallback(async (id) => {
    await goalService.deleteGoal(id);
    removeGoal(id);
    toast.success('Goal deleted');
  }, [removeGoal]);

  const submitSheet = useCallback(async () => {
    const res = await goalService.submitSheet();
    setSheet(res.data.data);
    // Refresh goals from server to get updated statuses
    const refreshed = await goalService.getMyGoals();
    setGoals(refreshed.data.data.goals);
    toast.success('Goal sheet submitted for approval!');
    return res.data.data;
  }, [setSheet, setGoals]);

  const cloneFromLastCycle = useCallback(async () => {
    const cloned = await goalService.cloneFromLastCycle();
    setGoals(cloned);
    toast.success('Goals cloned from last cycle');
    return cloned;
  }, [setGoals]);

  const totalWeightage = goals.reduce((sum, g) => sum + (g.weightage || 0), 0);

  return {
    goals, sheet, cycle, loading, totalWeightage,
    fetchMyGoals, createGoal, editGoal, deleteGoal, submitSheet, cloneFromLastCycle,
  };
};

export default useGoals;
