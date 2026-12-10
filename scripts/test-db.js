import { pool } from "../src/config/database.js";

try{
    const result = await pool.query("SELECT NOW()");

    console.log("Database connection successful!");
    console.log("PostgreSQL server time:", result.rows[0].now);
} catch (error) {
    console.error("Database connection failed:", error.message);
} finally {
    await pool.end();
}