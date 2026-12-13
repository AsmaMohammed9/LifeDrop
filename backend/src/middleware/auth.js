import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1] : null;
  if (!token) return res.status(401).json({ message: "Administrator authentication required" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const currentUser = await User.findById(payload.id).select("name email role");
    if (!currentUser || currentUser.role !== "admin")
      return res.status(401).json({ message: "Administrator account is no longer active" });
    req.user = { id: currentUser._id, email: currentUser.email, role: "admin", name: currentUser.name };
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError")
      return res.status(401).json({ message: "Invalid or expired administrator session" });
    next(error);
  }
}

export function adminOnly(_req, _res, next) { next(); }
