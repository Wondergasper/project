#!/bin/bash
# Script to start the backend server

echo "Starting RecycleLink Africa backend server..."

# Navigate to backend directory
cd backend

# Install dependencies if not already installed
npm install

# Start the development server
npm run dev