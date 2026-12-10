import { Router } from "express";
import booksRoutes from "../modules/books/books.routes.js";

const router = Router();

// Health-check endpoint
router.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Amazon Books API is running!",
    });
});

// Books routes
router.use("/books", booksRoutes);

export default router;