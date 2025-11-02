// backend/controllers/auditController.js
const db = require('../config/db');

exports.getAllLogs = async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM AuditLog ORDER BY action_timestamp DESC');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};