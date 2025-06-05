import jwt from 'jsonwebtoken';
import JWT_SECRET from '../config/jwtConfig.js';
import UserModel from '../models/UserModel.js'; // To potentially fetch fresh user data

const protect = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      // Attach user to request object
      // You might want to fetch the user from DB to ensure they still exist and have fresh data
      // For now, we'll use the decoded token data.
      // Consider: req.user = await UserModel.findById(decoded.id);
      // This requires UserModel.findById to be implemented with actual DB logic.
      req.user = {
        id: decoded.id,
        username: decoded.username,
        role: decoded.role, // Ensure 'role' is part of your JWT payload
      };

      next();
    } catch (error) {
      console.error('Authentication error:', error.message);
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expired. Please log in again.' });
      }
      return res.status(401).json({ message: 'Not authorized, token failed.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided.' });
  }
};

const authorize = (rolesArray) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      // This should ideally be caught by 'protect' middleware first
      return res.status(401).json({ message: 'Not authorized, user data missing.' });
    }

    if (!rolesArray.includes(req.user.role)) {
      return res.status(403).json({ message: `Forbidden: User role '${req.user.role}' is not authorized for this resource.` });
    }
    next();
  };
};

export { protect, authorize };
