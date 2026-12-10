import pg from "pg";
import { env } from "./env.js";

const { Pool } = pg;

// Create a connection pool for PostgreSQL
export const pool = new Pool({
    host: env.dbHost,
    port: env.dbPort,
    database: env.dbName,
    user: env.dbUser,
    password: env.dbPassword,
});