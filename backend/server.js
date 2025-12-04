require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { processVideoCommand } = require('./utils/videoProcessor');
const { analyzeCommand } = require('./utils/commandAnalyzer');

const app = express();
const PORT = process.env.PORT || 3001;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create output directory if it doesn't exist
const outputDir = path.join(__dirname, 'output');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Configure storage for uploaded files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));
app.use('/output', express.static(outputDir));

// Routes
app.post('/api/upload', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No video file uploaded' });
  }
  
  res.json({ 
    success: true, 
    message: 'Video uploaded successfully',
    file: {
      path: req.file.path,
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`
    }
  });
});

app.post('/api/process', async (req, res) => {
  try {
    const { command, videoPath } = req.body;
    
    if (!command || !videoPath) {
      return res.status(400).json({ error: 'Command and video path are required' });
    }
    
    // Analyze the command to determine what video operation to perform
    const operation = await analyzeCommand(command);
    
    // Process the video based on the determined operation
    const result = await processVideoCommand(operation, videoPath);
    
    res.json({ success: true, result });
  } catch (error) {
    console.error('Error processing video:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
