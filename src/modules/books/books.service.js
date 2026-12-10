import { pool } from "../../config/database.js";

// Retrieve all books
export const getAllBooks = async () => {
    const result = await pool.query(`
        SELECT
            id,
            isbn,
            title,
            description,
            price,
            publication_date,
            publisher_id,
            created_at,
            updated_at
        FROM books
        ORDER BY created_at DESC
    `);

    return result.rows;
};

// Retrieve a single book by ID
export const getBookById = async (id) => {
    const result = await pool.query(
        `
        SELECT
            id,
            isbn,
            title,
            description,
            price,
            publication_date,
            publisher_id,
            created_at,
            updated_at
        FROM books
        WHERE id = $1
        `,
        [id]
    );

    return result.rows[0] ?? null;
};

// Create a new book
export const createBook = async (bookData) => {
    const {
        isbn,
        title,
        description,
        price,
        publication_date,
        publisher_id,
    } = bookData;
    
    const result = await pool.query(
        `INSERT INTO books (
            isbn,
            title, 
            description, 
            price, 
            publication_date, 
            publisher_id
        ) 
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            isbn,
            title,
            description ?? null,
            price,
            publication_date ?? null,
            publisher_id ?? null,
        ]
    );

    return result.rows[0];
};

// Update an existing book
export const updateBook = async (id, bookData) => {
    const {
        isbn,
        title,
        description,
        price,
        publication_date,
        publisher_id,
    } = bookData;
    
    const result = await pool.query(
        `UPDATE books
        SET
            isbn = $1,
            title = $2,
            description = $3,
            price = $4,
            publication_date = $5,
            publisher_id = $6,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $7
        RETURNING *`,
        [
            isbn,
            title,
            description ?? null,
            price,
            publication_date ?? null,
            publisher_id ?? null,
            id,
        ]
    );

    return result.rows[0] ?? null;
};

// Delete an existing book
export const deleteBook = async (id) => {
    const result = await pool.query(
        `DELETE FROM books
        WHERE id = $1
        RETURNING *`,
        [id]
    );

    return result.rows[0] ?? null;
};