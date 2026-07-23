const jwt = require('jsonwebtoken');
const { User, AdminProfile, ApplicantProfile } = require('../models');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET || 'worknest_jwt_secret_key_2026_default_fallback_xyz';
    const decoded = jwt.verify(token, jwtSecret);

    const user = await User.findByPk(decoded.id, {
      include: [
        { model: AdminProfile, as: 'adminProfile' },
        { model: ApplicantProfile, as: 'applicantProfile' }
      ],
      attributes: { exclude: ['password_hash'] }
    });

    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ message: 'Account is deactivated.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ message: 'Invalid token.' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  next();
};

const requireSuperAdmin = (req, res, next) => {
  if (req.user.role !== 'admin' || req.user.adminProfile?.permission_level !== 'super_admin') {
    return res.status(403).json({ message: 'Super admin access required.' });
  }
  next();
};

module.exports = { authenticate, authorize, requireAdmin, requireSuperAdmin };
