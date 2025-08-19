# MCP Server for On-Premise Jira

A Model Context Protocol (MCP) server that enables AI assistants to connect and interact with on-premise Jira instances. This server provides a secure bridge between AI tools and your self-hosted Jira installation without requiring cloud access.

## Features

- ✅ **On-Premise Support**: Specifically designed for Jira Server and Data Center deployments
- ✅ **Multiple Authentication Methods**: Supports both Basic Authentication and Personal Access Tokens (PAT)
- ✅ **SSL/TLS Support**: Works with self-signed certificates (configurable)
- ✅ **No Project Interaction Required**: Can connect and verify without specific project access
- ✅ **Core Functionality**:
  - Server connection verification
  - Issue retrieval and search (JQL)
  - Permission checking
  - Project listing
  - User information

## Prerequisites

- Node.js 18+ or Docker
- Access to your on-premise Jira instance
- Jira user credentials or Personal Access Token

## Installation

### Option 1: Using Node.js

1. Clone the repository:
```bash
git clone <repository-url>
cd mcp-jira-onprem
```

2. Install dependencies:
```bash
npm install
```

3. Build the TypeScript code:
```bash
npm run build
```

### Option 2: Using Docker

Pull the Docker image (see Docker section below).

## Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your Jira instance details:

```env
# Required
JIRA_URL=https://jira.yourcompany.com

# Choose one authentication method:
AUTH_TYPE=basic  # or 'pat'

# For Basic Auth:
JIRA_USERNAME=your-username
JIRA_PASSWORD=your-password

# For PAT:
JIRA_PAT=your-personal-access-token

# Optional
VERIFY_SSL=true  # Set to false for self-signed certificates
TIMEOUT=30000    # Request timeout in milliseconds
```

## Authentication Setup

### Basic Authentication
Use your Jira username and password. This is the simplest method but less secure than PAT.

### Personal Access Token (Recommended)

1. Log into your Jira instance
2. Navigate to your profile (click your avatar → Profile)
3. Go to "Personal Access Tokens"
4. Click "Create token"
5. Provide a name and expiry date
6. Copy the token immediately (it won't be shown again)
7. Add the token to your `.env` file as `JIRA_PAT`

## Usage

### Running the Server

#### With Node.js:
```bash
npm start
```

#### With Docker:
```bash
docker run --env-file .env mcp-jira-onprem
```

### Integration with AI Tools

#### Claude Desktop (via MCP)

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "jira-onprem": {
      "command": "node",
      "args": ["/path/to/mcp-jira-onprem/dist/index.js"],
      "env": {
        "JIRA_URL": "https://jira.yourcompany.com",
        "AUTH_TYPE": "pat",
        "JIRA_PAT": "your-token-here",
        "VERIFY_SSL": "true"
      }
    }
  }
}
```

#### Cursor/Other MCP-Compatible Tools

Similar configuration - the server uses stdio transport by default.

## Available MCP Tools

Once connected, the following tools are available to AI assistants:

### 1. `get_server_info`
Verifies connection and retrieves server information.
```
No parameters required
```

### 2. `get_issue`
Retrieves details of a specific Jira issue.
```
Parameters:
- issueKey: string (e.g., "PROJ-123")
```

### 3. `search_issues`
Searches for issues using JQL (Jira Query Language).
```
Parameters:
- jql: string (JQL query)
- maxResults: number (optional, default: 50)
- startAt: number (optional, default: 0)
```

### 4. `get_my_permissions`
Checks current user's permissions.
```
Parameters:
- projectKey: string (optional)
```

### 5. `get_projects`
Lists accessible projects.
```
Parameters:
- maxResults: number (optional, default: 50)
```

## Troubleshooting

### Connection Issues

1. **SSL Certificate Errors**:
   - For self-signed certificates, set `VERIFY_SSL=false` in your `.env`
   - Note: This reduces security and should only be used in trusted environments

2. **Authentication Failures**:
   - Verify your credentials are correct
   - For PAT: Ensure the token hasn't expired
   - Check if your user has the necessary permissions

3. **Timeout Errors**:
   - Increase the `TIMEOUT` value in your `.env` file
   - Check network connectivity to your Jira instance

4. **404 Errors**:
   - Verify the `JIRA_URL` is correct
   - Ensure you're including the protocol (http:// or https://)
   - Don't include `/rest/api/2` in the URL - this is added automatically

### Testing Connection

Run the server and use the `get_server_info` tool first to verify connectivity:

```bash
npm start
# The server will output connection status to stderr
```

## Security Considerations

1. **Never commit `.env` files** to version control
2. **Use Personal Access Tokens** instead of passwords when possible
3. **Enable SSL verification** in production environments
4. **Restrict token permissions** to the minimum required
5. **Rotate tokens regularly** according to your security policy

## Compatibility

- **Jira Server**: 7.x, 8.x
- **Jira Data Center**: 7.x, 8.x, 9.x
- **Note**: Not compatible with Jira Cloud (use cloud-specific MCP servers)

## Development

### Running in Development Mode
```bash
npm run dev
```

### Project Structure
```
mcp-jira-onprem/
├── src/
│   ├── index.ts        # MCP server entry point
│   ├── jira-client.ts  # Jira API client
│   └── config.ts       # Configuration management
├── dist/               # Compiled JavaScript
├── .env.example        # Example configuration
├── package.json        # Dependencies
├── tsconfig.json       # TypeScript configuration
└── README.md          # This file
```

## Docker Support

Build the Docker image:
```bash
docker build -t mcp-jira-onprem .
```

Run with Docker:
```bash
docker run --rm \
  --env-file .env \
  mcp-jira-onprem
```

## License

MIT

## Support

For issues specific to this MCP server, please open an issue in the repository.
For Jira-related questions, consult your Jira administrator or Atlassian documentation.