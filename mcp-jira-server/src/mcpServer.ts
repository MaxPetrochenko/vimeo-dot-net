import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { JiraService } from './services/jiraService.js';
import { JiraConfig } from './types/jira.js';

export class JiraMCPServer {
  private server: Server;
  private jiraService: JiraService;
  private config: JiraConfig;

  constructor(config: JiraConfig) {
    this.config = config;
    this.jiraService = new JiraService(config);
    
    // Initialize MCP server
    this.server = new Server(
      {
        name: 'jira-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'test_jira_connection',
            description: 'Test connection to the Jira instance',
            inputSchema: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
          {
            name: 'get_current_user',
            description: 'Get current user information from Jira',
            inputSchema: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
          {
            name: 'get_projects',
            description: 'Get all projects from Jira (read-only)',
            inputSchema: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
          {
            name: 'search_issues',
            description: 'Search for issues using JQL',
            inputSchema: {
              type: 'object',
              properties: {
                jql: {
                  type: 'string',
                  description: 'JQL query string',
                },
                maxResults: {
                  type: 'number',
                  description: 'Maximum number of results to return',
                  default: 50,
                },
              },
              required: ['jql'],
            },
          },
          {
            name: 'get_issue',
            description: 'Get issue details by issue key',
            inputSchema: {
              type: 'object',
              properties: {
                issueKey: {
                  type: 'string',
                  description: 'Jira issue key (e.g., PROJ-123)',
                },
              },
              required: ['issueKey'],
            },
          },
          {
            name: 'get_server_info',
            description: 'Get Jira server information',
            inputSchema: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
          {
            name: 'get_fields',
            description: 'Get available Jira fields',
            inputSchema: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
          {
            name: 'get_issue_types',
            description: 'Get available issue types',
            inputSchema: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
          {
            name: 'get_statuses',
            description: 'Get available statuses',
            inputSchema: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'test_jira_connection':
            const isConnected = await this.jiraService.testConnection();
            return {
              content: [
                {
                  type: 'text',
                  text: isConnected ? 'Successfully connected to Jira!' : 'Failed to connect to Jira.',
                },
              ],
            };

          case 'get_current_user':
            const user = await this.jiraService.getCurrentUser();
            return {
              content: [
                {
                  type: 'text',
                  text: `Current user: ${user.displayName} (${user.emailAddress})`,
                },
              ],
            };

          case 'get_projects':
            const projects = await this.jiraService.getProjects();
            return {
              content: [
                {
                  type: 'text',
                  text: `Found ${projects.length} projects:\n${projects.map(p => `- ${p.key}: ${p.name}`).join('\n')}`,
                },
              ],
            };

          case 'search_issues':
            const { jql, maxResults = 50 } = args;
            const searchResults = await this.jiraService.searchIssues(jql, maxResults);
            return {
              content: [
                {
                  type: 'text',
                  text: `Found ${searchResults.total} issues:\n${searchResults.issues.map(issue => 
                    `- ${issue.key}: ${issue.fields.summary} (${issue.fields.status.name})`
                  ).join('\n')}`,
                },
              ],
            };

          case 'get_issue':
            const { issueKey } = args;
            const issue = await this.jiraService.getIssue(issueKey);
            return {
              content: [
                {
                  type: 'text',
                  text: `Issue ${issue.key}:\nSummary: ${issue.fields.summary}\nStatus: ${issue.fields.status.name}\nAssignee: ${issue.fields.assignee?.displayName || 'Unassigned'}`,
                },
              ],
            };

          case 'get_server_info':
            const serverInfo = await this.jiraService.getServerInfo();
            return {
              content: [
                {
                  type: 'text',
                  text: `Server: ${serverInfo.serverTitle} (${serverInfo.version})\nBase URL: ${serverInfo.baseUrl}`,
                },
              ],
            };

          case 'get_fields':
            const fields = await this.jiraService.getFields();
            return {
              content: [
                {
                  type: 'text',
                  text: `Available fields:\n${fields.map(f => `- ${f.name} (${f.id})`).join('\n')}`,
                },
              ],
            };

          case 'get_issue_types':
            const issueTypes = await this.jiraService.getIssueTypes();
            return {
              content: [
                {
                  type: 'text',
                  text: `Available issue types:\n${issueTypes.map(t => `- ${t.name} (${t.id})`).join('\n')}`,
                },
              ],
            };

          case 'get_statuses':
            const statuses = await this.jiraService.getStatuses();
            return {
              content: [
                {
                  type: 'text',
                  text: `Available statuses:\n${statuses.map(s => `- ${s.name} (${s.id})`).join('\n')}`,
                },
              ],
            };

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        console.error(`Error executing tool ${name}:`, error);
        return {
          content: [
            {
              type: 'text',
              text: `Error executing tool ${name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start() {
    console.log('Starting Jira MCP Server...');
    
    // Test connection first
    const isConnected = await this.jiraService.testConnection();
    if (!isConnected) {
      console.error('Failed to connect to Jira instance. Please check your configuration.');
      process.exit(1);
    }
    
    console.log('Successfully connected to Jira instance!');
    
    // Start the server with stdio transport
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    
    console.log('Jira MCP Server is running and ready to accept connections.');
  }
}