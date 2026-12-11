# ADR-001: Adopt a Modular Monolith Architecture for the Amazon Books Backend API

- **Status:** Accepted
- **Date:** December 11, 2026

## 1. Context 

The Amazon Books Backend API is being developed to support the core functionality of a simplified online bookstore application.

The system needs to support book management, browsing, searching, inventory tracking, and future customer-facing features such as shopping carts, orders, and reviews.

The backend should straightforward to develop and maintain while providing a structure that can accommodate additional functionality as the application grows.

Since the project is being developed incrementally, the architecture should avoid unnecessary complexity while keeping individual responsibilities clearly separated.

## 2. Decision

We decided to use a **modular monolith architecture** built with Node.js and Express.js, using JavaScript ES Modules and postgreSQL as the relational database.

The application is organized into feature-based modules, with routes, controllers, and services separated by responsibility.

PostgreSQL database operations are handled through the `pg` (node-postgres) library.

The API follows REST conventions and uses versioned endpoints under `/api/v1`.

### Technology Selection

| Component | Selected Technology | Purpose |
|---|---|---|
| Runtime | Node.js | JavaScript runtime environment |
| Backend Framework | Express.js | HTTP routing and middleware |
| Language | JavaScript ES Modules | Application development |
| Database  | PostgreSQL | Relational data storage |
| Database Driver | node-postgres (`pg`) | Database connectivity and queries |
| Configuration | dotenv | Environment variable management |
| Development Tool | Nodemon | Automatic server restarts |

### Architecture Overview

The application separates its responsibilities into three main layers:

- **Routes:** Define API endpoints and connect them to controllers.
- **Controllers:** Handle incoming HTTP requests and construct responses.
- **Services:** Contain business logic and database operations.

The initial Books module follows this structure.

```mermaid
flowchart TD
    A[Client / API Consumer] --> B[Express Application]
    B --> C[API Routes]
    C --> D[Books Controller]
    D --> E[Books Service]
    E --> F[(PostgreSQL Database)]

    B --> G[Middleware]
    G --> H[Error Handling]
```

## 3. Alternatives Considered

| Option | Advantages | Disadvantages |
|---|---|---|
| Modular Monolith | Simple deployment, clear separation of responsibilities, easy to extend | Modules share the same application and deployment |
| Microservices | Independent deployment and scaling of services | Additional infrastructure, communication, and operational complexity |
| Prisma ORM | Simplifies database queries and provides schema-based tooling | Introduces an additional abstraction and ORM-specific workflow |
| Direct PostgreSQL Driver (`pg`) | Provides direct SQL access and control over database queries | Requires writing and maintaining SQL queries manually |

## 4. Rationale

A modular monolith was selected because the current application does not require independently deployed services. Keeping the functionality within one application reduces operational overhead while still allowing individual features to remain organized.

Node.js and Express.js were selected to provide a lightweight backend development environment using JavaScript. This also keeps the technology stack consistent across the application.

PostgreSQL was selected because the bookstore domain contains related entities such as books, authors, publishers, categories, and inventory. A relational database provides structured relationships, foriegn keys, and constraints to maintain data consistency.

The `pg` library was selected instead of introducing an ORM at this stage. Direct SQL provides visibility into database operations and allows queries to be written explicitly. An ORM can be reconsidered if database access becomes more complex.

## 5. Consequences

### Positive Consequences

- The application has a clear and understandable project structure.
- Features can be developed independently within their respective modules.
- Database relationships and constraints are managed by PostgreSQL.
- Direct SQL queries provide control over database operations.
- New functionality can be introduced without requiring a separate service for every feature.
- Centralized middleware provides a consistent approach to error handling and unknown routes.

### Trade-offs and Risks

- As the application grows, additional modules may require clearer boundaries and shared conventions.
- Direct SQL requires careful query maintenance and consistent use of parameterized queries.
- A single application means modules share the same deployment and runtime.
- Automated API tests are not yet implemented, so the current endpoints have primarily been verified through manual Postman testing.

These trade-offs are acceptable for the current project scope. The architecture can be revisited if the application's requirements or operational needs change.

## 6. Implementation Status

The initial architecture has been implemented with the following components:

- Node.js and Express.js application setup.
- Modular project directory structure.
- PostgreSQL database configuration and connectivity.
- Initial database schema containing seven tables.
- Database entity relationship diagram.
- Versioned API routing under `/api/v1`.
- Centralized error-handling and not-found middleware.
- Initial Books module wiht routes, controllers, and services.
- Create, retrieve, update, and delete book operations.
- Manual testing of all five Books API endpoints using Postman.

Additional modules, including author management, category management, inventory, search, authentication, orders, and reviews, remain planned.

## 7. References 

- [Node.js Documentation](https://nodejs.org/docs/latest/api/)
- [Express.js Documentation](https://expressjs.com/)
- [PostgresSQL Documentation](https://www.postgresql.org/docs/)
- [node-postgres Documentation](https://node-postgres.com/)

---

## Changelog

| Date | Description |
|---|---|
| December 11, 2026 | Initial ADR documenting the backend architecture and technology decisions. |