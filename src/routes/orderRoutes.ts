import { Router } from "express"
import { createOrder, getOrders } from "../controllers/orderController"
import { protect } from "../middleware/authMiddleware"

const router = Router()

router.get("/", protect, getOrders)
router.post("/", protect, createOrder)

export default router