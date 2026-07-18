import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { GoalCard } from '../components/goals/GoalCard';

// Mock framer-motion to simplify rendering in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, className, style, onClick, ...props }) => (
      <div className={className} style={style} onClick={onClick} {...props}>
        {children}
      </div>
    ),
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

// Mock sub-components
vi.mock('../components/goals/PredictionBadge', () => ({
  default: () => <div data-testid="prediction-badge">PredictionBadge</div>
}));
vi.mock('../components/goals/VersionHistoryModal', () => ({
  default: ({ onClose }) => (
    <div data-testid="version-history-modal">
      VersionHistoryModal
      <button onClick={onClose} data-testid="close-history">Close</button>
    </div>
  )
}));
vi.mock('../components/goals/CommentThread', () => ({
  CommentThread: () => <div data-testid="comment-thread">CommentThread</div>
}));
vi.mock('../components/goals/GoalActivityFeed', () => ({
  GoalActivityFeed: () => <div data-testid="goal-activity-feed">GoalActivityFeed</div>
}));
vi.mock('../components/goals/BlockerResolutionWidget', () => ({
  BlockerResolutionWidget: () => <div data-testid="blocker-resolution-widget">BlockerResolutionWidget</div>
}));
vi.mock('../components/ui/Badge', () => ({
  StatusBadge: ({ status }) => <span data-testid="status-badge">{status}</span>
}));
vi.mock('../components/ui/ProgressRing', () => ({
  ProgressRing: ({ percent }) => <div data-testid="progress-ring">{percent}%</div>
}));

// Sample goal objects for testing
const mockDraftGoal = {
  _id: 'goal-1',
  title: 'Upgrade hackathon prototype to SaaS',
  thrustArea: 'Engineering',
  description: 'Write integration and unit tests',
  uom: 'numeric_max',
  target: 100,
  weightage: 20,
  status: 'draft',
  isLocked: false,
  achievements: [],
  dependsOn: [],
  effectiveBlockingStatus: { state: 'healthy', blockedByGoalId: null, blockedByGoalTitle: null },
};

const mockLockedGoal = {
  ...mockDraftGoal,
  _id: 'goal-2',
  isLocked: true,
  status: 'approved',
};

const mockBlockedGoal = {
  ...mockDraftGoal,
  _id: 'goal-3',
  achievements: [
    {
      quarter: 'Q1',
      actual: 10,
      progressStatus: 'on_track',
      progressScore: 50,
      isBlocked: true,
      blockerReason: 'Missing API access keys',
    }
  ],
};

const mockDirectlyBlockedGoal = {
  ...mockDraftGoal,
  _id: 'goal-4',
  effectiveBlockingStatus: {
    state: 'directly_blocked',
    blockedByGoalId: 'goal-4',
    blockedByGoalTitle: 'Upgrade hackathon prototype to SaaS',
    reason: 'Database credentials missing',
  },
};

const mockIndirectlyBlockedGoal = {
  ...mockDraftGoal,
  _id: 'goal-5',
  dependsOn: [
    { _id: 'goal-4', title: 'Setup DB Connection' }
  ],
  effectiveBlockingStatus: {
    state: 'indirectly_blocked',
    blockedByGoalId: 'goal-4',
    blockedByGoalTitle: 'Setup DB Connection',
  },
};

describe('GoalCard UI Component', () => {
  it('should render the goal title, thrust area, weightage, and target correctly', () => {
    render(<GoalCard goal={mockDraftGoal} />);

    expect(screen.getByText('Upgrade hackathon prototype to SaaS')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('20%')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('should render the StatusBadge with the correct status', () => {
    render(<GoalCard goal={mockDraftGoal} />);
    const badge = screen.getByTestId('status-badge');
    expect(badge).toBeInTheDocument();
    expect(badge.textContent).toBe('draft');
  });

  it('should display the Locked indicator when goal is locked', () => {
    render(<GoalCard goal={mockLockedGoal} />);
    expect(screen.getByText('Locked')).toBeInTheDocument();
  });

  it('should render edit and delete buttons when the goal is in draft and editable', () => {
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(<GoalCard goal={mockDraftGoal} onEdit={handleEdit} onDelete={handleDelete} />);

    const editBtn = screen.getByTitle('Edit goal');
    const deleteBtn = screen.getByTitle('Delete goal');

    expect(editBtn).toBeInTheDocument();
    expect(deleteBtn).toBeInTheDocument();

    fireEvent.click(editBtn);
    expect(handleEdit).toHaveBeenCalledWith(mockDraftGoal);

    fireEvent.click(deleteBtn);
    expect(handleDelete).toHaveBeenCalledWith(mockDraftGoal._id);
  });

  it('should not render edit or delete buttons when the goal is locked', () => {
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(<GoalCard goal={mockLockedGoal} onEdit={handleEdit} onDelete={handleDelete} />);

    expect(screen.queryByTitle('Edit goal')).not.toBeInTheDocument();
    expect(screen.queryByTitle('Delete goal')).not.toBeInTheDocument();
  });

  it('should toggle the version history modal when history button is clicked', () => {
    render(<GoalCard goal={mockDraftGoal} />);

    // Initially modal is not shown
    expect(screen.queryByTestId('version-history-modal')).not.toBeInTheDocument();

    // Click history button
    fireEvent.click(screen.getByText('History'));
    expect(screen.getByTestId('version-history-modal')).toBeInTheDocument();

    // Close modal
    fireEvent.click(screen.getByTestId('close-history'));
    expect(screen.queryByTestId('version-history-modal')).not.toBeInTheDocument();
  });

  it('should toggle the Comments section when Comments button is clicked', () => {
    render(<GoalCard goal={mockDraftGoal} />);

    // Initially comment thread is not shown
    expect(screen.queryByTestId('comment-thread')).not.toBeInTheDocument();

    // Click comments button
    fireEvent.click(screen.getByText('Comments'));
    expect(screen.getByTestId('comment-thread')).toBeInTheDocument();

    // Click again to toggle off
    fireEvent.click(screen.getByText('Comments'));
    expect(screen.queryByTestId('comment-thread')).not.toBeInTheDocument();
  });

  it('should toggle the Timeline section when Timeline button is clicked', () => {
    render(<GoalCard goal={mockDraftGoal} />);

    // Initially timeline is not shown
    expect(screen.queryByTestId('goal-activity-feed')).not.toBeInTheDocument();

    // Click timeline button
    fireEvent.click(screen.getByText('Timeline'));
    expect(screen.getByTestId('goal-activity-feed')).toBeInTheDocument();

    // Click again to toggle off
    fireEvent.click(screen.getByText('Timeline'));
    expect(screen.queryByTestId('goal-activity-feed')).not.toBeInTheDocument();
  });

  it('should display the BlockerResolutionWidget when a blocker is flagged on the latest achievement', () => {
    render(<GoalCard goal={mockBlockedGoal} />);
    expect(screen.getByTestId('blocker-resolution-widget')).toBeInTheDocument();
  });

  it('should render the list of dependsOn goals if present', () => {
    render(<GoalCard goal={mockIndirectlyBlockedGoal} />);
    expect(screen.getByText('Depends on:')).toBeInTheDocument();
    expect(screen.getByText('Setup DB Connection')).toBeInTheDocument();
  });

  it('should render Directly Blocked badge with reason if directly blocked', () => {
    render(<GoalCard goal={mockDirectlyBlockedGoal} />);
    expect(screen.getByText(/Directly Blocked:/)).toBeInTheDocument();
    expect(screen.getByText(/Database credentials missing/)).toBeInTheDocument();
  });

  it('should render Blocked by Dependency badge with title if indirectly blocked', () => {
    render(<GoalCard goal={mockIndirectlyBlockedGoal} />);
    expect(screen.getByText(/Blocked by Dependency:/)).toBeInTheDocument();
    expect(screen.getAllByText(/Setup DB Connection/).length).toBe(2);
  });
});
