import cluster from "node:cluster";
import os from "node:os";
import express from "express";

const app = express();
const numCPUs = os.cpus().length;

if (cluster.isPrimary) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  cluster.on("exit", (worker, code, signal) => {
    console.log(
      "Worker %d died with code/signal %s. Restarting worker...",
      worker.process.pid,
      signal || code,
    );
    cluster.fork();
  });
} else {
  app.get("/health-cluster", (req, res) => {
    res.json({
      workerId: cluster.worker?.id || "primary",
      pid: process.pid,
    });
  });

  app.listen(3000);
}
