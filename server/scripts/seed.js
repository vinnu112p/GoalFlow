require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User.model');
const Cycle = require('../src/models/Cycle.model');
const Goal = require('../src/models/Goal.model');
const GoalSheet = require('../src/models/GoalSheet.model');
const CheckIn = require('../src/models/CheckIn.model');
const GoalSnapshot = require('../src/models/GoalSnapshot.model');
const GoalComment = require('../src/models/GoalComment.model');

const now = new Date();
const makeDate = (daysOffset, hoursOffset = 0) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysOffset, hoursOffset, 0, 0));

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const seedEmails = [
    'admin@goalflow.com',
    'manager@goalflow.com',
    'employee@goalflow.com',
    'employee2@goalflow.com',
    'employee3@goalflow.com',
    'employee4@goalflow.com',
  ];

  const existingUsers = await User.find({ email: { $in: seedEmails } }).select('_id');
  const userIds = existingUsers.map((user) => user._id);
  const existingGoals = await Goal.find({ employeeId: { $in: userIds } }).select('_id');
  const goalIds = existingGoals.map((goal) => goal._id);

  await CheckIn.deleteMany({ employeeId: { $in: userIds } });
  await GoalComment.deleteMany({ goalId: { $in: goalIds } });
  await GoalSnapshot.deleteMany({ goalId: { $in: goalIds } });
  await Goal.deleteMany({ employeeId: { $in: userIds } });
  await GoalSheet.deleteMany({ employeeId: { $in: userIds } });
  await User.deleteMany({ email: { $in: seedEmails } });
  await Cycle.deleteMany({ name: { $in: ['FY 2024-25', 'FY 2025-26'] } });

  const admin = await User.create({
    name: 'Admin HR',
    email: 'admin@goalflow.com',
    password: 'Admin@123',
    role: 'admin',
    department: 'HR',
  });

  const manager = await User.create({
    name: 'Sarah Manager',
    email: 'manager@goalflow.com',
    password: 'Manager@123',
    role: 'manager',
    department: 'Engineering',
    managerId: admin._id,
  });

  const employee1 = await User.create({
    name: 'John Employee',
    email: 'employee@goalflow.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Engineering',
    managerId: manager._id,
  });

  const employee2 = await User.create({
    name: 'Jane Smith',
    email: 'employee2@goalflow.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Engineering',
    managerId: manager._id,
  });

  const employee3 = await User.create({
    name: 'Clara Clone',
    email: 'employee3@goalflow.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Operations',
    managerId: manager._id,
  });

  const employee4 = await User.create({
    name: 'Noah Review',
    email: 'employee4@goalflow.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Product',
    managerId: manager._id,
  });

  const previousCycle = await Cycle.create({
    year: 2024,
    name: 'FY 2024-25',
    goalSettingOpen: makeDate(-420),
    goalSettingClose: makeDate(-390),
    quarters: [
      { name: 'Q1', opens: makeDate(-410), closes: makeDate(-380) },
      { name: 'Q2', opens: makeDate(-379), closes: makeDate(-290) },
      { name: 'Q3', opens: makeDate(-289), closes: makeDate(-200) },
      { name: 'Q4', opens: makeDate(-199), closes: makeDate(-120) },
    ],
    isActive: false,
  });

  const currentCycle = await Cycle.create({
    year: 2025,
    name: 'FY 2025-26',
    goalSettingOpen: makeDate(-1),
    goalSettingClose: makeDate(30),
    quarters: [
      { name: 'Q1', opens: makeDate(-1), closes: makeDate(30) },
      { name: 'Q2', opens: makeDate(-1), closes: makeDate(30) },
      { name: 'Q3', opens: makeDate(-1), closes: makeDate(30) },
      { name: 'Q4', opens: makeDate(-1), closes: makeDate(30) },
    ],
    isActive: true,
  });

  const createGoalWithHistory = async (employeeId, cycleId, data, options = {}) => {
    const goal = await Goal.create({
      employeeId,
      cycleId,
      thrustArea: data.thrustArea,
      title: data.title,
      description: data.description,
      uom: data.uom,
      target: data.target ?? null,
      targetDate: data.targetDate ?? null,
      weightage: data.weightage,
      status: options.status || 'draft',
      isLocked: !!options.isLocked,
      reapprovalRequired: !!options.reapprovalRequired,
      isShared: !!options.isShared,
      sharedFrom: null,
      achievements: options.achievements || [],
      managerComment: options.managerComment || null,
    });

    if (options.snapshots) {
      await GoalSnapshot.insertMany(
        options.snapshots.map((snapshot) => ({
          goalId: goal._id,
          ...snapshot,
        }))
      );
    }

    if (options.comments) {
      await GoalComment.insertMany(
        options.comments.map((comment) => ({
          goalId: goal._id,
          ...comment,
        }))
      );
    }

    if (options.checkIns) {
      await CheckIn.insertMany(
        options.checkIns.map((checkIn) => ({
          goalId: goal._id,
          employeeId,
          ...checkIn,
        }))
      );
    }

    return goal;
  };

  // Employee 1: goal-setting/edit test data
  const employee1Goals = [
    {
      thrustArea: 'Revenue Growth',
      title: 'Improve enterprise pipeline coverage',
      description: 'Expand qualified opportunity coverage for strategic accounts.',
      uom: 'numeric_min',
      target: 120,
      targetDate: makeDate(45),
      weightage: 20,
    },
    {
      thrustArea: 'Delivery',
      title: 'Reduce cycle time',
      description: 'Cut average delivery time across key workstreams.',
      uom: 'numeric_min',
      target: 40,
      targetDate: makeDate(45),
      weightage: 20,
    },
    {
      thrustArea: 'Quality',
      title: 'Improve release stability',
      description: 'Lower bugs and rework in release cycles.',
      uom: 'numeric_min',
      target: 10,
      targetDate: makeDate(45),
      weightage: 20,
      managerComment: 'Please clarify the exact release metric.',
      status: 'returned',
      isLocked: false,
      reapprovalRequired: true,
    },
  ];

  for (const [index, goalData] of employee1Goals.entries()) {
    await createGoalWithHistory(employee1._id, currentCycle._id, goalData, {
      status: goalData.status || 'draft',
      isLocked: !!goalData.isLocked,
      reapprovalRequired: !!goalData.reapprovalRequired,
      managerComment: goalData.managerComment,
      snapshots: [
        {
          version: 1,
          snapshotAt: makeDate(-10),
          triggeredBy: 'initial_submit',
          data: {
            thrustArea: goalData.thrustArea,
            title: goalData.title,
            description: goalData.description,
            uom: goalData.uom,
            target: goalData.target,
            targetDate: goalData.targetDate,
            weightage: goalData.weightage,
          },
        },
        {
          version: 2,
          snapshotAt: makeDate(-2),
          triggeredBy: 'resubmit_after_return',
          data: {
            thrustArea: goalData.thrustArea,
            title: `${goalData.title}${index === 0 ? ' v2' : ''}`,
            description: goalData.description,
            uom: goalData.uom,
            target: goalData.target,
            targetDate: goalData.targetDate,
            weightage: goalData.weightage,
          },
        },
      ],
      comments: index === 2 ? [
        {
          authorId: manager._id,
          authorName: manager.name,
          authorRole: 'manager',
          message: 'Please update the release stability metric with the exact SLA.',
          createdAt: makeDate(-1),
          updatedAt: makeDate(-1),
        },
        {
          authorId: employee1._id,
          authorName: employee1.name,
          authorRole: 'employee',
          message: 'Will update it before submission.',
          createdAt: makeDate(0),
          updatedAt: makeDate(0),
        },
      ] : undefined,
    });
  }

  await GoalSheet.create({
    employeeId: employee1._id,
    cycleId: currentCycle._id,
    managerId: manager._id,
    sheetStatus: 'draft',
    totalWeightage: 60,
  });

  // Employee 2: approved, locked, certificate/dashboard/streak/prediction data
  const employee2Goals = [
    {
      thrustArea: 'Revenue Growth',
      title: 'Grow enterprise pipeline coverage',
      description: 'Increase qualified pipeline and forecast accuracy.',
      uom: 'numeric_min',
      target: 120,
      targetDate: makeDate(60),
      weightage: 25,
      achievements: [
        { quarter: 'Q1', actual: 28, actualDate: makeDate(-90), progressScore: 86, progressStatus: 'on_track', loggedAt: makeDate(-90) },
        { quarter: 'Q2', actual: 55, actualDate: makeDate(-60), progressScore: 91, progressStatus: 'on_track', loggedAt: makeDate(-60) },
        { quarter: 'Q3', actual: 82, actualDate: makeDate(-30), progressScore: 95, progressStatus: 'completed', loggedAt: makeDate(-30) },
        { quarter: 'Q4', actual: 118, actualDate: makeDate(-1), progressScore: 96, progressStatus: 'completed', loggedAt: makeDate(-1) },
      ],
      checkIns: [
        { quarter: 'Q1', actual: 28, actualDate: makeDate(-90), progressScore: 86, progressStatus: 'on_track' },
        { quarter: 'Q2', actual: 55, actualDate: makeDate(-60), progressScore: 91, progressStatus: 'on_track' },
        { quarter: 'Q3', actual: 82, actualDate: makeDate(-30), progressScore: 95, progressStatus: 'completed' },
        { quarter: 'Q4', actual: 118, actualDate: makeDate(-1), progressScore: 96, progressStatus: 'completed' },
      ],
    },
    {
      thrustArea: 'Delivery',
      title: 'Reduce average delivery cycle time',
      description: 'Improve team throughput and delivery predictability.',
      uom: 'numeric_min',
      target: 40,
      targetDate: makeDate(60),
      weightage: 25,
      achievements: [
        { quarter: 'Q1', actual: 14, actualDate: makeDate(-90), progressScore: 88, progressStatus: 'on_track', loggedAt: makeDate(-90) },
        { quarter: 'Q2', actual: 12, actualDate: makeDate(-60), progressScore: 92, progressStatus: 'on_track', loggedAt: makeDate(-60) },
        { quarter: 'Q3', actual: 11, actualDate: makeDate(-30), progressScore: 94, progressStatus: 'completed', loggedAt: makeDate(-30) },
        { quarter: 'Q4', actual: 10, actualDate: makeDate(-1), progressScore: 95, progressStatus: 'completed', loggedAt: makeDate(-1) },
      ],
      checkIns: [
        { quarter: 'Q1', actual: 14, actualDate: makeDate(-90), progressScore: 88, progressStatus: 'on_track' },
        { quarter: 'Q2', actual: 12, actualDate: makeDate(-60), progressScore: 92, progressStatus: 'on_track' },
        { quarter: 'Q3', actual: 11, actualDate: makeDate(-30), progressScore: 94, progressStatus: 'completed' },
        { quarter: 'Q4', actual: 10, actualDate: makeDate(-1), progressScore: 95, progressStatus: 'completed' },
      ],
    },
    {
      thrustArea: 'Quality',
      title: 'Improve release stability',
      description: 'Reduce defects and rework across delivery cycles.',
      uom: 'numeric_min',
      target: 10,
      targetDate: makeDate(60),
      weightage: 25,
      achievements: [
        { quarter: 'Q1', actual: 3, actualDate: makeDate(-90), progressScore: 90, progressStatus: 'on_track', loggedAt: makeDate(-90) },
        { quarter: 'Q2', actual: 2, actualDate: makeDate(-60), progressScore: 93, progressStatus: 'on_track', loggedAt: makeDate(-60) },
        { quarter: 'Q3', actual: 2, actualDate: makeDate(-30), progressScore: 95, progressStatus: 'completed', loggedAt: makeDate(-30) },
        { quarter: 'Q4', actual: 1, actualDate: makeDate(-1), progressScore: 97, progressStatus: 'completed', loggedAt: makeDate(-1) },
      ],
      checkIns: [
        { quarter: 'Q1', actual: 3, actualDate: makeDate(-90), progressScore: 90, progressStatus: 'on_track' },
        { quarter: 'Q2', actual: 2, actualDate: makeDate(-60), progressScore: 93, progressStatus: 'on_track' },
        { quarter: 'Q3', actual: 2, actualDate: makeDate(-30), progressScore: 95, progressStatus: 'completed' },
        { quarter: 'Q4', actual: 1, actualDate: makeDate(-1), progressScore: 97, progressStatus: 'completed' },
      ],
    },
    {
      thrustArea: 'Leadership',
      title: 'Mentor the delivery pod',
      description: 'Share knowledge and unblock team execution.',
      uom: 'numeric_min',
      target: 8,
      targetDate: makeDate(60),
      weightage: 25,
      achievements: [
        { quarter: 'Q1', actual: 2, actualDate: makeDate(-90), progressScore: 89, progressStatus: 'on_track', loggedAt: makeDate(-90) },
        { quarter: 'Q2', actual: 4, actualDate: makeDate(-60), progressScore: 92, progressStatus: 'on_track', loggedAt: makeDate(-60) },
        { quarter: 'Q3', actual: 6, actualDate: makeDate(-30), progressScore: 94, progressStatus: 'completed', loggedAt: makeDate(-30) },
        { quarter: 'Q4', actual: 7, actualDate: makeDate(-1), progressScore: 98, progressStatus: 'completed', loggedAt: makeDate(-1), isBlocked: true, blockerReason: 'Vendor dependency delayed one subtask', blockerFlaggedAt: makeDate(-1) },
      ],
      checkIns: [
        { quarter: 'Q1', actual: 2, actualDate: makeDate(-90), progressScore: 89, progressStatus: 'on_track' },
        { quarter: 'Q2', actual: 4, actualDate: makeDate(-60), progressScore: 92, progressStatus: 'on_track' },
        { quarter: 'Q3', actual: 6, actualDate: makeDate(-30), progressScore: 94, progressStatus: 'completed' },
        { quarter: 'Q4', actual: 7, actualDate: makeDate(-1), progressScore: 98, progressStatus: 'completed' },
      ],
    },
  ];

  const employee2GoalsCreated = [];
  for (const [index, goalData] of employee2Goals.entries()) {
    const goal = await createGoalWithHistory(employee2._id, currentCycle._id, goalData, {
      status: 'approved',
      isLocked: true,
      achievements: goalData.achievements.map((achievement) => ({
        quarter: achievement.quarter,
        actual: achievement.actual,
        actualDate: achievement.actualDate,
        progressScore: achievement.progressScore,
        progressStatus: achievement.progressStatus,
        loggedAt: achievement.loggedAt,
        isBlocked: achievement.isBlocked || false,
        blockerReason: achievement.blockerReason || '',
        blockerFlaggedAt: achievement.blockerFlaggedAt || null,
      })),
      checkIns: goalData.checkIns,
      snapshots: [
        {
          version: 1,
          snapshotAt: makeDate(-100),
          triggeredBy: 'initial_submit',
          data: {
            thrustArea: goalData.thrustArea,
            title: goalData.title,
            description: goalData.description,
            uom: goalData.uom,
            target: goalData.target,
            targetDate: goalData.targetDate,
            weightage: goalData.weightage,
          },
        },
        {
          version: 2,
          snapshotAt: makeDate(-20),
          triggeredBy: 'resubmit_after_return',
          data: {
            thrustArea: goalData.thrustArea,
            title: `${goalData.title}${index === 0 ? ' (final)' : ''}`,
            description: goalData.description,
            uom: goalData.uom,
            target: goalData.target,
            targetDate: goalData.targetDate,
            weightage: goalData.weightage,
          },
        },
      ],
    });
    employee2GoalsCreated.push(goal);
  }

  await GoalSheet.create({
    employeeId: employee2._id,
    cycleId: currentCycle._id,
    managerId: manager._id,
    submittedAt: makeDate(-40),
    approvedAt: makeDate(-35),
    sheetStatus: 'approved',
    totalWeightage: 100,
  });

  // Employee 3: clone-from-last-cycle test
  const prevGoalsEmployee3 = [
    {
      thrustArea: 'Operations',
      title: 'Automate monthly reporting',
      description: 'Reduce manual effort in recurring reports.',
      uom: 'numeric_min',
      target: 24,
      targetDate: makeDate(-180),
      weightage: 40,
    },
    {
      thrustArea: 'Support',
      title: 'Improve ticket resolution SLA',
      description: 'Hit response-time targets for tier 1 support.',
      uom: 'numeric_min',
      target: 12,
      targetDate: makeDate(-180),
      weightage: 30,
    },
    {
      thrustArea: 'Delivery',
      title: 'Stabilize release cadence',
      description: 'Ship on schedule with predictable release quality.',
      uom: 'numeric_min',
      target: 6,
      targetDate: makeDate(-180),
      weightage: 30,
    },
  ];

  for (const goalData of prevGoalsEmployee3) {
    await createGoalWithHistory(employee3._id, previousCycle._id, goalData, {
      status: 'approved',
      isLocked: true,
      achievements: [
        { quarter: 'Q1', actual: 90, actualDate: makeDate(-360), progressScore: 92, progressStatus: 'completed', loggedAt: makeDate(-360) },
        { quarter: 'Q2', actual: 92, actualDate: makeDate(-330), progressScore: 93, progressStatus: 'completed', loggedAt: makeDate(-330) },
        { quarter: 'Q3', actual: 94, actualDate: makeDate(-300), progressScore: 95, progressStatus: 'completed', loggedAt: makeDate(-300) },
        { quarter: 'Q4', actual: 96, actualDate: makeDate(-270), progressScore: 97, progressStatus: 'completed', loggedAt: makeDate(-270) },
      ],
      snapshots: [
        {
          version: 1,
          snapshotAt: makeDate(-365),
          triggeredBy: 'initial_submit',
          data: {
            thrustArea: goalData.thrustArea,
            title: goalData.title,
            description: goalData.description,
            uom: goalData.uom,
            target: goalData.target,
            targetDate: goalData.targetDate,
            weightage: goalData.weightage,
          },
        },
      ],
    });
  }

  await GoalSheet.create({
    employeeId: employee3._id,
    cycleId: previousCycle._id,
    managerId: manager._id,
    submittedAt: makeDate(-365),
    approvedAt: makeDate(-360),
    sheetStatus: 'approved',
    totalWeightage: 100,
  });

  // Employee 4: triage / pending approval test
  const employee4Goals = [
    {
      thrustArea: 'Product',
      title: 'Launch onboarding refresh',
      description: 'Update onboarding for the new product flow.',
      uom: 'numeric_min',
      target: 8,
      targetDate: makeDate(40),
      weightage: 40,
    },
    {
      thrustArea: 'Product',
      title: 'Improve activation rate',
      description: 'Increase first-week activation through UX changes.',
      uom: 'numeric_min',
      target: 15,
      targetDate: makeDate(40),
      weightage: 30,
    },
    {
      thrustArea: 'Support',
      title: 'Close support backlog',
      description: 'Resolve stale issues before end of quarter.',
      uom: 'numeric_min',
      target: 50,
      targetDate: makeDate(40),
      weightage: 30,
    },
  ];

  for (const goalData of employee4Goals) {
    await createGoalWithHistory(employee4._id, currentCycle._id, goalData, {
      status: 'submitted',
      isLocked: false,
      reapprovalRequired: false,
      managerComment: null,
    });
  }

  await GoalSheet.create({
    employeeId: employee4._id,
    cycleId: currentCycle._id,
    managerId: manager._id,
    submittedAt: makeDate(-20),
    sheetStatus: 'submitted',
    totalWeightage: 100,
  });

  console.log('✅ Seed complete!');
  console.log('─────────────────────────────────────');
  console.log('Demo Credentials:');
  console.log('  Admin:     admin@goalflow.com    / Admin@123');
  console.log('  Manager:   manager@goalflow.com  / Manager@123');
  console.log('  Employee1: employee@goalflow.com  / Employee@123');
  console.log('  Employee2: employee2@goalflow.com / Employee@123');
  console.log('  Employee3: employee3@goalflow.com / Employee@123');
  console.log('  Employee4: employee4@goalflow.com / Employee@123');
  console.log('─────────────────────────────────────');
  console.log(`Active cycle: ${currentCycle.name} (goal setting open)`);
  console.log(`Previous cycle: ${previousCycle.name} (clone source)`);

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
