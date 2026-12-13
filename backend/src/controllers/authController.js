import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

function publicUser(user) { return { id: user._id, name: user.name, email: user.email, role: "admin" }; }
function makeToken(user) {
  return jwt.sign({ id: user._id, email: user.email, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "8h" });
}

// LifeDrop is an administrator-operated system. Public account registration is disabled.
export async function login(req, res) {
  const email = String(req.body.email || "").toLowerCase().trim();
  const user = await User.findOne({ email, role: "admin" });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
    return res.status(401).json({ message: "Invalid administrator email or password" });
  res.json({ token: makeToken(user), user: publicUser(user) });
}
