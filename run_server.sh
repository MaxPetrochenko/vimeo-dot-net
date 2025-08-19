#!/bin/bash

# Jira MCP Server Startup Script
# This script helps start the MCP server with proper environment setup

set -e

echo "🚀 Starting Jira MCP Server..."

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found!"
    echo "📝 Please copy .env.example to .env and configure your Jira details:"
    echo "   cp .env.example .env"
    echo "   # Then edit .env with your Jira configuration"
    exit 1
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Validate required environment variables
if [ -z "$JIRA_BASE_URL" ] || [ -z "$JIRA_USERNAME" ] || [ -z "$JIRA_API_TOKEN" ]; then
    echo "❌ Missing required environment variables in .env file:"
    echo "   JIRA_BASE_URL, JIRA_USERNAME, JIRA_API_TOKEN"
    exit 1
fi

echo "🔗 Connecting to: $JIRA_BASE_URL"
echo "👤 Username: $JIRA_USERNAME"
echo "🔑 API Token: [CONFIGURED]"

# Check if Python dependencies are installed
if ! python -c "import mcp, aiohttp" 2>/dev/null; then
    echo "📦 Installing dependencies..."
    pip install -r requirements.txt
fi

# Start the MCP server
echo "▶️  Starting MCP server..."
python jira_mcp_server.py