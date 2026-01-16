const express = require('express');
const app = express();
const port = 3014;

app.get('/', (req, res) => {
  res.send('Hello from the Analytics Service!');
});

app.listen(port, () => {
  console.log(`Analytics Service listening at http://localhost:${port}`);
});
