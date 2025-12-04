const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

// Set ffmpeg path if needed (uncomment and set if ffmpeg is not in PATH)
// ffmpeg.setFfmpegPath('/path/to/ffmpeg');

const outputDir = path.join(__dirname, '..', 'output');

/**
 * Process a video based on the command operation
 * @param {Object} operation - The operation object from command analyzer
 * @param {string} videoPath - Path to the input video
 * @returns {Object} Result object with output video path
 */
async function processVideoCommand(operation, videoPath) {
  console.log('Processing operation:', operation.operation);
  
  // Generate output filename
  const inputFilename = path.basename(videoPath);
  const outputFilename = `${path.parse(inputFilename).name}_${operation.operation}_${Date.now()}${path.parse(inputFilename).ext}`;
  const outputPath = path.join(outputDir, outputFilename);
  
  // Process based on operation type
  switch (operation.operation) {
    case 'trim':
      return await trimVideo(videoPath, outputPath, operation.params);
      
    case 'speed':
      return await changeVideoSpeed(videoPath, outputPath, operation.params);
      
    case 'add-text':
      return await addTextToVideo(videoPath, outputPath, operation.params);
      
    case 'add-filter':
      return await addFilterToVideo(videoPath, outputPath, operation.params);
      
    default:
      throw new Error(`Unsupported operation: ${operation.operation}`);
  }
}

/**
 * Trim a video to specified start and end times
 */
function trimVideo(inputPath, outputPath, params) {
  return new Promise((resolve, reject) => {
    const { startTime, endTime } = params;
    
    let command = ffmpeg(inputPath)
      .setStartTime(startTime)
      .outputOptions('-c copy'); // Use copy codec for faster processing
    
    // Add end time if it's not the end of the video
    if (endTime && endTime > 0) {
      command = command.setDuration(endTime - startTime);
    }
    
    command
      .output(outputPath)
      .on('end', () => {
        resolve({
          success: true,
          outputPath,
          url: `/output/${path.basename(outputPath)}`,
          operation: 'trim'
        });
      })
      .on('error', (err) => {
        console.error('Error trimming video:', err);
        reject(err);
      })
      .run();
  });
}

/**
 * Change video playback speed
 */
function changeVideoSpeed(inputPath, outputPath, params) {
  return new Promise((resolve, reject) => {
    const { factor } = params;
    
    // Calculate filter based on speed factor
    // setpts changes video speed, atempo changes audio speed
    const filterVideo = `setpts=${1/factor}*PTS`;
    let filterAudio = '';
    
    // Audio filter depends on factor (atempo only supports 0.5-2.0 range)
    if (factor >= 0.5 && factor <= 2.0) {
      filterAudio = `,atempo=${factor}`;
    } else if (factor > 2.0) {
      // Chain multiple atempo filters for higher factors
      const atempoCount = Math.min(Math.log2(factor), 3); // Max 3 atempo filters
      const atempoValue = Math.pow(factor, 1/atempoCount);
      filterAudio = Array(Math.floor(atempoCount))
        .fill(`,atempo=${atempoValue}`)
        .join('');
    }
    
    ffmpeg(inputPath)
      .videoFilters(filterVideo)
      .audioFilters(filterAudio.startsWith(',') ? filterAudio.substring(1) : filterAudio)
      .output(outputPath)
      .on('end', () => {
        resolve({
          success: true,
          outputPath,
          url: `/output/${path.basename(outputPath)}`,
          operation: 'speed'
        });
      })
      .on('error', (err) => {
        console.error('Error changing video speed:', err);
        reject(err);
      })
      .run();
  });
}

/**
 * Add text overlay to video
 */
function addTextToVideo(inputPath, outputPath, params) {
  return new Promise((resolve, reject) => {
    const { text, position = 'center', fontSize = 24, color = 'white' } = params;
    
    // Calculate position coordinates
    let x = '(w-text_w)/2'; // center default
    let y = '(h-text_h)/2';
    
    switch (position) {
      case 'top':
        y = '20';
        break;
      case 'bottom':
        y = 'h-text_h-20';
        break;
      case 'top-left':
        x = '20';
        y = '20';
        break;
      case 'top-right':
        x = 'w-text_w-20';
        y = '20';
        break;
      case 'bottom-left':
        x = '20';
        y = 'h-text_h-20';
        break;
      case 'bottom-right':
        x = 'w-text_w-20';
        y = 'h-text_h-20';
        break;
    }
    
    // Create drawtext filter
    const filter = `drawtext=text='${text}':fontsize=${fontSize}:fontcolor=${color}:x=${x}:y=${y}`;
    
    ffmpeg(inputPath)
      .videoFilters(filter)
      .output(outputPath)
      .on('end', () => {
        resolve({
          success: true,
          outputPath,
          url: `/output/${path.basename(outputPath)}`,
          operation: 'add-text'
        });
      })
      .on('error', (err) => {
        console.error('Error adding text to video:', err);
        reject(err);
      })
      .run();
  });
}

/**
 * Add visual filter to video
 */
function addFilterToVideo(inputPath, outputPath, params) {
  return new Promise((resolve, reject) => {
    const { filter } = params;
    let videoFilter;
    
    // Map common filter names to ffmpeg filters
    switch (filter) {
      case 'grayscale':
        videoFilter = 'colorchannelmixer=.3:.4:.3:0:.3:.4:.3:0:.3:.4:.3';
        break;
      case 'sepia':
        videoFilter = 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131';
        break;
      case 'negative':
        videoFilter = 'negate';
        break;
      case 'blur':
        videoFilter = 'boxblur=5:1';
        break;
      case 'sharpen':
        videoFilter = 'unsharp=5:5:1.5:5:5:0';
        break;
      default:
        videoFilter = filter; // Use custom filter string if provided
    }
    
    ffmpeg(inputPath)
      .videoFilters(videoFilter)
      .output(outputPath)
      .on('end', () => {
        resolve({
          success: true,
          outputPath,
          url: `/output/${path.basename(outputPath)}`,
          operation: 'add-filter'
        });
      })
      .on('error', (err) => {
        console.error('Error applying filter to video:', err);
        reject(err);
      })
      .run();
  });
}

module.exports = { processVideoCommand };
