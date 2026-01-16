import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import axios from 'axios';
import { logger } from '@dukat/shared';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3016;

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'integration-service' });
});

// Trigger n8n Workflow
app.post('/api/integration/workflow/:workflowId', async (req, res) => {
    try {
        const { workflowId } = req.params;
        const payload = req.body;
        const n8nUrl = process.env.N8N_URL || 'http://localhost:5678';
        
        logger.info(`Triggering workflow ${workflowId} on n8n`);
        
        // Proxy to n8n webhook
        // const response = await axios.post(`${n8nUrl}/webhook/${workflowId}`, payload);
        
        res.json({ success: true, message: "Workflow triggered" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// List registered integrations
app.get('/api/integration/list/:tenantId', async (req, res) => {
    try {
        const { tenantId } = req.params;
        // In production, retrieve from the Tenant's config in the database
        logger.info(`Fetching integrations for tenant ${tenantId}`);
        res.json([
            { id: 'salesforce-1', type: 'salesforce', status: 'connected' },
            { id: 'zendesk-1', type: 'zendesk', status: 'disconnected' },
        ]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Register a new integration
app.post('/api/integration/register', async (req, res) => {
    try {
        const { tenantId, type, config } = req.body;
        // In production, save this to the Tenant's config in the database
        logger.info(`Registering ${type} integration for tenant ${tenantId}`);
        res.status(201).json({ success: true, message: `${type} integration registered` });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// CRM Sync Endpoint
app.post('/api/integration/crm/sync', async (req, res) => {
    try {
        const { tenantId, entityType, data } = req.body;
        logger.info(`Syncing ${entityType} for tenant ${tenantId} to CRM`);
        res.json({ success: true, synced: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// OAuth2 Callback for integrations
app.get('/api/integration/oauth/callback', async (req, res) => {
    try {
        const { code, state } = req.query;
        // In production, handle the OAuth2 callback, exchange code for token, and save it
        logger.info(`Received OAuth2 callback with code: ${code}`);
        res.send("Integration connected successfully!");
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Generic Event Handler
app.post('/api/integration/event', async (req, res) => {
    try {
        const { source, eventType, data } = req.body;
        // In production, route this event to the appropriate service or workflow
        logger.info(`Received event from ${source} of type ${eventType}`);
        res.json({ success: true, message: "Event received" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get Low Confidence Turns
app.get('/api/v1/intelligence/flywheel/low-confidence', async (req, res) => {
    try {
        // In production, query the database for low-confidence conversation turns
        logger.info('Fetching low confidence turns for flywheel');
        res.json([
            { id: 'turn-1', query: 'What is the weather?', response: 'The sky is blue.', score: 0.6 },
            { id: 'turn-2', query: 'Book a flight', response: 'Sorry, I cannot help with that.', score: 0.4 },
        ]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Correct a low-confidence turn
app.post('/api/v1/intelligence/flywheel/correct', async (req, res) => {
    try {
        const { turnId, correctedText } = req.body;
        // In production, update the vector database (e.g., Qdrant) with the corrected text
        logger.info(`Correcting turn ${turnId} with text: "${correctedText}"`);
        res.json({ success: true, message: 'Correction submitted' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
  logger.info(`Integration Service running on port ${PORT}`);
});
