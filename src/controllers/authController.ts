import { Request, Response } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import Joi from "joi"
import pool from "../config/database"

// Validation schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid("admin", "cashier").optional()
})

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
})

// Register
export const register = async (req: Request, res: Response) => {
  try {
    const { error } = registerSchema.validate(req.body)
    if (error) return res.status(400).json({ message: error.details[0].message })

    const { name, email, password, role } = req.body

    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    ) as any

    if (existing.length > 0) {
      return res.status(400).json({ message: "Email already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await pool.execute(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role || "cashier"]
    )

    res.status(201).json({ message: "User created successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}

// Login
export const login = async (req: Request, res: Response) => {
  try {
    const { error } = loginSchema.validate(req.body)
    if (error) return res.status(400).json({ message: error.details[0].message })

    const { email, password } = req.body

    const [users] = await pool.execute(
      "SELECT * FROM users WHERE email = ?",
      [email]
    ) as any

    if (users.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" })
    }

    const user = users[0]

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    )

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}