require('dotenv').config();
const jwt = require('jsonwebtoken');
const supabase = require('../configure/supabase');

// JWT Secret - In production, this should be in environment variables
// Must be at least 32 characters (256 bits) for HS256 algorithm
const JWT_SECRET = process.env.JWT_SECRET_KEY;

// Middleware to verify JWT token (Supabase tokens)
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    // Verify Supabase JWT token
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email 
    },
    JWT_SECRET,
    { expiresIn: '24h' } // Token expires in 24 hours
  );
};

module.exports = {
  authenticateToken,
  generateToken
};
