import React, { useCallback } from 'react';
import { Box, Typography, Paper, Divider, List, ListItem, ListItemText } from '@mui/material';
import { useDropzone } from 'react-dropzone';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ReactPlayer from 'react-player';

function VideoSection({ currentVideo, processingVideo, onFileUpload, history, onHistoryItemClick }) {
  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.webm']
    },
    maxFiles: 1
  });

  const videoToDisplay = processingVideo ? processingVideo.url : (currentVideo ? currentVideo.url : null);

  return (
    <Box className="video-section">
      {!videoToDisplay ? (
        <Paper
          {...getRootProps()}
          className="drop-zone"
          elevation={3}
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}
        >
          <input {...getInputProps()} />
          <CloudUploadIcon sx={{ fontSize: 60, color: isDragActive ? '#2196f3' : '#cccccc', mb: 2 }} />
          <Typography variant="h6" color="textSecondary" align="center">
            {isDragActive
              ? "Drop the video here..."
              : "Drag & drop a video file here, or click to select a file"}
          </Typography>
          <Typography variant="body2" color="textSecondary" align="center" sx={{ mt: 1 }}>
            Supports MP4, MOV, AVI, WebM
          </Typography>
        </Paper>
      ) : (
        <>
          <Paper className="video-player-container" elevation={3}>
            <ReactPlayer
              url={videoToDisplay}
              controls
              width="100%"
              height="100%"
              config={{
                file: {
                  attributes: {
                    controlsList: 'nodownload'
                  }
                }
              }}
            />
          </Paper>
          
          <Box mt={2}>
            <Typography variant="h6" gutterBottom>
              Edit History
            </Typography>
            <Divider sx={{ mb: 1 }} />
            
            {history.length === 0 ? (
              <Typography variant="body2" color="textSecondary">
                No edits yet. Use the chat to edit your video.
              </Typography>
            ) : (
              <List dense>
                {history.map((item) => (
                  <ListItem 
                    key={item.id} 
                    button 
                    onClick={() => onHistoryItemClick(item)}
                    sx={{
                      bgcolor: processingVideo && processingVideo.url === item.url ? 'rgba(0, 0, 0, 0.08)' : 'transparent',
                      borderRadius: 1,
                      mb: 0.5
                    }}
                  >
                    <ListItemText 
                      primary={`${item.operation}: ${item.command}`}
                      secondary={new Date(item.id).toLocaleTimeString()}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}

export default VideoSection;
