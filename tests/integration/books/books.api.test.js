
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../../../src/app.js";
import { pool } from "../../../src/config/database.js";
import { env } from "../../../src/config/env.js";

const baseUrl = "/api/v1/books";
const missingBookId = "00000000-0000-0000-0000-000000000000";

const bookData = {
    isbn: "9780132350884",
    title: "Clean Code",
    price: 35.99,
};

const uniqueIsbn = () => `979${Date.now().toString().slice(-10)}`;

const assertError = (response, status, message) => {
    assert.equal(response.status, status);
    assert.deepEqual(response.body, {
        success: false,
        message,
    });
};

const cleanupBook = async (id) => {
    if (id) {
        await pool.query("DELETE FROM books WHERE id = $1", [id]);
    }
};

describe("Books API Integration Tests", () => {
    // Verify the test database before running any tests.
    before(async () => {
        assert.equal(
            env.dbName,
            "amazon_books_test",
            "Integration tests must use amazon_books_test"
        );

        const result = await pool.query(
            "SELECT current_database() AS database_name"
        );

        assert.equal(
            result.rows[0].database_name,
            "amazon_books_test"
        );
    });

    after(async () => {
        await pool.end();
    });

    it("should return a successful API health check", async () => {
        const response = await request(app).get("/api/v1/health");

        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
            success: true,
            message: "Amazon Books API is running!",
        });
    });

    it("should create, retrieve, update, and delete a book", async () => {
        const isbn = uniqueIsbn();
        let bookId;

        try {
            const created = await request(app)
                .post(baseUrl)
                .send({
                    ...bookData,
                    isbn,
                    description: "Created during automated testing",
                });

            assert.equal(created.status, 201);
            assert.equal(created.body.success, true);

            bookId = created.body.data.id;
            assert.ok(bookId);
            assert.equal(created.body.data.isbn, isbn);

            const retrieved = await request(app)
                .get(`${baseUrl}/${bookId}`);

            assert.equal(retrieved.status, 200);
            assert.equal(retrieved.body.data.id, bookId);
            assert.equal(retrieved.body.data.title, bookData.title);

            const updated = await request(app)
                .put(`${baseUrl}/${bookId}`)
                .send({
                    isbn,
                    title: "Updated Integration Test Book",
                    description: "Updated during automated testing",
                    price: 29.99,
                });

            assert.equal(updated.status, 200);
            assert.equal(
                updated.body.data.title,
                "Updated Integration Test Book"
            );

            const deleted = await request(app)
                .delete(`${baseUrl}/${bookId}`);

            assert.equal(deleted.status, 200);
            assert.equal(deleted.body.success, true);

            const verified = await request(app)
                .get(`${baseUrl}/${bookId}`);

            assertError(verified, 404, "Book not found");
        } finally {
            await cleanupBook(bookId);
        }
    });

    it("should reject a book with a duplicate ISBN", async () => {
        const isbn = uniqueIsbn();
        let bookId;

        try {
            const first = await request(app)
                .post(baseUrl)
                .send({ isbn, title: "Original Test Book", price: 19.99 });

            assert.equal(first.status, 201);
            bookId = first.body.data.id;

            const duplicate = await request(app)
                .post(baseUrl)
                .send({ isbn, title: "Duplicate Test Book", price: 24.99 });

            assertError(
                duplicate,
                409,
                "A record with this value already exists"
            );
        } finally {
            await cleanupBook(bookId);
        }
    });

    // Required field validation.

    for (const [description, body] of [
        ["ISBN", { title: "Missing ISBN Test Book", price: 19.99 }],
        ["title", { isbn: bookData.isbn, price: 19.99 }],
        ["price", { isbn: bookData.isbn, title: "Missing Price Test Book" }],
    ]) {
        it(`should reject a book when ${description} is missing`, async () => {
            const response = await request(app).post(baseUrl).send(body);

            assertError(
                response,
                400,
                "ISBN, title, and price are required"
            );
        });
    }

    // ISBN validation.

    for (const [description, isbn] of [
        ["shorter than 13 digits", "12345"],
        ["containing letters", "ABCDEFGHIJKLM"],
        ["containing hyphens", "978-0132350884"],
    ]) {
        it(`should reject an ISBN ${description}`, async () => {
            const response = await request(app)
                .post(baseUrl)
                .send({ ...bookData, isbn });

            assertError(
                response,
                400,
                "ISBN must contain exactly 13 digits"
            );
        });
    }

    it("should reject a title containing only whitespace", async () => {
        const response = await request(app)
            .post(baseUrl)
            .send({ ...bookData, title: "   " });

        assertError(
            response,
            400,
            "Title must be a non-empty string"
        );
    });

    // Price validation.

    for (const [description, price] of [
        ["negative", -10],
        ["non-numeric", "twenty"],
    ]) {
        it(`should reject a ${description} book price`, async () => {
            const response = await request(app)
                .post(baseUrl)
                .send({ ...bookData, price });

            assertError(
                response,
                400,
                "Price must be a valid non-negative number"
            );
        });
    }

    it("should accept a book with a zero price", async () => {
        let bookId;

        try {
            const response = await request(app)
                .post(baseUrl)
                .send({
                    isbn: uniqueIsbn(),
                    title: "Free Test Book",
                    price: 0,
                });

            assert.equal(response.status, 201);
            assert.equal(response.body.success, true);
            assert.equal(Number(response.body.data.price), 0);

            bookId = response.body.data.id;
        } finally {
            await cleanupBook(bookId);
        }
    });

    // Update validation.

    for (const [description, data, message] of [
        [
            "invalid ISBN",
            { ...bookData, isbn: "12345" },
            "ISBN must contain exactly 13 digits",
        ],
        [
            "negative price",
            { ...bookData, price: -5 },
            "Price must be a valid non-negative number",
        ],
    ]) {
        it(`should reject an update with ${description}`, async () => {
            const response = await request(app)
                .put(`${baseUrl}/${missingBookId}`)
                .send(data);

            assertError(response, 400, message);
        });
    }

    // Nonexistent books.

    it("should return 404 when retrieving a nonexistent book", async () => {
        const response = await request(app)
            .get(`${baseUrl}/${missingBookId}`);

        assertError(response, 404, "Book not found");
    });

    it("should return 404 when updating a nonexistent book", async () => {
        const response = await request(app)
            .put(`${baseUrl}/${missingBookId}`)
            .send(bookData);

        assertError(response, 404, "Book not found");
    });

    it("should return 404 when deleting a nonexistent book", async () => {
        const response = await request(app)
            .delete(`${baseUrl}/${missingBookId}`);

        assertError(response, 404, "Book not found");
    });

    // Invalid UUIDs.

    for (const [description, method, body] of [
        ["retrieving", "get"],
        ["updating", "put", bookData],
        ["deleting", "delete"],
    ]) {
        it(`should reject an invalid UUID when ${description} a book`, async () => {
            let operation = request(app)[method](`${baseUrl}/invalid-id`);

            if (body) {
                operation = operation.send(body);
            }

            const response = await operation;

            assertError(response, 400, "Invalid identifier format");
        });
    }

    it("should return 404 for an unknown API route", async () => {
        const response = await request(app).get("/api/v1/unknown-route");

        assertError(response, 404, "Route not found");
    });
});
