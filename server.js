const express = require("express");
const app = express();
const port = 80;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.post("/event", (req, res) => {
  console.log(req.body);
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
