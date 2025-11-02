import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, CircularProgress, Typography, Box
} from '@mui/material';

const API_URL = 'http://localhost:5000/api/audit';

function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Component mount hone par logs fetch karein
    axios.get(API_URL)
      .then(response => {
        setLogs(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching audit logs:', error);
        setLoading(false);
      });
  }, []); // Empty array matlab yeh sirf ek baar run hoga

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper sx={{ padding: 2 }}>
      <Typography variant="h6" gutterBottom>
        System Audit Log (Trigger Demo)
      </Typography>
      <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
        This log shows actions captured by database triggers. New entries are added automatically when you add a new member.
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell>Log ID</TableCell>
              <TableCell>Action Description (from Trigger)</TableCell>
              <TableCell>Timestamp</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3}>
                  <Typography textAlign="center">No audit logs found. Try adding a new member!</Typography>
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.log_id}>
                  <TableCell>{log.log_id}</TableCell>
                  <TableCell>{log.action_description}</TableCell>
                  <TableCell>{new Date(log.action_timestamp).toLocaleString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

export default AuditLogPage;