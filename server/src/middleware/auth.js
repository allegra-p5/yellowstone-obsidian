const jwt = require('jsonwebtoken');
const { query } = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRY = '7d';

// Generate a JWT token for a user
function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
}

// Verify and decode a JWT token
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

// Middleware: require authentication
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = header.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Middleware: require specific role(s)
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// Middleware: optional auth (attaches user if token present, but does not reject)
function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.split(' ')[1];
    try {
      req.user = verifyToken(token);
    } catch {
      // Token invalid or expired; proceed without user
    }
  }
  next();
}

// Log API usage for rate limiting and analytics
async function logApiUsage(userId, agentId, tokensIn, tokensOut) {
  try {
    await query(
      `INSERT INTO api_usage (user_id, agent_id, tokens_in, tokens_out)
       VALUES ($1, $2, $3, $4)`,
      [userId, agentId, tokensIn, tokensOut]
    );
  } catch (err) {
    console.error('Failed to log API usage:', err.message);
  }
}

module.exports = {
  generateToken,
  verifyToken,
  requireAuth,
  requireRole,
  optionalAuth,
  logApiUsage
};
