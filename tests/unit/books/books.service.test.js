
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pool } from "../../../src/config/database.js";
import * as booksService from "../../../src/modules/books/books.service.js";

// Reusable mock for database query results.
const mockQuery = (t, rows) =>
    t.mock.method(pool, "query", async () => ({ rows }));

const bookData = {
    isbn: "9780132350884",
    title: "Clean Code",
    description: "A handbook of agile software craftsmanship",
    price: 35.99,
};

describe("Books Service Unit Tests", () => {
    it("should retrieve all books", async (t) => {
        const books = [
            { id: "1", title: "Clean Code" },
            { id: "2", title: "The Pragmatic Programmer" },
        ];

        const query = mockQuery(t, books);

        assert.deepEqual(await booksService.getAllBooks(), books);
        assert.equal(query.mock.callCount(), 1);
        assert.match(query.mock.calls[0].arguments[0], /SELECT/);
    });

    it("should retrieve a book by ID", async (t) => {
        const book = { id: "123", title: "Clean Code" };
        const query = mockQuery(t, [book]);

        assert.deepEqual(await booksService.getBookById("123"), book);
        assert.deepEqual(query.mock.calls[0].arguments[1], ["123"]);
    });

    it("should return null when a book does not exist", async (t) => {
        mockQuery(t, []);

        assert.equal(await booksService.getBookById("nonexistent"), null);
    });

    it("should create a book with the correct data", async (t) => {
        const createdBook = { id: "123", ...bookData };
        const query = mockQuery(t, [createdBook]);

        assert.deepEqual(await booksService.createBook(bookData), createdBook);
        assert.deepEqual(query.mock.calls[0].arguments[1], [
            bookData.isbn,
            bookData.title,
            bookData.description,
            bookData.price,
            null,
            null,
        ]);
    });

    it("should use null for missing optional fields", async (t) => {
        const data = {
            isbn: bookData.isbn,
            title: bookData.title,
            price: bookData.price,
        };
        const query = mockQuery(t, [{ id: "123", ...data }]);

        await booksService.createBook(data);

        assert.deepEqual(
            query.mock.calls[0].arguments[1].slice(2),
            [null, data.price, null, null]
        );
    });

    it("should update an existing book", async (t) => {
        const updatedBook = { id: "123", ...bookData };
        const query = mockQuery(t, [updatedBook]);

        assert.deepEqual(
            await booksService.updateBook("123", bookData),
            updatedBook
        );
        assert.equal(query.mock.calls[0].arguments[1][6], "123");
    });

    it("should return null when updating a nonexistent book", async (t) => {
        mockQuery(t, []);

        assert.equal(
            await booksService.updateBook("nonexistent", bookData),
            null
        );
    });

    it("should delete an existing book", async (t) => {
        const book = { id: "123", title: "Clean Code" };
        const query = mockQuery(t, [book]);

        assert.deepEqual(await booksService.deleteBook("123"), book);
        assert.deepEqual(query.mock.calls[0].arguments[1], ["123"]);
    });

    it("should return null when deleting a nonexistent book", async (t) => {
        mockQuery(t, []);

        assert.equal(await booksService.deleteBook("nonexistent"), null);
    });

    it("should propagate database errors", async (t) => {
        const databaseError = new Error("Database connection failed");

        t.mock.method(pool, "query", async () => {
            throw databaseError;
        });

        await assert.rejects(
            booksService.getAllBooks(),
            (error) => error === databaseError
        );
    });
});
