import { Request, Response } from "express"
import pool from "../config/database"

export const getStats = async (req: Request, res: Response) => {
  try {
    const [todaySales] = await pool.execute(`
      SELECT COALESCE(SUM(total), 0) as total 
      FROM orders 
      WHERE DATE(created_at) = CURDATE()
    `) as any

    const [totalOrders] = await pool.execute(`
      SELECT COUNT(*) as count FROM orders
    `) as any

    const [totalProducts] = await pool.execute(`
      SELECT COUNT(*) as count FROM products
    `) as any

    res.json({
      todaySales: todaySales[0].total,
      totalOrders: totalOrders[0].count,
      totalProducts: totalProducts[0].count
    })
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}