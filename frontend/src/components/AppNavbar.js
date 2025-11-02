import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import HistoryIcon from '@mui/icons-material/History'; // NEW ICON

function AppNavbar() {
  return (
    <AppBar position="static">
      <Toolbar>
        <LibraryBooksIcon sx={{ mr: 2 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Library Management System
        </Typography>
        <Box>
          <Button color="inherit" component={RouterLink} to="/books">
            Books
          </Button>
          <Button color="inherit" component={RouterLink} to="/members">
            Members
          </Button>
          <Button color="inherit" component={RouterLink} to="/loans">
            Loans
          </Button>
          {/* NEW AUDIT LOG BUTTON */}
          <Button 
            color="inherit" 
            component={RouterLink} 
            to="/audit"
            startIcon={<HistoryIcon />} 
          >
            Audit Log
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default AppNavbar;