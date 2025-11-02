// backend/controllers/memberController.js
const db = require('../config/db');

// GET all members (Yeh SELECT hai, isliye raw query theek hai)
exports.getAllMembers = async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM Members ORDER BY name');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST (create) a new member (*** UPDATED ***)
exports.createMember = async (req, res) => {
    const { name, email } = req.body;
    try {
        // Raw INSERT ki jagah procedure CALL
        const query = 'CALL sp_AddNewMember(?, ?)';
        const { rows } = await db.query(query, [name, email]);
        
        // Naya object return karein
        const newMember = {
            member_id: rows.insertId, // AddNewMember INSERT use karta hai, isliye insertId milega
            name: name,
            email: email
        };
        res.status(201).json(newMember);

    } catch (error) {
        // MySQL procedure se custom error
        if (error.message.includes('already exists')) {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
    }
};

// DELETE a member (*** UPDATED ***)
exports.deleteMember = async (req, res) => {
    const { id } = req.params;
    try {
        // Raw DELETE ki jagah procedure CALL
        await db.query('CALL sp_DeleteMember(?)', [id]);
        res.status(204).send(); 
    } catch (error) {
        res.status(500).json({ error: "Cannot delete member. They may have outstanding loans. " + error.message });
    }
};