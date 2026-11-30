import "dotenv/config";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import router from "./routes.js";
import { seed } from "./seed.js";

const { MONGODB_URI = "mongodb://127.0.0.1:27017/coy-discover", PORT = 5000 } =
  process.env;

const app = express();
app.use(cors());
app.use(express.json());
app.use(["/api", "/"], router);
app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

await mongoose.connect(MONGODB_URI);
await seed();
app.listen(PORT, () =>
  console.log(`Coy API listening on http://localhost:${PORT}`),
);
