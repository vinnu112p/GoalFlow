import { TrendingUp, TrendingDown, CalendarDays, Target, PenLine, BarChart3, Trophy } from 'lucide-react';
export const UOM_OPTIONS = [
  {
    value: 'numeric_min',
    label: 'Numeric (Higher = Better)',
    icon: TrendingUp,
    example: 'Sales Revenue, Leads Closed, Customer Satisfaction',
    description: 'Achievement ÷ Target × 100. Higher actual = better score.',
  },
  {
    value: 'numeric_max',
    label: 'Numeric (Lower = Better)',
    icon: TrendingDown,
    example: 'TAT, Cost Per Unit, Bug Count',
    description: 'Target ÷ Actual × 100. Lower actual = better score.',
  },
  {
    value: 'timeline',
    label: 'Timeline (Date-based)',
    icon: CalendarDays,
    example: 'Project Delivery, Compliance Deadline, Launch Date',
    description: '100 if completed on/before target date. Penalized by days overdue.',
  },
  {
    value: 'zero',
    label: 'Zero-based (Zero = Success)',
    icon: Target,
    example: 'Safety Incidents, Critical Defects, Escalations',
    description: '100 if actual = 0, else 0. Zero occurrences = perfect score.',
  },
];

export const THRUST_AREAS = [
  'Revenue Growth',
  'Customer Experience',
  'Operational Excellence',
  'People & Culture',
  'Innovation & Technology',
  'Compliance & Risk',
  'Cost Optimization',
  'Product Development',
  'Market Expansion',
  'Sustainability',
];

export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

export const GOAL_STATUSES = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600' },
  submitted: { label: 'Submitted', color: 'bg-blue-100 text-blue-700' },
  approved: { label: 'Approved', color: 'bg-green-100 text-green-700' },
  returned: { label: 'Returned', color: 'bg-amber-100 text-amber-700' },
};

export const PROGRESS_STATUSES = {
  not_started: { label: 'Not Started', color: 'bg-gray-100 text-gray-600' },
  on_track: { label: 'On Track', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700' },
};

export const TIMELINE_WINDOWS = [
  { key: 'goal_setting', label: 'Goal Setting', month: 'May', icon: PenLine },
  { key: 'Q1', label: 'Q1 Check-in', month: 'July', icon: BarChart3 },
  { key: 'Q2', label: 'Q2 Check-in', month: 'October', icon: BarChart3 },
  { key: 'Q3', label: 'Q3 Check-in', month: 'January', icon: BarChart3 },
  { key: 'Q4', label: 'Q4 / Annual', month: 'March', icon: Trophy },
];

export const MAX_GOALS = 8;
export const MIN_WEIGHTAGE = 10;
