import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models";
import { isValidEmail, requireFields } from "../utils/validation";

const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };

    const missing = requireFields(req.body ?? {}, ["name", "email", "password"]);
    if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}` });

    if (!isValidEmail(email)) return res.status(400).json({ message: "Invalid email format" });
    if ((password ?? "").length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) return res.status(409).json({ message: "Email already exists" });

    const hash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hash,
      isActive: true
    });

    return res.status(201).json({ id: user.id, name: user.name, email: user.email, isActive: user.isActive });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    const missing = requireFields(req.body ?? {}, ["email", "password"]);
    if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}` });

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(String(password), user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { sub: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET as string,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, isActive: user.isActive }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
