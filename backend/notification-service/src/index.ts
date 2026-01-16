import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger } from '@dukat/shared';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3017;

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notification-service' });
});

// Send Email
app.post('/api/notifications/email', async (req, res) => {
    try {
        const { to, subject, body } = req.body;
        logger.info(`Sending email to ${to}: ${subject}`);
        // Implement Nodemailer or SendGrid logic here
        res.json({ success: true, message: "Email queued" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get Notification Template
app.get('/api/notifications/templates/:name', async (req, res) => {
    try {
        const { name } = req.params;
        // In production, retrieve from the database
        logger.info(`Fetching template: ${name}`);
        res.json({ name, subject: 'Welcome to Dukat!', body: 'Hello {{name}}, welcome to our service!' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Create Notification Template
app.post('/api/notifications/templates', async (req, res) => {
    try {
        const { name, subject, body } = req.body;
        // In production, save this to the database
        logger.info(`Creating template: ${name}`);
        res.status(201).json({ success: true, message: `Template ${name} created` });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Send SMS
app.post('/api/notifications/sms', async (req, res) => {
    try {
        const { to, message } = req.body;
        logger.info(`Sending SMS to ${to}: ${message}`);
        // Implement Twilio SMS logic here
        res.json({ success: true, message: "SMS queued" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get User Notification Preferences
app.get('/api/notifications/preferences/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        // In production, retrieve from the user's profile
        logger.info(`Fetching preferences for user ${userId}`);
        res.json({ email: true, sms: false });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update User Notification Preferences
app.put('/api/notifications/preferences/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { email, sms } = req.body;
        // In production, save to the user's profile
        logger.info(`Updating preferences for user ${userId}`);
        res.json({ success: true, message: 'Preferences updated' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Send Webhook Notification
app.post('/api/notifications/webhook', async (req, res) => {
    try {
        const { url, payload } = req.body;
        logger.info(`Sending webhook to ${url}`);
        // Implement webhook sending logic here
        res.json({ success: true, message: "Webhook queued" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
  logger.info(`Notification Service running on port ${PORT}`);
});
