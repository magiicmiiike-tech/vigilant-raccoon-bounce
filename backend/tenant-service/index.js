const express = require('express');
const app = express();
const port = 3011;

app.get('/', (req, res) => {
  res.send('Hello from the Tenant Service!');
});

app.listen(port, () => {
  console.log(`Tenant Service listening at http://localhost:${port}`);
});
