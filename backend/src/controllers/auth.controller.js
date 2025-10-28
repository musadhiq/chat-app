import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "../../generated/prisma/index.js";

const prisma = new PrismaClient();


export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await prisma.User.findUnique({ where: { username } });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.json({ token, user: { id: user.id, username: user.username } });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const validate = async (req, res) => {
  res.json({ valid: true, userId: req.userId });
};
