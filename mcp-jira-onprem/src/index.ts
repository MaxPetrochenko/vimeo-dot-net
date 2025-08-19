#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { JiraClient } from './jira-client.js';
import { config } from './config.js';

// Tool schemas
const GetIssueSchema = z.object({
  issueKey: z.string().describe('The issue key (e.g., PROJ-123)'),
});

const SearchIssuesSchema = z.object({
  jql: z.string().describe('JQL query to search for issues'),
  maxResults: z.number().optional().default(50).describe('Maximum number of results to return'),
  startAt: z.number().optional().default(0).describe('Index of the first result to return'),
});

const GetServerInfoSchema = z.object({});

const GetMyPermissionsSchema = z.object({
  projectKey: z.string().optional().describe('Project key to check permissions for'),
});

const GetProjectsSchema = z.object({
  maxResults: z.number().optional().default(50).describe('Maximum number of results to return'),
});

// Initialize server
const server = new Server(
  {
    name: 'mcp-jira-onprem',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Initialize Jira client
let jiraClient: JiraClient;

// Define available tools
const TOOLS: Tool[] = [
  {
    name: 'get_server_info',
    description: 'Get Jira server information and verify connection',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_issue',
    description: 'Get details of a specific Jira issue',
    inputSchema: {
      type: 'object',
      properties: {
        issueKey: {
          type: 'string',
          description: 'The issue key (e.g., PROJ-123)',
        },
      },
      required: ['issueKey'],
    },
  },
  {
    name: 'search_issues',
    description: 'Search for Jira issues using JQL',
    inputSchema: {
      type: 'object',
      properties: {
        jql: {
          type: 'string',
          description: 'JQL query to search for issues',
        },
        maxResults: {
          type: 'number',
          description: 'Maximum number of results to return',
          default: 50,
        },
        startAt: {
          type: 'number',
          description: 'Index of the first result to return',
          default: 0,
        },
      },
      required: ['jql'],
    },
  },
  {
    name: 'get_my_permissions',
    description: 'Get current user permissions',
    inputSchema: {
      type: 'object',
      properties: {
        projectKey: {
          type: 'string',
          description: 'Project key to check permissions for',
        },
      },
    },
  },
  {
    name: 'get_projects',
    description: 'Get list of accessible projects',
    inputSchema: {
      type: 'object',
      properties: {
        maxResults: {
          type: 'number',
          description: 'Maximum number of results to return',
          default: 50,
        },
      },
    },
  },
];

// Handle list tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: TOOLS,
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    if (!jiraClient) {
      jiraClient = new JiraClient(config);
    }

    const { name, arguments: args } = request.params;

    switch (name) {
      case 'get_server_info': {
        const info = await jiraClient.getServerInfo();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(info, null, 2),
            },
          ],
        };
      }

      case 'get_issue': {
        const validatedArgs = GetIssueSchema.parse(args);
        const issue = await jiraClient.getIssue(validatedArgs.issueKey);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(issue, null, 2),
            },
          ],
        };
      }

      case 'search_issues': {
        const validatedArgs = SearchIssuesSchema.parse(args);
        const results = await jiraClient.searchIssues(
          validatedArgs.jql,
          validatedArgs.maxResults,
          validatedArgs.startAt
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'get_my_permissions': {
        const validatedArgs = GetMyPermissionsSchema.parse(args);
        const permissions = await jiraClient.getMyPermissions(validatedArgs.projectKey);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(permissions, null, 2),
            },
          ],
        };
      }

      case 'get_projects': {
        const validatedArgs = GetProjectsSchema.parse(args);
        const projects = await jiraClient.getProjects(validatedArgs.maxResults);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(projects, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  console.error('Starting MCP Jira On-Premise Server...');
  console.error(`Jira URL: ${config.jiraUrl}`);
  console.error(`Authentication: ${config.authType}`);
  
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error('MCP Jira On-Premise Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});