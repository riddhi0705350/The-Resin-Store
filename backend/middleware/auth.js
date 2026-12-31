const { verifyToken } = require("../utils/auth");

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ error: "Authentication required. Please login." });
  }

  req.user = decoded;
  return next();
}

function optionalAuth(req, res, next) {
  const token = extractToken(req);
  const decoded = verifyToken(token);
  if (decoded) {
    req.user = decoded;
  }
  return next();
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required." });
    }
    return next();
  });
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireAdmin,
};
