require('dotenv').config();

// Override MONGODB_URI for test database
let testUri = process.env.MONGODB_URI || '';
if (testUri.includes('.net/?')) {
  testUri = testUri.replace('.net/?', '.net/goalflow_test?');
} else if (testUri.includes('.net?')) {
  testUri = testUri.replace('.net?', '.net/goalflow_test?');
} else if (testUri && !testUri.includes('/goalflow_test')) {
  if (testUri.includes('?')) {
    const parts = testUri.split('?');
    testUri = `${parts[0]}/goalflow_test?${parts[1]}`;
  } else {
    testUri = `${testUri}/goalflow_test`;
  }
}
process.env.MONGODB_URI = testUri;
process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const Goal = require('../models/Goal.model');
const Cycle = require('../models/Cycle.model');
const User = require('../models/User.model');
const { wouldIntroduceCycle, getEffectiveBlockingStatus, getImpactedGoals } = require('../services/goalDependency.service');

describe('Goal Dependency Service Unit Tests', () => {
  let employeeUser;
  let activeCycle;
  let goalA;
  let goalB;
  let goalC;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clean up collections
    await User.deleteMany({});
    await Goal.deleteMany({});
    await Cycle.deleteMany({});

    // Create dummy employee
    employeeUser = await User.create({
      name: 'Test Dev',
      email: 'dev-dep@goalflow.com',
      password: 'Password123!',
      role: 'employee',
      department: 'Engineering',
      isActive: true,
      onboardingComplete: true,
    });

    // Create active cycle
    const now = new Date();
    activeCycle = await Cycle.create({
      year: now.getFullYear(),
      name: `FY ${now.getFullYear()}-${(now.getFullYear() + 1).toString().slice(-2)}`,
      goalSettingOpen: now,
      goalSettingClose: now,
      quarters: [
        { name: 'Q1', opens: now, closes: now },
        { name: 'Q2', opens: now, closes: now },
        { name: 'Q3', opens: now, closes: now },
        { name: 'Q4', opens: now, closes: now },
      ],
      isActive: true,
    });
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Goal.deleteMany({});
    await Cycle.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Goal.deleteMany({});

    // Create Goal A, B, and C as raw draft goals with no initial dependencies
    goalA = await Goal.create({
      employeeId: employeeUser._id,
      cycleId: activeCycle._id,
      thrustArea: 'Innovation',
      title: 'Goal A - Base API',
      uom: 'numeric_max',
      weightage: 30,
      isBlocked: false,
    });

    goalB = await Goal.create({
      employeeId: employeeUser._id,
      cycleId: activeCycle._id,
      thrustArea: 'Innovation',
      title: 'Goal B - Portal UX',
      uom: 'numeric_max',
      weightage: 30,
      isBlocked: false,
    });

    goalC = await Goal.create({
      employeeId: employeeUser._id,
      cycleId: activeCycle._id,
      thrustArea: 'Innovation',
      title: 'Goal C - Advanced Integration',
      uom: 'numeric_max',
      weightage: 40,
      isBlocked: false,
    });
  });

  describe('wouldIntroduceCycle', () => {
    it('should return false for valid chain A -> B -> C', async () => {
      // Set C to depend on B
      goalC.dependsOn = [goalB._id];
      await goalC.save();

      // Set B to depend on A
      goalB.dependsOn = [goalA._id];
      await goalB.save();

      // Verify that B depending on A does not introduce a cycle
      const cycleDetected = await wouldIntroduceCycle(goalB._id, goalA._id);
      expect(cycleDetected).toBe(false);

      // Verify that A depending on B would introduce a cycle (since B depends on A)
      const cycleDetectedReverse = await wouldIntroduceCycle(goalA._id, goalB._id);
      expect(cycleDetectedReverse).toBe(true);
    });

    it('should return true if goal depends on itself', async () => {
      const cycleDetected = await wouldIntroduceCycle(goalA._id, goalA._id);
      expect(cycleDetected).toBe(true);
    });

    it('should detect transitive loops e.g. A depends on B, B depends on C, C attempts to depend on A', async () => {
      // A depends on B
      goalA.dependsOn = [goalB._id];
      await goalA.save();

      // B depends on C
      goalB.dependsOn = [goalC._id];
      await goalB.save();

      // Check if C depending on A causes a cycle
      const cycleDetected = await wouldIntroduceCycle(goalC._id, goalA._id);
      expect(cycleDetected).toBe(true);
    });
  });

  describe('getEffectiveBlockingStatus', () => {
    it('should calculate healthy status when no blocker is present', async () => {
      const status = await getEffectiveBlockingStatus(goalA._id);
      expect(status.state).toBe('healthy');
      expect(status.blockedByGoalId).toBeNull();
    });

    it('should detect direct blocks', async () => {
      goalA.isBlocked = true;
      goalA.blockReason = 'Waiting for environment setup';
      await goalA.save();

      const status = await getEffectiveBlockingStatus(goalA._id);
      expect(status.state).toBe('directly_blocked');
      expect(status.blockedByGoalId.toString()).toBe(goalA._id.toString());
      expect(status.blockedByGoalTitle).toBe(goalA.title);
      expect(status.reason).toBe('Waiting for environment setup');
    });

    it('should propagate blockers to downstream dependencies (indirect block)', async () => {
      // Set A directly blocked
      goalA.isBlocked = true;
      goalA.blockReason = 'Blocked by legal team';
      await goalA.save();

      // Set B depending on A
      goalB.dependsOn = [goalA._id];
      await goalB.save();

      // Set C depending on B
      goalC.dependsOn = [goalB._id];
      await goalC.save();

      // Goal B should be indirectly blocked by Goal A
      const statusB = await getEffectiveBlockingStatus(goalB._id);
      expect(statusB.state).toBe('indirectly_blocked');
      expect(statusB.blockedByGoalId.toString()).toBe(goalA._id.toString());
      expect(statusB.blockedByGoalTitle).toBe(goalA.title);
      expect(statusB.dependencyDepth).toBe(1);

      // Goal C should be indirectly blocked by Goal A (transitive depth 2)
      const statusC = await getEffectiveBlockingStatus(goalC._id);
      expect(statusC.state).toBe('indirectly_blocked');
      expect(statusC.blockedByGoalId.toString()).toBe(goalA._id.toString());
      expect(statusC.blockedByGoalTitle).toBe(goalA.title);
      expect(statusC.dependencyDepth).toBe(2);
    });
  });

  describe('getImpactedGoals', () => {
    it('should return empty list when no downstream goals depend on it', async () => {
      const impacted = await getImpactedGoals(goalA._id);
      expect(impacted).toEqual([]);
    });

    it('should find all downstream impacted goals in the dependency tree', async () => {
      // Set B depending on A
      goalB.dependsOn = [goalA._id];
      await goalB.save();

      // Set C depending on B
      goalC.dependsOn = [goalB._id];
      await goalC.save();

      // A changes: B and C are impacted
      const impacted = await getImpactedGoals(goalA._id);
      expect(impacted.length).toBe(2);
      
      const ids = impacted.map(g => g.id.toString());
      expect(ids).toContain(goalB._id.toString());
      expect(ids).toContain(goalC._id.toString());
    });
  });
});
