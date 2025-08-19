import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { JiraConfig, JiraIssue, JiraProject, JiraUser, JiraSearchResponse, JiraError } from '../types/jira.js';

export class JiraService {
  private client: AxiosInstance;
  private config: JiraConfig;

  constructor(config: JiraConfig) {
    this.config = config;
    
    // Create axios instance with basic auth for on-premise Jira
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout || 30000,
      auth: {
        username: config.username,
        password: config.password
      },
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`Making request to: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response) {
          console.error('Jira API error:', {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data
          });
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Test connection to Jira instance
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/rest/api/2/myself');
      return response.status === 200;
    } catch (error) {
      console.error('Failed to connect to Jira:', error);
      return false;
    }
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<JiraUser> {
    const response = await this.client.get('/rest/api/2/myself');
    return response.data;
  }

  /**
   * Get all projects (without project interaction as requested)
   */
  async getProjects(): Promise<JiraProject[]> {
    const response = await this.client.get('/rest/api/2/project');
    return response.data;
  }

  /**
   * Search for issues using JQL
   */
  async searchIssues(jql: string, maxResults: number = 50): Promise<JiraSearchResponse> {
    const response = await this.client.post('/rest/api/2/search', {
      jql,
      maxResults,
      fields: ['summary', 'description', 'status', 'assignee', 'reporter', 'created', 'updated', 'priority', 'components', 'labels']
    });
    return response.data;
  }

  /**
   * Get issue by key
   */
  async getIssue(issueKey: string): Promise<JiraIssue> {
    const response = await this.client.get(`/rest/api/2/issue/${issueKey}`);
    return response.data;
  }

  /**
   * Get server information
   */
  async getServerInfo(): Promise<any> {
    const response = await this.client.get('/rest/api/2/serverInfo');
    return response.data;
  }

  /**
   * Get available fields
   */
  async getFields(): Promise<any[]> {
    const response = await this.client.get('/rest/api/2/field');
    return response.data;
  }

  /**
   * Get issue types
   */
  async getIssueTypes(): Promise<any[]> {
    const response = await this.client.get('/rest/api/2/issuetype');
    return response.data;
  }

  /**
   * Get statuses
   */
  async getStatuses(): Promise<any[]> {
    const response = await this.client.get('/rest/api/2/status');
    return response.data;
  }
}