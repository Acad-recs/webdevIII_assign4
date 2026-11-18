const express = require('express');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Standard middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'SecureConnect Platform' });
});

module.exports = app;
