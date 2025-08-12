@echo off
REM Super Research Writer Startup Script for Windows

REM Set default environment variables
set NODE_ENV=development
set LOG_LEVEL=debug
set ENABLE_LOCAL_MODE=true
set ENABLE_TELEMETRY=false

REM Load environment variables from .env file if it exists
if exist .env (
    echo Loading environment variables from .env file...
    for /f "tokens=*" %%a in (.env) do (
        set %%a
    )
)

REM Function to check if Docker is running
:check_docker
docker info > nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo Error: Docker is not running or not installed.
    echo Please start Docker and try again.
    exit /b 1
)
goto :eof

REM Function to check if Docker Compose is installed
:check_docker_compose
where docker-compose > nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo Error: Docker Compose is not installed.
    echo Please install Docker Compose and try again.
    exit /b 1
)
goto :eof

REM Function to build the application
:build_app
echo Building the Super Research Writer application...
call npm install
call npm run build
echo Build completed.
goto :eof

REM Function to start the application using Docker Compose
:start_docker
echo Starting the Super Research Writer services using Docker Compose...
docker-compose -f deployment/docker-compose.yml up -d
echo Services started. You can access the application at http://localhost:3000
goto :eof

REM Function to start the application locally
:start_local
echo Starting the Super Research Writer application locally...
call npm run dev
goto :eof

REM Function to stop all services
:stop_services
echo Stopping all Super Research Writer services...
docker-compose -f deployment/docker-compose.yml down
echo Services stopped.
goto :eof

REM Function to display help
:show_help
echo Super Research Writer Startup Script
echo.
echo Usage: run.bat [OPTION]
echo.
echo Options:
echo   build       Build the application
echo   start       Start all services using Docker Compose
echo   local       Start the application locally (without Docker)
echo   stop        Stop all services
echo   help        Display this help message
echo.
echo Examples:
echo   run.bat build       # Build the application
echo   run.bat start       # Start all services using Docker Compose
echo   run.bat local       # Start the application locally
echo   run.bat stop        # Stop all services
goto :eof

REM Main script logic
if "%1"=="" goto show_help
if "%1"=="build" (
    call :build_app
    exit /b 0
)
if "%1"=="start" (
    call :check_docker
    call :check_docker_compose
    call :start_docker
    exit /b 0
)
if "%1"=="local" (
    call :build_app
    call :start_local
    exit /b 0
)
if "%1"=="stop" (
    call :check_docker
    call :check_docker_compose
    call :stop_services
    exit /b 0
)
if "%1"=="help" (
    call :show_help
    exit /b 0
)

REM If we get here, the command was not recognized
call :show_help
exit /b 1