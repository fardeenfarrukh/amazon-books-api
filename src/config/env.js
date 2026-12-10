import "dotenv/config";

export const env = {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || "development",

    // Database configuration
    dbHost: process.env.DB_HOST || "localhost",
    dbPort: Number(process.env.DB_PORT) || 5432,
    dbName: process.env.DB_NAME || "amazon_books",
    dbUser: process.env.DB_USER || "postgres",
    dbPassword: process.env.DB_PASSWORD,
};