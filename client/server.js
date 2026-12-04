import express from "express";

const app = express();
app.use(express.static("public"));

app.get("/config.js", (_req, res) => {
  const url = process.env.SERVER_URL || "http://localhost:3001";
  res.type("application/javascript").send(`const SERVER_URL = "${url}";`);
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
