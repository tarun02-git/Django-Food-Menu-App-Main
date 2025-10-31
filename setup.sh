#!/bin/bash

# AI-Powered Contract Drafting Tool Setup Script
# This script automates the setup and deployment of the contract drafting tool

set -e

echo "🚀 AI-Powered Contract Drafting Tool Setup"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}$1${NC}"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_status "Docker and Docker Compose are installed"
}

# Check if Node.js is installed
check_nodejs() {
    if ! command -v node &> /dev/null; then
        print_warning "Node.js is not installed. Installing Node.js..."
        # This would need to be adapted for different operating systems
        print_error "Please install Node.js manually from https://nodejs.org/"
        exit 1
    fi
    
    print_status "Node.js is installed"
}

# Setup environment variables
setup_env() {
    print_header "Setting up environment variables..."
    
    # Create .env file for backend
    if [ ! -f "standalone/backend/.env" ]; then
        cp standalone/backend/env.example standalone/backend/.env
        print_status "Created backend .env file"
        
        # Generate a random JWT secret
        JWT_SECRET=$(openssl rand -base64 32)
        sed -i "s/your-super-secret-jwt-key-change-this-in-production/$JWT_SECRET/" standalone/backend/.env
        
        print_warning "Please update the OPENAI_API_KEY in standalone/backend/.env"
    else
        print_status "Backend .env file already exists"
    fi
    
    # Create .env file for integrated version
    if [ ! -f "integrated/.env" ]; then
        cp integrated/env.example integrated/.env
        print_status "Created integrated .env file"
        
        print_warning "Please update the OPENAI_API_KEY in integrated/.env"
    else
        print_status "Integrated .env file already exists"
    fi
}

# Install dependencies
install_dependencies() {
    print_header "Installing dependencies..."
    
    # Install standalone dependencies
    if [ -d "standalone" ]; then
        cd standalone
        npm install
        print_status "Installed standalone dependencies"
        
        # Install backend dependencies
        cd backend
        npm install
        print_status "Installed backend dependencies"
        
        # Install frontend dependencies
        cd ../frontend
        npm install
        print_status "Installed frontend dependencies"
        
        cd ../..
    fi
    
    # Install integrated dependencies
    if [ -d "integrated" ]; then
        cd integrated
        npm install
        print_status "Installed integrated dependencies"
        cd ..
    fi
}

# Build Docker images
build_docker() {
    print_header "Building Docker images..."
    
    if [ -d "standalone" ]; then
        cd standalone
        
        # Build backend image
        docker build -t contract-drafter-backend ./backend
        print_status "Built backend Docker image"
        
        # Build frontend image
        docker build -t contract-drafter-frontend ./frontend
        print_status "Built frontend Docker image"
        
        cd ..
    fi
}

# Start services
start_services() {
    print_header "Starting services..."
    
    if [ -d "standalone" ]; then
        cd standalone
        
        # Start with Docker Compose
        docker-compose up -d
        print_status "Started services with Docker Compose"
        
        cd ..
    fi
}

# Check service health
check_health() {
    print_header "Checking service health..."
    
    # Wait for services to start
    sleep 10
    
    # Check backend health
    if curl -f http://localhost:5000/api/health &> /dev/null; then
        print_status "Backend is healthy"
    else
        print_warning "Backend health check failed"
    fi
    
    # Check frontend health
    if curl -f http://localhost:3000 &> /dev/null; then
        print_status "Frontend is healthy"
    else
        print_warning "Frontend health check failed"
    fi
    
    # Check MongoDB
    if docker exec contract-drafter-mongodb mongosh --eval "db.runCommand('ping')" &> /dev/null; then
        print_status "MongoDB is healthy"
    else
        print_warning "MongoDB health check failed"
    fi
}

# Display setup information
display_info() {
    print_header "Setup Complete!"
    echo ""
    echo "🎉 AI-Powered Contract Drafting Tool is now running!"
    echo ""
    echo "📱 Access the application:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend API: http://localhost:5000"
    echo "   Health Check: http://localhost:5000/api/health"
    echo ""
    echo "🔧 Management Commands:"
    echo "   View logs: docker-compose logs -f"
    echo "   Stop services: docker-compose down"
    echo "   Restart services: docker-compose restart"
    echo ""
    echo "⚠️  Important Notes:"
    echo "   1. Please update the OPENAI_API_KEY in the .env files"
    echo "   2. Default admin credentials: admin@example.com / password123"
    echo "   3. MongoDB data is persisted in Docker volumes"
    echo ""
    echo "📚 Documentation:"
    echo "   - README.md: General project information"
    echo "   - PROJECT_SUMMARY.md: Detailed implementation guide"
    echo "   - integrated/README.md: Integration guide for Advo AI"
}

# Main setup function
main() {
    print_header "Starting setup process..."
    
    # Check prerequisites
    check_docker
    check_nodejs
    
    # Setup environment
    setup_env
    
    # Install dependencies
    install_dependencies
    
    # Build Docker images
    build_docker
    
    # Start services
    start_services
    
    # Check health
    check_health
    
    # Display information
    display_info
}

# Run main function
main "$@" 