const express = require('express');
const { login, getMe, logout, refresh } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Authenticate user and issue tokens
 *     description: Returns a short-lived access JWT token and sets an HttpOnly refresh cookie.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@goalflow.com
 *               password:
 *                 type: string
 *                 example: Admin@123
 *     responses:
 *       200:
 *         description: Login successful. Cookies are configured.
 *       401:
 *         description: Invalid credentials.
 *       500:
 *         description: Server error.
 */
router.post('/login', login);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     description: Uses the HttpOnly refresh cookie to generate a new short-lived access token.
 *     security:
 *       - CookieAuth: []
 *     responses:
 *       200:
 *         description: Token refreshed successfully.
 *       401:
 *         description: Refresh token missing or user inactive.
 *       403:
 *         description: Invalid or expired refresh token.
 */
router.post('/refresh', refresh);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     summary: Get current user profile
 *     description: Retrieve details of the currently authenticated user.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile fetched.
 *       401:
 *         description: Unauthorized.
 */
router.get('/me', protect, getMe);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     summary: Log out user
 *     description: Clears the HttpOnly refresh token cookie.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully.
 *       401:
 *         description: Unauthorized.
 */
router.post('/logout', protect, logout);

module.exports = router;

