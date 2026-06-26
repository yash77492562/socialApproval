#!/bin/bash

echo "🧹 Cleaning up Next.js cache and dependencies..."

# Stop any running Next.js processes
echo "Stopping any running Next.js processes..."
pkill -f "next dev" || true

# Remove .next cache
echo "Removing .next cache..."
rm -rf .next

# Remove node_modules
echo "Removing node_modules..."
rm -rf node_modules

# Remove package-lock files
echo "Removing lock files..."
rm -f package-lock.json pnpm-lock.yaml

# Clear npm cache
echo "Clearing npm cache..."
npm cache clean --force

# Reinstall dependencies
echo "Reinstalling dependencies..."
npm install

echo "✅ Cleanup complete! Now run: npm run dev"
