import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger } from '@dukat/shared';
import { AppDataSource } from './data-source';
import { Tenant } from './entities/Tenant';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3011;

app.use(helmet());
app.use(cors());
app.use(express.json());

// Initialize Database
AppDataSource.initialize()
    .then(() => {
        logger.info("Data Source has been initialized!");
    })
    .catch((err) => {
        logger.error("Error during Data Source initialization", err);
    });

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'tenant-service' });
});

// Basic CRUD for Tenants
app.get('/api/tenants', async (req, res) => {
    try {
        const tenantRepo = AppDataSource.getRepository(Tenant);
        const tenants = await tenantRepo.find();
        res.json(tenants);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch tenants' });
    }
});

app.post('/api/tenants', async (req, res) => {
    try {
        const tenantRepo = AppDataSource.getRepository(Tenant);
        const tenant = tenantRepo.create(req.body);
        await tenantRepo.save(tenant);
        res.status(201).json(tenant);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create tenant' });
    }
});

// Get Tenant Configuration
app.get('/api/tenants/:id/config', async (req, res) => {
    try {
        const tenantRepo = AppDataSource.getRepository(Tenant);
        const tenant = await tenantRepo.findOneBy({ id: req.params.id });
        if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
        res.json(tenant.config || {});
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch tenant configuration' });
    }
});

// Update Tenant Configuration
app.put('/api/tenants/:id/config', async (req, res) => {
    try {
        const tenantRepo = AppDataSource.getRepository(Tenant);
        const tenant = await tenantRepo.findOneBy({ id: req.params.id });
        if (!tenant) return res.status(404).json({ error: 'Tenant not found' });

        tenant.config = { ...tenant.config, ...req.body };
        await tenantRepo.save(tenant);
        res.json(tenant.config);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update tenant configuration' });
    }
});
// Update Tenant Status
app.put('/api/tenants/:id/status', async (req, res) => {
    try {
        const tenantRepo = AppDataSource.getRepository(Tenant);
        const tenant = await tenantRepo.findOneBy({ id: req.params.id });
        if (!tenant) return res.status(404).json({ error: 'Tenant not found' });

        const { status } = req.body;
        // Add validation for allowed statuses
        tenant.status = status;
        await tenantRepo.save(tenant);
        res.json({ id: tenant.id, status: tenant.status });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update tenant status' });
    }
});
// Add Custom Domain
app.post('/api/tenants/:id/domains', async (req, res) => {
    try {
        const tenantRepo = AppDataSource.getRepository(Tenant);
        const tenant = await tenantRepo.findOneBy({ id: req.params.id });
        if (!tenant) return res.status(404).json({ error: 'Tenant not found' });

        const { domain } = req.body;
        // In a real application, you would add domain verification logic here
        tenant.domains = [...(tenant.domains || []), domain];
        await tenantRepo.save(tenant);
        res.json(tenant.domains);
    } catch (error) {
        res.status(500).json({ error: 'Failed to add custom domain' });
    }
});

app.listen(PORT, () => {
  logger.info(`Tenant Service running on port ${PORT}`);
});
