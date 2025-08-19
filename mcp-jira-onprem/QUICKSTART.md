# Quick Start Guide - MCP Jira On-Premise Server

This guide will get you connected to your on-premise Jira instance in 5 minutes.

## Step 1: Prerequisites

Ensure you have:
- Node.js 18+ installed (check with `node --version`)
- Access to your Jira instance
- Your Jira credentials or Personal Access Token

## Step 2: Setup

1. **Clone or download this repository**:
```bash
git clone <repository-url>
cd mcp-jira-onprem
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure your connection**:
```bash
cp .env.example .env
```

Edit `.env` with your Jira details:
```env
JIRA_URL=https://jira.yourcompany.com
AUTH_TYPE=pat  # or 'basic'
JIRA_PAT=your-token-here  # or use JIRA_USERNAME and JIRA_PASSWORD
```

## Step 3: Test Your Connection

Run the connection test:
```bash
npm run test:connection
```

You should see:
```
✅ Server connection successful
✅ User authentication successful
✅ Connection test completed successfully!
```

## Step 4: Integrate with Your AI Tool

### For Claude Desktop:

1. Find your Claude Desktop config file:
   - Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
   - Linux: `~/.config/Claude/claude_desktop_config.json`

2. Add this configuration:
```json
{
  "mcpServers": {
    "jira-onprem": {
      "command": "node",
      "args": ["/full/path/to/mcp-jira-onprem/dist/index.js"],
      "env": {
        "JIRA_URL": "https://jira.yourcompany.com",
        "AUTH_TYPE": "pat",
        "JIRA_PAT": "your-token-here"
      }
    }
  }
}
```

3. Restart Claude Desktop

### For Cursor:

Add to your Cursor settings the same configuration format.

## Step 5: Use It!

Once connected, you can ask your AI assistant to:
- "Check if we're connected to Jira"
- "Search for recent bugs in project XYZ"
- "Get details of issue ABC-123"
- "List my accessible projects"

## Troubleshooting

### "Authentication failed"
- Double-check your credentials in `.env`
- For PAT: Ensure it hasn't expired
- For basic auth: Try your Jira password, not your SSO password

### "SSL certificate problem"
- For self-signed certificates, set `VERIFY_SSL=false` in `.env`
- Note: Only do this in trusted environments

### "Connection timeout"
- Check if your Jira URL is correct
- Ensure you can access Jira from this machine
- Try increasing `TIMEOUT` in `.env`

## Getting a Personal Access Token

1. Log into Jira
2. Click your profile picture → "Profile"
3. Select "Personal Access Tokens"
4. Click "Create token"
5. Name it (e.g., "MCP Server")
6. Set expiry (recommend 90 days)
7. Click "Create"
8. **Copy the token immediately** - you won't see it again!

## Need Help?

- Check the full [README.md](README.md) for detailed documentation
- Run `npm run test:connection` to diagnose issues
- Review the example configurations in the `examples/` folder