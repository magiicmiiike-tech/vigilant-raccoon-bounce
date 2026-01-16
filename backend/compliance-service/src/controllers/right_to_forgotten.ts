// backend/compliance-service/src/controllers/right_to_forgotten.ts
import { Request, Response } from 'express';
import { Pool } from 'pg';
import { QdrantClient, models } from '@qdrant/js-client-rest';
import { logger } from '@dukat/shared/logging/node_winston_config'; // Structured logger

const pgPool = new Pool({ connectionString: process.env.POSTGRES_URI });
const qdrant = new QdrantClient({ host: process.env.QDRANT_HOST, port: parseInt(process.env.QDRANT_PORT || '6333') });

// --- Helper Functions (Mock for demo) ---
const getQdrantCollectionsForTenant = (tenantId: string) => {
  // In production, this would dynamically discover collections based on tenant_id patterns
  return [`tenant_${tenantId}_kb`, `conversation-history-tenant-${tenantId}`];
};

export const handleRightToForgotten = async (req: Request, res: Response) => {
  const { user_id } = req.body; // User ID to be forgotten
  const tenant_id = req.user?.tenantId; // Assuming tenantId is available from JWT payload (req.user)

  if (!user_id || !tenant_id) {
    logger.warn('Right to be forgotten request missing user_id or tenant_id', { user_id, tenant_id });
    return res.status(400).send({ error: 'User ID and Tenant ID are required.' });
  }

  try {
    // Delete from Postgres (user data)
    const pgResult = await pgPool.query('DELETE FROM users WHERE id = $1 AND tenant_id = $2;', [user_id, tenant_id]);
    await pgPool.query('DELETE FROM user_data WHERE user_id = $1 AND tenant_id = $2;', [user_id, tenant_id]); // Assuming user_data table
    logger.info(`Postgres: Deleted ${pgResult.rowCount} user records for user ${user_id}`, { user_id, tenant_id });

    // Delete from Qdrant (user-specific vectors)
    const collections = getQdrantCollectionsForTenant(tenant_id);
    for (const collection_name of collections) {
      try {
        await qdrant.delete({
          collection_name: collection_name,
          points_selector: {
            filter: {
              must: [
                { key: 'user_id', match: { value: user_id } },
                { key: 'tenant_id', match: { value: tenant_id } }
              ]
            }
          },
        });
        logger.info(`Qdrant: Executed right to be forgotten for user ${user_id} in collection ${collection_name}`, { user_id, tenant_id, collection_name });
      } catch (qdrantError) {
        logger.error(`Qdrant: Error deleting vectors from collection ${collection_name} for user ${user_id}: ${qdrantError}`, { user_id, tenant_id, collection_name, error: qdrantError });
      }
    }

    logger.info('Right to be forgotten executed successfully', { user_id, tenant_id });
    res.status(200).send({ message: 'Data deletion initiated successfully.' });
  } catch (error) {
    logger.error('Error during right to be forgotten process', { error, user_id, tenant_id });
    res.status(500).send({ error: 'Deletion process failed. Please check logs for details.' });
  }
};
