import { Knex } from "knex"

export async function up(knex: Knex): Promise<void> {
  // Users table
  if (!(await knex.schema.hasTable("users"))) {
    await knex.schema.createTable("users", table => {
      table.increments("id").primary()
      table.string("name", 100).notNullable()
      table.string("email", 100).unique().notNullable()
      table.string("password", 255).notNullable()
      table.enum("role", ["admin", "cashier"]).defaultTo("cashier")
      table.timestamp("created_at").defaultTo(knex.fn.now())
    })
  }

  // Products table
  if (!(await knex.schema.hasTable("products"))) {
    await knex.schema.createTable("products", table => {
      table.increments("id").primary()
      table.string("name", 100).notNullable()
      table.decimal("price", 10, 2).notNullable()
      table.integer("stock").defaultTo(0)
      table.string("image", 500).defaultTo("")
      table.timestamp("created_at").defaultTo(knex.fn.now())
    })
  }

  // Orders table
  if (!(await knex.schema.hasTable("orders"))) {
    await knex.schema.createTable("orders", table => {
      table.increments("id").primary()
      table.decimal("total", 10, 2).notNullable()
      table.enum("status", ["pending", "completed"]).defaultTo("completed")
      table.timestamp("created_at").defaultTo(knex.fn.now())
    })
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("orders")
  await knex.schema.dropTableIfExists("products")
  await knex.schema.dropTableIfExists("users")
}