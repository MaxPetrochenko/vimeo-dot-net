#!/usr/bin/env python3
"""
Setup script for Jira MCP Server

This script helps set up the MCP server for connecting to on-premise Jira instances.
"""

import os
import subprocess
import sys
from pathlib import Path

def check_python_version():
    """Check if Python version is compatible"""
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 or higher is required")
        return False
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor} detected")
    return True

def install_dependencies():
    """Install required Python packages"""
    print("📦 Installing dependencies...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencies installed successfully")
        return True
    except subprocess.CalledProcessError:
        print("❌ Failed to install dependencies")
        return False

def setup_environment():
    """Set up environment configuration"""
    env_file = Path(".env")
    env_example = Path(".env.example")
    
    if not env_file.exists() and env_example.exists():
        print("📝 Setting up environment configuration...")
        print(f"Please copy {env_example} to {env_file} and fill in your Jira details:")
        print(f"  cp {env_example} {env_file}")
        print(f"  # Then edit {env_file} with your actual Jira configuration")
        return False
    elif env_file.exists():
        print("✅ Environment file already exists")
        return True
    else:
        print("❌ No environment configuration found")
        return False

def test_jira_connection():
    """Test connection to Jira instance"""
    print("🔗 Testing Jira connection...")
    
    # Load environment variables
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except ImportError:
        print("⚠️  python-dotenv not installed, skipping .env file loading")
    
    base_url = os.getenv('JIRA_BASE_URL')
    username = os.getenv('JIRA_USERNAME')
    api_token = os.getenv('JIRA_API_TOKEN')
    
    if not all([base_url, username, api_token]):
        print("❌ Missing Jira configuration. Please set up your .env file.")
        return False
    
    print(f"Connecting to: {base_url}")
    print(f"Username: {username}")
    print("API Token: [CONFIGURED]")
    
    # Test connection (simplified check)
    import asyncio
    import aiohttp
    
    async def test():
        try:
            async with aiohttp.ClientSession(
                auth=aiohttp.BasicAuth(username, api_token),
                timeout=aiohttp.ClientTimeout(total=10)
            ) as session:
                url = f"{base_url.rstrip('/')}/rest/api/2/myself"
                async with session.get(url) as response:
                    if response.status == 200:
                        user_data = await response.json()
                        print(f"✅ Connected successfully as: {user_data.get('displayName', 'Unknown')}")
                        return True
                    else:
                        print(f"❌ Connection failed with status: {response.status}")
                        return False
        except Exception as e:
            print(f"❌ Connection error: {str(e)}")
            return False
    
    try:
        return asyncio.run(test())
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        return False

def main():
    """Main setup function"""
    print("🚀 Jira MCP Server Setup")
    print("=" * 40)
    
    # Check Python version
    if not check_python_version():
        return 1
    
    # Install dependencies
    if not install_dependencies():
        return 1
    
    # Setup environment
    env_ready = setup_environment()
    
    if env_ready:
        # Test connection
        if test_jira_connection():
            print("\n🎉 Setup completed successfully!")
            print("\nTo run the MCP server:")
            print("  python jira_mcp_server.py")
            print("\nOr using Docker:")
            print("  docker-compose up")
        else:
            print("\n⚠️  Setup completed but connection test failed.")
            print("Please check your Jira configuration in .env file.")
    else:
        print(f"\n📋 Next steps:")
        print(f"1. Copy .env.example to .env")
        print(f"2. Edit .env with your Jira Server/Data Center details")
        print(f"3. Run this setup script again to test the connection")
    
    return 0

if __name__ == "__main__":
    sys.exit(main())