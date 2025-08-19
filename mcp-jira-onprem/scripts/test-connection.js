#!/usr/bin/env node

/**
 * Test script to verify Jira connection
 * Run with: node scripts/test-connection.js
 */

import { config } from '../dist/config.js';
import { JiraClient } from '../dist/jira-client.js';

async function testConnection() {
  console.log('Testing Jira connection...');
  console.log('Configuration:');
  console.log(`  URL: ${config.jiraUrl}`);
  console.log(`  Auth Type: ${config.authType}`);
  console.log(`  SSL Verification: ${config.verifySsl}`);
  console.log('');

  try {
    const client = new JiraClient(config);
    
    // Test 1: Server Info
    console.log('1. Testing server connection...');
    const serverInfo = await client.getServerInfo();
    console.log('✅ Server connection successful');
    console.log(`   Version: ${serverInfo.data.version || 'Unknown'}`);
    console.log(`   Build: ${serverInfo.data.buildNumber || 'Unknown'}`);
    console.log('');

    // Test 2: Current User
    console.log('2. Getting current user...');
    try {
      const user = await client.getCurrentUser();
      console.log('✅ User authentication successful');
      console.log(`   Username: ${user.name || user.key}`);
      console.log(`   Display Name: ${user.displayName}`);
      console.log(`   Email: ${user.emailAddress || 'Not available'}`);
    } catch (error) {
      console.log('⚠️  Could not get current user (may not be available in your Jira version)');
    }
    console.log('');

    // Test 3: Projects
    console.log('3. Fetching accessible projects...');
    try {
      const projects = await client.getProjects(5);
      const projectList = Array.isArray(projects) ? projects : projects.values || [];
      console.log(`✅ Found ${projectList.length} accessible project(s)`);
      projectList.slice(0, 3).forEach(project => {
        console.log(`   - ${project.key}: ${project.name}`);
      });
    } catch (error) {
      console.log('⚠️  Could not fetch projects');
      console.log(`   Error: ${error.message}`);
    }
    console.log('');

    // Test 4: Search (simple test)
    console.log('4. Testing search capability...');
    try {
      const results = await client.searchIssues('order by created DESC', 1, 0);
      console.log('✅ Search capability working');
      console.log(`   Total issues accessible: ${results.total || 'Unknown'}`);
    } catch (error) {
      console.log('⚠️  Search test failed');
      console.log(`   Error: ${error.message}`);
    }
    console.log('');

    console.log('========================================');
    console.log('✅ Connection test completed successfully!');
    console.log('Your MCP server is ready to use.');
    console.log('========================================');

  } catch (error) {
    console.error('');
    console.error('========================================');
    console.error('❌ Connection test failed!');
    console.error('========================================');
    console.error('Error:', error.message);
    console.error('');
    console.error('Troubleshooting tips:');
    console.error('1. Check your JIRA_URL is correct (including http:// or https://)');
    console.error('2. Verify your credentials (username/password or PAT)');
    console.error('3. For self-signed certificates, set VERIFY_SSL=false');
    console.error('4. Ensure your Jira instance is accessible from this machine');
    console.error('5. Check if your user has the necessary permissions');
    process.exit(1);
  }
}

// Run the test
testConnection().catch(console.error);