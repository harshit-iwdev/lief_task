#!/bin/bash

echo "🏥 Starting NHS Patient Notes System..."

# Check if database is running
echo "📊 Checking database status..."
if ! docker ps | grep -q "nhs-notes-postgres"; then
    echo "Starting PostgreSQL..."
    docker compose up postgres redis -d
    sleep 5
fi

# Start backend
echo "🔧 Starting backend server..."
cd backend
npm run start:dev &
BACKEND_PID=$!

# Wait for backend to start
sleep 5

# Start frontend
echo "🎨 Starting frontend server..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ NHS Patient Notes System is starting up!"
echo ""
echo "📱 Access points:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   API Docs: http://localhost:3001/api/docs"
echo ""
echo "🔑 Sample data has been loaded:"
echo "   - 2 doctors (Dr. Smith, Dr. Jones)"
echo "   - 2 patients (John Doe, Jane Smith)"
echo "   - 3 sample notes"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user to stop
wait 