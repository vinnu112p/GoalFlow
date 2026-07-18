require('dotenv').config();

// Override MONGODB_URI for test database
let testUri = process.env.MONGODB_URI || '';
if (testUri.includes('.net/?')) {
  testUri = testUri.replace('.net/?', '.net/goalflow_test?');
} else if (testUri.includes('.net?')) {
  testUri = testUri.replace('.net?', '.net/goalflow_test?');
} else if (testUri && !testUri.includes('/goalflow_test')) {
  // If there's a query param but no trailing slash before it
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

describe('Auth Integration Tests', () => {
  beforeAll(async () => {
    // Connect to the test database
    await mongoose.connect(process.env.MONGODB_URI);
    // Clear test users
    await User.deleteMany({});
  });

  afterAll(async () => {
    // Clean up and close connection
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  const testUserEmail = 'test-auth@goalflow.com';
  const testUserPassword = 'Password123!';
  let createdUser;

  beforeEach(async () => {
    // Re-create the test user before each test to have clean state
    await User.deleteMany({});
    createdUser = await User.create({
      name: 'Test Auth User',
      email: testUserEmail,
      password: testUserPassword,
      role: 'employee',
      department: 'Engineering',
      isActive: true,
      onboardingComplete: false,
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with valid credentials and return a token and cookie', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUserEmail,
          password: testUserPassword,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user.email).toBe(testUserEmail);

      // Check that cookie was set
      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      const hasRefreshToken = cookies.some(cookie => cookie.includes('refreshToken='));
      expect(hasRefreshToken).toBe(true);
    });

    it('should fail login with incorrect password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUserEmail,
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Invalid credentials');
    });

    it('should fail login with non-existent email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@goalflow.com',
          password: testUserPassword,
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail login if email or password is missing', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUserEmail,
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should fetch the current user profile when a valid access token is provided', async () => {
      // First login to get a token
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUserEmail,
          password: testUserPassword,
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe(testUserEmail);
      expect(res.body.data).not.toHaveProperty('password');
    });

    it('should fail if no token is provided', async () => {
      const res = await request(app).get('/api/v1/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail if an invalid token is provided', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalidtokenhere');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('should refresh the access token using a valid HttpOnly refresh cookie', async () => {
      // Login to get a refresh cookie
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUserEmail,
          password: testUserPassword,
        });

      const cookies = loginRes.headers['set-cookie'];
      const refreshTokenCookie = cookies.find(cookie => cookie.includes('refreshToken='));

      const res = await request(app)
        .post('/api/v1/auth/refresh')
        .set('Cookie', refreshTokenCookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
    });

    it('should fail if no refresh cookie is sent', async () => {
      const res = await request(app).post('/api/v1/auth/refresh');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should clear the refresh token cookie on logout', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUserEmail,
          password: testUserPassword,
        });

      const token = loginRes.body.data.token;

      const res = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      const isCleared = cookies.some(cookie => cookie.includes('refreshToken=;'));
      expect(isCleared).toBe(true);
    });
  });
});
