import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Container, CssBaseline } from '@mui/material';
import AppNavbar from './components/AppNavbar'; // Aapki file
import BooksPage from './pages/BooksPage';     // Aapki file
import MembersPage from './pages/MembersPage'; // Aapki file
import LoansPage from './pages/LoansPage';     // Aapki file
import AuditLogPage from './pages/AuditLogPage'; // Aapki file

function App() {
  return (
    <Router>
      <CssBaseline /> {/* CSS ko reset karta hai */}
      <AppNavbar />
      <Container maxWidth="lg" sx={{ marginTop: '2rem' }}>
        <Routes>
          {/* Navbar ke har link ke liye ek route */}
          <Route path="/books" element={<BooksPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route path="/audit" element={<AuditLogPage />} />
          
          {/* Default page */}
          <Route path="/" element={<BooksPage />} /> 
        </Routes>
      </Container>
    </Router>
  );
}

export default App;