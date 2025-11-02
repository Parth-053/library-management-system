import React from 'react';
import MemberList from '../components/MemberList';
import AddMemberForm from '../components/AddMemberForm';
import { Grid, Typography, Paper, Divider } from '@mui/material';

function MembersPage() {
  const [refresh, setRefresh] = React.useState(false);

  const handleMemberAdded = () => {
    setRefresh(!refresh);
  };

  return (
    <Grid container spacing={3}>
      {/* Add Member Form */}
      <Grid item xs={12} md={4}>
        <Paper sx={{ padding: 2 }}>
          <Typography variant="h6" gutterBottom>
            Add New Member
          </Typography>
          <AddMemberForm onMemberAdded={handleMemberAdded} />
        </Paper>
      </Grid>
      
      {/* Member List */}
      <Grid item xs={12} md={8}>
        <Paper sx={{ padding: 2 }}>
          <Typography variant="h6" gutterBottom>
            Library Members
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <MemberList key={refresh} /> {/* key={refresh} makes it re-render */}
        </Paper>
      </Grid>
    </Grid>
  );
}

export default MembersPage;