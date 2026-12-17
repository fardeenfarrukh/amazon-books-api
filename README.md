# Amazon Books Backend API

A RESTful backend API for a simplified Amazon Books application, built with Node.js, Express.js, and PostgreSQL.

The project is designed to support core bookstore functionality, including book management, browsing, searching, inventory tracking, and customer features such as shopping carts, orders, and reviews.

The application follows a modular structure to keep the code organized, maintainable, and easy to extend as new features are introduced.

**GitHub Repository:** [amazon-books-api](https://github.com/fardeenfarrukh/amazon-books-api)

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend web framework |
| JavaScript (ES Modules) | Application development |
| PostgreSQL | Relational database |
| node-postgres (`pg`) | PostgreSQL database connectivity |
| dotenv | Environment variable management |
| Nodemon | Automatic server restarts during development |
| Node.js Test Runner | Automated testing |
| Supertest | HTTP-level API testing |
| c8 | Code coverage reporting |

## Project Structure

```txt
amazon-books-api/
├── database/
│   └── schema.sql
├── docs/
│   ├── adr/
│   │   └── ADR-001-bookstore-api-architecture.md
│   ├── diagrams/
│   │   └── database-erd.md
│   └── testing/
│       └── qa-test-report.md
├── scripts/
│   └── check-db-connection.js
├── src/
│   ├── config/
│   │   ├── env.js
│   │   └── database.js
│   ├── middleware/
│   │   ├── not-found.js
│   │   └── error-handler.js
│   ├── modules/
│   │   └── books/
│   │       ├── books.routes.js
│   │       ├── books.controller.js
│   │       └── books.service.js
│   ├── routes/
│   │   └── index.js
│   ├── app.js
│   └── server.js
├── tests/
│   ├── integration/
│   │   └── books/
│   │       └── books.api.test.js
│   └── unit/
│       ├── books/
│       │   ├── books.controller.test.js
│       │   └── books.service.test.js
│       └── middleware/
│           └── error-handler.test.js
├── coverage/
│   ├── index.html
│   └── lcov.info
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

Make sure the following are installed before setting up the project:

- Node.js 20 or later
- npm
- PostgreSQL
- Git

## Getting Started

### 1. Clone the Repository

Clone the project from GitHub:

```bash
git clone https://github.com/fardeenfarrukh/amazon-books-api.git
```

Navigate into the project directory:

```bash
cd amazon-books-api
```

### 2. Install Dependencies

Install the required dependencies:

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory of the project.

Use `.env.example` as a reference and configure the following variables:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=amazon_books
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
```

Replace `your_postgresql_password` with your local PostgreSQL password.

**Important:** Never commit your `.env` file or expose database credentials. The `.env` file is excluded through `.gitignore`.

### 4. Set Up the PostgreSQL Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE amazon_books;
```

Execute the SQL statements in the following file against the newly created database:

```text
database/schema.sql
```

This creates the initial database tables, relationships, and constraints.

#### Database Tables

| Table | Purpose |
|---|---|
| publishers | Stores publisher information |
| books | Stores book details and pricing |
| authors | Stores author information |
| book_authors | Connects books with their authors |
| categories | Stores book categories |
| book_categories | Connects books with their categories |
| inventory | Tracks available book quantities |

For the database entity relationship diagram, see:

`docs/diagrams/database-erd.md`

### 5. Start the Application

Start the development server using Nodemon:

```bash
npm run dev
```

This API will be available at:

```text
http://localhost:5000
```

To start the application without Nodemon:

```bash
npm start
```

## API Documentation

The API uses the following base URL:

```text
http://localhost:5000/api/v1
```

### Currently Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health` | Checks whether the API is running |
| GET | `/api/v1/books` | Retrieves all books |
| GET | `/api/v1/books/:id` | Retrieves a book by ID |
| POST | `/api/v1/books` | Creates a new book |
| PUT | `/api/v1/books/:id` | Updates an existing book |
| DELETE | `/api/v1/books/:id` | Deletes a book |

### Health Check

Send a GET request to:

``` text
http://localhost:5000/api/v1/health
```

Expected response:

```json
{
    "success": true,
    "message": "Amazon Books API is running!"
}
```

### Book Management

The Books module currently supports the five basic CRUD operations:

- **Create:** Add a new book to the database.
- **Read:** Retrieve all books or retrieve an individual book by ID.
- **Update:** Modify an existing book's information.
- **Delete:** Remove a book from the database.

#### Example: Create a Book

Send a POST request to:

```text
http://localhost:5000/api/v1/books
```

Request body:

```json
{
    "isbn": "9780132350884",
    "title": "Clean Code",
    "description": "A handbook of agile software craftsmanship.",
    "price": 35.99,
    "publication_date": "2008-08-01"
}
```

The `isbn`, `title`, and `price` fields are required. Other fields are optional.

#### Example: Update a Book

Send a PUT request to:

```text
http://localhost:5000/api/v1/books/BOOK_ID
```

Use the book's actual UUID in place of `BOOK_ID`.

The request body follows the same format as the create request.

#### Example: Delete a Book

Send a DELETE request to:

```text
http://localhost:5000/api/v1/books/BOOK_ID
```

No request body is required.

## Testing

The project uses the built-in Node.js test runner (node:test) for automated unit and integration testing.

The test suite covers:

- **Books Service:** Database query operations, returned records, missing records, and database error handling.
- **Books Controller:** HTTP responses, input validation, missing records, and service error handling.
- **Books API Integration:** CRUD operations, input validation, and interations with a dedicated PostgreSQL test database.
- **Error Handler:** HTTP status codes, PostgreSQL error handling, and protection against exposing internal error details.

### Run Automated Test

```bash
npm test
```

The automated tests use a separate PostgreSQL database named `amazon_books_test` to avoid affecting the development database.

### Code Coverage

Generate a code coverage report using `c8`:

```bash
npx c8 --all --include="src/**/*.js" --exclude="src/server.js" --reporter=text --reporter=lcov --reporter=html node --env-file=.env.test --test
```

The coverage report includes statement, branch, function, and line coverage. HTML and LCOV reports are generated in the `coverage/` directory.

### Database Connectivity Check

A separate database connectivity check is available:

```bash
node scripts/check-db-connection.js
```

This verifies that the application can successfully establish a connection to PostgreSQL.

For detailed test scenarios, execution results, coverage figures, and documented limitations, see:

`docs/testing/qa-test-report.md`

## Development Status

The project is being developed incrementally.

### Completed

- Initial Express.js application setup.
- Modular project directory structure.
- Environment variable configuration.
- PostgreSQL database setup and connectivity.
- Initial database schema containing seven tables.
- Database primary keys, foreign keys, and constraints.
- Database entity relationship diagram.
- Basic API health check endpoint.
- Centralized error-handling middleware.
- Not-found route handling.
- Initial Books module implementation.
- Book creation, retrieval, updating, and deletion endpoints.
- Manual testing of all five Books API endpoints using Postman.
- Automated unit tests for Books services and controllers.
- Automated integration tests using a dedicated PostgreSQL test database.
- API input validation and error-handling tests.
- Code coverage reporting.
- QA test report documenting test scenarios, results, and limitations.

### Planned

- Author and category management.
- Publisher management.
- Book search and filtering.
- Inventory management.
- Swagger / OpenAPI API documentation.
- Customer authentication and authorization.
- Shopping cart functionality.
- Order management and order history.
- Customer reviews and ratings.

## Architecture

The application follows a modular structure.

Features are organized into separate modules, while shared configuration, middleware, utilities, and routing are maintained independently.

Each module separates its responsibilities into:

- **Routes:** Define API endpoints and connect them to controllers.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain the business logic and database operations.

This approach keeps the application straightforward to develop and maintain while allowing additional functionality to be introduced without unnecessary architectural complexity.
