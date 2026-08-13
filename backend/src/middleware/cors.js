// ===========================================
// Middleware CORS - CineStream Backend
// Permite comunicación segura entre frontend y backend
// ===========================================

const cors = require('cors');
const { env } = require('../config/env');

const configurarCors = cors({
  origin: [env.FRONTEND_URL, 'http://localhost:3000', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});

module.exports = configurarCors;
