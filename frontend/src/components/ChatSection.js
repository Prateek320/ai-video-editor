import React, { useState } from 'react';
import { Box, TextField, IconButton, Paper, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';

function ChatSection({ messages, onSendMessage, messagesEndRef }) {
  const [input, setInput] = useState('');
  
  const handleSend = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };
  
  return (
    <Paper className="chat-section" elevation={3}>
      <Typography variant="h6" gutterBottom>
        Chat with AI Editor
      </Typography>
      
      <Box
        className="messages-container"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          p: 2,
          bgcolor: '#f8f8f8',
          borderRadius: 1,
          mb: 2
        }}
      >
        {messages.map((message) => (
          <Box
            key={message.id}
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              alignSelf: message.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '90%'
            }}
          >
            {message.sender === 'bot' && (
              <SmartToyIcon 
                sx={{ 
                  mr: 1, 
                  mt: 1, 
                  color: 'primary.main',
                  bgcolor: 'primary.light',
                  borderRadius: '50%',
                  p: 0.5,
                  fontSize: 24
                }} 
              />
            )}
            
            <Paper
              elevation={1}
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: message.sender === 'user' ? 'primary.light' : 'background.paper',
                ml: message.sender === 'user' ? 1 : 0,
                mr: message.sender === 'bot' ? 1 : 0,
              }}
            >
              <Typography variant="body1">
                {message.text}
              </Typography>
            </Paper>
            
            {message.sender === 'user' && (
              <PersonIcon 
                sx={{ 
                  ml: 1, 
                  mt: 1, 
                  color: 'secondary.main',
                  bgcolor: 'secondary.light',
                  borderRadius: '50%',
                  p: 0.5,
                  fontSize: 24
                }} 
              />
            )}
          </Box>
        ))}
        <div ref={messagesEndRef} />
      </Box>
      
      <Box
        component="form"
        onSubmit={handleSend}
        sx={{
          display: 'flex',
          gap: 1
        }}
      >
        <TextField
          fullWidth
          placeholder="Type a command like 'trim the first 5 seconds'..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          variant="outlined"
          size="small"
        />
        <IconButton 
          color="primary" 
          type="submit" 
          aria-label="send"
          sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } }}
        >
          <SendIcon />
        </IconButton>
      </Box>
    </Paper>
  );
}

export default ChatSection;
