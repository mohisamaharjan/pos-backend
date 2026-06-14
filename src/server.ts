import express from "express"
import cors from "cors"
import helmet from "helmet"
import dotenv from "dotenv"
import morgan from "morgan"
import rateLimit from "express-rate-limit"
import swaggerUi from "swagger-ui-express"
import swaggerSpec from "./config/swagger"
import { testConnection } from "./config/database"
import authRoutes from "./routes/authRoutes"
import productRoutes from "./routes/productRoutes"
import orderRoutes from "./routes/orderRoutes"
import dashboardRoutes from "./routes/dashboardRoutes"
import logger from "./config/logger"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many requests, please try again later" }
})

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(morgan("dev"))
app.use("/api", limiter)

// Swagger docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/products", productRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/dashboard", dashboardRoutes)

app.get("/", (req, res) => {
  res.json({ message: "Nepal POS API is running!" })
})

app.listen(PORT, async () => {
  logger.info(`🚀 Server running on port ${PORT}`)
  await testConnection()
})

export default app