import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger } from '@dukat/shared';
import { StripeService } from './services/StripeService';
import { UsageService } from './services/UsageService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3013;

const stripeService = new StripeService();
const usageService = new UsageService();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'billing-service' });
});

// Create Customer & Subscription
app.post('/api/billing/subscribe', async (req, res) => {
    try {
        const { email, name, tenantId, priceId } = req.body;
        const customer = await stripeService.createCustomer(email, name, tenantId);
        const subscription = await stripeService.createSubscription(customer.id, priceId);
        res.status(201).json({ customerId: customer.id, subscriptionId: subscription.id });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Stripe Webhook (handle events like successful payments, subscription changes)
app.post('/api/billing/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
        event = stripeService.constructWebhookEvent(req.body, sig);
    } catch (err: any) {
        logger.error(`Webhook Error: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'customer.subscription.created':
            // TODO: Update database with new subscription status
            logger.info(`Subscription created: ${event.data.object.id}`);
            break;
        case 'invoice.payment_succeeded':
            // TODO: Update database with payment success
            logger.info(`Payment succeeded for invoice: ${event.data.object.id}`);
            break;
        case 'invoice.payment_failed':
            // TODO: Handle failed payment (e.g., send email to customer)
            logger.warn(`Payment failed for invoice: ${event.data.object.id}`);
            break;
        // ... handle other event types
        default:
            logger.info(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

// Report Usage (Internal)
app.post('/api/billing/usage', async (req, res) => {
    try {
        const { subscriptionItemId, quantity } = req.body;
        await usageService.reportUsage(subscriptionItemId, quantity);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get Customer Billing Info
app.get('/api/billing/customer/:tenantId', async (req, res) => {
    try {
        const { tenantId } = req.params;
        // In production, retrieve customer ID from internal database using tenantId
        const customerId = 'cus_dummyCustomerId'; // Placeholder
        
        const customer = await stripeService.getCustomer(customerId);
        const subscriptions = await stripeService.listSubscriptions(customerId);

        res.json({
            customer: {
                id: customer.id,
                email: customer.email,
                name: customer.name,
            },
            subscriptions: subscriptions.data.map((sub: any) => ({
                id: sub.id,
                status: sub.status,
                currentPeriodEnd: sub.current_period_end,
                plan: sub.items.data[0].price.id,
            })),
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
  logger.info(`Billing Service running on port ${PORT}`);
});
