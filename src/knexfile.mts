import dotenv from "dotenv";
import path from "path";
import { type Knex } from "knex";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

/** @type {import('knex').Knex.Config} */
const config: { [key: string]: Knex.Config } = {
  development: {
    client: "pg",
    connection: {
      host: process.env.POSTGRES_HOST || "db",
      user: process.env.POSTGRES_USER || "postgres",
      password: process.env.POSTGRES_PASSWORD || "DFNX47Dmm",
      database: process.env.POSTGRES_DB || "postgres",
    },
    migrations: {
      tableName: "knex_migrations",
      directory: "./src/db/migrations",
    },
  },
};

export default config;
