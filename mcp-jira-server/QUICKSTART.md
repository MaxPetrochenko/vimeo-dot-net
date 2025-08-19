# Quick Start Guide

Get your MCP Jira Server running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Access to an on-premise Jira instance
- Jira username and password

## Quick Setup

1. **Clone and navigate to the project:**
   ```bash
   cd mcp-jira-server
   ```

2. **Run the setup script:**
   ```bash
   ./scripts/setup.sh
   ```

3. **Configure your Jira connection:**
   ```bash
   # Edit the .env file with your details
   nano .env
   ```

   Set these values:
   ```env
   JIRA_BASE_URL=https://your-jira-instance.com
   JIRA_USERNAME=your-username
   JIRA_PASSWORD=your-password
   ```

4. **Start the server:**
   ```bash
   # Development mode
   npm run dev
   
   # Or production mode
   npm start
   ```

## Test Your Connection

The server will automatically test the connection when it starts. You should see:
```
Starting Jira MCP Server...
Successfully connected to Jira instance!
Jira MCP Server is running and ready to accept connections.
```

## Available Tools

Once running, your MCP client can use these tools:

- `test_jira_connection` - Verify connection
- `get_current_user` - Get user info
- `get_projects` - List all projects
- `search_issues` - Search with JQL
- `get_issue` - Get specific issue details

## Example JQL Queries

```jql
# Find your assigned issues
assignee = currentUser()

# Find high priority issues
priority = "High"

# Find recent issues
created >= -1w
```

## Troubleshooting

**Connection failed?**
- Check your Jira URL is correct
- Verify username/password
- Ensure network access to your Jira instance

**Permission denied?**
- Check your Jira user has API access
- Verify the account is active

**Need help?**
- Check the full README.md
- Review the troubleshooting section
- Check your Jira instance logs

## Next Steps

- Integrate with your MCP client
- Customize the available tools
- Add your own Jira workflows
- Set up monitoring and logging

Happy coding! 🚀