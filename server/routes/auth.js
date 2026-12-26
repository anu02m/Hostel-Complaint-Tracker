const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const send = (res, user, code = 200) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.status(code).json({ token, name: user.name, role: user.role });
};

router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return res.status(400).json({ message: 'Enter a valid email' });
  if (typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ message: 'Password needs at least 6 characters' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  send(res, user, 201);
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string')
    return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: 'Wrong email or password' });
  send(res, user);
});

module.exports = router;