const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/webhook', (req, res) => {
  const event = req.body;
  if (!event || !event.id) {
    return res.status(400).json({ error: 'missing id' });
  }
  // In production, verify the Stripe signature and process idempotently
  console.log('stripe event received', event.id, event.type);
  return res.json({ status: 'ok', processed: true });
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Billing service listening on ${port}`));
