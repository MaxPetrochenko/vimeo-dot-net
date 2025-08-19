import { config } from 'dotenv';
import { JiraMCPServer } from './mcpServer.js';
import { JiraConfig } from './types/jira.js';

// Load environment variables
config();

async function main() {
  try {
    // Configuration for on-premise Jira instance
    const jiraConfig: JiraConfig = {
      baseUrl: process.env.JIRA_BASE_URL || '',
      username: process.env.JIRA_USERNAME || '',
      password: process.env.JIRA_PASSWORD || '',
      apiToken: process.env.JIRA_API_TOKEN,
      timeout: parseInt(process.env.JIRA_TIMEOUT || '30000'),
    };

    // Validate required configuration
    if (!jiraConfig.baseUrl || !jiraConfig.username || !jiraConfig.password) {
      console.error('Missing required Jira configuration. Please set the following environment variables:');
      console.error('- JIRA_BASE_URL: Your on-premise Jira instance URL (e.g., https://jira.company.com)');
      console.error('- JIRA_USERNAME: Your Jira username');
      console.error('- JIRA_PASSWORD: Your Jira password');
      console.error('');
      console.error('Optional:');
      console.error('- JIRA_API_TOKEN: API token (if using token-based auth)');
      console.error('- JIRA_TIMEOUT: Request timeout in milliseconds (default: 30000)');
      process.exit(1);
    }

    // Create and start the MCP server
    const server = new JiraMCPServer(jiraConfig);
    await server.start();
  } catch (error) {
    console.error('Failed to start Jira MCP Server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nReceived SIGTERM, shutting down gracefully...');
  process.exit(0);
});

// Start the server
main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});