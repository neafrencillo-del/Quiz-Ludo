// Builds the Express app. Does NOT start listening - server.js does that.
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const env = require('./config/env');
const routes = require('./routes');
const openapiSpec = require('./docs/openapi');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();

// Render (and most hosts) put a proxy in front of the API.
app.set('trust proxy', 1);

// Only the pages listed in CORS_ORIGINS may read our answers in a browser.
// (curl and Postman ignore CORS: it does not protect /results - the Hub key does.)
const corsOptions = {
  origin: (origin, done) => done(null, !origin || env.corsOrigins.includes(origin)),
};

// Middleware runs in this order for every request.
if (env.nodeEnv !== 'test') app.use(morgan('dev'));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors(corsOptions));
app.use(express.json());

// Question-set cover pictures
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

const serveOpenApiJson = (_req, res) => {
  res.status(200).json(openapiSpec);
};

// OpenAPI 3 & Swagger UI on both /api/v1 and root
app.get('/api/v1/openapi.json', serveOpenApiJson);
app.get('/openapi.json', serveOpenApiJson);

app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;