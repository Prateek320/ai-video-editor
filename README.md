# Video Editor Chatbot

A "cursor for video editing" application that allows users to edit videos using natural language commands through a chatbot interface.

## Features

- Upload and preview videos
- Process video editing commands using natural language
- Trim videos, change playback speed, add text overlays, and apply filters
- View editing history and switch between different edits
- Simple and intuitive chat interface

## Technologies Used

- **Frontend**: React, Material-UI, React Player, React Dropzone
- **Backend**: Node.js, Express, Fluent-FFmpeg
- **AI**: Anthropic Claude API for natural language processing

## Prerequisites

- Node.js (v14 or higher)
- FFmpeg installed on your system
- Anthropic API key

## Setup Instructions

1. Clone the repository
2. Install dependencies:

```bash
cd video-editor-chatbot
npm run install-all
```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Add your Anthropic API key to the `.env` file
   - Configure FFmpeg path if needed

4. Start the application:

```bash
npm start
```

This will start both the backend server and the React frontend.

5. Open your browser and navigate to `http://localhost:3000`

## Usage

1. Upload a video by dragging and dropping or clicking the upload area
2. Use the chat interface to send editing commands, such as:
   - "Trim the first 5 seconds"
   - "Speed up the video by 2x"
   - "Add text saying 'Hello World' at the bottom"
   - "Apply a grayscale filter"
3. View the edited video in the player
4. Access previous edits from the history panel

## Project Structure

- `/frontend`: React frontend application
- `/backend`: Node.js Express server
  - `/utils`: Helper utilities for video processing and command analysis
- `/backend/uploads`: Temporary storage for uploaded videos
- `/backend/output`: Storage for processed videos

## Development

To run the frontend and backend separately:

```bash
# Run backend only
npm run server

# Run frontend only
npm run client
```

## License

MIT
