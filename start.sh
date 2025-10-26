#!/bin/bash

echo "Starting DeCharge Development Environment..."
echo

echo "[1/3] Starting Mock API Server..."
cd server && npm start &
API_PID=$!

echo "[2/3] Waiting for API server to start..."
sleep 3

echo "[3/3] Starting Next.js Frontend..."
cd ../app && npm run dev &
FRONTEND_PID=$!

echo
echo "DeCharge is starting up!"
echo "- API Server: http://localhost:3001"
echo "- Frontend: http://localhost:3000"
echo
echo "Press Ctrl+C to stop all services..."

# Function to cleanup background processes
cleanup() {
    echo
    echo "Stopping services..."
    kill $API_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for user to stop
wait





