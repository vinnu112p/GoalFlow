import { Target } from 'lucide-react';

export const AuthLayout = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 flex items-center justify-center p-4">
    <div className="w-full max-w-md">
      {/* Logo */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
          <Target size={20} className="text-white" />
        </div>
        <span className="text-2xl font-bold text-white">GoalFlow</span>
      </div>
      {/* Card */}
      <div className="bg-white rounded-2xl shadow-lg p-8">{children}</div>
      <p className="text-center text-indigo-300 text-xs mt-6">
        AtomQuest Hackathon 1.0 © 2025
      </p>
    </div>
  </div>
);
