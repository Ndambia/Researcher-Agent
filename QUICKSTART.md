# Super Research Writer Quick Start Guide

This guide will help you get the Super Research Writer framework up and running quickly using Docker Compose for local development.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/) installed on your system
- Git (to clone the repository)

## Step 1: Clone the Repository

```bash
git clone https://github.com/your-organization/super-research-writer.git
cd super-research-writer
```

## Step 2: Configure Environment Variables (Optional)

Create a `.env` file in the root directory to customize your configuration:

```bash
# .env
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
ENABLE_LOCAL_MODE=true
ENABLE_TELEMETRY=false
```

## Step 3: Start the Application

Run the following command to start all the services:

```bash
docker-compose -f deployment/docker-compose.yml up -d
```

This will start:
- The Super Research Writer application
- Qdrant vector database for RAG retrieval
- Ollama for local models (optional)
- MinIO for object storage (optional)

## Step 4: Access the Application

Once all services are up and running, you can access the application at:

- **Main Application**: http://localhost:3000
- **Vector Database UI**: http://localhost:6333/dashboard
- **MinIO Console**: http://localhost:9001 (login with minioadmin/minioadmin)

## Step 5: Install the VS Code Extension

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Click on "..." and select "Install from VSIX..."
4. Navigate to the `dist` folder and select the VSIX file
5. Reload VS Code when prompted

## Step 6: Using the Research Mode

1. Open a markdown file in VS Code
2. Click on the "Super Research Writer" icon in the sidebar
3. Select "Research Mode" from the mode selector
4. Start using the research tools:
   - Search for academic papers
   - Manage citations
   - Use research templates
   - Export bibliographies

## Stopping the Application

To stop all services:

```bash
docker-compose -f deployment/docker-compose.yml down
```

To stop all services and remove volumes (this will delete all data):

```bash
docker-compose -f deployment/docker-compose.yml down -v
```

## Troubleshooting

### Services Not Starting

Check the logs for any errors:

```bash
docker-compose -f deployment/docker-compose.yml logs
```

For a specific service:

```bash
docker-compose -f deployment/docker-compose.yml logs super-research-writer
```

### Reset the Vector Database

If you need to reset the vector database:

```bash
docker-compose -f deployment/docker-compose.yml down -v
docker-compose -f deployment/docker-compose.yml up -d
```

### Local Models Not Loading

If you're having issues with local models:

```bash
docker-compose -f deployment/docker-compose.yml restart ollama
```

Then check the logs:

```bash
docker-compose -f deployment/docker-compose.yml logs ollama
```

## Next Steps

- Check out the [User Guide](docs/user-guide.md) for detailed instructions
- Explore the [API Documentation](docs/api.md) for integration options
- Visit the [Developer Guide](docs/developer-guide.md) for customization options