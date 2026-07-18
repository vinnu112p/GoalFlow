import { motion } from 'framer-motion';
import { UOM_OPTIONS } from '../../utils/constants';

export const UoMSelector = ({ value, onChange, error }) => (
  <div>
    <label className="label">Unit of Measurement (UoM)</label>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {UOM_OPTIONS.map((opt) => (
        <motion.button
          key={opt.value}
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onChange(opt.value)}
          className="text-left p-3 rounded-xl border-2 transition-all duration-150"
          style={{
            background: value === opt.value ? 'var(--color-primary-light)' : 'var(--color-surface)',
            borderColor: value === opt.value ? 'var(--color-primary)' : 'var(--color-border-strong)',
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center">{opt.icon && <opt.icon size={18} />}</span>
            <span className="text-sm font-semibold" style={{ color: value === opt.value ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>
              {opt.label}
            </span>

          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{opt.description}</p>
          <p className="text-xs text-gray-400 mt-1 italic">e.g. {opt.example}</p>
        </motion.button>
      ))}
    </div>
    {error && <p className="error-text">{error}</p>}
  </div>
);
