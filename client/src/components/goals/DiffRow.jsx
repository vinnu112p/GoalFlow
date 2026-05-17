export const DiffRow = ({ label, oldVal, newVal }) => {
  if (oldVal === newVal || (!oldVal && !newVal)) return null;

  return (
    <div className="grid grid-cols-3 gap-3 py-2 border-b border-gray-100 text-sm">
      <span className="text-gray-500 font-medium">{label}</span>
      <span className="line-through text-red-600 bg-red-50 px-2 py-0.5 rounded">{String(oldVal ?? '—')}</span>
      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{String(newVal ?? '—')}</span>
    </div>
  );
};

export default DiffRow;
