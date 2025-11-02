// backend/controllers/bookController.js
const db = require('../config/db');

// GET all books (Yeh SELECT hai, isliye raw query theek hai)
exports.getAllBooks = async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM Books ORDER BY title');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST (create) a new book (*** UPDATED ***)
exports.createBook = async (req, res) => {
    const { title, author, isbn, available_copies } = req.body;
    try {
        // Ab hum raw INSERT ki jagah procedure CALL kar rahe hain
        const query = 'CALL sp_AddNewBook(?, ?, ?, ?)';
        const { rows } = await db.query(query, [title, author, isbn, available_copies]);

        // Procedure se naya ID milta hai
        const newBook = {
            book_id: rows[0][0].book_id, // MySQL procedure results nested hote hain
            title: title,
            author: author,
            isbn: isbn,
            available_copies: available_copies
        };
        res.status(201).json(newBook);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PUT (update) a book (*** UPDATED ***)
exports.updateBook = async (req, res) => {
    const { id } = req.params;
    const { title, author, available_copies } = req.body;
    try {
        // Raw UPDATE ki jagah procedure CALL
        const query = 'CALL sp_UpdateBook(?, ?, ?, ?)';
        await db.query(query, [id, title, author, available_copies]);
        
        res.status(200).json({ book_id: id, title, author, available_copies });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE a book (*** UPDATED ***)
exports.deleteBook = async (req, res) => {
    const { id } = req.params;
    try {
        // Raw DELETE ki jagah procedure CALL
        await db.query('CALL sp_DeleteBook(?)', [id]);
        res.status(204).send(); 
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};