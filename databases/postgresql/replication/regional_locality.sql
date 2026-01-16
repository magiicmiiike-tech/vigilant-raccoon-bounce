-- 2026 Sovereignty Pattern: Locality-aware partitioning
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS region_locality VARCHAR(20);

-- Note: Actual partitioning requires specific table recreation or declarative schema tools.
-- This serves as the operational guide for the CockroachDB/Postgres setup.

CREATE TABLE IF NOT EXISTS regional_compliance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    region VARCHAR(20) NOT NULL,
    data_payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
) PARTITION BY LIST (region);

CREATE TABLE regional_compliance_logs_eu PARTITION OF regional_compliance_logs FOR VALUES IN ('eu-central-1', 'eu-west-1');
CREATE TABLE regional_compliance_logs_us PARTITION OF regional_compliance_logs FOR VALUES IN ('us-east-1', 'us-west-2');
