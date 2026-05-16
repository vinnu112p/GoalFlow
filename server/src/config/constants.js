const UOM_TYPES = ['numeric_min', 'numeric_max', 'timeline', 'zero'];

const GOAL_STATUSES = ['draft', 'submitted', 'approved', 'returned'];

const SHEET_STATUSES = ['draft', 'submitted', 'approved', 'returned'];

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

const ROLES = ['employee', 'manager', 'admin'];

const ESCALATION_DAYS = {
  submit: 7,   // days after goal setting opens before escalating unsubmitted
  approve: 3,  // days after submission before escalating unapproved
};

const MAX_GOALS = 8;
const MIN_WEIGHTAGE = 10;
const TOTAL_WEIGHTAGE = 100;

module.exports = {
  UOM_TYPES,
  GOAL_STATUSES,
  SHEET_STATUSES,
  QUARTERS,
  ROLES,
  ESCALATION_DAYS,
  MAX_GOALS,
  MIN_WEIGHTAGE,
  TOTAL_WEIGHTAGE,
};
