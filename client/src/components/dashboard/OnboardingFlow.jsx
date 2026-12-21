import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, ClipboardCheck, Compass, CheckCircle2, ChevronRight, Play } from 'lucide-react';
import { authService } from '../../services/auth.service';
import useAuthStore from '../../store/authStore';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

export const OnboardingFlow = () => {
  const { user, updateUser } = useAuthStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // If user completed onboarding or not logged in, do not render
  if (!user || user.onboardingComplete) {
    return null;
  }

  const handleFinish = async () => {
    setLoading(true);
    try {
      const response = await authService.completeOnboarding();
      if (response.data?.success) {
        updateUser(response.data.data);
        toast.success('Welcome to GoalFlow!');
      } else {
        toast.error('Failed to update onboarding progress.');
      }
    } catch (err) {
      console.error('Onboarding complete error:', err);
      toast.error('Error completing onboarding.');
    } finally {
      setLoading(false);
    }
  };

  const getStepsData = () => {
    switch (user.role) {
      case 'manager':
        return [
          {
            title: 'Welcome to GoalFlow',
            description: `Hello ${user.name}! GoalFlow helps you guide, review, and support your team's objectives.`,
            icon: Target,
            color: 'text-[var(--color-primary)] bg-[var(--color-primary-light)]',
            content: (
              <div className="space-y-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  You are logged in as <strong className="text-gray-800 dark:text-gray-200">{user.name}</strong> with the role of <strong className="capitalize text-violet-500">{user.role}</strong>.
                </p>
                <div className="p-3 rounded-xl border border-violet-500/10 bg-violet-500/[0.01] text-xs text-gray-600 dark:text-gray-400">
                  Let's review your core manager responsibilities and dashboard metrics.
                </div>
              </div>
            )
          },
          {
            title: 'Manager Responsibilities',
            description: 'A simple three-step guide to leading your direct reports effectively.',
            icon: ClipboardCheck,
            color: 'text-emerald-500 bg-emerald-500/10',
            content: (
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">1</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Goal Approvals</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Review, unlock, or return goal sheets submitted by your direct reports.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">2</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Check-in Feedback</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Add coaching comments, track team updates, and help resolve blocker conditions.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">3</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Team Risk Prediction</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Utilize AI briefs and At-Risk forecasts to proactively identify and assist lagging members.</p>
                  </div>
                </div>
              </div>
            )
          },
          {
            title: "You're Ready to Lead!",
            description: 'Your setup is complete and your team is ready for alignment.',
            icon: CheckCircle2,
            color: 'text-violet-500 bg-violet-500/10',
            content: (
              <div className="space-y-3.5 text-center">
                <Compass className="mx-auto text-violet-400 animate-spin-slow" size={48} />
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed max-w-xs mx-auto">
                  Ready to review pending approvals or check team progress? Tap the button below to open your manager dashboard.
                </p>
              </div>
            )
          }
        ];
      case 'admin':
        return [
          {
            title: 'Welcome to GoalFlow',
            description: `Hello ${user.name}! GoalFlow helps you control organization configurations and settings.`,
            icon: Target,
            color: 'text-[var(--color-primary)] bg-[var(--color-primary-light)]',
            content: (
              <div className="space-y-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  You are logged in as <strong className="text-gray-800 dark:text-gray-200">{user.name}</strong> with the role of <strong className="capitalize text-violet-500">{user.role}</strong>.
                </p>
                <div className="p-3 rounded-xl border border-violet-500/10 bg-violet-500/[0.01] text-xs text-gray-600 dark:text-gray-400">
                  Let's review the main administrative functions and dashboard layouts.
                </div>
              </div>
            )
          },
          {
            title: 'Admin Console Overview',
            description: 'A simple three-step breakdown of your administrator privileges.',
            icon: ClipboardCheck,
            color: 'text-emerald-500 bg-emerald-500/10',
            content: (
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">1</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Cycle Configuration</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Manage annual performance cycles, setup quarter periods, and control submission deadlines.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">2</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Org Management</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Manage users, invite team members, adjust reporting structures, and configure departments.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">3</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Global Templates</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Publish global OKR templates to simplify target setting for the entire organization.</p>
                  </div>
                </div>
              </div>
            )
          },
          {
            title: "You're Ready to Administer!",
            description: 'Your setup is complete and the organization is ready for configuration.',
            icon: CheckCircle2,
            color: 'text-violet-500 bg-violet-500/10',
            content: (
              <div className="space-y-3.5 text-center">
                <Compass className="mx-auto text-violet-400 animate-spin-slow" size={48} />
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed max-w-xs mx-auto">
                  Ready to configure active cycles or adjust department structures? Tap the button below to enter the admin workspace.
                </p>
              </div>
            )
          }
        ];
      case 'employee':
      default:
        return [
          {
            title: 'Welcome to GoalFlow',
            description: `Hello ${user.name}! GoalFlow helps you set, track, and achieve your professional goals each cycle.`,
            icon: Target,
            color: 'text-[var(--color-primary)] bg-[var(--color-primary-light)]',
            content: (
              <div className="space-y-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  You are logged in as <strong className="text-gray-800 dark:text-gray-200">{user.name}</strong> with the role of <strong className="capitalize text-violet-500">{user.role}</strong>.
                </p>
                <div className="p-3 rounded-xl border border-violet-500/10 bg-violet-500/[0.01] text-xs text-gray-600 dark:text-gray-400">
                  Let's walk through how to navigate the platform and maximize your productivity.
                </div>
              </div>
            )
          },
          {
            title: 'How GoalFlow Works',
            description: 'A simple three-step cycle to keep you aligned with organizational objectives.',
            icon: Target,
            color: 'text-emerald-500 bg-emerald-500/10',
            content: (
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">1</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Define OKRs</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Create up to 8 goals per cycle. Distribute weightages to total exactly 100%.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">2</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Manager Review</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Submit your sheet. Your manager will approve/lock it, or return it with feedback.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center text-[10px] font-bold text-violet-500 shrink-0">3</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Quarterly Check-ins</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">When active windows open, log actual achievements, track progress, or flag blockers.</p>
                  </div>
                </div>
              </div>
            )
          },
          {
            title: "You're Good to Go!",
            description: 'Your setup is complete and you are ready to define your roadmap.',
            icon: CheckCircle2,
            color: 'text-violet-500 bg-violet-500/10',
            content: (
              <div className="space-y-3.5 text-center">
                <Compass className="mx-auto text-violet-400 animate-spin-slow" size={48} />
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed max-w-xs mx-auto">
                  Ready to define your draft goals or load department templates? Tap the button below to open your dashboard.
                </p>
              </div>
            )
          }
        ];
    }
  };

  const stepsData = getStepsData();

  const currentStepData = stepsData[step - 1];
  const IconComponent = currentStepData.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-white dark:bg-gray-950 border border-gray-150 dark:border-gray-800/80 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Step progress indicator */}
        <div className="flex h-1 bg-gray-100 dark:bg-gray-900">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`flex-1 transition-all duration-300 ${i < step ? 'bg-violet-500' : 'bg-transparent'}`}
            />
          ))}
        </div>

        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${currentStepData.color}`}>
              <IconComponent size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{currentStepData.title}</h2>
              <p className="text-xs text-gray-500 mt-1 leading-normal">{currentStepData.description}</p>
            </div>
          </div>

          {/* Step content */}
          <div className="min-h-[140px] flex flex-col justify-center py-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              >
                {currentStepData.content}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-900">
            <span className="text-[10px] text-gray-400">Step {step} of 3</span>
            <div className="flex gap-2">
              {step > 1 && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setStep(step - 1)}
                  disabled={loading}
                >
                  Back
                </Button>
              )}
              {step < 3 ? (
                <Button
                  size="sm"
                  className="flex items-center gap-1"
                  onClick={() => setStep(step + 1)}
                >
                  Next <ChevronRight size={13} />
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  loading={loading}
                  onClick={handleFinish}
                  className="flex items-center gap-1"
                >
                  Let's Go <Play size={12} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
