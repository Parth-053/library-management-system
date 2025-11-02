const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loanController');

// Route to get all active loans (not returned)
router.get('/active', loanController.getActiveLoans);

// Route to issue a book (calls the PROCEDURE)
router.post('/issue', loanController.issueBook);

// Route to return a book (calls the PROCEDURE)
router.put('/return/:id', loanController.returnBook);

// Route to get overdue report (calls the FUNCTION with CURSOR)
router.get('/overdue', loanController.getOverdueReport);

// Route to get all staff (to populate dropdowns)
router.get('/staff', loanController.getAllStaff);

module.exports = router;