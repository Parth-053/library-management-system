const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');

// Routes for Members (Constraint #5)
router.post('/', memberController.createMember); // Add
router.get('/', memberController.getAllMembers); // Get
router.delete('/:id', memberController.deleteMember); // Delete

module.exports = router;