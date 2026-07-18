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

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User.model');
const Goal = require('../models/Goal.model');
const Cycle = require('../models/Cycle.model');
const AuditLog = require('../models/AuditLog.model');

describe('Analytics Integration Tests', () => {
  let employeeUser;
  let managerUser;
  let adminUser;
  let activeCycle;
  let employeeToken;
  let managerToken;
  let adminToken;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear test collections
    await User.deleteMany({});
    await Goal.deleteMany({});
    await Cycle.deleteMany({});
    await AuditLog.deleteMany({});

    // Create Manager User
    managerUser = await User.create({
      name: 'Test Manager',
      email: 'manager-analytics@goalflow.com',
      password: 'Password123!',
      role: 'manager',
      department: 'Engineering',
      isActive: true,
      onboardingComplete: true
    });

    // Create Employee User under Manager
    employeeUser = await User.create({
      name: 'Test Employee',
      email: 'employee-analytics@goalflow.com',
      password: 'Password123!',
      role: 'employee',
      department: 'Engineering',
      managerId: managerUser._id,
      isActive: true,
      onboardingComplete: true
    });

    // Create Admin User
    adminUser = await User.create({
      name: 'Test Admin',
      email: 'admin-analytics@goalflow.com',
      password: 'Password123!',
      role: 'admin',
      department: 'Operations',
      isActive: true,
      onboardingComplete: true
    });

    // Create Active Cycle with 4 quarters
    const now = new Date();
    const cycleStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000); // 90 days ago
    const cycleEnd = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);   // 90 days from now

    activeCycle = await Cycle.create({
      year: now.getFullYear(),
      name: `FY ${now.getFullYear()}`,
      goalSettingOpen: cycleStart,
      goalSettingClose: cycleEnd,
      quarters: [
        { name: 'Q1', opens: cycleStart, closes: now },
        { name: 'Q2', opens: now, closes: cycleEnd },
        { name: 'Q3', opens: cycleEnd, closes: cycleEnd },
        { name: 'Q4', opens: cycleEnd, closes: cycleEnd }
      ],
      isActive: true
    });

    // Log in users to get authorization tokens
    const empLogin = await request(app).post('/api/v1/auth/login').send({
      email: employeeUser.email,
      password: 'Password123!'
    });
    employeeToken = empLogin.body.data.token;

    const mgrLogin = await request(app).post('/api/v1/auth/login').send({
      email: managerUser.email,
      password: 'Password123!'
    });
    managerToken = mgrLogin.body.data.token;

    const admLogin = await request(app).post('/api/v1/auth/login').send({
      email: adminUser.email,
      password: 'Password123!'
    });
    adminToken = admLogin.body.data.token;
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Goal.deleteMany({});
    await Cycle.deleteMany({});
    await AuditLog.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Goal.deleteMany({});
    await AuditLog.deleteMany({});
  });

  describe('GET /api/v1/analytics/cycle-history/:employeeId', () => {
    it('should retrieve chronological goal cycle history successfully', async () => {
      // Create a dummy goal in the active cycle
      await Goal.create({
        employeeId: employeeUser._id,
        cycleId: activeCycle._id,
        thrustArea: 'Engineering',
        title: 'Complete Core Analytics Engine',
        uom: 'numeric_min',
        weightage: 50,
        status: 'approved',
        isLocked: true,
        achievements: [
          { quarter: 'Q1', actual: 80, progressScore: 80, progressStatus: 'on_track' }
        ]
      });

      const res = await request(app)
        .get(`/api/v1/analytics/cycle-history/${employeeUser._id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].avgScore).toBe(80);
      expect(res.body.data[0].goalsCompleted).toBe(0);
      expect(res.body.data[0].goalsTotal).toBe(1);
      expect(res.body.data[0].cycleName).toBe(activeCycle.name);
    });

    it('should refuse request from another unauthorized employee', async () => {
      const anotherEmp = await User.create({
        name: 'Another Employee',
        email: 'another-analytics@goalflow.com',
        password: 'Password123!',
        role: 'employee',
        department: 'HR',
        isActive: true
      });
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: anotherEmp.email,
        password: 'Password123!'
      });
      const anotherToken = loginRes.body.data.token;

      const res = await request(app)
        .get(`/api/v1/analytics/cycle-history/${employeeUser._id}`)
        .set('Authorization', `Bearer ${anotherToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);

      await User.deleteOne({ _id: anotherEmp._id });
    });
  });

  describe('GET /api/v1/analytics/checkin-activity/:employeeId', () => {
    it('should return aggregated counts of check-in activity', async () => {
      // Seed audit logs for check-in events
      const now = new Date();
      await AuditLog.create({
        actor: {
          userId: employeeUser._id,
          name: employeeUser.name,
          role: 'employee'
        },
        action: 'CHECKIN_LOGGED',
        target: { type: 'checkin', label: 'Check-in Q1' },
        cycleId: activeCycle._id,
        createdAt: now
      });

      await AuditLog.create({
        actor: {
          userId: employeeUser._id,
          name: employeeUser.name,
          role: 'employee'
        },
        action: 'COMMENT_ADDED',
        target: { type: 'goal', label: 'Goal update comment' },
        cycleId: activeCycle._id,
        createdAt: now
      });

      const res = await request(app)
        .get(`/api/v1/analytics/checkin-activity/${employeeUser._id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].count).toBe(2);
      expect(res.body.data[0].date).toBe(now.toISOString().split('T')[0]);
    });
  });

  describe('GET /api/v1/analytics/at-risk/:cycleId', () => {
    it('should identify at-risk employees based on projection scoring', async () => {
      // Create approved goal that is lagging
      // Weightage is 100%, progress score is 10%
      await Goal.create({
        employeeId: employeeUser._id,
        cycleId: activeCycle._id,
        thrustArea: 'Engineering',
        title: 'Lagging Project Goal',
        uom: 'numeric_min',
        weightage: 100,
        status: 'approved',
        isLocked: true,
        achievements: [
          { quarter: 'Q1', actual: 10, progressScore: 10, progressStatus: 'not_started' }
        ]
      });

      const res = await request(app)
        .get(`/api/v1/analytics/at-risk/${activeCycle._id}`)
        .set('Authorization', `Bearer ${managerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].employee._id.toString()).toBe(employeeUser._id.toString());
      expect(res.body.data[0].isAtRisk).toBe(true);
      expect(res.body.data[0].projectedScore).toBeLessThan(60);
    });

    it('should reject non-management and non-admin roles', async () => {
      const res = await request(app)
        .get(`/api/v1/analytics/at-risk/${activeCycle._id}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });
});
