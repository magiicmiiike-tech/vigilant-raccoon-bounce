const express = require('express');
const app = express();
const port = 3012;

app.get('/', (req, res) => {
  res.send('Hello from the Telephony Service!');
});

app.listen(port, () => {
  console.log(`Telephony Service listening at http://localhost:${port}`);
});
