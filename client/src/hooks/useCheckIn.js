import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { checkinService } from '../services/checkin.service';

const useCheckIn = () => {
  const [loading, setLoading] = useState(false);

  const logAchievement = useCallback(async (goalId, data) => {
    setLoading(true);
    try {
      const res = await checkinService.logAchievement(goalId, data);
      toast.success('Achievement logged!');
      return res.data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log achievement');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addComment = useCallback(async (goalId, data) => {
    setLoading(true);
    try {
      const res = await checkinService.addComment(goalId, data);
      toast.success('Comment saved');
      return res.data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save comment');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getHistory = useCallback(async (goalId) => {
    try {
      const res = await checkinService.getHistory(goalId);
      return res.data.data;
    } catch (err) {
      toast.error('Failed to load check-in history');
      return [];
    }
  }, []);

  return { loading, logAchievement, addComment, getHistory };
};

export default useCheckIn;
