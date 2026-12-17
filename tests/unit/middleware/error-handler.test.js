
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import errorHandler from "../../../src/middleware/error-handler.js";

const runHandler = (error) => {
    const response = {
        statusCode: 200,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };

    errorHandler(error, {}, response, () => {});

    return response;
};

describe("Error Handler Unit Tests", () => {
    it("should return a generic 500 response without exposing internal errors", () => {
        const response = runHandler({
            message: "Sensitive database connection details",
            code: "INTERNAL_ERROR",
            stack: "Sensitive stack trace",
        });

        assert.equal(response.statusCode, 500);
        assert.deepEqual(response.body, {
            success: false,
            message: "Internal Server Error",
        });
    });

    it("should return 409 for duplicate database records", () => {
        const response = runHandler({ code: "23505" });

        assert.equal(response.statusCode, 409);
        assert.equal(
            response.body.message,
            "A record with this value already exists"
        );
    });

    it("should return 400 for invalid database identifiers", () => {
        const response = runHandler({ code: "22P02" });

        assert.equal(response.statusCode, 400);
        assert.equal(response.body.message, "Invalid identifier format");
    });

    it("should return 404 for route errors", () => {
        const response = runHandler({ statusCode: 404 });

        assert.equal(response.statusCode, 404);
        assert.equal(response.body.message, "Route not found");
    });


    for (const [code, status, message] of [
        ["23502", 400, "A required database field is missing"],
        ["23503", 400, "A referenced record does not exist"],
        ["23514", 400, "The provided data violates a validation rule"],
        ["22001", 400, "A provided field exceeds its allowed length"],
    ]) {
        it(`should handle PostgreSQL error ${code}`, () => {
            const response = runHandler({ code });

            assert.equal(response.statusCode, status);
            assert.equal(response.body.message, message);
        });
    }

});
