import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { computeScore } from '../../utils/progressScore';
import { UOM_OPTIONS } from '../../utils/constants';

export const AchievementInput = ({ goal, onSubmit, loading = false }) => {
  const [previewScore, setPreviewScore] = useState(null);
  const uomOpt = UOM_OPTIONS.find((u) => u.value === goal.uom);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      actual: '',
      actualDate: '',
    },
  });

  const actual = watch('actual');
  const actualDate = watch('actualDate');

  // Live score preview
  const liveScore = (() => {
    if (goal.uom === 'zero') return actual === '0' || actual === 0 ? 100 : actual !== '' ? 0 : null;
    if (goal.uom === 'timeline') return actualDate ? computeScore({ uom: goal.uom, target: goal.target, actual: Number(actual), targetDate: goal.targetDate, actualDate }) : null;
    return actual !== '' ? computeScore({ uom: goal.uom, target: goal.target, actual: Number(actual), targetDate: goal.targetDate, actualDate }) : null;
  })();

  const handleFormSubmit = (data) => {
    onSubmit({
      actual: goal.uom === 'zero' ? Number(data.actual) : Number(data.actual),
      actualDate: data.actualDate || null,
    });
  };

  const scoreColor = liveScore === null ? 'text-gray-400' : liveScore >= 80 ? 'text-success' : liveScore >= 50 ? 'text-warning' : 'text-danger';

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Goal info */}
      <div className="p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500 mb-0.5">{goal.thrustArea}</p>
        <p className="text-sm font-semibold text-gray-800">{goal.title}</p>
        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
          <span>{uomOpt?.icon} {uomOpt?.label}</span>
          {goal.target != null && <span>Target: <strong>{goal.target}</strong></span>}
          {goal.targetDate && <span>By: <strong>{new Date(goal.targetDate).toLocaleDateString()}</strong></span>}
        </div>
      </div>

      {/* Input based on UoM */}
      {goal.uom === 'timeline' ? (
        <div>
          <label className="label">Actual Completion Date</label>
          <input {...register('actualDate', { required: 'Date is required' })} type="date" className="input-field" />
          {errors.actualDate && <p className="error-text">{errors.actualDate.message}</p>}
        </div>
      ) : goal.uom === 'zero' ? (
        <div>
          <label className="label">Actual Count (0 = success)</label>
          <input
            {...register('actual', { required: 'Value is required' })}
            type="number"
            min={0}
            placeholder="Enter actual count (0 for success)"
            className="input-field"
          />
          {errors.actual && <p className="error-text">{errors.actual.message}</p>}
        </div>
      ) : (
        <div>
          <label className="label">Actual Achievement</label>
          <input
            {...register('actual', { required: 'Value is required' })}
            type="number"
            placeholder={`Target: ${goal.target}`}
            className="input-field"
          />
          {errors.actual && <p className="error-text">{errors.actual.message}</p>}
        </div>
      )}

      {/* Live score preview */}
      {liveScore !== null && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <span className="text-xs text-gray-500">Estimated Progress Score</span>
          <span className={`text-lg font-bold ${scoreColor}`}>{liveScore}%</span>
        </motion.div>
      )}

      <Button type="submit" loading={loading} className="w-full">Log Achievement</Button>
    </form>
  );
};
