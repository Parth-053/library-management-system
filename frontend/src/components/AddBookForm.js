import React, { useState } from 'react';
import axios from 'axios';
import { TextField, Button, Box } from '@mui/material';

const API_URL = 'http://localhost:5000/api/books';

function AddBookForm({ onBookAdded }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [copies, setCopies] = useState(1);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newBook = {
      title,
      author,
      isbn,
      available_copies: parseInt(copies, 10),
    };

    axios.post(API_URL, newBook)
      .then(response => {
        alert('Book added successfully!');
        // Clear form
        setTitle('');
        setAuthor('');
        setIsbn('');
        setCopies(1);
        // Tell the parent page to refresh
        onBookAdded();
      })
      .catch(error => {
        console.error('Error adding book:', error);
        alert('Error adding book. Check console.');
      });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <TextField
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="Author"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="ISBN"
        value={isbn}
        onChange={(e) => setIsbn(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="Available Copies"
        type="number"
        value={copies}
        onChange={(e) => setCopies(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <Button type="submit" variant="contained" color="primary" sx={{ mt: 2 }}>
        Add Book
      </Button>
    </Box>
  );
}

export default AddBookForm;