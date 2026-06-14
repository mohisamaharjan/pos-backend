import { Request, Response } from "express"
import pool from "../config/database"
import { sendReceiptEmail } from "../config/mailer"

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { total, items, customerEmail } = req.body

    const [result] = await pool.execute(
      "INSERT INTO orders (total, status) VALUES (?, ?)",
      [total, "completed"]
    ) as any

    const orderId = result.insertId

    // Send email receipt if email provided
    if (customerEmail) {
      await sendReceiptEmail(customerEmail, orderId, total, items)
    }

    res.status(201).json({ message: "Order created successfully", orderId })
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}

export const getOrders = async (req: Request, res: Response) => {
  try {
    const [orders] = await pool.execute(
      "SELECT * FROM orders ORDER BY created_at DESC"
    ) as any
    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}