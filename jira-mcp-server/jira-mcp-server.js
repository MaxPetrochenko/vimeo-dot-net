#!/usr/bin/env node
import { createServer } from "@modelcontextprotocol/sdk/server/index.js";
import { z } from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";

// Configuration via environment variables
const JIRA_BASE_URL = process.env.JIRA_BASE_URL; // e.g., https://jira.example.com
const JIRA_USERNAME = process.env.JIRA_USERNAME; // for basic auth or PAT username (can be email)
const JIRA_PASSWORD = process.env.JIRA_PASSWORD; // password or API token depending on setup
const JIRA_VERIFY_TLS = process.env.JIRA_VERIFY_TLS !== "false"; // default true

if (!JIRA_BASE_URL) {
  console.error("Missing JIRA_BASE_URL environment variable.");
  process.exit(1);
}

// Axios instance configured for Jira Server/DC
const axiosInstance = axios.create({
  baseURL: JIRA_BASE_URL.replace(/\/$/, ""),
  headers: {
    "Accept": "application/json"
  },
  // Allow self-signed TLS optionally
  httpsAgent: new (await import("node:https")).Agent({ rejectUnauthorized: JIRA_VERIFY_TLS }),
  auth: JIRA_USERNAME && JIRA_PASSWORD ? { username: JIRA_USERNAME, password: JIRA_PASSWORD } : undefined,
  withCredentials: true,
  validateStatus: (status) => status >= 200 && status < 300
});

async function jiraGet(path, params) {
  const url = path.startsWith("/") ? path : `/${path}`;
  const response = await axiosInstance.get(url, { params });
  return response.data;
}

async function jiraPost(path, data) {
  const url = path.startsWith("/") ? path : `/${path}`;
  const response = await axiosInstance.post(url, data);
  return response.data;
}

// MCP server setup
const server = createServer({
  name: "jira-mcp-server",
  version: "0.1.0"
});

// Tools
server.tool(
  {
    name: "ping",
    description: "Simple connectivity check to Jira REST API (serverInfo endpoint)",
    inputSchema: z.object({})
  },
  async () => {
    const data = await jiraGet("/rest/api/2/serverInfo");
    return { content: [{ type: "json", json: data }] };
  }
);

server.tool(
  {
    name: "serverInfo",
    description: "Return Jira serverInfo: baseUrl, version, build info",
    inputSchema: z.object({})
  },
  async () => {
    const data = await jiraGet("/rest/api/2/serverInfo");
    return { content: [{ type: "json", json: data }] };
  }
);

server.tool(
  {
    name: "me",
    description: "Return current authenticated user details",
    inputSchema: z.object({})
  },
  async () => {
    const data = await jiraGet("/rest/api/2/myself");
    return { content: [{ type: "json", json: data }] };
  }
);

server.tool(
  {
    name: "issue.get",
    description: "Get an issue by key",
    inputSchema: z.object({ key: z.string().describe("Issue key, e.g., ABC-123") })
  },
  async ({ key }) => {
    const data = await jiraGet(`/rest/api/2/issue/${encodeURIComponent(key)}`);
    return { content: [{ type: "json", json: data }] };
  }
);

server.tool(
  {
    name: "search",
    description: "Search issues with JQL",
    inputSchema: z.object({
      jql: z.string().describe("JQL query string"),
      startAt: z.number().int().optional().default(0),
      maxResults: z.number().int().optional().default(50),
      fields: z.array(z.string()).optional().describe("Fields to include")
    })
  },
  async ({ jql, startAt, maxResults, fields }) => {
    const payload = { jql, startAt, maxResults, fields };
    const data = await jiraPost("/rest/api/2/search", payload);
    return { content: [{ type: "json", json: data }] };
  }
);

// Start the MCP server
await server.start();
console.error("jira-mcp-server is running as an MCP server.");

