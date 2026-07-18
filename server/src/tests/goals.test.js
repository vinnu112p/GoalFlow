require('dotenv').config();

// Mock nodemailer before importing app to prevent real SMTP connections and delays
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'mock-id' }),
  }),
}));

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

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User.model');
const Goal = require('../models/Goal.model');
const Cycle = require('../models/Cycle.model');
const GoalSheet = require('../models/GoalSheet.model');

describe('Goals Integration Tests', () => {
  let employeeToken;
  let managerToken;
  let employeeUser;
  let managerUser;
  let activeCycle;
  let createdGoalId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    // Clean up collections
    await User.deleteMany({});
    await Goal.deleteMany({});
    await Cycle.deleteMany({});
    await GoalSheet.deleteMany({});

    // Create Manager
    managerUser = await User.create({
      name: 'Test Manager',
      email: 'test-manager@goalflow.com',
      password: 'Password123!',
      role: 'manager',
      department: 'Engineering',
      isActive: true,
      onboardingComplete: true,
    });

    // Create Employee with managerId linked to Manager
    employeeUser = await User.create({
      name: 'Test Employee',
      email: 'test-employee@goalflow.com',
      password: 'Password123!',
      role: 'employee',
      department: 'Engineering',
      managerId: managerUser._id,
      isActive: true,
      onboardingComplete: true,
    });

    // Create active cycle
    const now = new Date();
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const oneMonthHence = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    activeCycle = await Cycle.create({
      year: now.getFullYear(),
      name: `FY ${now.getFullYear()}-${(now.getFullYear() + 1).toString().slice(-2)}`,
      goalSettingOpen: oneMonthAgo,
      goalSettingClose: oneMonthHence,
      quarters: [
        { name: 'Q1', opens: oneMonthAgo, closes: oneMonthHence },
        { name: 'Q2', opens: oneMonthAgo, closes: oneMonthHence },
        { name: 'Q3', opens: oneMonthAgo, closes: oneMonthHence },
        { name: 'Q4', opens: oneMonthAgo, closes: oneMonthHence },
      ],
      isActive: true,
    });

    // Login users to acquire tokens
    const empLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test-employee@goalflow.com', password: 'Password123!' });
    employeeToken = empLogin.body.data.token;

    const mgrLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test-manager@goalflow.com', password: 'Password123!' });
    managerToken = mgrLogin.body.data.token;
  });

  afterAll(async () => {
    // Clean up database collections and close mongoose
    await User.deleteMany({});
    await Goal.deleteMany({});
    await Cycle.deleteMany({});
    await GoalSheet.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/v1/goals', () => {
    it('should successfully create a new goal in draft state', async () => {
      const res = await request(app)
        .post('/api/v1/goals')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          thrustArea: 'Innovation',
          title: 'Implement Jest Tests',
          description: 'Ensure 100% of integration pipelines run testing suites.',
          uom: 'numeric_max',
          target: 100,
          weightage: 20,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('_id');
      expect(res.body.data.title).toBe('Implement Jest Tests');
      expect(res.body.data.status).toBe('draft');
      expect(res.body.data.cycleId).toBe(activeCycle._id.toString());

      createdGoalId = res.body.data._id;
    });

    it('should fail creation if input lacks required fields (e.g., title)', async () => {
      const res = await request(app)
        .post('/api/v1/goals')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          thrustArea: 'Innovation',
          uom: 'numeric_max',
          target: 100,
          weightage: 20,
        });

      expect(res.status).toBe(500); // Controller throws validation or database error
      expect(res.body.success).toBe(false);
    });

    it('should deny access if employee is not authenticated', async () => {
      const res = await request(app)
        .post('/api/v1/goals')
        .send({
          thrustArea: 'Innovation',
          title: 'Unauthorized Goal',
          uom: 'numeric_max',
          weightage: 20,
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/goals/my', () => {
    it('should return all goals of the authenticated employee', async () => {
      const res = await request(app)
        .get('/api/v1/goals/my')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.goals)).toBe(true);
      expect(res.body.data.goals.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data.goals[0]._id).toBe(createdGoalId);
    });
  });

  describe('PUT /api/v1/goals/:id', () => {
    it('should allow modifying a draft goal', async () => {
      const res = await request(app)
        .put(`/api/v1/goals/${createdGoalId}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          thrustArea: 'Tech Debt',
          title: 'Implement Jest/Supertest Suite',
          description: 'Ensure 100% of integration pipelines run testing suites.',
          uom: 'numeric_max',
          target: 95,
          weightage: 25,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Implement Jest/Supertest Suite');
      expect(res.body.data.target).toBe(95);
      expect(res.body.data.weightage).toBe(25);
    });
  });

  describe('POST /api/v1/goals/submit', () => {
    it('should allow the employee to submit their goals sheet for approval once total weightage is exactly 100%', async () => {
      // First goal is 25% weightage. Let's create a second goal with 75% weightage.
      await request(app)
        .post('/api/v1/goals')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          thrustArea: 'Operations',
          title: 'Second Goal for Submission',
          description: 'Complementary goal to reach 100% weightage.',
          uom: 'numeric_min',
          target: 10,
          weightage: 75,
        });

      const res = await request(app)
        .post('/api/v1/goals/submit')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify that the goal status has been updated to submitted
      const checkGoal = await Goal.findById(createdGoalId);
      expect(checkGoal.status).toBe('submitted');
    });
  });

  describe('DELETE /api/v1/goals/:id', () => {
    it('should prevent deleting a submitted goal', async () => {
      const res = await request(app)
        .delete(`/api/v1/goals/${createdGoalId}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403); // Business logic blocks deleting submitted goals with 403 Forbidden
      expect(res.body.success).toBe(false);
    });

    it('should delete a goal if it is in draft state', async () => {
      // Create another temporary draft goal
      const draftRes = await request(app)
        .post('/api/v1/goals')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          thrustArea: 'Operations',
          title: 'Temporary Goal to Delete',
          uom: 'timeline',
          weightage: 15,
        });

      const tempId = draftRes.body.data._id;

      const deleteRes = await request(app)
        .delete(`/api/v1/goals/${tempId}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.success).toBe(true);

      const check = await Goal.findById(tempId);
      expect(check).toBeNull();
    });
  });
});
