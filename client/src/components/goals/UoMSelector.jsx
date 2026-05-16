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
          className={`text-left p-3 rounded-xl border-2 transition-all duration-150
            ${value === opt.value
              ? 'border-primary bg-primary-light'
              : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{opt.icon}</span>
            <span className={`text-sm font-semibold ${value === opt.value ? 'text-primary' : 'text-gray-800'}`}>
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
