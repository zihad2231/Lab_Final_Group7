import User from "../models/User.js";

// STUB LOGIN: header e "x-user-id" pathaw (seed er user _id).
// Member 1 real login/JWT merge korle ONLY ei file ta replace hobe.
// Sobai req.user use korbe: { _id, name, email, role }
export const auth = async (req, res, next) => {
  try {
    const id = req.headers["x-user-id"];
    if (!id) return res.status(401).json({ message: "x-user-id header missing (stub login)" });
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(401).json({ message: "User not found" });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid user id" });
  }
};
