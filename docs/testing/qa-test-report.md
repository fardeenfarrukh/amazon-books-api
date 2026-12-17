# QA Test Report - Amazon Books Backend API

## 1. Overview

This document outlines the testing carried out on the Amazon Books Backend API, covering its main service operations, controller logic, API enpoints, database interactions, and error handling.

The intention was to verify that the existing functionality behaves as expected under normal conditions, while also checking how the API responds when it recieves invalid data, encounters database errors, or is asked to retrieve records that do not exist.

Testing was kept within the current project scope. Rather than introducing additional functionality, the focus was on verifying what has already been implemented and identifying any areas that may still need attention.

## 2. Testing Approach

The project uses Node.js' built-in test runner (`node:test`) for automated unit and integration testing.

The tests are organized into four groups:

- **Books Service Unit Tests:** Verify database query operations, returned records, missing records, and database error propagation using mocked database queries.
- **Books Controller Unit Tests:** Verify controller responses, input validation, missing records, and service error handling.
- **Books API Integration Tests:** Verify the API endpoints together with the actual PostgreSQL test database, including CRUD operations and invalid requests.
- **Error Handler Unit Tests:** Verify HTTP status codes, PostgreSQL error mappings, generic server errors, and that internal error details are not exposed.

A separate PostgreSQL database (`amazon_books_test`) was used for integration testing to avoid running automated tests against the development database.

## 3. Test Scenarios and Expected Outcomes

### 3.1 Books Service

| Test scenario | Expected outcome |
|---|---|
| Retrieve all books | Return the available book records. |
| Retrieve a book by ID | Return the matching record. |
| Retrieve a nonexistent book | Return `null`. |
| Create a book | Insert the supplied book data. |
| Handle optional fields | Store missing optional values as `null`. |
| Update an existing book | Return the updated record. |
| Update a nonexistent book | Return `null`. |
| Delete an existing book | Return the deleted record. |
| Delete a nonexistent book | Return `null`. |
| Database query failure | Propagate the database error. |

### 3.2 Books Controller

| Test scenario | Expected outcome |
|---|---|
| Retrieve all books | Return HTTP 200 with the book records. |
| Retrieve a book by ID | Return HTTP 200 with the requested book. |
| Retrieve a nonexistent book | Return HTTP 404. |
| Create a valid book | Return HTTP 201. |
| Missing ISBN, title, or price | Return HTTP 400. |
| Invalid ISBN | Return HTTP 400. |
| Empty title | Return HTTP 400. |
| Negative price | Return HTTP 400. |
| Update a valid book | Return the updated record. |
| Update a nonexistent book | Return HTTP 404. |
| Delete an existing book | Return a successful response. |
| Delete a nonexistent book | Return HTTP 404. |
| Service errors | Pass errors to the centralized error handler. |

### 3.3 API Integration Tests

| Test scenario | Expected outcome |
|---|---|
| API health check | Return HTTP 200. |
| Complete book CRUD workflow | Create, retrieve, update, and delete a book successfully. |
| Duplicate ISBN | Return HTTP 409. |
| Missing mandatory fields | Return HTTP 400. |
| ISBN with incorrect length or characters | Return HTTP 400. |
| Whitespace-only title | Return HTTP 400. |
| Negative or non-numeric price | Return HTTP 400. |
| Zero book price | Accept the book. |
| Invalid update data | Return HTTP 400. |
| Nonexistent book operations | Return HTTP 404. |
| Invalid UUID | Return HTTP 400. |
| Unknown API route | Return HTTP 404. |

### 3.4 Error Handling

| Test scenario | Expected outcome |
|---|---|
| Unexpected server error | Return HTTP 500 with a generic message. |
| Duplicate database record | Return HTTP 409. |
| Missing required database field | Return HTTP 400. |
| Missing referenced record | Return HTTP 400. |
| Database validation constraint | Return HTTP 400. |
| Invalid database identifier | Return HTTP 400. |
| Field exceeds database length | Return HTTP 400. |
| Unknown route | Return HTTP 404. |
| Internal database or stack details | Must not appear in the response. |

## 4. Test Execution Results

The final automated test execution completed successfully.

| Test suite | Passed | Failed |
|---|---:|---:|
| Books API Integration Tests | 22 | 0 |
| Books Controller Unit Tests | 20 | 0 |
| Books Service Unit Tests | 10 | 0 |
| Error Handler Unit Tests | 8 | 0 |
| **Total** | **60** | **0** |

All 60 tests passed, with no failed, skipped, or cancelled tests.

Tests can be executed using:

```bash
npm test
```

## 5. Code Coverage

Code coverage was generated separately using c8, covering the application source files under src/ while excluding the server startup file (server.js). The coverage run executed the automated test suite and generated both HTML and LCOV reports.

| Coverage metric | Result |
|---|---:|
| Statements | 99.33% (446/449) |
| Branches | 89.41% (76/85) |
| Functions | 100% (14/14) |
| Lines | 99.33% (446/449) |

The Books module achieved 100% coverage across statements, branches, functions, and lines.

The remaining uncovered paths are mainly associated with environment configuration fallbacks and a small number of error-handler branches. These have been left as they are, since they do not indicate a known failure in the current API functionality.

The HTML coverage report is available in the generated `coverage/` directory.

## 6. Issues and Observations

The following behaviours were verified during testing:

- Duplicate ISBN values are rejected with HTTP 409.
- Invalid book data is rejected with appropriate HTTP 400 responses.
- Requests involving nonexistent books return HTTP 404.
- Database errors are passed to the centralized error handler.
- Unexpected server errors return a generic response instead of exposing internal database details or stack traces.
- Integration tests use a dedicated test database and clean up records created during execution.

No failing tests remain in the final automated test execution.

## 7. Limitations and Outstanding Considerations

A few areas are worth keeping in mind when looking at the current implementation:

- **Database transactions:** The current Books CRUD operations each execute a single database query. There are no multi-step transactional workflows, so transaction-specific testing was not applicable to the current implementation.
- **Authentication and authorization:** These features are not currently implemented, so authentication and authorization testing was outside the scope of this test cycle.
- **ISBN validation:** The application checks that ISBN values contain exactly 13 digits. It does not currently perform ISBN checksum verification.
- **Coverage:** A small number of configuration fallback and error-handler branches remain uncovered. The current results have been retained without adding tests solely to increase the coverage percentage.

These points do not prevent the existing Books CRUD functionality from passing its current automated test suite, but they may be worth revisiting if the API scope expands.

## 8. Conclusion

Overall, the testing exercise has provided a reasonable level of confidence in the current Books API implementation.

The main CRUD operations, controller behaviour, input validation, database interactions, and centralized error handling have all been covered through automated tests. The final test run completed with 60 passing tests and no failures, while the overall statement and line coverage reached 99.3%.

There are still a few areas that could be developed further as the API grows, particularly around transactions, ISBN verification, and authentication. However, these were not introduced as additional work during this testing cycle, since the focus was to verify the functionality currently implemented.

**Final result:** 60 automated tests passed, with 99.33% statement coverage.