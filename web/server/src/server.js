import "./config/env.js";
import http from "http";
import app from "./app.js";
import connectDB from "./database/db.js";
import initializeSocket from "./socket/socket.js";
import { seedCatalog } from "./database/seedCatalog.js";

const PORT = Number(process.env.PORT || 5000);

const start = async () => {
  await connectDB();

  if (
  process.env.NODE_ENV !== "production" ||
  process.env.SEED_CATALOG === "true"
) {
  await seedCatalog();
}

  const server = http.createServer(app);

  initializeSocket(server);

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Kisan Mandi Live API listening on port ${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down server...`);

    const timeout = setTimeout(() => {
      process.exit(1);
    }, 10000);

    timeout.unref();

    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
};

start().catch((err) => {
  console.error("Server startup failed:", err.name);
  process.exit(1);
});