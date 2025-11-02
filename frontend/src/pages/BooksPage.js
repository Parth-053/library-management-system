import React from 'react';
import BookList from '../components/BookList';
import AddBookForm from '../components/AddBookForm';
import { Grid, Typography, Paper, Divider } from '@mui/material';

function BooksPage() {
  // This state is to refresh the list when a new book is added
  const [refresh, setRefresh] = React.useState(false);

  const handleBookAdded = () => {
    setRefresh(!refresh);
  };

  return (
    <Grid container spacing={3}>
      {/* Add Book Form */}
      <Grid item xs={12} md={4}>
        <Paper sx={{ padding: 2 }}>
          <Typography variant="h6" gutterBottom>
            Add New Book
          </Typography>
          <AddBookForm onBookAdded={handleBookAdded} />
        </Paper>
      </Grid>
      
      {/* Book List */}
      <Grid item xs={12} md={8}>
        <Paper sx={{ padding: 2 }}>
          <Typography variant="h6" gutterBottom>
            Available Books
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <BookList key={refresh} /> {/* key={refresh} makes it re-render */}
        </Paper>
      </Grid>
    </Grid>
  );
}

export default BooksPage;