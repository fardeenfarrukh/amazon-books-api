
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createBooksController } from "../../../src/modules/books/books.controller.js";

const bookData = {
    isbn: "9780132350884",
    title: "Clean Code",
    price: 35.99,
};

const createHarness = (service) => {
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.body = data;
            return this;
        },
    };

    const next = (error) => {
        next.error = error;
    };

    next.error = null;

    return {
        controller: createBooksController(service),
        res,
        next,
    };
};

describe("Books Controller Unit Tests", () => {
    // GET ALL BOOKS

    it("should return all books successfully", async () => {
        const books = [{ id: "1", title: "Clean Code" }];
        const { controller, res, next } = createHarness({
            getAllBooks: async () => books,
        });

        await controller.getBooks({}, res, next);

        assert.equal(res.statusCode, 200);
        assert.deepEqual(res.body, { success: true, data: books });
    });

    it("should pass database errors to error middleware when retrieving books", async () => {
        const error = new Error("Database connection failed");
        const { controller, res, next } = createHarness({
            getAllBooks: async () => { throw error; },
        });

        await controller.getBooks({}, res, next);

        assert.equal(next.error, error);
    });

    // GET BOOK BY ID

    it("should return a book by ID successfully", async () => {
        const book = { id: "123", title: "Clean Code" };
        const { controller, res, next } = createHarness({
            getBookById: async (id) => {
                assert.equal(id, "123");
                return book;
            },
        });

        await controller.getBookById({ params: { id: "123" } }, res, next);

        assert.equal(res.statusCode, 200);
        assert.deepEqual(res.body, { success: true, data: book });
    });

    it("should return 404 when a book does not exist", async () => {
        const { controller, res, next } = createHarness({
            getBookById: async () => null,
        });

        await controller.getBookById({ params: { id: "123" } }, res, next);

        assert.equal(res.statusCode, 404);
        assert.deepEqual(res.body, {
            success: false,
            message: "Book not found",
        });
    });

    it("should pass service errors to error middleware when retrieving a book", async () => {
        const error = new Error("Database error");
        const { controller, res, next } = createHarness({
            getBookById: async () => { throw error; },
        });

        await controller.getBookById({ params: { id: "123" } }, res, next);

        assert.equal(next.error, error);
    });

    // CREATE BOOK

    it("should create a book successfully", async () => {
        const book = { id: "123", ...bookData };
        const { controller, res, next } = createHarness({
            createBook: async (data) => {
                assert.deepEqual(data, bookData);
                return book;
            },
        });

        await controller.createBook({ body: bookData }, res, next);

        assert.equal(res.statusCode, 201);
        assert.deepEqual(res.body, {
            success: true,
            message: "Book created successfully",
            data: book,
        });
    });

    for (const [description, body, message] of [
        [
            "missing ISBN",
            { title: bookData.title, price: bookData.price },
            "ISBN, title, and price are required",
        ],
        [
            "missing title",
            { isbn: bookData.isbn, price: bookData.price },
            "ISBN, title, and price are required",
        ],
        [
            "missing price",
            { isbn: bookData.isbn, title: bookData.title },
            "ISBN, title, and price are required",
        ],
        [
            "invalid ISBN",
            { ...bookData, isbn: "12345" },
            "ISBN must contain exactly 13 digits",
        ],
        [
            "empty title",
            { ...bookData, title: "   " },
            "Title must be a non-empty string",
        ],
        [
            "negative price",
            { ...bookData, price: -5 },
            "Price must be a valid non-negative number",
        ],
    ]) {
        it(`should reject book creation with ${description}`, async () => {
            const { controller, res, next } = createHarness({
                createBook: async () => assert.fail("Service should not be called"),
            });

            await controller.createBook({ body }, res, next);

            assert.equal(res.statusCode, 400);
            assert.equal(res.body.message, message);
        });
    }

    it("should pass service errors to error middleware when creating a book", async () => {
        const error = new Error("Database error");
        const { controller, res, next } = createHarness({
            createBook: async () => { throw error; },
        });

        await controller.createBook({ body: bookData }, res, next);

        assert.equal(next.error, error);
    });

    // UPDATE BOOK

    it("should update a book successfully", async () => {
        const updatedData = { ...bookData, title: "Updated Clean Code" };
        const book = { id: "123", ...updatedData };
        const { controller, res, next } = createHarness({
            updateBook: async (id, data) => {
                assert.equal(id, "123");
                assert.deepEqual(data, updatedData);
                return book;
            },
        });

        await controller.updateBook({
            params: { id: "123" },
            body: updatedData,
        }, res, next);

        assert.equal(res.statusCode, 200);
        assert.deepEqual(res.body, {
            success: true,
            message: "Book updated successfully",
            data: book,
        });
    });

    it("should return 404 when updating a nonexistent book", async () => {
        const { controller, res, next } = createHarness({
            updateBook: async () => null,
        });

        await controller.updateBook({
            params: { id: "123" },
            body: bookData,
        }, res, next);

        assert.equal(res.statusCode, 404);
        assert.equal(res.body.message, "Book not found");
    });

    it("should reject an update with invalid data", async () => {
        const { controller, res, next } = createHarness({
            updateBook: async () => assert.fail("Service should not be called"),
        });

        await controller.updateBook({
            params: { id: "123" },
            body: { ...bookData, isbn: "12345" },
        }, res, next);

        assert.equal(res.statusCode, 400);
        assert.equal(res.body.message, "ISBN must contain exactly 13 digits");
    });

    it("should pass service errors to error middleware when updating a book", async () => {
        const error = new Error("Database error");
        const { controller, res, next } = createHarness({
            updateBook: async () => { throw error; },
        });

        await controller.updateBook({
            params: { id: "123" },
            body: bookData,
        }, res, next);

        assert.equal(next.error, error);
    });

    // DELETE BOOK

    it("should delete a book successfully", async () => {
        const book = { id: "123", title: "Clean Code" };
        const { controller, res, next } = createHarness({
            deleteBook: async (id) => {
                assert.equal(id, "123");
                return book;
            },
        });

        await controller.deleteBook({ params: { id: "123" } }, res, next);

        assert.equal(res.statusCode, 200);
        assert.deepEqual(res.body, {
            success: true,
            message: "Book deleted successfully",
        });
    });

    it("should return 404 when deleting a nonexistent book", async () => {
        const { controller, res, next } = createHarness({
            deleteBook: async () => null,
        });

        await controller.deleteBook({ params: { id: "123" } }, res, next);

        assert.equal(res.statusCode, 404);
        assert.deepEqual(res.body, {
            success: false,
            message: "Book not found",
        });
    });

    it("should pass service errors to error middleware when deleting a book", async () => {
        const error = new Error("Database error");
        const { controller, res, next } = createHarness({
            deleteBook: async () => { throw error; },
        });

        await controller.deleteBook({ params: { id: "123" } }, res, next);

        assert.equal(next.error, error);
    });
});
