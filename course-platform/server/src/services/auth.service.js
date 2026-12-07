import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/; // min 8, 1 letter, 1 number

const makeError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const publicUser = (u) => ({ _id: u.id, name: u.name, email: u.email, role: u.role });

export const registerUser = async ({ name, email, password }) => {
  if (!name?.trim() || !email || !password) {
    throw makeError(400, "Name, email and password are required");
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) throw makeError(400, "Invalid email");
  if (!PASSWORD_REGEX.test(password)) {
    throw makeError(400, "Password must be at least 8 characters with at least one letter and one number");
  }

  const { rows: existing } = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
  if (existing.length > 0) throw makeError(409, "Email already registered");

  const hashed = await bcrypt.hash(password, 10);
  // role signup form theke ashe na, always student
  const { rows } = await pool.query(
    "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'student') RETURNING id, name, email, role",
    [name.trim(), normalizedEmail, hashed]
  );
  return publicUser(rows[0]);
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) throw makeError(400, "Email and password are required");

  const normalizedEmail = email.trim().toLowerCase();
  const { rows } = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [normalizedEmail]
  );
  const user = rows[0];
  if (!user) throw makeError(401, "Invalid email or password");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw makeError(401, "Invalid email or password");

  // FR2: token 30 minute por expire
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "30m",
  });

  return { token, expiresIn: 1800, user: publicUser(user) };
};
