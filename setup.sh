#!/bin/bash

echo "Setting up Video Editor Chatbot..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if FFmpeg is installed
if ! command -v ffmpeg &> /dev/null; then
    echo "Warning: FFmpeg is not installed or not in PATH. The application requires FFmpeg for video processing."
    echo "Please install FFmpeg and make sure it's in your PATH."
    
    # Provide installation instructions based on platform
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "For macOS, you can install FFmpeg using Homebrew:"
        echo "  brew install ffmpeg"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo "For Ubuntu/Debian, you can install FFmpeg using apt:"
        echo "  sudo apt-get update && sudo apt-get install ffmpeg"
    elif [[ "$OSTYPE" == "msys"* || "$OSTYPE" == "cygwin"* ]]; then
        echo "For Windows, you can download FFmpeg from https://ffmpeg.org/download.html"
    fi
fi

# Install backend dependencies
echo "Installing backend dependencies..."
npm install

# Create required directories
mkdir -p backend/uploads
mkdir -p backend/output

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend && npm install
cd ..

# Check if .env file exists, create if not
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env 2>/dev/null || echo "PORT=3001\nANTHROPIC_API_KEY=your-api-key-here" > .env
    echo "Please edit .env file and add your Anthropic API key"
fi

echo "Setup complete! You can now start the application with:"
echo "  npm start"
