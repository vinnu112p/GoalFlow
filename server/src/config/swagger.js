const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'GoalFlow API Documentation',
      version: '1.0.0',
      description: 'Interactive API reference for the upgraded GoalFlow Enterprise SaaS platform. Features secure HttpOnly cookie auth, AI-assisted scoring, templates, notifications, and auditable pipelines.',
      contact: {
        name: 'GoalFlow Engineering Team',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000/api/v1',
        description: 'V1 API Server (Development)',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Provide JWT access token obtained from /auth/login inside Authorization header.',
        },
        CookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'refreshToken',
          description: 'HttpOnly refresh token cookie.',
        },
      },
    },
    security: [
      {
        BearerAuth: [],
      },
    ],
  },
  apis: [
    './src/routes/*.js',
  ],
};

const swaggerSpec = swaggerJsdoc(options);

function setupSwagger(app) {
  // Serve Swagger UI
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  
  // Serve raw JSON spec
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  console.log('📖 Swagger documentation initialized at /api-docs');
}

module.exports = { setupSwagger };
