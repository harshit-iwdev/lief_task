#!/bin/bash

# NHS Patient Notes System Setup Script
echo "🏥 NHS Patient Notes System Setup"
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

echo "✅ Docker is installed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create environment files if they don't exist
echo "🔧 Setting up environment files..."

if [ ! -f "backend/.env" ]; then
    cat > backend/.env << EOF
DATABASE_URL="postgresql://nhs_user:nhs_password@localhost:5432/nhs_notes"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=3001
EOF
    echo "✅ Created backend/.env"
fi

if [ ! -f "frontend/.env.local" ]; then
    cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:3001
EOF
    echo "✅ Created frontend/.env.local"
fi

# Start PostgreSQL and Redis
echo "🐳 Starting PostgreSQL and Redis..."
docker-compose up postgres redis -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Run database migrations
echo "🗄️ Running database migrations..."
cd backend
npm run db:migrate

# Seed database with sample data
echo "🌱 Seeding database with sample data..."
npm run db:seed
cd ..

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "🚀 To start the application:"
echo "   npm run dev"
echo ""
echo "📱 Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   API Docs: http://localhost:3001/api/docs"
echo ""
echo "🔑 Sample login credentials:"
echo "   Email: dr.smith@nhs.uk"
echo "   Password: password123"
echo ""
echo "📚 For more information, see the README.md file" 