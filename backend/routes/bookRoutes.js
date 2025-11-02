const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');

// Routes for Books (fulfills Constraint #5: Add, delete, update)
router.post('/', bookController.createBook); // Add
router.get('/', bookController.getAllBooks); // Get
router.put('/:id', bookController.updateBook); // Update
router.delete('/:id', bookController.deleteBook); // Delete

module.exports = router;