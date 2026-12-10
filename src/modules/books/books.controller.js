import * as booksService from "./books.service.js";

// GET /api/v1/books
export const getBooks = async (req, res, next) => {
    try {
        const books = await booksService.getAllBooks();

        res.status(200).json({
            success: true,
            data: books,
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/v1/books/:id
export const getBookById = async (req, res, next) => {
    try {
        const book = await booksService.getBookById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        res.status(200).json({
            success: true,
            data: book,
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/v1/books
export const createBook = async (req, res, next) => {
    try {
        const { isbn, title, price} = req.body;

        if (!isbn || !title || price === undefined || price === null) {
            return res.status(400).json({
                success: false,
                message: "ISBN, title, and price are required",
            });
        }

        const book = await booksService.createBook(req.body);

        res.status(201).json({
            success: true,
            message: "Book created successfully",
            data: book,
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/v1/books/:id
export const updateBook = async (req, res, next) => {
    try {
        const { isbn, title, price} = req.body;

        if (!isbn || !title || price === undefined || price === null) {
            return res.status(400).json({
                success: false,
                message: "ISBN, title, and price are required",
            });
        }

        const book = await booksService.updateBook(
            req.params.id,
            req.body
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Book updated successfully",
            data: book,
        });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/v1/books/:id
export const deleteBook = async (req, res, next) => {
    try {
        const book = await booksService.deleteBook(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Book deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};