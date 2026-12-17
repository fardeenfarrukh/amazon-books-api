import * as booksService from "./books.service.js";

// Validate book input before sending it to the service.
const validateBookData = ({ isbn, title, price }) => {
    if (!isbn || !title || price === undefined || price === null) {
        return "ISBN, title, and price are required";
    }

    if (typeof isbn !== "string" || !/^\d{13}$/.test(isbn)) {
        return "ISBN must contain exactly 13 digits";
    }

    if (typeof title !== "string" || !title.trim()) {
        return "Title must be a non-empty string";
    }

    if (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        return "Price must be a valid non-negative number";
    }

    return null;
};

// Create controllers using an injected books service.
export const createBooksController = (service) => {

    // GET /api/v1/books
    const getBooks = async (req, res, next) => {
        try {
            const books = await service.getAllBooks();

            res.status(200).json({
                success: true,
                data: books,
            });
        } catch (error) {
            next(error);
        }
    };

    // GET /api/v1/books/:id
    const getBookById = async (req, res, next) => {
        try {
            const book = await service.getBookById(req.params.id);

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
    const createBook = async (req, res, next) => {
        try {
            const validationError = validateBookData(req.body);

            if (validationError) {
                return res.status(400).json({
                    success: false,
                    message: validationError,
                });
            }

            const book = await service.createBook(req.body);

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
    const updateBook = async (req, res, next) => {
        try {
            const validationError = validateBookData(req.body);

            if (validationError) {
                return res.status(400).json({
                    success: false,
                    message: validationError,
                });
            }

            const book = await service.updateBook(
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
    const deleteBook = async (req, res, next) => {
        try {
            const book = await service.deleteBook(req.params.id);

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

    return {
        getBooks,
        getBookById,
        createBook,
        updateBook,
        deleteBook,
    };
};

// Production controllers use the real books service.
const booksController = createBooksController(booksService);

export const {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
} = booksController;
