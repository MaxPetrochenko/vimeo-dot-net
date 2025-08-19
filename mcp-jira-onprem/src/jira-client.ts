import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import https from 'https';
import { Config } from './config.js';

export class JiraClient {
  private client: AxiosInstance;
  private config: Config;

  constructor(config: Config) {
    this.config = config;
    
    // Create axios instance with base configuration
    const axiosConfig: AxiosRequestConfig = {
      baseURL: `${config.jiraUrl}/rest/api/2`,
      timeout: config.timeout,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    };

    // Configure authentication
    if (config.authType === 'basic') {
      axiosConfig.auth = {
        username: config.username!,
        password: config.password!,
      };
    } else if (config.authType === 'pat') {
      axiosConfig.headers!['Authorization'] = `Bearer ${config.personalAccessToken}`;
    }

    // Configure SSL verification
    if (!config.verifySsl) {
      axiosConfig.httpsAgent = new https.Agent({
        rejectUnauthorized: false,
      });
    }

    this.client = axios.create(axiosConfig);

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.errorMessages?.join(', ') || 
                         error.response.data?.message || 
                         error.message;
          
          if (status === 401) {
            throw new Error(`Authentication failed: ${message}`);
          } else if (status === 403) {
            throw new Error(`Permission denied: ${message}`);
          } else if (status === 404) {
            throw new Error(`Resource not found: ${message}`);
          } else {
            throw new Error(`Jira API error (${status}): ${message}`);
          }
        } else if (error.request) {
          throw new Error(`No response from Jira server: ${error.message}`);
        } else {
          throw new Error(`Request error: ${error.message}`);
        }
      }
    );
  }

  /**
   * Get server information
   */
  async getServerInfo(): Promise<any> {
    try {
      const response = await this.client.get('/serverInfo');
      return {
        success: true,
        data: response.data,
        message: 'Successfully connected to Jira server',
      };
    } catch (error) {
      // Try alternative endpoint for older Jira versions
      try {
        const response = await this.client.get('/configuration');
        return {
          success: true,
          data: response.data,
          message: 'Successfully connected to Jira server (using legacy endpoint)',
        };
      } catch (fallbackError) {
        throw error; // Throw original error
      }
    }
  }

  /**
   * Get a specific issue by key
   */
  async getIssue(issueKey: string): Promise<any> {
    const response = await this.client.get(`/issue/${issueKey}`, {
      params: {
        expand: 'names,renderedFields,schema,transitions,operations,editmeta,changelog',
      },
    });
    return response.data;
  }

  /**
   * Search for issues using JQL
   */
  async searchIssues(jql: string, maxResults: number = 50, startAt: number = 0): Promise<any> {
    const response = await this.client.post('/search', {
      jql,
      maxResults,
      startAt,
      fields: ['summary', 'status', 'assignee', 'reporter', 'priority', 'issuetype', 'created', 'updated', 'description'],
      expand: ['names', 'schema'],
    });
    return response.data;
  }

  /**
   * Get current user's permissions
   */
  async getMyPermissions(projectKey?: string): Promise<any> {
    const params: any = {
      permissions: 'BROWSE_PROJECTS,CREATE_ISSUES,EDIT_ISSUES,ASSIGN_ISSUES,RESOLVE_ISSUES,CLOSE_ISSUES,ADD_COMMENTS',
    };
    
    if (projectKey) {
      params.projectKey = projectKey;
    }
    
    try {
      const response = await this.client.get('/mypermissions', { params });
      return response.data;
    } catch (error) {
      // Fallback for older Jira versions
      return {
        permissions: {},
        message: 'Permissions endpoint not available in this Jira version',
      };
    }
  }

  /**
   * Get list of projects
   */
  async getProjects(maxResults: number = 50): Promise<any> {
    try {
      const response = await this.client.get('/project', {
        params: {
          expand: 'description,lead,url,projectKeys',
          maxResults,
        },
      });
      return response.data;
    } catch (error) {
      // Try paginated endpoint for newer versions
      try {
        const response = await this.client.get('/project/search', {
          params: {
            maxResults,
            startAt: 0,
          },
        });
        return response.data.values || response.data;
      } catch (fallbackError) {
        throw error; // Throw original error
      }
    }
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<any> {
    try {
      const response = await this.client.get('/myself');
      return response.data;
    } catch (error) {
      // Fallback for older versions
      const response = await this.client.get('/user', {
        params: {
          username: this.config.username,
        },
      });
      return response.data;
    }
  }

  /**
   * Test connection to Jira
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getServerInfo();
      return true;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}