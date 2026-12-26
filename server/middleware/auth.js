const jwt = require('jsonwebtoken');

exports.auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
};

exports.wardenOnly = (req, res, next) =>
  req.user.role === 'warden' ? next() : res.status(403).json({ message: 'Wardens only' });