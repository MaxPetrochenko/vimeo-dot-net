#!/usr/bin/env python3
"""
MCP Server for On-Premise Jira Integration

This server provides MCP (Model Context Protocol) tools for interacting with
on-premise Jira Server/Data Center instances without requiring project interaction.

Features:
- Search Jira issues using JQL
- Get issue details
- List available projects (read-only)
- Get user information
- Authentication via Personal Access Token
"""

import asyncio
import json
import logging
import os
from typing import Any, Dict, List, Optional
from urllib.parse import urljoin

import aiohttp
from mcp.server import Server
from mcp.server.models import InitializationOptions
from mcp.server.stdio import stdio_server
from mcp.types import (
    CallToolRequest,
    CallToolResult,
    ListToolsRequest,
    ListToolsResult,
    Tool,
    TextContent,
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class JiraClient:
    """Client for interacting with on-premise Jira Server/Data Center"""
    
    def __init__(self, base_url: str, username: str, api_token: str):
        self.base_url = base_url.rstrip('/')
        self.username = username
        self.api_token = api_token
        self.session = None
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession(
            auth=aiohttp.BasicAuth(self.username, self.api_token),
            headers={'Accept': 'application/json', 'Content-Type': 'application/json'}
        )
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def _make_request(self, method: str, endpoint: str, **kwargs) -> Dict[str, Any]:
        """Make an authenticated request to Jira API"""
        url = urljoin(f"{self.base_url}/rest/api/2/", endpoint)
        
        try:
            async with self.session.request(method, url, **kwargs) as response:
                if response.status == 401:
                    raise Exception("Authentication failed. Check your credentials.")
                elif response.status == 403:
                    raise Exception("Access forbidden. Check your permissions.")
                elif response.status >= 400:
                    error_text = await response.text()
                    raise Exception(f"HTTP {response.status}: {error_text}")
                
                return await response.json()
        except aiohttp.ClientError as e:
            raise Exception(f"Connection error: {str(e)}")
    
    async def search_issues(self, jql: str, max_results: int = 50) -> Dict[str, Any]:
        """Search for issues using JQL"""
        params = {
            'jql': jql,
            'maxResults': max_results,
            'fields': 'summary,status,assignee,reporter,created,updated,priority,issuetype'
        }
        return await self._make_request('GET', 'search', params=params)
    
    async def get_issue(self, issue_key: str) -> Dict[str, Any]:
        """Get detailed information about a specific issue"""
        return await self._make_request('GET', f'issue/{issue_key}')
    
    async def get_projects(self) -> List[Dict[str, Any]]:
        """Get list of available projects (read-only)"""
        return await self._make_request('GET', 'project')
    
    async def get_myself(self) -> Dict[str, Any]:
        """Get current user information"""
        return await self._make_request('GET', 'myself')
    
    async def test_connection(self) -> Dict[str, Any]:
        """Test the connection to Jira"""
        try:
            user_info = await self.get_myself()
            return {
                'success': True,
                'message': f"Connected successfully as {user_info.get('displayName', 'Unknown')}",
                'user': user_info
            }
        except Exception as e:
            return {
                'success': False,
                'message': f"Connection failed: {str(e)}"
            }

# Initialize the MCP server
server = Server("jira-mcp-server")

# Configuration from environment variables
JIRA_BASE_URL = os.getenv('JIRA_BASE_URL')
JIRA_USERNAME = os.getenv('JIRA_USERNAME')  # Usually email for Server/Data Center
JIRA_API_TOKEN = os.getenv('JIRA_API_TOKEN')  # Personal Access Token

if not all([JIRA_BASE_URL, JIRA_USERNAME, JIRA_API_TOKEN]):
    logger.error("Missing required environment variables. Please set JIRA_BASE_URL, JIRA_USERNAME, and JIRA_API_TOKEN")
    exit(1)

@server.list_tools()
async def list_tools() -> ListToolsResult:
    """List available MCP tools for Jira interaction"""
    return ListToolsResult(
        tools=[
            Tool(
                name="search_jira_issues",
                description="Search for Jira issues using JQL (Jira Query Language)",
                inputSchema={
                    "type": "object",
                    "properties": {
                        "jql": {
                            "type": "string",
                            "description": "JQL query to search for issues (e.g., 'assignee = currentUser()' or 'status = Open')"
                        },
                        "max_results": {
                            "type": "integer",
                            "description": "Maximum number of results to return (default: 50, max: 100)",
                            "default": 50,
                            "minimum": 1,
                            "maximum": 100
                        }
                    },
                    "required": ["jql"]
                }
            ),
            Tool(
                name="get_jira_issue",
                description="Get detailed information about a specific Jira issue",
                inputSchema={
                    "type": "object",
                    "properties": {
                        "issue_key": {
                            "type": "string",
                            "description": "The issue key (e.g., 'PROJ-123')"
                        }
                    },
                    "required": ["issue_key"]
                }
            ),
            Tool(
                name="list_jira_projects",
                description="List all available Jira projects (read-only access)",
                inputSchema={
                    "type": "object",
                    "properties": {},
                    "additionalProperties": False
                }
            ),
            Tool(
                name="test_jira_connection",
                description="Test the connection to the Jira instance and get current user info",
                inputSchema={
                    "type": "object",
                    "properties": {},
                    "additionalProperties": False
                }
            )
        ]
    )

@server.call_tool()
async def call_tool(name: str, arguments: Dict[str, Any]) -> CallToolResult:
    """Handle tool calls for Jira operations"""
    
    async with JiraClient(JIRA_BASE_URL, JIRA_USERNAME, JIRA_API_TOKEN) as jira:
        try:
            if name == "search_jira_issues":
                jql = arguments.get("jql", "")
                max_results = arguments.get("max_results", 50)
                
                result = await jira.search_issues(jql, max_results)
                
                # Format the response for better readability
                issues = []
                for issue in result.get('issues', []):
                    fields = issue.get('fields', {})
                    issues.append({
                        'key': issue.get('key'),
                        'summary': fields.get('summary'),
                        'status': fields.get('status', {}).get('name'),
                        'assignee': fields.get('assignee', {}).get('displayName') if fields.get('assignee') else 'Unassigned',
                        'reporter': fields.get('reporter', {}).get('displayName'),
                        'priority': fields.get('priority', {}).get('name'),
                        'issue_type': fields.get('issuetype', {}).get('name'),
                        'created': fields.get('created'),
                        'updated': fields.get('updated')
                    })
                
                response = {
                    'total': result.get('total', 0),
                    'issues': issues,
                    'jql_used': jql
                }
                
                return CallToolResult(
                    content=[TextContent(
                        type="text",
                        text=f"Found {response['total']} issues:\n\n" + 
                             json.dumps(response, indent=2)
                    )]
                )
            
            elif name == "get_jira_issue":
                issue_key = arguments.get("issue_key", "")
                
                result = await jira.get_issue(issue_key)
                
                # Format the issue details
                fields = result.get('fields', {})
                issue_details = {
                    'key': result.get('key'),
                    'summary': fields.get('summary'),
                    'description': fields.get('description'),
                    'status': fields.get('status', {}).get('name'),
                    'assignee': fields.get('assignee', {}).get('displayName') if fields.get('assignee') else 'Unassigned',
                    'reporter': fields.get('reporter', {}).get('displayName'),
                    'priority': fields.get('priority', {}).get('name'),
                    'issue_type': fields.get('issuetype', {}).get('name'),
                    'created': fields.get('created'),
                    'updated': fields.get('updated'),
                    'project': fields.get('project', {}).get('name'),
                    'labels': fields.get('labels', []),
                    'components': [comp.get('name') for comp in fields.get('components', [])],
                    'fix_versions': [ver.get('name') for ver in fields.get('fixVersions', [])]
                }
                
                return CallToolResult(
                    content=[TextContent(
                        type="text",
                        text=f"Issue Details:\n\n" + json.dumps(issue_details, indent=2)
                    )]
                )
            
            elif name == "list_jira_projects":
                projects = await jira.get_projects()
                
                # Format project list
                project_list = []
                for project in projects:
                    project_list.append({
                        'key': project.get('key'),
                        'name': project.get('name'),
                        'project_type': project.get('projectTypeKey'),
                        'lead': project.get('lead', {}).get('displayName'),
                        'description': project.get('description', '')[:100] + '...' if len(project.get('description', '')) > 100 else project.get('description', '')
                    })
                
                return CallToolResult(
                    content=[TextContent(
                        type="text",
                        text=f"Available Projects ({len(project_list)}):\n\n" + 
                             json.dumps(project_list, indent=2)
                    )]
                )
            
            elif name == "test_jira_connection":
                result = await jira.test_connection()
                
                return CallToolResult(
                    content=[TextContent(
                        type="text",
                        text=f"Connection Test Result:\n\n" + json.dumps(result, indent=2)
                    )]
                )
            
            else:
                return CallToolResult(
                    content=[TextContent(
                        type="text",
                        text=f"Unknown tool: {name}"
                    )]
                )
                
        except Exception as e:
            logger.error(f"Error in tool {name}: {str(e)}")
            return CallToolResult(
                content=[TextContent(
                    type="text",
                    text=f"Error: {str(e)}"
                )]
            )

async def main():
    """Run the MCP server"""
    logger.info("Starting Jira MCP Server...")
    logger.info(f"Connecting to Jira at: {JIRA_BASE_URL}")
    
    # Test connection on startup
    async with JiraClient(JIRA_BASE_URL, JIRA_USERNAME, JIRA_API_TOKEN) as jira:
        connection_test = await jira.test_connection()
        if connection_test['success']:
            logger.info(f"✅ {connection_test['message']}")
        else:
            logger.error(f"❌ {connection_test['message']}")
            return
    
    # Run the server
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            InitializationOptions(
                server_name="jira-mcp-server",
                server_version="1.0.0",
                capabilities=server.get_capabilities(
                    notification_options=None,
                    experimental_capabilities=None,
                ),
            ),
        )

if __name__ == "__main__":
    asyncio.run(main())