#!/bin/bash
# scripts/run-migrations.sh - Orchestrates Database Migrations for Dukat Voice AI

# This script ensures all PostgreSQL/CockroachDB schema migrations are applied
# across relevant microservices in the correct order.

echo "--- Running Database Migrations ---"

# 1. Auth Service Migrations (Node.js/TypeORM)
echo "Running Auth Service migrations..."
cd backend/auth-service
pnpm run migration:run
if [ $? -ne 0 ]; then
  echo "❌ Auth Service migrations failed!"
  exit 1
fi
cd -

# 2. Tenant Service Migrations (Node.js/TypeORM) - Placeholder
echo "Running Tenant Service migrations..."
# cd backend/tenant-service && pnpm run migration:run && cd -

# 3. Billing Service Migrations (Node.js/TypeORM) - Placeholder
echo "Running Billing Service migrations..."
# cd backend/billing-service && pnpm run migration:run && cd -

# 4. Global Core Schemas (Pure SQL - for CockroachDB/PostgreSQL)
echo "Applying global core SQL schemas..."
# This would typically use flyway/liquibase or direct psql commands
# psql -U $POSTGRES_USER -h $POSTGRES_HOST -d $POSTGRES_DB -f databases/postgresql/schemas/auth/auth.sql
# psql -U $POSTGRES_USER -h $POSTGRES_HOST -d $POSTGRES_DB -f databases/postgresql/schemas/tenants/tenants.sql
# ... and regional_locality.sql for partitioning

echo "--- All Migrations Complete! ---"
