import { pool } from "../config/db.js";

// STUB LOGIN: header e "x-user-id" pathaw (seed er user id).
// Member 1 real login/JWT merge korle ONLY ei file ta replace hobe.
// Sobai req.user use korbe: { _id, id, name, email, role }
export const auth = async (req, res, next) => {
  try {
    const rawId = req.headers["x-user-id"];
    if (!rawId) {
      return res.status(401).json({ message: "x-user-id header missing (stub login)" });
    }
    const id = Number(rawId);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(401).json({ message: "Invalid user id" });
    }

    const { rows } = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = $1",
      [id]
    );
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = { ...user, _id: String(user.id) };
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid user id" });
  }
};
