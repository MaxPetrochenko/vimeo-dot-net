# Jira MCP Server for On-Premise Instances

This MCP (Model Context Protocol) server enables AI assistants to connect and interact with on-premise Jira Server/Data Center instances without requiring project-specific interactions.

## Features

- 🔍 **Search Issues**: Use JQL (Jira Query Language) to search for issues
- 📋 **Get Issue Details**: Retrieve comprehensive information about specific issues
- 📁 **List Projects**: View available projects (read-only access)
- 🔗 **Test Connection**: Verify connectivity and authentication
- 🔐 **Secure Authentication**: Uses Personal Access Tokens for secure API access
- 🐳 **Docker Support**: Easy deployment with Docker and Docker Compose

## Quick Start

### 1. Prerequisites

- Python 3.8+ or Docker
- Access to Jira Server/Data Center instance
- Personal Access Token from Jira

### 2. Generate Jira Personal Access Token

1. Log into your Jira Server/Data Center instance
2. Click your avatar → **Profile**
3. Navigate to **Personal Access Tokens**
4. Click **Create token**
5. Provide a name and expiry date
6. **Copy the token immediately** (it won't be shown again)

### 3. Setup Options

#### Option A: Python Setup

```bash
# Clone or download the files
# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# Edit .env with your Jira details

# Run setup script (optional)
python setup.py

# Start the MCP server
python jira_mcp_server.py
```

#### Option B: Docker Setup

```bash
# Setup environment
cp .env.example .env
# Edit .env with your Jira details

# Run with Docker Compose
docker-compose up
```

### 4. Configuration

Edit the `.env` file with your Jira instance details:

```env
JIRA_BASE_URL=https://your-jira-instance.company.com
JIRA_USERNAME=your.email@company.com
JIRA_API_TOKEN=your_personal_access_token_here
```

## Available MCP Tools

### 1. search_jira_issues
Search for Jira issues using JQL.

**Parameters:**
- `jql` (required): JQL query string
- `max_results` (optional): Maximum results to return (default: 50, max: 100)

**Example JQL queries:**
- `assignee = currentUser()` - Issues assigned to you
- `status = "In Progress"` - All in-progress issues
- `project = "MYPROJ" AND status != Done` - Open issues in specific project
- `created >= -7d` - Issues created in last 7 days

### 2. get_jira_issue
Get detailed information about a specific issue.

**Parameters:**
- `issue_key` (required): Issue key (e.g., "PROJ-123")

### 3. list_jira_projects
List all available projects (read-only access).

**Parameters:** None

### 4. test_jira_connection
Test the connection to Jira and get current user information.

**Parameters:** None

## Integration with AI Tools

### Claude Desktop (MCP Client)

Add the following to your Claude Desktop configuration:

```json
{
  "mcpServers": {
    "jira": {
      "command": "python",
      "args": ["/path/to/jira_mcp_server.py"],
      "env": {
        "JIRA_BASE_URL": "https://your-jira-instance.company.com",
        "JIRA_USERNAME": "your.email@company.com",
        "JIRA_API_TOKEN": "your_personal_access_token"
      }
    }
  }
}
```

### Other MCP Clients

The server uses stdio transport by default, making it compatible with most MCP clients. Configure your client to run the server with the appropriate environment variables.

## Security Considerations

- **Never commit your `.env` file** to version control
- **Store API tokens securely** and rotate them regularly
- **Use least-privilege access** - only grant necessary permissions to the API token
- **Monitor API usage** in your Jira instance
- **Use HTTPS** for all Jira communications

## Troubleshooting

### Common Issues

1. **Authentication Failed (401)**
   - Verify your username and API token
   - Ensure the API token hasn't expired
   - Check if your user account is active

2. **Access Forbidden (403)**
   - Verify your user has necessary permissions
   - Check if the API token has required scopes

3. **Connection Timeout**
   - Verify the Jira base URL is correct
   - Check network connectivity to your Jira instance
   - Ensure firewall rules allow the connection

4. **SSL Certificate Issues**
   - For self-signed certificates, you may need to configure SSL verification
   - Consider using your organization's CA certificates

### Debug Mode

Enable debug logging by setting the environment variable:
```bash
export PYTHONPATH=.
export LOG_LEVEL=DEBUG
python jira_mcp_server.py
```

## Supported Jira Versions

- Jira Server 8.14+
- Jira Data Center 8.14+

## API Rate Limits

The server respects Jira's API rate limits. For high-volume usage, consider:
- Implementing caching mechanisms
- Adding request throttling
- Using multiple API tokens for different operations

## Contributing

This is a basic implementation that can be extended with additional features:
- Issue creation and updates
- Comment management
- Attachment handling
- Workflow transitions
- Custom field support

## License

This implementation is provided as-is for educational and integration purposes.