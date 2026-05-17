export const CommentInput = ({ value, onChange, onSend, disabled, sending }) => {
  return (
    <div className="flex gap-2 mt-3">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
        placeholder="Add a comment..."
        maxLength={500}
        disabled={disabled}
        className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-gray-100"
      />
      <button
        onClick={onSend}
        disabled={disabled || sending || !value.trim()}
        className="px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-40"
      >
        {sending ? '...' : 'Send'}
      </button>
    </div>
  );
};
