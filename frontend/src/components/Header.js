import React from 'react';
import { AppBar, Toolbar, Typography, Box } from '@mui/material';
import MovieFilterIcon from '@mui/icons-material/MovieFilter';

function Header() {
  return (
    <AppBar position="static">
      <Toolbar>
        <MovieFilterIcon sx={{ mr: 2 }} />
        <Typography variant="h6" component="div">
          Video Editor Chatbot
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Typography variant="subtitle2" component="div">
          A cursor for video editing
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
