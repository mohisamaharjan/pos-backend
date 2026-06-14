import { Request, Response } from "express"
import Joi from "joi"
import pool from "../config/database"
import cloudinary from "../config/cloudinary"

const productSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  price: Joi.number().min(0).required(),
  stock: Joi.number().min(0).optional()
})

export const getProducts = async (req: Request, res: Response) => {
  try {
    const [products] = await pool.execute("SELECT * FROM products ORDER BY created_at DESC") as any
    res.json(products)
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { error } = productSchema.validate(req.body)
    if (error) return res.status(400).json({ message: error.details[0].message })

    const { name, price, stock } = req.body
    let imageUrl = ""

    // Upload image to Cloudinary if provided
    if (req.file) {
      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: "nepal-pos" },
          (error, result) => {
            if (error) reject(error)
            else resolve(result)
          }
        ).end(req.file!.buffer)
      })
      imageUrl = result.secure_url
    }

    await pool.execute(
      "INSERT INTO products (name, price, stock, image) VALUES (?, ?, ?, ?)",
      [name, price, stock || 0, imageUrl]
    )
    res.status(201).json({ message: "Product created successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    await pool.execute("DELETE FROM products WHERE id = ?", [id])
    res.json({ message: "Product deleted" })
  } catch (error) {
    res.status(500).json({ message: "Server error" })
  }
}