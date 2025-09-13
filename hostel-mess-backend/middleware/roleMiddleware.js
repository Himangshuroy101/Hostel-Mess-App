const adminProtect = (req, res, next) => {
  // We check the user object that was attached by the 'protect' middleware
  if (req.user && (req.user.role === 'Admin' || req.user.role === 'Manager')) {
    next(); // If user is an Admin or Manager, proceed
  } else {
    res.status(403).json({ msg: 'Not authorized. Admin/Manager role required.' });
  }
};

module.exports = { adminProtect };