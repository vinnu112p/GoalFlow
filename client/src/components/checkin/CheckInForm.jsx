import { AchievementInput } from '../goals/AchievementInput';

/**
 * Thin wrapper around AchievementInput for use in the checkin flow.
 * Keeps the checkin/ folder consistent with the guide structure.
 */
export const CheckInForm = ({ goal, onSubmit, loading = false }) => (
  <AchievementInput goal={goal} onSubmit={onSubmit} loading={loading} />
);
