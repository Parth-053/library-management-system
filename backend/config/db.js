// backend/config/db.js

const mysql = require('mysql2/promise');

// Yahi hai aapka connection "bridge"
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', // XAMPP ka default user 'root' hota hai
    
    // YEH SABSE ZAROORI HAI:
    // XAMPP mein MySQL ka default password khaali (blank) hota hai
    password: '', 

    database: 'lms_db', // Database ka naam jo aapne banaya
    
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Is function ko baaki saari files (controllers) use karengi
module.exports = {
    query: async (text, params) => {
        // Yeh `[rows, fields]` format MySQL2 ka hai
        const [rows, fields] = await pool.execute(text, params);
        
        // Hum 'rows' ko return kar rahe hain taaki controller code simple rahe
        return { rows: rows, rowCount: rows.length };
    }
};