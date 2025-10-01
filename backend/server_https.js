const fs = require("fs");
const https = require("https");
const express = require("express");

const app = express();

// ตัวอย่าง route
app.get("/api/auth/status", (req, res) => {
  res.json({ status: "ok" });
});

// โหลด self-signed cert/key
const options = {
  key: fs.readFileSync("/home/ubuntu/certs/selfsigned.key"),
  cert: fs.readFileSync("/home/ubuntu/certs/selfsigned.crt"),
};

https.createServer(options, app).listen(5000, () => {
  console.log("🚀 HTTPS Node API running on https://0.0.0.0:5000");
});
