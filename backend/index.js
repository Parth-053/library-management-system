const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Import routes
const bookRoutes = require('./routes/bookRoutes');
const memberRoutes = require('./routes/memberRoutes'); 
const loanRoutes = require('./routes/loanRoutes');     
const auditRoutes = require('./routes/auditRoutes'); // NEW

// Middleware
app.use(cors()); 
app.use(express.json()); 

// API Routes
app.use('/api/books', bookRoutes);
app.use('/api/members', memberRoutes); 
app.use('/api/loans', loanRoutes);     
app.use('/api/audit', auditRoutes); // NEW

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});