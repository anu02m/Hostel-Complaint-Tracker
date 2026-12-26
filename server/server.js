require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors(), express.json());
app.use('/api/auth', require('./routes/auth'));
app.use('/api/complaints', require('./routes/complaints'));

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  if (err.name === 'ValidationError' || err.name === 'CastError')
    return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(err.status || 500).json({ message: 'Something went wrong' });
});

if (require.main === module) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => app.listen(process.env.PORT, () => console.log('API running')))
    .catch((err) => { console.error(err); process.exit(1); });
}

module.exports = app;
