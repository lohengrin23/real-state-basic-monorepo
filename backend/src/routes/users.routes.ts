import { Router } from "express";
import bcrypt from "bcrypt";
import { requireAuth } from "../middleware/auth";
import { User } from "../models";
import { isValidEmail } from "../utils/validation";

const router = Router();

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "name", "email", "isActive", "createdAt", "updatedAt"],
      order: [["id", "ASC"]]
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, email, password, isActive } = req.body as Partial<{ name: string; email: string; password: string; isActive: boolean }>;

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (email !== undefined) {
      if (!isValidEmail(email)) return res.status(400).json({ message: "Invalid email format" });
      const normalizedEmail = String(email).trim().toLowerCase();
      const existing = await User.findOne({ where: { email: normalizedEmail } });
      if (existing && existing.id !== user.id) return res.status(409).json({ message: "Email already exists" });
      user.email = normalizedEmail;
    }

    if (name !== undefined) user.name = String(name).trim();
    if (isActive !== undefined) user.isActive = Boolean(isActive);

    if (password !== undefined && String(password).trim() !== "") {
      if (String(password).length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
      user.password = await bcrypt.hash(String(password), 10);
    }

    await user.save();

    res.json({ id: user.id, name: user.name, email: user.email, isActive: user.isActive, createdAt: user.createdAt, updatedAt: user.updatedAt });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await user.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
