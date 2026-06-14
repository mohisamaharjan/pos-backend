import { Knex } from "knex"
import bcrypt from "bcryptjs"

export async function seed(knex: Knex): Promise<void> {
  // Check if admin exists
  const existing = await knex("users").where({ email: "admin@nepalpos.com" }).first()

  if (!existing) {
    const hashedPassword = await bcrypt.hash("admin123", 10)
    await knex("users").insert({
      name: "Admin User",
      email: "admin@nepalpos.com",
      password: hashedPassword,
      role: "admin"
    })
  }
}