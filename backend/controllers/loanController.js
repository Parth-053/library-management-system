// backend/controllers/loanController.js
const db = require('../config/db');

// POST /issue - Issue a book
exports.issueBook = async (req, res) => {
    const { member_id, book_id, staff_id } = req.body;
    try {
        // `?` placeholders use karein
        await db.query('CALL sp_IssueBook(?, ?, ?)', [member_id, book_id, staff_id]);
        res.status(201).json({ message: 'Book issued successfully!' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// PUT /return/:id - Return a book
exports.returnBook = async (req, res) => {
    const { id } = req.params; // loan_id
    try {
        // `?` placeholder use karein
        await db.query('CALL sp_ReturnBook(?)', [id]);
        res.status(200).json({ message: 'Book returned successfully!' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// GET /active - Get all active loans
exports.getActiveLoans = async (req, res) => {
    try {
        const query = `
            SELECT l.loan_id, m.name AS member_name, b.title AS book_title, l.issue_date, l.due_date
            FROM Loans l
            JOIN Members m ON l.member_id = m.member_id
            JOIN Books b ON l.book_id = b.book_id
            WHERE l.return_date IS NULL
            ORDER BY l.due_date ASC;
        `;
        const { rows } = await db.query(query);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /overdue - Get overdue report
exports.getOverdueReport = async (req, res) => {
    try {
        // Procedure call syntax same hai
        const { rows } = await db.query('CALL sp_GetOverdueBooksReport()');
        res.status(200).json(rows[0]); // MySQL procedures results ko ek nested array mein return karti hain
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /staff - Get all staff
exports.getAllStaff = async (req, res) => {
     try {
        const { rows } = await db.query('SELECT * FROM Staff');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};