import express from "express";
import apiRoutes from "./routes/index.js";
import notFound from "./middleware/not-found.js";
import errorHandler from "./middleware/error-handler.js";

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Register API routes
app.use("/api/v1", apiRoutes);

// Handle requests to routes that don't exist
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

export default app;
