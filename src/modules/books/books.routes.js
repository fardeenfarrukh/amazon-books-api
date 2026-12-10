import { Router } from "express";
import {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
} from "./books.controller.js";

const router = Router();

// GET /books - Retrieve all books
router.get("/", getBooks);

// GET /books/:id - Retrieve a single book by ID
router.get("/:id", getBookById);

// POST /books - Create a new book
router.post("/", createBook);

// PUT /books/:id - Update an existing book
router.put("/:id", updateBook);

// DELETE /books/:id - Delete an existing book
router.delete("/:id", deleteBook);

export default router;