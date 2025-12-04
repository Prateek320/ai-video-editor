import React, { useState, useRef } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Header from './components/Header';
import VideoSection from './components/VideoSection';
import ChatSection from './components/ChatSection';
import { Container, Snackbar, Alert, CircularProgress, Backdrop } from '@mui/material';
import axios from 'axios';

const theme = createTheme({
  palette: {
    primary: {
      main: '#3f51b5',
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#f5f5f5',
    },
  },
});

function App() {
  const [currentVideo, setCurrentVideo] = useState(null);
  const [processingVideo, setProcessingVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi! I'm your video editing assistant. Upload a video to get started.", sender: 'bot' }
  ]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [history, setHistory] = useState([]);
  
  const messagesEndRef = useRef(null);

  const handleFileUpload = async (file) => {
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('video', file);
      
      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setCurrentVideo({
        file,
        path: response.data.file.path,
        url: response.data.file.url
      });
      
      addMessage(`I've uploaded ${file.name}. What would you like to do with it?`, 'user');
      addMessage('Your video is ready! You can ask me to edit it, like "trim the first 5 seconds" or "speed up the video by 2x".', 'bot');
    } catch (error) {
      console.error('Error uploading file:', error);
      setSnackbar({
        open: true,
        message: 'Failed to upload video. Please try again.',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;
    
    addMessage(text, 'user');
    setLoading(true);
    
    if (!currentVideo) {
      addMessage("Please upload a video first.", 'bot');
      setLoading(false);
      return;
    }
    
    try {
      const response = await axios.post('/api/process', {
        command: text,
        videoPath: currentVideo.path
      });
      
      setProcessingVideo({
        url: response.data.result.url,
        operation: response.data.result.operation
      });
      
      setHistory(prev => [...prev, {
        id: Date.now(),
        operation: response.data.result.operation,
        url: response.data.result.url,
        command: text
      }]);
      
      addMessage(`I've ${getOperationText(response.data.result.operation)} your video. You can view it now or ask me to do something else.`, 'bot');
    } catch (error) {
      console.error('Error processing video:', error);
      addMessage("Sorry, I couldn't process that command. Please try something else.", 'bot');
    } finally {
      setLoading(false);
    }
  };

  const getOperationText = (operation) => {
    switch (operation) {
      case 'trim': return 'trimmed';
      case 'speed': return 'changed the speed of';
      case 'add-text': return 'added text to';
      case 'add-filter': return 'applied a filter to';
      default: return 'processed';
    }
  };

  const addMessage = (text, sender) => {
    const newMessage = {
      id: Date.now(),
      text,
      sender
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    // Scroll to bottom after message is added
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleHistoryItemClick = (item) => {
    setProcessingVideo({
      url: item.url,
      operation: item.operation
    });
    
    addMessage(`I've loaded your previous edit: "${item.command}"`, 'bot');
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box className="app-container">
        <Header />
        
        <Box className="chat-container">
          <VideoSection 
            currentVideo={currentVideo} 
            processingVideo={processingVideo}
            onFileUpload={handleFileUpload}
            history={history}
            onHistoryItemClick={handleHistoryItemClick}
          />
          
          <ChatSection 
            messages={messages} 
            onSendMessage={handleSendMessage}
            messagesEndRef={messagesEndRef}
          />
        </Box>
        
        <Snackbar 
          open={snackbar.open} 
          autoHideDuration={6000} 
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
            {snackbar.message}
          </Alert>
        </Snackbar>
        
        <Backdrop
          sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
          open={loading}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
      </Box>
    </ThemeProvider>
  );
}

export default App;
