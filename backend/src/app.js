const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../../frontend')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API Sistem Diagnosa aktif' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/symptoms', require('./routes/symptomRoutes'));
app.use('/api/damages', require('./routes/damageRoutes'));
app.use('/api/expert-rules', require('./routes/expertRuleRoutes'));
app.use('/api/knn-cases', require('./routes/knnCaseRoutes'));
app.use('/api/diagnosis', require('./routes/diagnosisRoutes'));

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
});

module.exports = app;
