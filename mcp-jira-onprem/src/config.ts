import { config as dotenvConfig } from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenvConfig();

// Configuration schema
const ConfigSchema = z.object({
  jiraUrl: z.string().url().describe('Jira instance URL'),
  authType: z.enum(['basic', 'pat']).default('basic').describe('Authentication type'),
  username: z.string().optional().describe('Username for basic auth'),
  password: z.string().optional().describe('Password for basic auth'),
  personalAccessToken: z.string().optional().describe('Personal Access Token'),
  verifySsl: z.boolean().default(true).describe('Verify SSL certificates'),
  timeout: z.number().default(30000).describe('Request timeout in milliseconds'),
});

export type Config = z.infer<typeof ConfigSchema>;

// Parse and validate configuration
function loadConfig(): Config {
  const rawConfig = {
    jiraUrl: process.env.JIRA_URL,
    authType: process.env.AUTH_TYPE as 'basic' | 'pat' || 'basic',
    username: process.env.JIRA_USERNAME,
    password: process.env.JIRA_PASSWORD,
    personalAccessToken: process.env.JIRA_PAT,
    verifySsl: process.env.VERIFY_SSL !== 'false',
    timeout: process.env.TIMEOUT ? parseInt(process.env.TIMEOUT, 10) : 30000,
  };

  // Validate configuration
  const result = ConfigSchema.safeParse(rawConfig);
  
  if (!result.success) {
    console.error('Configuration validation failed:');
    console.error(result.error.format());
    throw new Error('Invalid configuration');
  }

  // Additional validation
  const config = result.data;
  
  if (config.authType === 'basic' && (!config.username || !config.password)) {
    throw new Error('Basic auth requires JIRA_USERNAME and JIRA_PASSWORD');
  }
  
  if (config.authType === 'pat' && !config.personalAccessToken) {
    throw new Error('PAT auth requires JIRA_PAT');
  }

  return config;
}

export const config = loadConfig();