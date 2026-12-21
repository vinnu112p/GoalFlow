import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../ui/Button';
import { UoMSelector } from './UoMSelector';
import { THRUST_AREAS } from '../../utils/constants';
import { goalService } from '../../services/goal.service';
import useAuthStore from '../../store/authStore';
import { SmartGoalScorer } from './SmartGoalScorer';

const goalSchema = z.object({
  thrustArea:  z.string().min(1, 'Select a thrust area'),
  title:       z.string().min(3, 'Min 3 characters').max(200, 'Max 200 characters'),
  description: z.string().max(500, 'Max 500 characters').optional(),
  uom:         z.enum(['numeric_min', 'numeric_max', 'timeline', 'zero'], { required_error: 'Select a UoM' }),
  target:      z.coerce.number().positive('Must be positive').optional().or(z.literal('')),
  targetDate:  z.string().optional(),
  weightage:   z.coerce.number().min(10, 'Min 10%').max(100, 'Max 100%'),
  dependsOn:   z.array(z.string()).optional(),
});

export const GoalForm = ({ goal, onSubmit, onCancel, loading = false, remainingWeightage = 100 }) => {
  const { user } = useAuthStore();
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [existingGoals, setExistingGoals] = useState([]);
  const isShared = goal?.isShared;

  useEffect(() => {
    goalService.getMyGoals()
      .then((res) => {
        if (res.data?.success) {
          // Exclude the current goal being edited from the dependency options
          setExistingGoals((res.data.data.goals || []).filter((g) => g._id !== goal?._id));
        }
      })
      .catch((err) => console.error('Failed to load goals for dependencies:', err));
  }, [goal]);

  const {
    register, handleSubmit, watch, setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      thrustArea:  goal?.thrustArea || '',
      title:       goal?.title || '',
      description: goal?.description || '',
      uom:         goal?.uom || '',
      target:      goal?.target || '',
      targetDate:  goal?.targetDate ? new Date(goal.targetDate).toISOString().split('T')[0] : '',
      weightage:   goal?.weightage || Math.min(remainingWeightage, 100),
      dependsOn:   goal?.dependsOn?.map((d) => (typeof d === 'object' ? d._id : d)) || [],
    },
  });

  const uom = watch('uom');
  const thrustArea = watch('thrustArea');

  const handleSuggest = async () => {
    if (!thrustArea) { toast.error('Select a thrust area first'); return; }
    setLoadingSuggest(true);
    try {
      const res = await goalService.suggestGoals({ department: user?.department || 'General', thrustArea });
      setSuggestions(res.data.data.suggestions);
    } catch {
      toast.error('Could not fetch AI suggestions');
    } finally {
      setLoadingSuggest(false);
    }
  };

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      target: data.target === '' ? null : Number(data.target),
      targetDate: data.targetDate || null,
      dependsOn: data.dependsOn || [],
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Thrust Area */}
      <div>
        <label className="label">Thrust Area</label>
        <select
          {...register('thrustArea')}
          disabled={isShared}
          className="input-field disabled:bg-gray-50 disabled:text-gray-500"
        >
          <option value="">Select thrust area...</option>
          {THRUST_AREAS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {errors.thrustArea && <p className="error-text">{errors.thrustArea.message}</p>}
      </div>

      {/* Title + AI Suggest */}
      <div>
        <label className="label">Goal Title</label>
        <div className="flex gap-2">
          <input
            {...register('title')}
            disabled={isShared}
            placeholder="e.g. Increase quarterly sales revenue by 20%"
            className="input-field disabled:bg-gray-50 disabled:text-gray-500"
          />
          {!isShared && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              loading={loadingSuggest}
              onClick={handleSuggest}
              className="flex-shrink-0"
              title="Suggest goals"
              aria-label="Suggest goals"
            >
              <Lightbulb size={15} strokeWidth={1.5} aria-hidden="true" />
            </Button>
          )}
        </div>
        {errors.title && <p className="error-text">{errors.title.message}</p>}

        {/* SMART Goal Scorer Widget */}
        {!isShared && (
          <SmartGoalScorer
            title={watch('title')}
            description={watch('description')}
            target={watch('target')}
            uom={watch('uom')}
            targetDate={watch('targetDate')}
            onApplyRewrite={(rewritten) => {
              setValue('title', rewritten, { shouldValidate: true });
            }}
          />
        )}

        {/* AI Suggestion chips */}
        <AnimatePresence>
          {suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap gap-2 mt-2"
            >
              <span className="text-xs text-gray-400 w-full">AI suggestions — click to use:</span>
              {suggestions.map((s, i) => (
                <motion.button
                  key={i}
                  type="button"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  onClick={() => { setValue('title', s); setSuggestions([]); }}
                  className="text-xs px-3 py-1.5 rounded-full border border-primary text-primary hover:bg-primary-light transition-colors"
                >
                  {s}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Description */}
      <div>
        <label className="label">Description <span className="text-gray-400 font-normal">(optional)</span></label>
        <textarea
          {...register('description')}
          disabled={isShared}
          rows={2}
          placeholder="Brief description of this goal..."
          className="input-field resize-none disabled:bg-gray-50"
        />
        {errors.description && <p className="error-text">{errors.description.message}</p>}
      </div>

      {/* UoM */}
      <UoMSelector
        value={uom}
        onChange={(v) => setValue('uom', v, { shouldValidate: true })}
        error={errors.uom?.message}
        disabled={isShared}
      />

      {/* Target / Target Date */}
      {uom && uom !== 'zero' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="grid grid-cols-2 gap-4"
        >
          {uom !== 'timeline' && (
            <div>
              <label className="label">Target Value</label>
              <input
                {...register('target')}
                type="number"
                disabled={isShared}
                placeholder="e.g. 100"
                className="input-field disabled:bg-gray-50"
              />
              {errors.target && <p className="error-text">{errors.target.message}</p>}
            </div>
          )}
          {uom === 'timeline' && (
            <div className="col-span-2">
              <label className="label">Target Date</label>
              <input
                {...register('targetDate')}
                type="date"
                disabled={isShared}
                className="input-field disabled:bg-gray-50"
              />
            </div>
          )}
        </motion.div>
      )}

      {/* Weightage */}
      <div>
        <label className="label">
          Weightage (%)
          <span className="text-gray-400 font-normal ml-1">— min 10%, remaining: {remainingWeightage}%</span>
        </label>
        <input
          {...register('weightage')}
          type="number"
          min={10}
          max={100}
          placeholder="e.g. 20"
          className="input-field"
        />
        {errors.weightage && <p className="error-text">{errors.weightage.message}</p>}
      </div>

      {/* Dependency Selection */}
      {!isShared && existingGoals.length > 0 && (
        <div className="space-y-1.5">
          <label className="label">Depends On (Optional)</label>
          <div className="p-3 border border-gray-150 dark:border-gray-800 rounded-xl max-h-36 overflow-y-auto space-y-2" style={{ background: 'var(--color-surface-2)' }}>
            {existingGoals.map((g) => (
              <label key={g._id} className="flex items-start gap-2.5 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  value={g._id}
                  checked={watch('dependsOn')?.includes(g._id)}
                  onChange={(e) => {
                    const currentDeps = watch('dependsOn') || [];
                    if (e.target.checked) {
                      setValue('dependsOn', [...currentDeps, g._id]);
                    } else {
                      setValue('dependsOn', currentDeps.filter(id => id !== g._id));
                    }
                  }}
                  className="mt-0.5 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="leading-snug">
                  <span className="font-semibold text-violet-500">[{g.thrustArea}]</span> {g.title}
                </span>
              </label>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-1">Select other goals in this cycle that must be completed or unblocked first.</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>
          {goal ? 'Update Goal' : 'Add Goal'}
        </Button>
      </div>
    </form>
  );
};
