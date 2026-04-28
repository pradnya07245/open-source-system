require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const redis = require("redis");
const PORT = 3000;

const app = express();

app.use(express.json());

console.log("MONGO_URL:", process.env.MONGO_URL);
console.log("REDIS_URL:", process.env.REDIS_URL);

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB Error:", err));

const client = redis.createClient({
  url: process.env.REDIS_URL,
});

client
  .connect()
  .then(() => console.log("Redis connected"))
  .catch((err) => console.error("Redis Error:", err));

global.redisClient = client;

const userRoutes = require("./routes/user.routes");
const healthRoutes = require("./routes/health.routes");

app.use("/api/users", userRoutes);

app.use("/api/health", healthRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    service: "Open Source Health Monitoring API",
    timestamp: new Date(),
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
