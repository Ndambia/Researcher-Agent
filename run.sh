#!/bin/bash
# Super Research Writer Startup Script

# Set default environment variables
export NODE_ENV=${NODE_ENV:-development}
export LOG_LEVEL=${LOG_LEVEL:-debug}
export ENABLE_LOCAL_MODE=${ENABLE_LOCAL_MODE:-true}
export ENABLE_TELEMETRY=${ENABLE_TELEMETRY:-false}

# Load environment variables from .env file if it exists
if [ -f .env ]; then
  echo "Loading environment variables from .env file..."
  export $(grep -v '^#' .env | xargs)
fi

# Function to check if Docker is running
check_docker() {
  if ! docker info > /dev/null 2>&1; then
    echo "Error: Docker is not running or not installed."
    echo "Please start Docker and try again."
    exit 1
  fi
}

# Function to check if Docker Compose is installed
check_docker_compose() {
  if ! command -v docker-compose > /dev/null 2>&1; then
    echo "Error: Docker Compose is not installed."
    echo "Please install Docker Compose and try again."
    exit 1
  fi
}

# Function to build the application
build_app() {
  echo "Building the Super Research Writer application..."
  npm install
  npm run build
  echo "Build completed."
}

# Function to start the application using Docker Compose
start_docker() {
  echo "Starting the Super Research Writer services using Docker Compose..."
  docker-compose -f deployment/docker-compose.yml up -d
  echo "Services started. You can access the application at http://localhost:3000"
}

# Function to start the application locally
start_local() {
  echo "Starting the Super Research Writer application locally..."
  npm run dev
}

# Function to stop all services
stop_services() {
  echo "Stopping all Super Research Writer services..."
  docker-compose -f deployment/docker-compose.yml down
  echo "Services stopped."
}

# Function to display help
show_help() {
  echo "Super Research Writer Startup Script"
  echo ""
  echo "Usage: ./run.sh [OPTION]"
  echo ""
  echo "Options:"
  echo "  build       Build the application"
  echo "  start       Start all services using Docker Compose"
  echo "  local       Start the application locally (without Docker)"
  echo "  stop        Stop all services"
  echo "  help        Display this help message"
  echo ""
  echo "Examples:"
  echo "  ./run.sh build       # Build the application"
  echo "  ./run.sh start       # Start all services using Docker Compose"
  echo "  ./run.sh local       # Start the application locally"
  echo "  ./run.sh stop        # Stop all services"
}

# Main script logic
case "$1" in
  build)
    build_app
    ;;
  start)
    check_docker
    check_docker_compose
    start_docker
    ;;
  local)
    build_app
    start_local
    ;;
  stop)
    check_docker
    check_docker_compose
    stop_services
    ;;
  help|*)
    show_help
    ;;
esac

exit 0