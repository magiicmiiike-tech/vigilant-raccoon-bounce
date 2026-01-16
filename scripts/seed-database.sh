#!/bin/bash
# scripts/seed-database.sh - Populates initial data for Dukat Voice AI SaaS

# This script seeds the database with initial tenants, users, and default configurations.
# Crucial for setting up development, test, and initial production environments.

echo "--- Seeding Database with Initial Data ---"

# 1. Seed Auth Service (Node.js/TypeORM)
echo "Seeding Auth Service with default users/roles..."
cd backend/auth-service
pnpm run seed:run # Assuming a seed script is defined in package.json
if [ $? -ne 0 ]; then
  echo "❌ Auth Service seeding failed!"
  exit 1
fi
cd -

# 2. Seed Tenant Service (Node.js/TypeORM) - Placeholder
echo "Seeding Tenant Service with default tenants..."
# cd backend/tenant-service && pnpm run seed:run && cd -

# 3. Populate RAG Knowledge Base (Python)
echo "Ingesting initial RAG knowledge base for default tenant..."
python3 scripts/rag_upload.py --tenant-id "default-tenant-id" --folder "./docs/knowledge-base/initial-data"
if [ $? -ne 0 ]; then
  echo "❌ RAG knowledge base ingestion failed!"
  exit 1
fi

echo "--- Database Seeding Complete! ---"
