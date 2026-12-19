import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { parseValidId } from "../utils/db.js";

/**
 * Verify JWT stored in the `token` cookie and attach `req.id`.
 */
const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({
        message: "User not authenticated",
        success: false,
      });
    }

    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const parsedId = parseValidId(decoded?.userId);
    if (!parsedId) {
      return res.status(401).json({
        message: "Invalid token",
        success: false,
      });
    }

    req.id = String(parsedId);
    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired session. Please sign in again.",
      success: false,
    });
  }
};

/**
 * Restrict access to users matching one of the allowed roles.
 * @param  {...string} allowedRoles
 */
export const requireRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const userId = parseValidId(req.id);
      const user = userId ? await User.findById(userId) : null;
      if (!user) {
        return res.status(401).json({
          message: "User not found",
          success: false,
        });
      }
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          message: "Access denied for your account role",
          success: false,
        });
      }
      req.userRole = user.role;
      next();
    } catch {
      return res.status(500).json({
        message: "Internal server error",
        success: false,
      });
    }
  };
};

export default isAuthenticated;
