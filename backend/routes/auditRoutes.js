const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');

// Route to get all audit logs
router.get('/', auditController.getAllLogs);

module.exports = router;