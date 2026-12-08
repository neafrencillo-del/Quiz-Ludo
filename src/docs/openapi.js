'use strict';

const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Quiz-Ludo API',
    version: '1.0.0',
    description: 'REST API for Quiz-Ludo game sessions, authentication, and hub results.',
  },
  servers: [
    { url: '/api/v1', description: 'API v1 base path' },
    { url: '/', description: 'Root path' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      hubKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Hub-Key',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
            required: ['code', 'message'],
          },
        },
        required: ['error'],
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Check API and database health',
        responses: {
          200: { description: 'Service is healthy and database status is reported' },
          500: { description: 'Service or database error' },
        },
      },
    },
    '/game-info': {
      get: {
        summary: 'Return game metadata and player limits',
        responses: {
          200: { description: 'Game metadata object' },
        },
      },
    },
    '/results': {
      get: {
        summary: 'Fetch finished game results for the Library Game Hub',
        security: [{ hubKeyAuth: [] }],
        parameters: [
          {
            name: 'since',
            in: 'query',
            required: false,
            schema: { type: 'string', format: 'date-time' },
            description: 'ISO timestamp filter for games ending after this time',
          },
        ],
        responses: {
          200: { description: 'List of finished games with player scores and podium' },
          400: { description: 'Invalid since query parameter' },
          401: { description: 'Missing or invalid X-Hub-Key' },
        },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new player account',
        responses: {
          201: { description: 'Account created with PLAYER role' },
          400: { description: 'Validation error or weak password' },
          409: { description: 'School ID or email already exists' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate with school ID and password to receive a JWT',
        responses: {
          200: { description: 'Authenticated with JWT token' },
          400: { description: 'Missing credentials' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Get the currently authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Current user profile' },
          401: { description: 'Missing or invalid bearer token' },
        },
      },
    },
    '/sessions': {
      get: {
        summary: 'List active or available game sessions',
        responses: {
          200: { description: 'List of sessions' },
          401: { description: 'Unauthorized' },
        },
      },
      post: {
        summary: 'Create a new game session',
        security: [{ bearerAuth: [] }],
        responses: {
          201: { description: 'Session created' },
          400: { description: 'Invalid session payload' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/sessions/{id}': {
      get: {
        summary: 'Get details for a specific game session',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Session details' },
          404: { description: 'Session not found' },
        },
      },
    },
    '/sessions/{id}/join': {
      post: {
        summary: 'Join a game session with a player seat',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Joined session' },
          400: { description: 'Cannot join session' },
          404: { description: 'Session not found' },
        },
      },
    },
    '/sessions/{id}/start': {
      post: {
        summary: 'Start a game session',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Game started' },
          403: { description: 'Forbidden' },
          404: { description: 'Session not found' },
        },
      },
    },
    '/sessions/{id}/answer': {
      post: {
        summary: 'Submit a quiz answer during an active session',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Answer evaluated and token/score updated' },
          400: { description: 'Invalid answer payload' },
          404: { description: 'Session not found' },
        },
      },
    },
    '/sessions/{id}/close': {
      post: {
        summary: 'Close and finish a game session',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Session closed with final standings' },
          403: { description: 'Forbidden' },
          404: { description: 'Session not found' },
        },
      },
    },
    '/question-sets': {
      get: {
        summary: 'List available quiz question sets',
        responses: {
          200: { description: 'List of question sets' },
        },
      },
    },
    '/question-sets/{id}/questions': {
      get: {
        summary: 'List questions in a question set',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'List of questions' },
          404: { description: 'Question set not found' },
        },
      },
    },
    '/hosts': {
      get: {
        summary: 'List registered game hosts',
        responses: {
          200: { description: 'List of hosts' },
        },
      },
    },
    '/users': {
      get: {
        summary: 'List user accounts',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'List of users' },
          401: { description: 'Unauthorized' },
        },
      },
    },
  },
};

module.exports = openapiSpec;