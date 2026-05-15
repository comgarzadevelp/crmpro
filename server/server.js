const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Importar Rutas
const authRoutes = require('./routes/authRoutes');

// Rutas API
app.use('/api/auth', authRoutes);

// Base Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Antigraviti CRM API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
