import express from "express";
import "dotenv/config";
import fs from "fs";
import { Http2Server } from "http2";
import http from "http";
import https from "https";
import ora from "ora";
import os from "os";
import path from "path";
import cluster from "cluster";
import app from "./app.js";
import { env } from "./config/env.js";
import { winstonLogger as logger } from "./libs/logger.js";
import { createRedisIoClient as redis } from "./libs/redis.js";
import debug from "debug";
import { createGraphQLServer } from "./graphql-server.js";
import { createMCPServer } from "./mcp-server.js";

debug("NUKU-API");

// const spinner = ora("Connecting to the database...").start();
// const websocket = require("./routes/ws.js");
// const socket = require("./routes/socket.js");

// if (env.NODE_ENV === "dev") {
//   server = http.createServer(app);
// } else {
//   // stream data
// const sslOptions: https.ServerOptions = {
//   key: fs.readFileSync(path.join(import.meta.dirname, "certs", "privatekey.pem")),
//   cert: fs.readFileSync(path.join(import.meta.dirname, "certs", "fullchain.pem")),
//   // Include 'ca' only if your provider gave a separate intermediate bundle
//   // ca: fs.readFileSync(path.join(__dirname, 'certs', 'ca_bundle.pem')),
// };

// server = https.createServer(sslOptions, app);
// }

/**
 * Nuku HTTP Server
 */
class Server {
  /**
   *
   */
  public server: http.Server | https.Server;

  /**
   *
   */
  private hostname: string;

  /**
   *
   */
  private port: number;
  private scheme: string;

  private app: Express.Application;
  private apps: Map<string, Express.Application>;

  /**
   *
   * @param {Express.Application} app
   */
  constructor(app: Express.Application) {
    logger.debug("Starting NUKU API server...");
    if (env.NODE_ENV === "development") {
      this.app = app;
      this.apps = new Map();

      this.scheme = "http";
      this.server = http.createServer(this.app);
    } else {
      // stream data
      const options: https.ServerOptions = {
        //key: fs.readFileSync(
        //  path.join(import.meta.dirname, "../certs", "private.key"),
        //),
        //cert: fs.readFileSync(
        //  path.join(import.meta.dirname, "../certs", "certificate.crt"),
        //),
        //ca: fs.readFileSync(
        //  path.join(import.meta.dirname, "../certs", "ca_bundle.crt"),
        //),
        key: fs.readFileSync(
          "/etc/letsencrypt/live/nuku-api.fantastixpng.xyz/privkey.pem",
        ),
        cert: fs.readFileSync(
          "/etc/letsencrypt/live/nuku-api.fantastixpng.xyz/fullchain.pem",
        ),
      };

      this.scheme = "https";
      this.server = https.createServer(options, this.app as any);
    }

    this.hostname = env.HOST;
    this.port = env.PORT;

    // this.listenForEvents();
    this.setupSignalListeners();
  }

  private getIPv4Interfaces() {
    const ifaces = os.networkInterfaces();
    const results = [];
    for (const [name, addrs] of Object.entries(ifaces)) {
      for (const addr of addrs) {
        if (addr.family === "IPv4") {
          results.push({
            name,
            address: addr.address,
            internal: addr.internal,
          });
        }
      }
    }
    return results;
  }

  onListen = () => {
    const address = this.server.address() as unknown as {
      port: string;
      address: string;
    };
    const listeningPort =
      typeof address === "object" && address ? address.port : this.port;
    const listeningAddress =
      typeof address === "object" && address ? address.address : this.hostname;
    const localAddress = `${listeningAddress}:${listeningPort}`;
    const localHttpAddress = `${this.scheme}://${localAddress}`;
    const localWsAddress = `ws://${localAddress}`;
    // else if (typeof details === "object" && details.port) {
    //   const address = details.address === "::" ? "localhost" : details.address;
    //   const ip = getNetworkAddress();

    //   localAddress = `http://${address}:${details.port}`;
    //   networkAddress = `http://${ip}:${details.port}`;
    // }

    let log = "\n--------------------------------------------------\n";

    if (localHttpAddress) {
      log += `Server running on port ${localHttpAddress}\n`;
    }
    log += "\n--------------------------------------------------\n";

    // console.debug(log);

    // console.debug(boxen(`Server running on ${localHttpAddress}`));
    logger.debug(`Server listening at ${localHttpAddress}`);
    logger.debug(`REST API v1 ready at ${localHttpAddress}/api/v1`);
    logger.debug(`REST API v2 ready at ${localHttpAddress}/api/v2`);
    logger.debug(`API docs ready at ${localHttpAddress}/api/docs`);
    logger.debug(`GraphQL endpoint ready at ${localHttpAddress}/graphql`);
    logger.debug(
      `Server-Sent Events (SSE) endpoint ready at ${localHttpAddress}/events`,
    );
    logger.debug(`WebSocket server ready at ${localWsAddress}/ws`);
    logger.debug(`Webhook ready at ${localHttpAddress}/webhook`);
    logger.debug(`MCP Server ready at ${localHttpAddress}/mcp`);
  };

  onError = (error: any) => {
    debug("Error occurred: " + error);
  };

  onStop = () => {
    debug("Stopping server");
    // this.app.end();
    // this.app.destroy();
  };

  onClose = () => {
    debug("SIGINT signal received: closing HTTP server");
    if (this.server) {
      this.server.close(() => {
        debug("HTTP server closed");
        process.exit(0);
      });
    }
  };

  /**
   *
   * @param {express.Application} app
   */
  attachApp(app: express.Application) {
    if (!this.apps.has(app.name)) {
      this.apps.set(app.name, app);
    }
  }
  // attachServerEvents = (serverEvents) => {
  //   // attach sse to the http server
  //   serverEvents(this.server);
  // };
  // attachWebSocket = (ws: WebSocket) => {
  //   // attach websocket to the http server
  //   ws(this.server);
  // };
  // attachGraphql = (gql: GraphQl) => {
  //   // attach graphql server to the http server
  //   console.log("attachGraphql", gql);
  //   this.app.use(gql(this.server));
  // };
  // attachWebSocket = (mcp) => {
  //   // attach websocket to the http server
  //   ws(this.server);
  //   createMCPServer()
  // };

  start = () => {
    // listen on the port
    this.server.listen(this.port, this.hostname, this.onListen);
    this.server.on("error", this.onError);
    this.server.on("end", this.onStop);
  };

  listenForEvents() {
    this.server.on("connection", (stream) => {
      console.log("someone connected!");
    });

    // Listen to the request event
    this.server.on("request", async (req, res) => {
      if (req.url === "/" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("Welcome to the Home Page!");
      } else if (req.url === "/health" && req.method === "GET") {
        // optional: add further things to check (e.g. connecting to dababase)
        const healthcheck = {
          uptime: process.uptime(),
          message: "OK",
          timestamp: Date.now(),
          environment: env.NODE_ENV,
          status: "healthy",
        };

        try {
          // await redis.ping();
          res.writeHead(200, { "Content-Type": "application/json" });

          res.end(
            JSON.stringify({
              ...healthcheck,
              redis: "healthy",
            }),
          );
        } catch (e: any) {
          healthcheck.message = e;
          logger.error("Error creating user", {
            error: e.message,
            stack: e.stack,
            body: req.body,
          });
          res.writeHead(503, { "Content-Type": "application/json" });
          res.end(JSON.stringify(healthcheck));
        }
      } else {
        // Fallback for routes that do not exist
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("404 Not Found");
      }
    });
  }

  setupSignalListeners = () => {
    process.on("message", (message) => {
      debug("Message: " + message);
    });

    process.on("uncaughtException", (err) => {
      logger.error("There was an uncaught error", err);
      process.exit(1); // exit application
    });

    process.on("unhandledRejection", (ex: any) => {
      logger.error(`Unhandled Rejection: ${ex.message}`, ex);
      process.exit(1);
    });

    process.on("SIGTERM", this.onClose);

    process.on("SIGINT", this.onClose);
  };
}

const numCPUs = os.cpus().length;
// if (cluster.isMaster) {
//   for (let i = 0; i < numCPUs; i++) {
//     cluster.fork();
//   }
// cluster.on('exit', (worker, code, signal) => {
//   console.log(`Worker ${worker.process.pid} died.`);
// });
// } else {
// Initialize server (e.g., with express)
const server = new Server(app);
// server.attachWebSocket(websocket);
// server.attachServerEvents();
// server.attachGraphql(createGraphQLServer(server));
// server.attachApp([
//   graphql
// ]);

// Handle startup errors gracefully
createGraphQLServer(app, server.server).catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});

// createMCPServer(app).catch((error) => {
//   console.error("Failed to start server:", error);
//   process.exit(1);
// });

server.start();
// Worker processes share the server
// require('./server.js');
// }
