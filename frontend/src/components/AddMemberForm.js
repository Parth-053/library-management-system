import React, { useState } from 'react';
import axios from 'axios';
import { TextField, Button, Box } from '@mui/material';

const API_URL = 'http://localhost:5000/api/members';

function AddMemberForm({ onMemberAdded }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    axios.post(API_URL, { name, email })
      .then(response => {
        alert('Member added successfully!');
        setName('');
        setEmail('');
        onMemberAdded();
      })
      .catch(error => {
        console.error('Error adding member:', error);
        alert('Error adding member: ' + error.response.data.error);
      });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <TextField
        label="Full Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <Button type="submit" variant="contained" color="primary" sx={{ mt: 2 }}>
        Add Member
      </Button>
    </Box>
  );
}

export default AddMemberForm;