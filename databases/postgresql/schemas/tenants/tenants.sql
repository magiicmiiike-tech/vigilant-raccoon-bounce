-- Tenant Service Schema
CREATE TYPE tenant_tier AS ENUM ('starter', 'business', 'enterprise');
CREATE TYPE tenant_status AS ENUM ('active', 'suspended', 'terminated', 'provisioning');

CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    status tenant_status DEFAULT 'provisioning',
    tier tenant_tier DEFAULT 'starter',
    
    -- Resource Limits
    max_users INTEGER DEFAULT 10,
    max_concurrent_calls INTEGER DEFAULT 10,
    max_storage_gb INTEGER DEFAULT 10,
    
    -- Features
    voice_clones_allowed INTEGER DEFAULT 1,
    requires_hipaa BOOLEAN DEFAULT FALSE,
    requires_gdpr BOOLEAN DEFAULT FALSE,
    
    -- Billing
    stripe_customer_id VARCHAR(100),
    stripe_subscription_id VARCHAR(100),
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_tenants_external_id ON tenants(external_id);
CREATE INDEX idx_tenants_status ON tenants(status);

CREATE TABLE IF NOT EXISTS tenant_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    key VARCHAR(100) NOT NULL,
    value JSONB NOT NULL,
    category VARCHAR(50) DEFAULT 'general',
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, key)
);
