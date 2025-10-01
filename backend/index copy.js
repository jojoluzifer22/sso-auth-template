const express = require("express");
const cors = require("cors");
const app = express();
const port = 3001;

app.use(cors());
app.get("/api", (req, res) => {
  res.json({ message: "Hello from backend!" });
});


app.get('/', (req, res) => {
  res.send('Hello from Express on Ubuntu!');
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});