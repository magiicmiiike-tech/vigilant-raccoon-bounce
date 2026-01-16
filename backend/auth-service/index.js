const express = require('express');
const app = express();
const port = 3010;

app.get('/', (req, res) => {
  res.send('Hello from the Auth Service!');
});

app.listen(port, () => {
  console.log(`Auth Service listening at http://localhost:${port}`);
});
