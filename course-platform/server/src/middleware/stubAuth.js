import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

// Real auth: Authorization: Bearer <token>
// req.user = { _id, name, email, role } (stub er moto same shape)
export const auth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const token = header.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const { rows } = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = $1",
      [payload.id]
    );
    const user = rows[0];
    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = { _id: user.id, name: user.name, email: user.email, role: user.role };
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired, please login again" });
    }
    res.status(401).json({ message: "Invalid token" });
  }
};
