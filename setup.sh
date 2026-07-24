#!/bin/bash
# setup.sh - Quick setup script for boilerplate

set -e

echo "🚀 Static Site Boilerplate Setup"
echo "================================\n"

# Check if config.json exists
if [ ! -f "config.json" ]; then
  echo "❌ config.json not found!"
  exit 1
fi

echo "✓ config.json found"

# Check if templates exist
if [ ! -d "templates" ]; then
  echo "❌ templates/ directory not found!"
  exit 1
fi

echo "✓ templates/ directory found"

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Please install Node.js first."
  exit 1
fi

echo "✓ Node.js installed"

# Generate pages
echo "\n📄 Generating pages from config..."
node generate-pages.js

echo "\n✨ Setup complete!"
echo "\nNext steps:"
echo "1. Edit config.json with your site info"
echo "2. Run: node generate-pages.js"
echo "3. Test locally: open index.html"
echo "4. Deploy: vercel --prod"
