import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tariffs", (table) => {
    table.increments("id").primary();
    table.integer("sku").notNullable();
    table.float("boxPrice").notNullable();
    table.integer("coefficient").notNullable();
    table.date("date").notNullable();
    table.unique(["sku", "date"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tariffs");
}
