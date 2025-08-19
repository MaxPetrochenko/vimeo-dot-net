# MCP Jira Server

A Model Context Protocol (MCP) server that connects to on-premise Jira instances, providing read-only access to Jira data without project interaction requirements.

## Features

- **On-Premise Jira Support**: Designed specifically for self-hosted Jira instances
- **Read-Only Access**: No project creation or modification capabilities
- **MCP Protocol**: Implements the Model Context Protocol for AI model integration
- **Comprehensive Jira API**: Access to issues, projects, users, fields, and more
- **JQL Search**: Full JQL query support for advanced issue searching
- **Secure Authentication**: Basic authentication with username/password

## Prerequisites

- Node.js 18+ 
- Access to an on-premise Jira instance
- Valid Jira credentials (username/password)

## Installation

1. Clone or download this repository
2. Navigate to the project directory:
   ```bash
   cd mcp-jira-server
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Build the project:
   ```bash
   npm run build
   ```

## Configuration

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` with your Jira instance details:
   ```env
   JIRA_BASE_URL=https://your-jira-instance.com
   JIRA_USERNAME=your-username
   JIRA_PASSWORD=your-password
   JIRA_TIMEOUT=30000
   ```

### Configuration Options

- **JIRA_BASE_URL**: Your on-premise Jira instance URL (required)
- **JIRA_USERNAME**: Your Jira username (required)
- **JIRA_PASSWORD**: Your Jira password (required)
- **JIRA_API_TOKEN**: API token for token-based auth (optional)
- **JIRA_TIMEOUT**: Request timeout in milliseconds (default: 30000)

## Usage

### Starting the Server

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

### Available Tools

The MCP server provides the following tools:

1. **test_jira_connection** - Test connection to Jira instance
2. **get_current_user** - Get current user information
3. **get_projects** - Get all projects (read-only)
4. **search_issues** - Search for issues using JQL
5. **get_issue** - Get issue details by issue key
6. **get_server_info** - Get Jira server information
7. **get_fields** - Get available Jira fields
8. **get_issue_types** - Get available issue types
9. **get_statuses** - Get available statuses

### Example JQL Queries

```jql
# Find all open issues assigned to current user
assignee = currentUser() AND status != "Closed"

# Find high priority issues
priority = "High"

# Find issues created in the last week
created >= -1w

# Find issues with specific labels
labels in ("urgent", "bug")
```

## Integration with MCP Clients

This server can be integrated with any MCP-compatible client. The server communicates via stdio transport, making it suitable for integration with AI models and other MCP clients.

### Example Client Configuration

```json
{
  "mcpServers": {
    "jira": {
      "command": "node",
      "args": ["/path/to/mcp-jira-server/dist/index.js"],
      "env": {
        "JIRA_BASE_URL": "https://your-jira-instance.com",
        "JIRA_USERNAME": "your-username",
        "JIRA_PASSWORD": "your-password"
      }
    }
  }
}
```

## Security Considerations

- **Credentials**: Store credentials securely in environment variables
- **Network**: Ensure the server runs in a secure network environment
- **Access Control**: Use dedicated Jira accounts with minimal required permissions
- **HTTPS**: Always use HTTPS for production Jira instances

## Troubleshooting

### Connection Issues

1. **Verify URL**: Ensure `JIRA_BASE_URL` is correct and accessible
2. **Check Credentials**: Verify username and password are correct
3. **Network Access**: Ensure the server can reach your Jira instance
4. **Firewall**: Check if any firewalls are blocking the connection

### Authentication Issues

1. **Basic Auth**: This server uses basic authentication (username/password)
2. **API Tokens**: For enhanced security, consider using API tokens
3. **Account Status**: Ensure the Jira account is active and not locked

### Common Errors

- **401 Unauthorized**: Check username/password
- **403 Forbidden**: Verify user has necessary permissions
- **404 Not Found**: Check if the Jira instance URL is correct
- **Connection Timeout**: Increase `JIRA_TIMEOUT` value

## Development

### Project Structure

```
src/
├── types/          # TypeScript type definitions
├── services/       # Jira API service layer
├── mcpServer.ts    # MCP server implementation
└── index.ts        # Main entry point
```

### Building

```bash
# Development build with watch
npm run dev

# Production build
npm run build

# Run tests
npm test
```

### Adding New Tools

To add new Jira tools:

1. Add the tool definition in `mcpServer.ts`
2. Implement the tool logic in the `CallToolRequestSchema` handler
3. Add corresponding methods to `JiraService` if needed

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Verify your configuration matches the requirements
3. Check Jira instance logs for authentication/authorization issues
4. Ensure your Jira instance supports the REST API v2

## Contributing

Contributions are welcome! Please ensure:
- Code follows the existing style
- New features include appropriate tests
- Documentation is updated accordingly