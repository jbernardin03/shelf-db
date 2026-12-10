const jwt = require('jsonwebtoken');
const { HttpError } = require('./errorHandler');

function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) return next(new HttpError(401, 'Please log in first'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch (err) {
    next(new HttpError(401, 'Session expired, please log in again'));
  }
}

module.exports = requireAuth;
