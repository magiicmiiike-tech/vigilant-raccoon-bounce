const express = require('express');
const app = express();
const port = 3017;

app.get('/', (req, res) => {
  res.send('Hello from the Notification Service!');
});

app.listen(port, () => {
  console.log(`Notification Service listening at http://localhost:${port}`);
});
