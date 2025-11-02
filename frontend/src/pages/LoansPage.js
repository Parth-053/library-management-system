import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Grid, Paper, Typography, Box, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  CircularProgress, Autocomplete
} from '@mui/material';

// Autocomplete Material-UI ka ek component hai jo dropdowns ke liye accha hai
// (Yeh <select> ka advanced version hai)

function LoansPage() {
  // Data state
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]); // Only available books
  const [staff, setStaff] = useState([]);
  const [activeLoans, setActiveLoans] = useState([]);
  const [overdueReport, setOverdueReport] = useState([]);

  // Form state
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  
  // Loading/Refresh state
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  // Initial data loading
  useEffect(() => {
    setLoading(true);
    const fetchAllData = async () => {
      try {
        // Parallel requests
        const [membersRes, booksRes, staffRes, loansRes, overdueRes] = await Promise.all([
          axios.get('http://localhost:5000/api/members'),
          axios.get('http://localhost:5000/api/books'),
          axios.get('http://localhost:5000/api/loans/staff'),
          axios.get('http://localhost:5000/api/loans/active'),
          axios.get('http://localhost:5000/api/loans/overdue')
        ]);
        
        setMembers(membersRes.data);
        // Only show books that are available
        setBooks(booksRes.data.filter(book => book.available_copies > 0));
        setStaff(staffRes.data);
        setActiveLoans(loansRes.data);
        setOverdueReport(overdueRes.data);
        
      } catch (error) {
        console.error("Error fetching data:", error);
        alert("Error loading page data.");
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, [refresh]); // Re-run when 'refresh' state changes

  const handleIssueBook = (e) => {
    e.preventDefault();
    if (!selectedMember || !selectedBook || !selectedStaff) {
      alert("Please select a member, book, and staff member.");
      return;
    }

    const issueData = {
      member_id: selectedMember.member_id,
      book_id: selectedBook.book_id,
      staff_id: selectedStaff.staff_id
    };

    axios.post('http://localhost:5000/api/loans/issue', issueData)
      .then(response => {
        alert("Book Issued!");
        // Reset form and trigger refresh
        setSelectedMember(null);
        setSelectedBook(null);
        setSelectedStaff(null);
        setRefresh(!refresh); 
      })
      .catch(error => {
        console.error("Error issuing book:", error);
        alert("Error: " + error.response.data.error); // Show error from backend
      });
  };

  const handleReturnBook = (loan_id) => {
    axios.put(`http://localhost:5000/api/loans/return/${loan_id}`)
      .then(response => {
        alert("Book Returned!");
        setRefresh(!refresh); // Trigger refresh
      })
      .catch(error => {
        console.error("Error returning book:", error);
        alert("Error: " + error.response.data.error);
      });
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Grid container spacing={3}>
      
      {/* 1. Issue Book Form */}
      <Grid item xs={12} md={4}>
        <Paper sx={{ padding: 2 }}>
          <Typography variant="h6" gutterBottom>Issue Book</Typography>
          <Box component="form" onSubmit={handleIssueBook}>
            <Autocomplete
              value={selectedMember}
              onChange={(event, newValue) => setSelectedMember(newValue)}
              options={members}
              getOptionLabel={(option) => option.name} // Show 'name' in dropdown
              renderInput={(params) => <TextField {...params} label="Select Member" margin="normal" />}
            />
            <Autocomplete
              value={selectedBook}
              onChange={(event, newValue) => setSelectedBook(newValue)}
              options={books} // Only shows available books
              getOptionLabel={(option) => option.title} // Show 'title'
              renderInput={(params) => <TextField {...params} label="Select Book" margin="normal" />}
            />
             <Autocomplete
              value={selectedStaff}
              onChange={(event, newValue) => setSelectedStaff(newValue)}
              options={staff}
              getOptionLabel={(option) => option.name} // Show 'name'
              renderInput={(params) => <TextField {...params} label="Select Staff" margin="normal" />}
            />
            <Button type="submit" variant="contained" color="primary" sx={{ mt: 2 }} fullWidth>
              Issue Book
            </Button>
          </Box>
        </Paper>
      </Grid>

      {/* 2. Active Loans List */}
      <Grid item xs={12} md={8}>
        <Paper sx={{ padding: 2 }}>
          <Typography variant="h6" gutterBottom>Active Loans</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Book Title</TableCell>
                  <TableCell>Member</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {activeLoans.map((loan) => (
                  <TableRow key={loan.loan_id}>
                    <TableCell>{loan.book_title}</TableCell>
                    <TableCell>{loan.member_name}</TableCell>
                    <TableCell>{new Date(loan.due_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button 
                        variant="contained" 
                        color="secondary" 
                        size="small"
                        onClick={() => handleReturnBook(loan.loan_id)}
                      >
                        Return
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>
      
      {/* 3. Overdue Report */}
      <Grid item xs={12}>
        <Paper sx={{ padding: 2, mt: 2 }}>
          <Typography variant="h6" gutterBottom>Overdue Books Report (from Cursor)</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Member Name</TableCell>
                  <TableCell>Book Title</TableCell>
                  <TableCell align="right">Days Overdue</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {overdueReport.map((report, index) => (
                  <TableRow key={index} sx={{ backgroundColor: '#fff0f0' }}>
                    <TableCell>{report.member_name}</TableCell>
                    <TableCell>{report.book_title}</TableCell>
                    <TableCell align="right">{report.days_overdue}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>

    </Grid>
  );
}

export default LoansPage;