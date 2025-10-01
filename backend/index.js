const express = require("express");
const cors = require("cors");
const fs = require("fs");
const https = require('https');
const app = express();
const port = 3001;

app.use(cors());

app.get("/api", (req, res) => {
  res.json({ message: "Hello from backend!" });
});


app.get('/', (req, res) => {
  res.send('Hello from Express on Ubuntu!');
});

const options = {
  key: fs.readFileSync("/home/ubuntu/certs/selfsigned.key"),
  cert: fs.readFileSync("/home/ubuntu/certs/selfsigned.crt"),
};

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});