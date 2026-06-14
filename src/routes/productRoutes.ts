import { Router } from "express"
import { getProducts, createProduct, deleteProduct } from "../controllers/productController"
import { protect } from "../middleware/authMiddleware"
import upload from "../middleware/upload"

const router = Router()

router.get("/", getProducts)
router.post("/", protect, upload.single("image"), createProduct)
router.delete("/:id", protect, deleteProduct)

export default router