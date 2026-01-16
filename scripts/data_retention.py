import os
from datetime import datetime, timedelta
import psycopg2
from qdrant_client import QdrantClient, models
import logging

# Configure a basic logger for the script
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Config from env variables
RETENTION_DAYS = int(os.environ.get('RETENTION_DAYS', 2555))  # Default ~7 years

# Database connections (assuming environment variables are set)
POSTGRES_URI = os.environ.get('POSTGRES_URI', 'postgresql://user:password@localhost:5432/dukat')
QDRANT_HOST = os.environ.get('QDRANT_HOST', 'localhost')
QDRANT_PORT = int(os.environ.get('QDRANT_PORT', 6333))

# --- Helper Functions (Mock for demo) ---
def get_qdrant_collections():
    # In production, dynamically discover collections based on tenant_id patterns
    return ["tenant_123_kb", "conversation-history"]

# --- Main Retention Logic ---
def delete_expired_postgres():
    try:
        with psycopg2.connect(POSTGRES_URI) as pg_conn:
            with pg_conn.cursor() as pg_cur:
                expiration_date = datetime.now() - timedelta(days=RETENTION_DAYS)
                
                # Example: Delete call records older than retention policy
                pg_cur.execute("DELETE FROM call_records WHERE created_at < %s;", (expiration_date,))
                deleted_call_records = pg_cur.rowcount

                # Example: Delete user activity logs older than retention policy
                pg_cur.execute("DELETE FROM user_activity_logs WHERE timestamp < %s;", (expiration_date,))
                deleted_activity_logs = pg_cur.rowcount
                
                pg_conn.commit()
                logger.info(f"Postgres cleanup: Deleted {deleted_call_records} call records, {deleted_activity_logs} activity logs older than {expiration_date.isoformat()}")
    except Exception as e:
        logger.error(f"Error deleting expired Postgres records: {e}")

def delete_expired_qdrant():
    try:
        qdrant_client = QdrantClient(host=QDRANT_HOST, port=QDRANT_PORT)
        expiration_timestamp = int((datetime.now() - timedelta(days=RETENTION_DAYS)).timestamp() * 1000) # Qdrant expects milliseconds
        
        for collection_name in get_qdrant_collections():
            try:
                # Delete points where 'timestamp' payload field is older than expiration
                # This assumes a 'timestamp' field exists in the payload, in milliseconds
                qdrant_client.delete(
                    collection_name=collection_name,
                    points_selector=models.PointIdsList(points=qdrant_client.scroll(
                        collection_name=collection_name,
                        scroll_filter=models.Filter(must=[models.FieldCondition(key="timestamp", range=models.Range(lte=expiration_timestamp))])
                    )[0])
                )
                logger.info(f"Qdrant cleanup for {collection_name}: Deleted expired vectors older than {datetime.fromtimestamp(expiration_timestamp / 1000).isoformat()}")
            except Exception as e:
                logger.warning(f"Error deleting expired Qdrant vectors from collection {collection_name}: {e}")
    except Exception as e:
        logger.error(f"Error initializing Qdrant client or processing collections: {e}")

def process_right_to_be_forgotten(user_id: str, tenant_id: str):
    try:
        with psycopg2.connect(POSTGRES_URI) as pg_conn:
            with pg_conn.cursor() as pg_cur:
                # Delete user-specific data from Postgres
                pg_cur.execute("DELETE FROM users WHERE id = %s AND tenant_id = %s;", (user_id, tenant_id))
                pg_cur.execute("DELETE FROM user_data WHERE user_id = %s AND tenant_id = %s;", (user_id, tenant_id))
                pg_conn.commit()
                logger.info(f"Postgres: Executed right to be forgotten for user {user_id} in tenant {tenant_id}")

        qdrant_client = QdrantClient(host=QDRANT_HOST, port=QDRANT_PORT)
        # Delete user-specific vectors from relevant Qdrant collections
        for collection_name in get_qdrant_collections(): # Or a specific user-vector collection
            try:
                qdrant_client.delete(
                    collection_name=collection_name,
                    points_selector=models.PointIdsList(points=qdrant_client.scroll(
                        collection_name=collection_name,
                        scroll_filter=models.Filter(must=[
                            models.FieldCondition(key="user_id", match=models.MatchValue(value=user_id)),
                            models.FieldCondition(key="tenant_id", match=models.MatchValue(value=tenant_id))
                        ])
                    )[0])
                )
                logger.info(f"Qdrant: Executed right to be forgotten for user {user_id} in collection {collection_name}")
            except Exception as e:
                logger.warning(f"Error processing Qdrant collection {collection_name} for user {user_id} deletion: {e}")
    except Exception as e:
        logger.error(f"Error executing right to be forgotten for user {user_id}: {e}")

if __name__ == "__main__":
    logger.info("Starting data retention cleanup...")
    delete_expired_postgres()
    delete_expired_qdrant()
    logger.info("Data retention cleanup complete.")
