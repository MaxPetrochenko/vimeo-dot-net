import { JiraService } from '../src/services/jiraService.js';
import { JiraConfig } from '../src/types/jira.js';

// Mock axios
jest.mock('axios');
import axios from 'axios';

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('JiraService', () => {
  let jiraService: JiraService;
  let mockConfig: JiraConfig;

  beforeEach(() => {
    mockConfig = {
      baseUrl: 'https://jira.example.com',
      username: 'testuser',
      password: 'testpass',
      timeout: 30000,
    };

    jiraService = new JiraService(mockConfig);
    
    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create axios instance with correct configuration', () => {
      expect(mockedAxios.create).toHaveBeenCalledWith({
        baseURL: mockConfig.baseUrl,
        timeout: mockConfig.timeout,
        auth: {
          username: mockConfig.username,
          password: mockConfig.password,
        },
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
    });
  });

  describe('testConnection', () => {
    it('should return true when connection is successful', async () => {
      const mockResponse = { status: 200, data: {} };
      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue(mockResponse),
        post: jest.fn(),
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
      } as any);

      const jiraService = new JiraService(mockConfig);
      const result = await jiraService.testConnection();
      
      expect(result).toBe(true);
    });

    it('should return false when connection fails', async () => {
      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockRejectedValue(new Error('Connection failed')),
        post: jest.fn(),
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
      } as any);

      const jiraService = new JiraService(mockConfig);
      const result = await jiraService.testConnection();
      
      expect(result).toBe(false);
    });
  });

  describe('getCurrentUser', () => {
    it('should return user data when successful', async () => {
      const mockUser = {
        accountId: '123',
        displayName: 'Test User',
        emailAddress: 'test@example.com',
        active: true,
        timeZone: 'UTC',
        accountType: 'atlassian',
      };

      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: mockUser }),
        post: jest.fn(),
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
      } as any);

      const jiraService = new JiraService(mockConfig);
      const result = await jiraService.getCurrentUser();
      
      expect(result).toEqual(mockUser);
    });
  });

  describe('getProjects', () => {
    it('should return projects when successful', async () => {
      const mockProjects = [
        {
          id: '1',
          key: 'PROJ1',
          name: 'Project 1',
          projectTypeKey: 'software',
          simplified: false,
          style: 'classic',
          isPrivate: false,
        },
      ];

      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: mockProjects }),
        post: jest.fn(),
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
      } as any);

      const jiraService = new JiraService(mockConfig);
      const result = await jiraService.getProjects();
      
      expect(result).toEqual(mockProjects);
    });
  });

  describe('searchIssues', () => {
    it('should return search results when successful', async () => {
      const mockSearchResponse = {
        expand: '',
        startAt: 0,
        maxResults: 50,
        total: 1,
        issues: [
          {
            id: '123',
            key: 'PROJ-123',
            fields: {
              summary: 'Test Issue',
              status: { name: 'Open', statusCategory: { name: 'To Do' } },
              reporter: { displayName: 'Test User', emailAddress: 'test@example.com' },
              created: '2023-01-01T00:00:00.000Z',
              updated: '2023-01-01T00:00:00.000Z',
            },
          },
        ],
      };

      mockedAxios.create.mockReturnValue({
        get: jest.fn(),
        post: jest.fn().mockResolvedValue({ data: mockSearchResponse }),
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
      } as any);

      const jiraService = new JiraService(mockConfig);
      const result = await jiraService.searchIssues('project = PROJ');
      
      expect(result).toEqual(mockSearchResponse);
    });
  });

  describe('getIssue', () => {
    it('should return issue when successful', async () => {
      const mockIssue = {
        id: '123',
        key: 'PROJ-123',
        fields: {
          summary: 'Test Issue',
          status: { name: 'Open', statusCategory: { name: 'To Do' } },
          reporter: { displayName: 'Test User', emailAddress: 'test@example.com' },
          created: '2023-01-01T00:00:00.000Z',
          updated: '2023-01-01T00:00:00.000Z',
        },
      };

      mockedAxios.create.mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: mockIssue }),
        post: jest.fn(),
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
      } as any);

      const jiraService = new JiraService(mockConfig);
      const result = await jiraService.getIssue('PROJ-123');
      
      expect(result).toEqual(mockIssue);
    });
  });
});