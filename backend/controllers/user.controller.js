import User from "../models/user.model.js";
import jsonwebtoken from "jsonwebtoken";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
dotenv.config();

const getUserByEmail = async (email) => {
  return await User.findOne({ email });
};

export const register = async (req, res) => {
  try {
    const existing = await getUserByEmail(req.body.email);
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }
    const account = new User(req.body);

    const saved = await account.save();
    res.status(201).json({
      message: "Account created",
      user: {
        id: saved._id,
        displayName: saved.displayName,
        email: saved.email,
        role: saved.role,
        createdAt: saved.createdAt,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const user = await getUserByEmail(req.body.email);
    if (!user) {
      return res.status(401).json({ message: "Email not registered" });
    }
    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.status(400).json({ message: "Wrong password" });
    const token = jsonwebtoken.sign(
      {
        id: user._id,
        displayName: user.displayName,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      message: "Login successfully",
      token,
      user: {
        id: user._id,
        displayName: user.displayName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
